import type { ChildProcess } from 'node:child_process'
import { access, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer, type Server, type ServerResponse } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium, expect } from '@playwright/test'
import spawn from 'cross-spawn'

import { BASE_BUNDLE_FILES } from '../base-bundle'
import { loadManifest } from '../manifest'
import { runCommand as runBoundedCommand, shadcnCliPackage, terminateProcessTree } from '../utils'
import type { ComponentManifest } from '../types'

export const DEFAULT_TIMEOUT_MS = 15 * 60 * 1000
export const SMOKE_SHARD_COUNT = 4

/* 'website' scaffolds the official starter template and runs the full pipeline
 * (install, seed, build, boot, assert in a browser). 'bare' scaffolds a blank
 * project and proves the starter base bundle makes it installable and that the
 * result typechecks — the one thing the website scenario cannot show, because
 * that template already ships the primitives the bundle exists to supply. */
export type SmokeScenario = 'all' | 'bare' | 'website'

export type SmokeOptions = {
  keepTemp: boolean
  components?: string[]
  registryUrl?: string
  scenario: SmokeScenario
  shardIndex?: number
  timeoutMs: number
}

type CreatePayloadAppArgsInput = {
  dbConnectionString?: string
  payloadVersion?: string
  projectName: string
  template?: 'blank' | 'website'
  templateRef?: string
}

type DirectShadcnAddArgsInput = {
  cwd: string
  itemName: string
  registryUrl: string
}

type CommandInput = {
  args: string[]
  command: string
  cwd: string
  env?: Partial<NodeJS.ProcessEnv>
  stage: string
  stdin?: string
  timeoutMs: number
}

type SmokeSummary = {
  bareTargetPath?: string
  directTargetPath?: string
  failureStage?: string
  registryUrl: string
  routeUrl?: string
  stageLog: string[]
  targetPath?: string
  tempRoot: string
}

type StaticRegistryServer = {
  close: () => Promise<void>
  urlTemplate: string
}

const dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(dirname, '..', '..', '..')
const rootPackagePath = path.join(repoRoot, 'package.json')
const manifestDir = path.join(repoRoot, 'payload-components', 'manifests')
const registryDefinitionPath = path.join(repoRoot, 'payload-components', 'registry.json')

export const DEFAULT_SMOKE_EXCLUSION_REASON =
  'Fresh Payload page wiring installs page blocks only. File-only article components join direct URL delivery and have lifecycle, render, and compile checks in tests/int/article-components.int.spec.tsx.'

export type DefaultSmokeSelection = {
  components: string[]
  exclusions: Array<{
    name: string
    reason: typeof DEFAULT_SMOKE_EXCLUSION_REASON
    type?: string
  }>
}

export const getRenderableSampleBlockType = (manifest: ComponentManifest) => {
  const blockType = manifest.sampleContent.blockType

  if (typeof blockType !== 'string' || blockType.trim().length === 0) {
    throw new Error(
      `Fresh smoke manifest "${manifest.name}" must provide sampleContent.blockType so its installed block can be rendered.`,
    )
  }

  return blockType
}

export const getDefaultSmokeSelection = async (): Promise<DefaultSmokeSelection> => {
  const registry = JSON.parse(await readFile(registryDefinitionPath, 'utf8')) as {
    items: Array<{ name: string; type?: string }>
  }
  const registrySlugs = registry.items.map((item) => item.name)
  const manifestSlugs = (await readdir(manifestDir))
    .filter((entry) => entry.endsWith('.json'))
    .map((entry) => entry.replace(/\.json$/, ''))
    .sort()

  if (new Set(registrySlugs).size !== registrySlugs.length) {
    throw new Error('payload-components/registry.json contains duplicate item names.')
  }

  const components = registry.items
    .filter((item) => item.type === 'registry:block')
    .map((item) => item.name)
    .sort()
  const exclusions = registry.items
    .filter((item) => item.type !== 'registry:block')
    .map<DefaultSmokeSelection['exclusions'][number]>((item) => ({
      name: item.name,
      reason: DEFAULT_SMOKE_EXCLUSION_REASON,
      type: item.type,
    }))
    .sort((left, right) => left.name.localeCompare(right.name))

  const allManifests = await Promise.all(manifestSlugs.map((slug) => loadManifest(slug)))
  const wiredManifestSlugs = allManifests
    .filter((manifest) => manifest.installMode !== 'file-only')
    .map((manifest) => manifest.name)
    .sort()
  for (const manifest of allManifests.filter((entry) => entry.installMode === 'file-only')) {
    if (
      !registry.items.some(
        (item) => item.name === manifest.name && item.type === 'registry:component',
      )
    ) {
      throw new Error(`File-only manifest "${manifest.name}" must match a registry:component item.`)
    }
  }
  for (const exclusion of exclusions) {
    if (
      !allManifests.some(
        (manifest) => manifest.name === exclusion.name && manifest.installMode === 'file-only',
      )
    ) {
      throw new Error(
        `Excluded registry item "${exclusion.name}" needs an explicit file-only manifest.`,
      )
    }
  }

  if (
    components.length !== wiredManifestSlugs.length ||
    components.some((slug, index) => slug !== wiredManifestSlugs[index])
  ) {
    throw new Error(
      'Fresh smoke requires every registry:block item to match a wired manifest; only explicit file-only manifests may be excluded.',
    )
  }

  const manifests = await Promise.all(components.map((component) => loadManifest(component)))

  for (const manifest of manifests) {
    getRenderableSampleBlockType(manifest)
  }

  return {
    components,
    exclusions,
  }
}

export const getInstallableComponentSlugs = async () =>
  (await getDefaultSmokeSelection()).components

export const getSmokeShard = (slugs: string[], shardIndex: number) => {
  if (!Number.isInteger(shardIndex) || shardIndex < 0 || shardIndex >= SMOKE_SHARD_COUNT) {
    throw new Error(
      `Smoke shard index must be an integer from 0 to ${SMOKE_SHARD_COUNT - 1}. Received "${shardIndex}".`,
    )
  }

  return [...slugs].sort().filter((_, index) => index % SMOKE_SHARD_COUNT === shardIndex)
}

const parseNextValue = (argv: string[], index: number, flag: string) => {
  const value = argv[index + 1]

  if (!value || value.startsWith('--')) {
    throw new Error(`Missing value for ${flag}.`)
  }

  return value
}

export const parseSmokeArgs = (argv: string[]): SmokeOptions => {
  const options: SmokeOptions = {
    keepTemp: false,
    registryUrl: undefined,
    scenario: 'all',
    shardIndex: undefined,
    timeoutMs: DEFAULT_TIMEOUT_MS,
  }

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]

    if (arg === '--') {
      continue
    }

    if (arg === '--components') {
      const rawComponents = parseNextValue(argv, index, arg)
      options.components = rawComponents
        .split(',')
        .map((component) => component.trim())
        .filter(Boolean)
      index += 1
      continue
    }

    if (arg === '--scenario') {
      const rawScenario = parseNextValue(argv, index, arg)

      if (rawScenario !== 'all' && rawScenario !== 'bare' && rawScenario !== 'website') {
        throw new Error(
          `--scenario must be one of "all", "bare", or "website". Received "${rawScenario}".`,
        )
      }

      options.scenario = rawScenario
      index += 1
      continue
    }

    if (arg === '--shard-index') {
      const rawShardIndex = parseNextValue(argv, index, arg)
      const shardIndex = Number(rawShardIndex)

      if (!Number.isInteger(shardIndex) || shardIndex < 0 || shardIndex >= SMOKE_SHARD_COUNT) {
        throw new Error(
          `--shard-index must be an integer from 0 to ${SMOKE_SHARD_COUNT - 1}. Received "${rawShardIndex}".`,
        )
      }

      options.shardIndex = shardIndex
      index += 1
      continue
    }

    if (arg === '--registry-url') {
      options.registryUrl = parseNextValue(argv, index, arg)
      index += 1
      continue
    }

    if (arg === '--timeout') {
      const rawTimeout = parseNextValue(argv, index, arg)
      const timeoutMs = Number(rawTimeout)

      if (!Number.isInteger(timeoutMs) || timeoutMs <= 0) {
        throw new Error(
          `--timeout must be a positive integer in milliseconds. Received "${rawTimeout}".`,
        )
      }

      options.timeoutMs = timeoutMs
      index += 1
      continue
    }

    if (arg === '--keep-temp') {
      options.keepTemp = true
      continue
    }

    throw new Error(`Unknown option "${arg}".`)
  }

  if (options.components?.length === 0) {
    throw new Error('--components must include at least one component name.')
  }

  if (options.components && typeof options.shardIndex === 'number') {
    throw new Error('--components and --shard-index cannot be used together.')
  }

  return options
}

export const resolveSmokeComponents = async (options: SmokeOptions) => {
  if (options.components) {
    return [...new Set(options.components)].sort()
  }

  const slugs = await getInstallableComponentSlugs()

  return typeof options.shardIndex === 'number' ? getSmokeShard(slugs, options.shardIndex) : slugs
}

/* Only wired blocks belong in the seeded Page layout or Post editor. */
export const resolveSmokeInstallGroups = async (options: SmokeOptions) => {
  const selected = await resolveSmokeComponents(options)
  const selectedManifests = await Promise.all(selected.map((slug) => loadManifest(slug)))
  const wiredComponents = selectedManifests
    .filter((manifest) => manifest.installMode !== 'file-only')
    .map((manifest) => manifest.name)
  if (options.components) return { directComponents: selected, wiredComponents }

  const fileOnly = (await getDefaultSmokeSelection()).exclusions.map((entry) => entry.name)
  const directArticles =
    typeof options.shardIndex === 'number' ? getSmokeShard(fileOnly, options.shardIndex) : fileOnly
  return {
    directComponents: [...new Set([...selected, ...directArticles])].sort(),
    wiredComponents,
  }
}

const getVersionMajor = (version: string) => {
  const major = /^(\d+)\./.exec(version)?.[1]

  return major === undefined ? undefined : Number(major)
}

/* create-payload-app 4 renamed --version to --payload-version. Both CLIs parse
 * arguments permissively, so the other major's flag is silently dropped: v4
 * would fall back to its default dist-tag and scaffold whatever that resolves
 * to, not the pinned version. A dist-tag names no major, so it gets both flags;
 * each CLI ignores the one it does not know, and the explicit -n wins over the
 * stray positionals that leaves behind. */
export const getCreatePayloadAppVersionArgs = (payloadVersion: string) => {
  const major = getVersionMajor(payloadVersion)

  if (major === undefined) {
    return ['--version', payloadVersion, '--payload-version', payloadVersion]
  }

  return major >= 4 ? ['--payload-version', payloadVersion] : ['--version', payloadVersion]
}

const payloadRepositoryUrl = 'https://github.com/payloadcms/payload.git'

const payloadTagExists = async (tag: string) =>
  runBoundedCommand({
    args: ['ls-remote', '--exit-code', '--tags', payloadRepositoryUrl, `refs/tags/${tag}`],
    captureOutput: true,
    command: 'git',
    cwd: repoRoot,
    timeoutMs: 60_000,
  }).then(
    () => true,
    () => false,
  )

/* create-payload-app 4 downloads its template from the payloadcms/payload main
 * branch rather than from the release it installs, so a pinned canary got a
 * newer template calling APIs its packages did not have yet. Pin the template
 * to the release's own tag when there is one. Not every prerelease is tagged
 * (4.0.0-canary.37 is the first canary that is), so an untagged version keeps
 * the CLI default, and v3 keeps the 3.x branch its CLI already uses. */
export const resolvePayloadTemplateRef = async (
  payloadVersion: string,
  tagExists: (tag: string) => Promise<boolean> = payloadTagExists,
) => {
  const major = getVersionMajor(payloadVersion)

  if (major === undefined || major < 4) {
    return undefined
  }

  const tag = `v${payloadVersion}`

  return (await tagExists(tag)) ? tag : undefined
}

export const getCreatePayloadAppArgs = ({
  dbConnectionString,
  payloadVersion = '3.88.0',
  projectName,
  template = 'website',
  templateRef,
}: CreatePayloadAppArgsInput) => {
  const args = [
    'dlx',
    `create-payload-app@${payloadVersion}`,
    '-n',
    projectName,
    '-t',
    template,
    '--db',
    dbConnectionString ? 'postgres' : 'sqlite',
  ]

  if (dbConnectionString) {
    args.push('--db-connection-string', dbConnectionString)
  } else {
    args.push('--db-accept-recommended')
  }

  args.push('--use-pnpm', '--no-agent', '--no-git')

  if (payloadVersion) {
    args.push(...getCreatePayloadAppVersionArgs(payloadVersion))
  }

  if (templateRef) {
    args.push('--branch', templateRef)
  }

  return args
}

export const resolveRegistryItemUrl = (registryUrl: string, itemName: string) => {
  if (registryUrl.includes('{name}')) {
    return registryUrl.replaceAll('{name}', itemName)
  }

  if (registryUrl.endsWith('/registry.json')) {
    return registryUrl.replace(/registry\.json$/, `${itemName}.json`)
  }

  if (registryUrl.endsWith('.json')) {
    const parsed = new URL(registryUrl)
    const lastSegment = parsed.pathname.split('/').at(-1)

    if (lastSegment !== `${itemName}.json`) {
      throw new Error(
        `Registry URL "${registryUrl}" points to a single JSON item. Use a URL template with "{name}" when installing multiple components.`,
      )
    }

    return registryUrl
  }

  return `${registryUrl.replace(/\/$/, '')}/${itemName}.json`
}

export const getDirectShadcnAddArgs = ({
  cwd,
  itemName,
  registryUrl,
}: DirectShadcnAddArgsInput) => [
  'dlx',
  'shadcn@latest',
  'add',
  resolveRegistryItemUrl(registryUrl, itemName),
  '--cwd',
  cwd,
  '--yes',
  '--overwrite',
]

const getRootPackage = async () =>
  JSON.parse(await readFile(rootPackagePath, 'utf8')) as {
    dependencies?: Record<string, string>
    devDependencies?: Record<string, string>
  }

const getLocalPayloadVersion = async () => {
  const pkg = await getRootPackage()
  return process.env.SMOKE_PAYLOAD_VERSION ?? pkg.dependencies?.payload ?? pkg.devDependencies?.payload ?? '3.88.0'
}

const exists = async (filePath: string) => {
  try {
    await access(filePath)
    return true
  } catch {
    return false
  }
}

const addButtonClientBoundary = async (targetPath: string) => {
  const buttonPath = path.join(targetPath, 'src', 'components', 'ui', 'button.tsx')

  if (!(await exists(buttonPath))) return false

  const source = await readFile(buttonPath, 'utf8')

  if (!source.includes("from '@radix-ui/react-slot'") || /^\s*(['"])use client\1;?/m.test(source)) {
    return false
  }

  // create-payload-app's website template currently leaves this shared button as a
  // Server Component. Radix Slot 1.3 evaluates a React context at import time, which
  // fails under the react-server condition before Next can collect page data.
  await writeFile(buttonPath, `'use client'\n\n${source}`)
  console.log(
    '[payload-components smoke] added the missing client boundary to the generated Payload button',
  )

  return true
}

const neverTypedThemeParameter = "(themeToSet: Theme & 'auto')"
const neverTypedThemeHandler = '<Select onValueChange={onThemeChange}'

const typeThemeSelectorHandler = async (targetPath: string) => {
  const selectorPath = path.join(targetPath, 'src', 'providers', 'Theme', 'ThemeSelector', 'index.tsx')

  if (!(await exists(selectorPath))) return false

  const source = await readFile(selectorPath, 'utf8')

  if (!source.includes(neverTypedThemeParameter) || !source.includes(neverTypedThemeHandler)) {
    return false
  }

  // The website template types the theme handler's parameter as `Theme & 'auto'`,
  // which is `never`. @radix-ui/react-select 2.4.0 declares onValueChange as a
  // function-typed property instead of a method, so TypeScript now checks the
  // handler strictly and the generated project fails `tsc --noEmit`. Widen the
  // parameter and narrow the Select's string where the handler is passed.
  await writeFile(
    selectorPath,
    source
      .replace(neverTypedThemeParameter, "(themeToSet: Theme | 'auto')")
      .replace(
        neverTypedThemeHandler,
        "<Select onValueChange={(value) => onThemeChange(value as Theme | 'auto')}",
      ),
  )
  console.log(
    '[payload-components smoke] typed the generated Payload theme selector for Radix Select 2.4',
  )

  return true
}

export const applyFreshPayloadTemplateCompatibility = async (targetPath: string) => {
  const addedButtonBoundary = await addButtonClientBoundary(targetPath)
  const typedThemeSelector = await typeThemeSelectorHandler(targetPath)

  return addedButtonBoundary || typedThemeSelector
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const runCommand = async ({ args, command, cwd, env, stage, stdin, timeoutMs }: CommandInput) => {
  console.log(`\n[payload-components smoke] ${stage}`)
  console.log(`[payload-components smoke] $ ${command} ${args.join(' ')}`)
  console.log(`[payload-components smoke] cwd=${cwd}`)

  await runBoundedCommand({
    args,
    command,
    cwd,
    env: {
      ...process.env,
      ...env,
    },
    stdin,
    timeoutMs,
  })
}

const killProcess = (child: ChildProcess) => terminateProcessTree(child)

const startProcess = ({
  args,
  command,
  cwd,
  env,
  stage,
}: Omit<CommandInput, 'stdin' | 'timeoutMs'>) => {
  console.log(`\n[payload-components smoke] ${stage}`)
  console.log(`[payload-components smoke] $ ${command} ${args.join(' ')}`)
  console.log(`[payload-components smoke] cwd=${cwd}`)

  return spawn(command, args, {
    cwd,
    detached: process.platform !== 'win32',
    env: {
      ...process.env,
      ...env,
    },
    stdio: 'inherit',
  })
}

const getFreePort = async () =>
  new Promise<number>((resolve, reject) => {
    const server = createServer()

    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()

      if (!address || typeof address === 'string') {
        server.close()
        reject(new Error('Unable to allocate a local port.'))
        return
      }

      const { port } = address
      server.close((error) => {
        if (error) {
          reject(error)
        } else {
          resolve(port)
        }
      })
    })
  })

export const getFreshServerArgs = (port: number) => [
  'start',
  '--hostname',
  '127.0.0.1',
  '--port',
  String(port),
]

const closeServer = (server: Server) =>
  new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error)
      } else {
        resolve()
      }
    })
  })

const sendStaticFile = async (serverRoot: string, requestUrl: string, response: ServerResponse) => {
  const parsedUrl = new URL(requestUrl, 'http://127.0.0.1')
  const relativePath = decodeURIComponent(parsedUrl.pathname.replace(/^\//, ''))
  const filePath = path.resolve(serverRoot, relativePath)

  if (!filePath.startsWith(serverRoot + path.sep)) {
    response.writeHead(403)
    response.end('Forbidden')
    return
  }

  try {
    const content = await readFile(filePath)
    response.writeHead(200, {
      'content-type': filePath.endsWith('.json')
        ? 'application/json; charset=utf-8'
        : 'application/octet-stream',
    })
    response.end(content)
  } catch {
    response.writeHead(404)
    response.end('Not found')
  }
}

const startStaticRegistryServer = async (): Promise<StaticRegistryServer> => {
  const serverRoot = path.join(repoRoot, 'public')
  const server = createServer((request, response) => {
    if (!request.url) {
      response.writeHead(400)
      response.end('Bad request')
      return
    }

    void sendStaticFile(serverRoot, request.url, response)
  })

  await new Promise<void>((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => resolve())
  })

  const address = server.address()

  if (!address || typeof address === 'string') {
    await closeServer(server)
    throw new Error('Unable to start the local registry server.')
  }

  return {
    close: () => closeServer(server),
    urlTemplate: `http://127.0.0.1:${address.port}/r/{name}.json`,
  }
}

export const scaffoldExternalShadcnTarget = async (targetPath: string) => {
  await mkdir(path.join(targetPath, 'src', 'app'), { recursive: true })
  await writeFile(
    path.join(targetPath, 'package.json'),
    `${JSON.stringify(
      {
        name: 'payload-components-public-registry-smoke',
        private: true,
        dependencies: {
          next: '^16.0.0',
          payload: '^3.0.0',
          react: '^19.0.0',
          'react-dom': '^19.0.0',
        },
      },
      null,
      2,
    )}\n`,
  )
  await writeFile(
    path.join(targetPath, 'components.json'),
    `${JSON.stringify(
      {
        $schema: 'https://ui.shadcn.com/schema.json',
        style: 'default',
        rsc: true,
        tsx: true,
        tailwind: {
          config: '',
          css: 'src/app/globals.css',
          baseColor: 'slate',
          cssVariables: true,
          prefix: '',
        },
        aliases: {
          components: '@/components',
          ui: '@/components/ui',
          utils: '@/utilities/ui',
        },
      },
      null,
      2,
    )}\n`,
  )
  await writeFile(
    path.join(targetPath, 'tsconfig.json'),
    `${JSON.stringify(
      { compilerOptions: { baseUrl: '.', paths: { '@/*': ['./src/*'] } } },
      null,
      2,
    )}\n`,
  )
  await writeFile(path.join(targetPath, 'pnpm-lock.yaml'), 'lockfileVersion: 9.0\n')
  await writeFile(path.join(targetPath, 'src', 'app', 'globals.css'), '@import "tailwindcss";\n')
}

const assertFilesDelivered = async (targetPath: string, manifests: ComponentManifest[]) => {
  for (const manifest of manifests) {
    for (const file of manifest.files) {
      if (!(await exists(path.join(targetPath, file)))) {
        throw new Error(
          `Direct shadcn smoke did not deliver ${file} for component "${manifest.name}".`,
        )
      }
    }
  }
}

const assertRegistryDependenciesDelivered = async ({
  componentName,
  registryUrl,
  targetPath,
}: {
  componentName: string
  registryUrl: string
  targetPath: string
}) => {
  const response = await fetch(resolveRegistryItemUrl(registryUrl, componentName))
  if (!response.ok) {
    throw new Error(`Unable to read the installed registry item for ${componentName}.`)
  }
  const item = (await response.json()) as {
    registryDependencies?: string[]
  }

  for (const dependency of item.registryDependencies ?? []) {
    const dependencyPath = path.join(targetPath, 'src', 'components', 'ui', `${dependency}.tsx`)

    if (!(await exists(dependencyPath))) {
      throw new Error(`Direct shadcn smoke did not deliver registry dependency "${dependency}".`)
    }
  }
}

const runDirectShadcnUrlSmoke = async ({
  components,
  manifests,
  registryUrl,
  stageLog,
  tempRoot,
  timeoutMs,
}: {
  components: string[]
  manifests: ComponentManifest[]
  registryUrl: string
  stageLog: string[]
  tempRoot: string
  timeoutMs: number
}) => {
  stageLog.push('direct-shadcn-url-smoke')

  const targetPath = path.join(tempRoot, 'direct-shadcn-target')
  await scaffoldExternalShadcnTarget(targetPath)

  for (const component of components) {
    await runCommand({
      args: getDirectShadcnAddArgs({
        cwd: targetPath,
        itemName: component,
        registryUrl,
      }),
      command: 'pnpm',
      cwd: repoRoot,
      stage: `direct shadcn URL install: ${component}`,
      timeoutMs,
    })
    await assertRegistryDependenciesDelivered({ componentName: component, registryUrl, targetPath })
  }

  await assertFilesDelivered(targetPath, manifests)

  return targetPath
}

const uploadFieldByArrayName: Record<string, string> = {
  avatars: 'avatar',
  integrations: 'logo',
  logos: 'logo',
  members: 'avatar',
}

const uploadFieldNames = new Set(['avatar', 'image', 'logo', 'poster', 'productImage', 'video'])

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isMissingUploadReference = (item: Record<string, unknown>, fieldName: string) =>
  typeof item[fieldName] === 'undefined' || item[fieldName] === null || item[fieldName] === ''

const valueNeedsSmokeMedia = (value: unknown, arrayName?: string): boolean => {
  if (Array.isArray(value)) {
    const uploadField = arrayName ? uploadFieldByArrayName[arrayName] : undefined

    return value.some(
      (item) =>
        (uploadField && isRecord(item) && isMissingUploadReference(item, uploadField)) ||
        valueNeedsSmokeMedia(item),
    )
  }

  if (!isRecord(value)) {
    return false
  }

  return Object.entries(value).some(
    ([key, nestedValue]) =>
      (uploadFieldNames.has(key) && isMissingUploadReference(value, key)) ||
      valueNeedsSmokeMedia(nestedValue, key),
  )
}

export const sampleContentNeedsSmokeMedia = (sampleContent: ComponentManifest['sampleContent']) =>
  valueNeedsSmokeMedia(sampleContent)

export const addSmokeUploadReferences = (
  value: unknown,
  mediaID: unknown,
  arrayName?: string,
): unknown => {
  if (Array.isArray(value)) {
    const uploadField = arrayName ? uploadFieldByArrayName[arrayName] : undefined

    return value.map((item) => {
      const hydratedItem = addSmokeUploadReferences(item, mediaID)

      if (!uploadField || !isRecord(hydratedItem)) return hydratedItem

      return {
        ...hydratedItem,
        [uploadField]: isMissingUploadReference(hydratedItem, uploadField)
          ? mediaID
          : hydratedItem[uploadField],
      }
    })
  }

  if (!isRecord(value)) return value

  return Object.fromEntries(
    Object.entries(value).map(([key, nestedValue]) => [
      key,
      uploadFieldNames.has(key) && isMissingUploadReference(value, key)
        ? mediaID
        : addSmokeUploadReferences(nestedValue, mediaID, key),
    ]),
  )
}

export const writeSeedScript = async (targetPath: string, manifests: ComponentManifest[]) => {
  const samples = (group: ComponentManifest[]) =>
    group.map((manifest) => ({
      ...manifest.sampleContent,
      id: `smoke-${manifest.name}`,
    }))
  const editor = manifests.filter((m) => m.installMode === 'editor-block')
  const layout = samples(manifests.filter((m) => m.installMode !== 'editor-block'))
  const needsSmokeMedia = manifests.some(
    (manifest) =>
      sampleContentNeedsSmokeMedia(manifest.sampleContent) ||
      ['image-gallery', 'before-after', 'file-download'].includes(manifest.name),
  )
  const needsSmokePost =
    editor.length > 0 || manifests.some((manifest) => manifest.name === 'collection-query')
  const scriptPath = path.join(targetPath, '.payload-components', 'smoke-seed.ts')

  await mkdir(path.dirname(scriptPath), {
    recursive: true,
  })

  await writeFile(
    scriptPath,
    `import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import 'dotenv/config'
import { getPayload } from 'payload'

const { default: config } = await import('../src/payload.config')

type SmokeSampleItem = Record<string, unknown>

const rawLayout = ${JSON.stringify(layout, null, 2)} satisfies SmokeSampleItem[]
const editorBlocks: SmokeSampleItem[] = ${JSON.stringify(samples(editor), null, 2)}
const needsSmokeMedia = ${JSON.stringify(needsSmokeMedia)}
const needsSmokePost = ${JSON.stringify(needsSmokePost)}

const uploadFieldByArrayName: Record<string, string> = {
  avatars: 'avatar',
  integrations: 'logo',
  logos: 'logo',
  members: 'avatar',
}

const uploadFieldNames = new Set(${JSON.stringify([...uploadFieldNames])})

const isSmokeSampleItem = (value: unknown): value is SmokeSampleItem =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isRecord = isSmokeSampleItem
const isMissingUploadReference = (item: SmokeSampleItem, fieldName: string) =>
  typeof item[fieldName] === 'undefined' || item[fieldName] === null || item[fieldName] === ''

const addSmokeUploadReferences = ${addSmokeUploadReferences.toString()}

const createSmokeMedia = async () => {
  const mediaPath = path.join(process.cwd(), '.payload-components', 'smoke-placeholder.svg')

  await mkdir(path.dirname(mediaPath), { recursive: true })
  await writeFile(
    mediaPath,
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="24" fill="#f4f4f5"/><path d="M27 52h42v8H27zM27 36h42v8H27z" fill="#18181b"/></svg>',
  )

  return payload.create({
    collection: 'media',
    data: {
      alt: 'Payload Components smoke placeholder',
    },
    filePath: mediaPath,
    overrideAccess: true,
  })
}

const payload = await getPayload({ config })
const slug = 'payload-components-smoke'
const smokeMedia = needsSmokeMedia ? await createSmokeMedia() : undefined
if (needsSmokePost) {
  await payload.delete({
    collection: 'posts',
    context: { disableRevalidate: true },
    overrideAccess: true,
    where: { slug: { equals: 'payload-components-smoke-post' } },
  }).catch(() => undefined)
  const smokePost = await payload.create({
    collection: 'posts',
    context: { disableRevalidate: true },
    data: {
      title: 'Payload Components smoke post',
      slug: 'payload-components-smoke-post',
      publishedAt: new Date().toISOString(),
      _status: 'published',
      content: {
        root: {
          type: 'root',
          children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Smoke content', version: 1 }], direction: null, format: '', indent: 0, version: 1 }],
          direction: null,
          format: '',
          indent: 0,
          version: 1,
        },
      },
    },
    overrideAccess: true,
  })
  if (editorBlocks.length) {
    const heading = { type: 'heading', tag: 'h2', children: [{ type: 'text', text: 'Editor examples', version: 1 }], direction: null, format: '', indent: 0, version: 1 }
    const children = [heading, ...editorBlocks.map((fields) => {
      if (fields.blockType === 'imageGallery') fields.images = (fields.images as SmokeSampleItem[]).map(row => ({ ...row, image: smokeMedia?.id }))
      if (fields.blockType === 'beforeAfter') fields.before = fields.after = smokeMedia?.id
      if (fields.blockType === 'fileDownload') fields.file = smokeMedia?.id
      if (fields.blockType === 'poll') fields.options = (fields.options as SmokeSampleItem[]).map((row, i) => ({ ...row, id: 'choice-' + i }))
      return { type: 'block', version: 2, fields, format: '' }
    })]
    if (editorBlocks.some(block => block.blockType === 'articleSeries')) {
      const other = await payload.create({
        collection: 'posts', context: { disableRevalidate: true },
        data: { title: 'Previous smoke post', slug: 'previous-' + smokePost.id, _status: 'published', content: smokePost.content },
        overrideAccess: true,
      })
      for (const block of editorBlocks) if (block.blockType === 'articleSeries') block.posts = [other.id, smokePost.id]
    }
    await payload.update({
      collection: 'posts', id: smokePost.id, context: { disableRevalidate: true },
      data: { _status: 'published', content: { root: { ...smokePost.content.root, children } } },
      overrideAccess: true,
    })
  }
}
const layout = smokeMedia
  ? rawLayout.map((block) => addSmokeUploadReferences(block, smokeMedia.id))
  : rawLayout

if (layout.length) {
  await payload.delete({
    collection: 'pages',
    context: {
      disableRevalidate: true,
    },
    overrideAccess: true,
    where: {
      slug: {
        equals: slug,
      },
    },
  }).catch(() => undefined)

  await payload.create({
    collection: 'pages',
    context: {
      disableRevalidate: true,
    },
    data: {
      title: 'Payload Component Smoke',
      slug,
      layout,
      _status: 'published',
    },
    overrideAccess: true,
  })
}

// Payload keeps its database adapter alive after initialization. This script is a
// one-shot fixture command, so terminate explicitly once every write has completed.
if (editorBlocks.length) console.log('Seeded /posts/payload-components-smoke-post')
if (layout.length) console.log('Seeded /payload-components-smoke')
process.exit(0)
`,
  )

  return scriptPath
}

const waitForRoute = async (routeUrl: string, timeoutMs: number) => {
  const deadline = Date.now() + timeoutMs
  let lastError: unknown

  while (Date.now() < deadline) {
    try {
      const response = await fetch(routeUrl, {
        redirect: 'follow',
      })

      if (response.ok) {
        return
      }

      lastError = new Error(`Received HTTP ${response.status} from ${routeUrl}.`)
    } catch (error) {
      lastError = error
    }

    await sleep(1000)
  }

  throw new Error(`Timed out waiting for ${routeUrl}. Last error: ${String(lastError)}`)
}

const assertRouteRendersWithPlaywright = async ({
  manifests,
  routeUrl,
  timeoutMs,
}: {
  manifests: ComponentManifest[]
  routeUrl: string
  timeoutMs: number
}) => {
  const browser = await chromium.launch()

  try {
    const page = await browser.newPage()
    await page.goto(routeUrl, {
      timeout: timeoutMs,
      waitUntil: 'networkidle',
    })

    for (const manifest of manifests) {
      await page.locator(`#block-smoke-${manifest.name}`).waitFor({
        timeout: Math.min(timeoutMs, 60_000),
      })
    }
    // A mounted section can still be missing its Tailwind rules. Measure the
    // installed block in the production app, independently of catalog styles.
    if (manifests.some((manifest) => manifest.name === 'hero-basic')) {
      const hero = page.locator('#block-smoke-hero-basic')
      for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 844 })
        const metrics = await hero.evaluate((section) => {
          const frame = section.querySelector<HTMLElement>('.rounded-frame')!
          const title = getComputedStyle(section.querySelector('h2')!)
          return {
            brand: getComputedStyle(frame).getPropertyValue('--brand').trim(),
            overflow: frame.scrollWidth - frame.clientWidth,
            radius: parseFloat(getComputedStyle(frame).borderTopLeftRadius),
            tracking: parseFloat(title.letterSpacing) / parseFloat(title.fontSize),
          }
        })
        expect(metrics.brand).not.toBe('')
        expect(metrics.overflow).toBeLessThanOrEqual(1)
        expect(metrics.radius).toBeGreaterThan(0)
        expect(metrics.tracking).toBeCloseTo(-0.06, 3)
      }
    }
    if (manifests.some((manifest) => manifest.name === 'poll')) {
      // Exercise the installed endpoint and database, not just server-rendered markup.
      const poll = page.locator('#block-smoke-poll')
      const radio = poll.getByRole('radio').first()
      await radio.check()
      const button = poll.getByRole('button')
      const saved = page.waitForResponse('**/api/poll-votes/ballot')
      await button.press('Enter')
      const response = await saved
      expect(response.ok()).toBe(true)
      const result = await response.json()
      expect(result.choice).toBe(await radio.getAttribute('value'))
      await expect(button).toHaveText('Refresh results')
      await expect(button).toBeFocused()
      // Same browser cookie, different answer: the first vote must win.
      const repeat = await page.request.post(response.url(), {
        data: { ...response.request().postDataJSON(), optionID: await poll.getByRole('radio').nth(1).getAttribute('value') },
        headers: { Origin: new URL(routeUrl).origin },
      })
      expect(repeat.ok()).toBe(true)
      expect(await repeat.json()).toEqual(result)
      await page.reload()
      await expect(button).toHaveText('Refresh results')
      await expect(radio).toBeChecked()
    }
  } finally {
    await browser.close()
  }
}

const packLocalPackage = async (tempRoot: string, timeoutMs: number) => {
  await runCommand({
    args: ['pack', '--pack-destination', tempRoot],
    command: 'pnpm',
    cwd: repoRoot,
    stage: 'pack local payload-components tarball',
    timeoutMs,
  })

  const entries = await readdir(tempRoot)
  const tarball = entries.find((entry) => entry.endsWith('.tgz'))

  if (!tarball) {
    throw new Error('pnpm pack did not produce a .tgz tarball.')
  }

  return path.join(tempRoot, tarball)
}

/* Blocks chosen to exercise every consumer primitive the base bundle supplies:
 * hero-basic pulls in cn + CMSLink + linkGroup, and content-image-lead adds
 * Media. A block that only used cn would let three of the four ship unproven.
 *
 * This is also the one scenario on Base UI, shadcn's default library since July
 * 2026 (the website template still pins the older Radix style). So the rest of
 * the list covers every shadcn component the registry installs (badge, card,
 * button, input, textarea) plus the expandable rows, which broke there once. */
export const BARE_SMOKE_COMPONENTS = [
  'hero-basic',
  'content-image-lead',
  'faq-accordion',
  'faq-card',
  'faq-grouped',
  'faq-icons',
  'faq-split',
  'feature-accordion',
  'call-to-action-signup',
  'contact-routing-form',
] as const

/* Blocks import their generated types from @/payload-types, which only exists
 * after `generate:types` runs against a config that has the Pages collection —
 * i.e. after the base bundle is installed. */
const runBarePayloadBaseBundleSmoke = async ({
  dbConnectionString,
  stageLog,
  tarballPath,
  tempRoot,
  timeoutMs,
}: {
  dbConnectionString?: string
  stageLog: string[]
  tarballPath: string
  tempRoot: string
  timeoutMs: number
}) => {
  stageLog.push('bare-payload-base-bundle-smoke')

  const payloadVersion = await getLocalPayloadVersion()
  const templateRef = await resolvePayloadTemplateRef(payloadVersion)
  const projectName = 'payload-components-bare-target'
  const targetPath = path.join(tempRoot, projectName)
  const normalizedDbConnectionString = normalizeSmokeDatabaseConnectionString(dbConnectionString)

  await runCommand({
    args: getCreatePayloadAppArgs({
      dbConnectionString: normalizedDbConnectionString,
      payloadVersion,
      projectName,
      template: 'blank',
      templateRef,
    }),
    command: 'pnpm',
    cwd: tempRoot,
    stage: 'create bare Payload project',
    timeoutMs,
  })

  /* Assert the starting point really is bare. If create-payload-app ever starts
     shipping these, this scenario would silently stop proving anything. */
  for (const projectPath of ['src/blocks/RenderBlocks.tsx', 'src/collections/Pages/index.ts']) {
    const present = await access(path.join(targetPath, projectPath)).then(
      () => true,
      () => false,
    )

    if (present) {
      throw new Error(
        `Bare smoke expected a blank project, but "${projectPath}" already exists — this scenario would no longer prove the base bundle is what makes the project installable.`,
      )
    }
  }

  await runCommand({
    args: ['add', tarballPath],
    command: 'pnpm',
    cwd: targetPath,
    stage: 'install packed payload-components tarball into bare project',
    timeoutMs,
  })

  /* The blank Payload template ships no Tailwind, and shadcn init refuses without
     it. Every installed block is Tailwind-classed, so this is a genuine
     prerequisite of the registry rather than a quirk of this scenario — the
     website template simply hides it by shipping Tailwind already. Set it up the
     way the docs tell a user to, then continue. */
  await runCommand({
    args: ['add', 'tailwindcss', '@tailwindcss/postcss', 'postcss'],
    command: 'pnpm',
    cwd: targetPath,
    stage: 'install Tailwind in bare project',
    timeoutMs,
  })
  await writeFile(
    path.join(targetPath, 'postcss.config.mjs'),
    `const config = {\n  plugins: {\n    '@tailwindcss/postcss': {},\n  },\n}\n\nexport default config\n`,
    'utf8',
  )

  const bareStylesPath = path.join(targetPath, 'src', 'app', '(frontend)', 'styles.css')
  const bareStyles = await readFile(bareStylesPath, 'utf8').catch(() => '')

  if (!bareStyles.includes("@import 'tailwindcss'")) {
    await writeFile(bareStylesPath, `@import 'tailwindcss';\n\n${bareStyles}`, 'utf8')
  }

  /* shadcn init is interactive about its base and preset, so the scenario runs
     it non-interactively here. `payload-components init --scaffold` then skips
     that step (components.json already exists) and does the part under test. */
  await runCommand({
    /* --yes alone still leaves the preset prompt, which a non-interactive shell
       cannot answer; --preset is what makes this actually unattended. */
    args: [
      'dlx',
      shadcnCliPackage,
      'init',
      '--cwd',
      targetPath,
      '--yes',
      '--base',
      'base',
      '--preset',
      'nova',
    ],
    command: 'pnpm',
    cwd: targetPath,
    stage: 'initialize shadcn in bare project',
    timeoutMs,
  })

  await runCommand({
    args: ['exec', 'payload-components', 'init', '--scaffold'],
    command: 'pnpm',
    cwd: targetPath,
    stage: 'payload-components init --scaffold in bare project',
    timeoutMs,
  })

  for (const projectPath of BASE_BUNDLE_FILES) {
    await access(path.join(targetPath, projectPath)).catch(() => {
      throw new Error(`Base bundle did not create "${projectPath}" in the bare project.`)
    })
  }

  for (const component of BARE_SMOKE_COMPONENTS) {
    await runCommand({
      args: ['exec', 'payload-components', 'add', component],
      command: 'pnpm',
      cwd: targetPath,
      stage: `payload-components add ${component} in bare project`,
      timeoutMs,
    })
  }

  /* The whole point of this scenario: the copied target code, the installed
     blocks, and the generated types all have to typecheck together. That is what
     cannot be proven inside this repository, where payload-components/source is
     excluded from tsc and there is no payload dependency. */
  await runCommand({
    args: ['exec', 'tsc', '--noEmit'],
    command: 'pnpm',
    cwd: targetPath,
    stage: 'typecheck bare project with the base bundle and installed blocks',
    timeoutMs,
  })

  return { targetPath }
}

const runFreshPayloadRepoSmoke = async ({
  dbConnectionString,
  components,
  manifests,
  stageLog,
  tarballPath,
  tempRoot,
  timeoutMs,
}: {
  dbConnectionString?: string
  components: string[]
  manifests: ComponentManifest[]
  stageLog: string[]
  tarballPath: string
  tempRoot: string
  timeoutMs: number
}) => {
  stageLog.push('fresh-payload-repo-smoke')

  const payloadVersion = await getLocalPayloadVersion()
  const templateRef = await resolvePayloadTemplateRef(payloadVersion)
  const projectName = 'payload-components-smoke-target'
  const targetPath = path.join(tempRoot, projectName)
  const normalizedDbConnectionString = normalizeSmokeDatabaseConnectionString(dbConnectionString)
  const databaseUrl = normalizedDbConnectionString ?? `file:./${projectName}.db`

  await runCommand({
    args: getCreatePayloadAppArgs({
      dbConnectionString: normalizedDbConnectionString,
      payloadVersion,
      projectName,
      templateRef,
    }),
    command: 'pnpm',
    cwd: tempRoot,
    stage: 'create fresh Payload website project',
    timeoutMs,
  })

  await applyFreshPayloadTemplateCompatibility(targetPath)

  await runCommand({
    args: ['add', tarballPath],
    command: 'pnpm',
    cwd: targetPath,
    stage: 'install packed payload-components tarball into fresh project',
    timeoutMs,
  })

  for (const component of components) {
    await runCommand({
      args: ['exec', 'payload-components', 'add', component],
      command: 'pnpm',
      cwd: targetPath,
      stage: `payload-components add ${component} in fresh project`,
      timeoutMs,
    })
  }

  await runCommand({
    args: ['exec', 'payload-components', 'theme'],
    command: 'pnpm',
    cwd: targetPath,
    stage: 'install portable Tailwind defaults in fresh project',
    timeoutMs,
  })

  const pageBlocks = manifests.filter((m) => m.installMode !== 'editor-block')
  const editorBlocks = manifests.filter((m) => m.installMode === 'editor-block')
  const demoManifest = pageBlocks[0]

  if (demoManifest)
    await runCommand({
      args: ['exec', 'payload-components', 'seed', demoManifest.name],
      command: 'pnpm',
      cwd: targetPath,
      stage: `payload-components seed ${demoManifest.name} in fresh project`,
      timeoutMs,
    })

  await runCommand({
    args: ['generate:types'],
    command: 'pnpm',
    cwd: targetPath,
    stage: 'fresh project generate:types',
    timeoutMs,
  })
  await runCommand({
    args: ['generate:importmap'],
    command: 'pnpm',
    cwd: targetPath,
    stage: 'fresh project generate:importmap',
    timeoutMs,
  })
  await runCommand({
    args: ['exec', 'tsc', '--noEmit'],
    command: 'pnpm',
    cwd: targetPath,
    stage: 'fresh project TypeScript',
    timeoutMs,
  })

  if (demoManifest)
    await runCommand({
      args: ['exec', 'payload', 'run', `payload-components/seed-${demoManifest.name}.ts`],
      command: 'pnpm',
      cwd: targetPath,
      env: smokeEnvForTarget({
        databaseUrl,
        serverUrl: 'http://127.0.0.1:3000',
      }),
      stage: `run generated demo seed for ${demoManifest.name}`,
      timeoutMs,
    })

  await writeSeedScript(targetPath, manifests)
  await runCommand({
    args: ['exec', 'tsx', '.payload-components/smoke-seed.ts'],
    command: 'pnpm',
    cwd: targetPath,
    env: smokeEnvForTarget({
      databaseUrl,
      serverUrl: 'http://127.0.0.1:3000',
    }),
    stage: 'seed fresh project sample content',
    timeoutMs,
  })

  await runCommand({
    args: ['build'],
    command: 'pnpm',
    cwd: targetPath,
    stage: 'fresh project build',
    timeoutMs,
  })

  const port = await getFreePort()
  const pageUrl = `http://127.0.0.1:${port}/payload-components-smoke`
  const postUrl = `http://127.0.0.1:${port}/posts/payload-components-smoke-post`
  const productionServer = startProcess({
    args: getFreshServerArgs(port),
    command: 'pnpm',
    cwd: targetPath,
    env: smokeEnvForTarget({
      databaseUrl,
      serverUrl: `http://127.0.0.1:${port}`,
    }),
    stage: 'start fresh project production server',
  })

  try {
    for (const [routeUrl, group] of [
      [pageUrl, pageBlocks],
      [postUrl, editorBlocks],
    ] as const) {
      if (!group.length) continue
      await waitForRoute(routeUrl, timeoutMs)
      await assertRouteRendersWithPlaywright({ manifests: group, routeUrl, timeoutMs })
    }
  } finally {
    await killProcess(productionServer)
  }

  return {
    routeUrl: demoManifest ? pageUrl : postUrl,
    targetPath,
  }
}

export const normalizeSmokeDatabaseConnectionString = (value?: string) => value?.trim() || undefined

export const smokeEnvForTarget = ({
  databaseUrl,
  serverUrl,
}: {
  databaseUrl: string
  serverUrl: string
}): Partial<NodeJS.ProcessEnv> => ({
  CRON_SECRET: process.env.CRON_SECRET ?? 'payload-components-smoke-cron-secret',
  DATABASE_URL: databaseUrl,
  NEXT_PUBLIC_SERVER_URL: serverUrl,
  PAYLOAD_SECRET: process.env.PAYLOAD_SECRET ?? 'payload-components-smoke-secret',
  PREVIEW_SECRET: process.env.PREVIEW_SECRET ?? 'payload-components-smoke-preview-secret',
})

const writeSummary = async (summary: SmokeSummary) => {
  await writeFile(
    path.join(summary.tempRoot, 'smoke-summary.json'),
    JSON.stringify(summary, null, 2),
  )
  console.log('\n[payload-components smoke] summary')
  console.log(JSON.stringify(summary, null, 2))
}

export const runSmoke = async (options: SmokeOptions) => {
  const tempRoot = await mkdtemp(path.join(tmpdir(), 'payload-components-fresh-smoke-'))
  const summary: SmokeSummary = {
    registryUrl: options.registryUrl ?? '',
    stageLog: [],
    tempRoot,
  }
  let registryServer: StaticRegistryServer | undefined
  let success = false

  try {
    const { directComponents, wiredComponents: components } =
      await resolveSmokeInstallGroups(options)
    const manifests = await Promise.all(components.map((component) => loadManifest(component)))
    const directManifests = await Promise.all(
      directComponents.map((component) => loadManifest(component)),
    )

    summary.stageLog.push('registry-build-and-check')
    await runCommand({
      args: ['registry:build'],
      command: 'pnpm',
      cwd: repoRoot,
      stage: 'build public registry artifacts',
      timeoutMs: options.timeoutMs,
    })
    await runCommand({
      args: ['registry:check'],
      command: 'pnpm',
      cwd: repoRoot,
      stage: 'check public registry artifacts',
      timeoutMs: options.timeoutMs,
    })
    const tarballPath = await packLocalPackage(tempRoot, options.timeoutMs)

    if (!options.registryUrl) {
      registryServer = await startStaticRegistryServer()
      summary.registryUrl = registryServer.urlTemplate
    } else {
      summary.registryUrl = options.registryUrl
    }

    if (options.scenario !== 'bare') {
      summary.directTargetPath = await runDirectShadcnUrlSmoke({
        components: directComponents,
        manifests: directManifests,
        registryUrl: summary.registryUrl,
        stageLog: summary.stageLog,
        tempRoot,
        timeoutMs: options.timeoutMs,
      })

      if (components.length > 0) {
        const freshResult = await runFreshPayloadRepoSmoke({
          dbConnectionString: process.env.POSTGRES_URL,
          components,
          manifests,
          stageLog: summary.stageLog,
          tarballPath,
          tempRoot,
          timeoutMs: options.timeoutMs,
        })

        summary.routeUrl = freshResult.routeUrl
        summary.targetPath = freshResult.targetPath
      }
    }

    if (options.scenario !== 'website') {
      const bareResult = await runBarePayloadBaseBundleSmoke({
        dbConnectionString: process.env.POSTGRES_URL,
        stageLog: summary.stageLog,
        tarballPath,
        tempRoot,
        timeoutMs: options.timeoutMs,
      })

      summary.bareTargetPath = bareResult.targetPath
    }

    success = true
    await writeSummary(summary)
  } catch (error) {
    summary.failureStage = summary.stageLog.at(-1) ?? 'startup'
    await writeSummary(summary)
    console.error(error)
    throw error
  } finally {
    if (registryServer) {
      await registryServer.close()
    }

    if (success && !options.keepTemp) {
      await rm(tempRoot, {
        force: true,
        recursive: true,
      })
    } else {
      console.log(`[payload-components smoke] temp preserved at ${tempRoot}`)
    }
  }
}

const isMain = () =>
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMain()) {
  runSmoke(parseSmokeArgs(process.argv.slice(2))).catch(() => {
    process.exitCode = 1
  })
}
