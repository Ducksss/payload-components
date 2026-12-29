import { execFile } from 'node:child_process'
import { access, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

import { afterEach, describe, expect, it } from 'vitest'

import { loadManifest } from '../../tools/payload-components/manifest'
import {
  writeSeedBatch,
  writeSeedScript,
  type SeedTarget,
} from '../../tools/payload-components/seed/seed-script'
import {
  buildTemplateSeedTarget,
  prepareTemplateSeedPages,
  selectedTemplateRunnerPath,
  templateRunnerPath,
} from '../../tools/payload-components/seed/template-seed'
import { loadTemplateManifest, selectTemplatePages } from '../../tools/payload-components/templates'
import type { ComponentManifest } from '../../tools/payload-components/types'

type StubCall = {
  collection: 'media' | 'pages'
  context?: { disableRevalidate?: boolean }
  data?: Record<string, unknown>
  draft?: boolean
  filePath?: string
  id?: number | string
  method: 'create' | 'delete' | 'find' | 'update'
  overrideAccess?: boolean
  overrideLock?: boolean
}

type StubDocument = Record<string, unknown> & { id: number | string }

type StubState = {
  calls: StubCall[]
  media: StubDocument[]
  nextID: number
  pages: StubDocument[]
}

type OwnershipState = {
  component: string
  manifestVersion: string
  mediaId: number | string | null
  mediaOperationToken: string | null
  pageId: number | string | null
  pageOperationToken: string | null
  token: string
  version: 1
}

const execFileAsync = promisify(execFile)
const repoRoot = process.cwd()
const tsxCli = path.join(repoRoot, 'node_modules', 'tsx', 'dist', 'cli.mjs')
const runtimeTarget: SeedTarget = {
  configFileRelPath: path.join('src', 'payload.config.ts'),
  marker: 'payload-components:demo:logo-cloud-grid',
  ownershipStateRelPath: path.join('.payload-components', 'demo-state', 'logo-cloud-grid.json'),
  scriptRelPath: path.join('payload-components', 'seed-logo-cloud-grid.ts'),
  slug: 'payload-components-demo-logo-cloud-grid',
  title: 'Payload Components demo — Logo Cloud Grid',
}

const emptyState = (): StubState => ({ calls: [], media: [], nextID: 1, pages: [] })

const stubPayloadModule = `import { readFile, writeFile } from 'node:fs/promises'

const statePath = process.env.PAYLOAD_STUB_STATE

if (!statePath) throw new Error('PAYLOAD_STUB_STATE is required')

const load = async () => JSON.parse(await readFile(statePath, 'utf8'))
const save = async (state) => writeFile(statePath, JSON.stringify(state, null, 2) + '\\n')
const clone = (value) => JSON.parse(JSON.stringify(value))

export const getPayload = async ({ config }) => ({
  config,
  find: async (options) => {
    const state = await load()
    state.calls.push(clone({ method: 'find', ...options }))
    await save(state)
    const documents = options.collection === 'pages' ? state.pages : state.media
    const field = options.collection === 'media' ? 'alt' : options.where.id ? 'id' : 'slug'
    const expected = options.where[field].equals
    return { docs: documents.filter((document) => document[field] === expected) }
  },
  create: async (options) => {
    const state = await load()
    state.calls.push(clone({ method: 'create', ...options }))
    await save(state)
    if (options.collection === 'media' && process.env.PAYLOAD_STUB_FAIL_MEDIA_WRITE === '1') {
      throw new Error('injected media write failure')
    }
    if (options.collection === 'pages' && (
      process.env.PAYLOAD_STUB_FAIL_PAGE_WRITE === '1' ||
      options.data.slug === process.env.PAYLOAD_STUB_FAIL_SLUG
    )) {
      throw new Error('injected page write failure')
    }
    if (options.filePath) await accessFile(options.filePath)
    const document = { id: state.nextID++, ...clone(options.data) }
    state[options.collection].push(document)
    await save(state)
    return document
  },
  update: async (options) => {
    const state = await load()
    state.calls.push(clone({ method: 'update', ...options }))
    await save(state)
    if (process.env.PAYLOAD_STUB_FAIL_PAGE_WRITE === '1') {
      throw new Error('injected page write failure')
    }
    const index = state.pages.findIndex((page) => page.id === options.id)
    if (index === -1) throw new Error('missing page')
    state.pages[index] = { ...state.pages[index], ...clone(options.data) }
    await save(state)
    return state.pages[index]
  },
  delete: async (options) => {
    const state = await load()
    state.calls.push(clone({ method: 'delete', ...options }))
    const key = options.collection === 'pages' ? 'pages' : 'media'
    state[key] = state[key].filter((document) => document.id !== options.id)
    await save(state)
  },
})

const accessFile = async (filePath) => {
  const { access } = await import('node:fs/promises')
  await access(filePath)
}
`

const createRuntimeFixture = async ({
  drafts = true,
  emptyUploadReference = false,
  manifestName = 'logo-cloud-grid',
  state = emptyState(),
}: {
  drafts?: boolean
  emptyUploadReference?: boolean
  manifestName?: string
  state?: StubState
} = {}) => {
  const fixtureDir = await mkdtemp(path.join(os.tmpdir(), 'payload-components-seed-runtime-'))
  const statePath = path.join(fixtureDir, 'payload-stub-state.json')
  const packageDir = path.join(fixtureDir, 'node_modules', 'payload')
  const configPath = path.join(fixtureDir, 'src', 'payload.config.ts')

  await Promise.all([
    mkdir(packageDir, { recursive: true }),
    mkdir(path.dirname(configPath), { recursive: true }),
  ])
  await Promise.all([
    writeFile(
      path.join(fixtureDir, 'package.json'),
      `${JSON.stringify({ private: true, type: 'module' }, null, 2)}\n`,
      'utf8',
    ),
    writeFile(
      path.join(packageDir, 'package.json'),
      `${JSON.stringify({ name: 'payload', type: 'module', exports: './index.js' }, null, 2)}\n`,
      'utf8',
    ),
    writeFile(path.join(packageDir, 'index.js'), stubPayloadModule, 'utf8'),
    writeFile(
      configPath,
      `export default { collections: [{ slug: 'pages', versions: { drafts: ${drafts} } }] }\n`,
      'utf8',
    ),
    writeFile(statePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8'),
  ])

  const loadedManifest = await loadManifest(manifestName)
  const manifest: ComponentManifest = emptyUploadReference
    ? {
        ...loadedManifest,
        sampleContent: {
          ...loadedManifest.sampleContent,
          logos: (loadedManifest.sampleContent.logos as Array<Record<string, unknown>>).map(
            (logo, index) => (index === 0 ? { ...logo, logo: '' } : logo),
          ),
        },
      }
    : loadedManifest
  const target = {
    ...runtimeTarget,
    marker: `payload-components:demo:${manifest.name}`,
    ownershipStateRelPath: path.join('.payload-components', 'demo-state', `${manifest.name}.json`),
    scriptRelPath: path.join('payload-components', `seed-${manifest.name}.ts`),
    slug: `payload-components-demo-${manifest.name}`,
    title: `Payload Components demo — ${manifest.title}`,
  }
  const scriptPath = await writeSeedScript(fixtureDir, [manifest], target)
  const ownershipStatePath = path.join(fixtureDir, target.ownershipStateRelPath)

  return { fixtureDir, ownershipStatePath, scriptPath, statePath, target }
}

/* The template variant: several manifests on one page, and an ownership identity
   that is the template page rather than the first block. */
const createTemplateRuntimeFixture = async ({
  componentNames,
  pageKey = 'home',
  templateSlug = 'demo-template',
}: {
  componentNames: string[]
  pageKey?: string
  templateSlug?: string
}) => {
  const fixture = await createRuntimeFixture({ manifestName: componentNames[0] })
  const manifests = await Promise.all(componentNames.map((name) => loadManifest(name)))
  const identity = `${templateSlug}-${pageKey}`
  const target = {
    ...runtimeTarget,
    marker: `payload-components:demo:template:${identity}`,
    ownership: { id: `template:${templateSlug}:${pageKey}`, version: '3.0.0' },
    ownershipStateRelPath: path.join(
      '.payload-components',
      'demo-state',
      `template-${identity}.json`,
    ),
    scriptRelPath: path.join('payload-components', `seed-template-${identity}.ts`),
    slug: `payload-components-demo-${identity}`,
    title: `Demo Template — ${pageKey}`,
  }
  const scriptPath = await writeSeedScript(fixture.fixtureDir, manifests, target)

  return {
    ...fixture,
    ownershipStatePath: path.join(fixture.fixtureDir, target.ownershipStateRelPath),
    scriptPath,
    target,
  }
}

const templateRunnerFixture = async (drafts = true) => {
  const fixture = await createRuntimeFixture({ drafts, manifestName: 'hero-basic' })
  const template = await loadTemplateManifest('music-artist')
  const pages = await Promise.all(
    template.pages.map(async (page) => ({
      manifests: await Promise.all(page.components.map((name) => loadManifest(name))),
      target: buildTemplateSeedTarget({
        configFileRelPath: fixture.target.configFileRelPath,
        page,
        template,
      }),
    })),
  )
  const runner = templateRunnerPath(template.slug)
  await writeSeedBatch(fixture.fixtureDir, runner, pages)

  return { ...fixture, pages, runner: path.join(fixture.fixtureDir, runner) }
}

const runScript = (
  scriptPath: string,
  statePath: string,
  extraEnv: Partial<NodeJS.ProcessEnv> = {},
) =>
  execFileAsync(process.execPath, [tsxCli, scriptPath], {
    cwd: path.dirname(path.dirname(scriptPath)),
    env: { ...process.env, ...extraEnv, PAYLOAD_STUB_STATE: statePath },
    maxBuffer: 10_000_000,
    timeout: 20_000,
  })

const readState = async (statePath: string) =>
  JSON.parse(await readFile(statePath, 'utf8')) as StubState

const readOwnershipState = async (statePath: string) =>
  JSON.parse(await readFile(statePath, 'utf8')) as OwnershipState

describe('generated demo seed runtime', () => {
  const tempDirs: string[] = []

  afterEach(async () => {
    await Promise.all(tempDirs.map((tempDir) => rm(tempDir, { force: true, recursive: true })))
    tempDirs.length = 0
  })

  it('refuses drafts-disabled Pages before querying or mutating content', async () => {
    const fixture = await createRuntimeFixture({ drafts: false, manifestName: 'hero-basic' })
    tempDirs.push(fixture.fixtureDir)

    await expect(runScript(fixture.scriptPath, fixture.statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('requires drafts to be enabled'),
    })

    expect(await readState(fixture.statePath)).toEqual(emptyState())
  })

  it('creates a draft once and updates the exact owned Page in place on rerun', async () => {
    const fixture = await createRuntimeFixture({ manifestName: 'hero-basic' })
    tempDirs.push(fixture.fixtureDir)

    await runScript(fixture.scriptPath, fixture.statePath)
    await runScript(fixture.scriptPath, fixture.statePath)

    const state = await readState(fixture.statePath)
    const pageWrites = state.calls.filter(
      (call) => call.collection === 'pages' && ['create', 'update'].includes(call.method),
    )

    expect(pageWrites.map((call) => call.method)).toEqual(['create', 'update'])
    expect(pageWrites).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          context: { disableRevalidate: true },
          draft: true,
          overrideAccess: true,
        }),
        expect.objectContaining({
          method: 'update',
          overrideLock: false,
        }),
      ]),
    )
    expect(
      state.calls.some((call) => call.collection === 'pages' && call.method === 'delete'),
    ).toBe(false)
    expect(state.pages).toHaveLength(1)
    expect(state.pages[0]).toMatchObject({
      _status: 'draft',
      slug: fixture.target.slug,
      title: fixture.target.title,
    })
    expect((state.pages[0].layout as Array<Record<string, unknown>>)[0]).toMatchObject({
      id: `${fixture.target.marker}:${(await readOwnershipState(fixture.ownershipStatePath)).token}:${
        (await readOwnershipState(fixture.ownershipStatePath)).pageOperationToken
      }`,
    })
    expect(await readOwnershipState(fixture.ownershipStatePath)).toMatchObject({
      pageId: state.pages[0].id,
    })
  })

  it('refuses a forged same-slug Page even when its public marker fields look owned', async () => {
    const state = emptyState()
    state.pages.push({
      id: 40,
      layout: [{ blockType: 'logoCloudGrid', id: 'payload-components:demo:logo-cloud-grid' }],
      slug: runtimeTarget.slug,
      title: runtimeTarget.title,
    })
    const fixture = await createRuntimeFixture({ state })
    tempDirs.push(fixture.fixtureDir)

    await expect(runScript(fixture.scriptPath, fixture.statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('has no matching local ownership record'),
    })

    const result = await readState(fixture.statePath)
    expect(result.pages).toEqual(state.pages)
    expect(
      result.calls.filter((call) => ['create', 'delete', 'update'].includes(call.method)),
    ).toEqual([])
  })

  it('refuses marker-like media collisions without deleting or reusing them', async () => {
    const state = emptyState()
    const fixture = await createRuntimeFixture({ state })
    tempDirs.push(fixture.fixtureDir)
    const ownershipState = await readOwnershipState(fixture.ownershipStatePath)
    ownershipState.mediaOperationToken = '11111111-1111-4111-8111-111111111111'
    await writeFile(
      fixture.ownershipStatePath,
      `${JSON.stringify(ownershipState, null, 2)}\n`,
      'utf8',
    )
    const alt =
      `Payload Components generated demo media [` +
      `payload-components:demo:logo-cloud-grid:media:${ownershipState.token}:` +
      `${ownershipState.mediaOperationToken}]`
    state.media.push({ alt, id: 10 }, { alt, id: 11 })
    await writeFile(fixture.statePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8')

    await expect(runScript(fixture.scriptPath, fixture.statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('does not match its private ownership record'),
    })

    const result = await readState(fixture.statePath)
    expect(result.media).toEqual(state.media)
    expect(
      result.calls.some((call) => call.collection === 'media' && call.method === 'create'),
    ).toBe(false)
    expect(result.calls.some((call) => call.method === 'delete')).toBe(false)
    expect(result.pages).toEqual([])
  })

  it('journals a Media operation token before attempting the create', async () => {
    const fixture = await createRuntimeFixture()
    tempDirs.push(fixture.fixtureDir)

    await expect(
      runScript(fixture.scriptPath, fixture.statePath, {
        PAYLOAD_STUB_FAIL_MEDIA_WRITE: '1',
      }),
    ).rejects.toMatchObject({ stderr: expect.stringContaining('injected media write failure') })

    expect(await readOwnershipState(fixture.ownershipStatePath)).toMatchObject({
      mediaId: null,
      mediaOperationToken: expect.stringMatching(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      ),
      pageId: null,
    })
  })

  it('adopts the exact Media created by an interrupted journaled operation', async () => {
    const state = emptyState()
    const fixture = await createRuntimeFixture({ state })
    tempDirs.push(fixture.fixtureDir)
    const ownershipState = await readOwnershipState(fixture.ownershipStatePath)
    ownershipState.mediaOperationToken = '22222222-2222-4222-8222-222222222222'
    await writeFile(
      fixture.ownershipStatePath,
      `${JSON.stringify(ownershipState, null, 2)}\n`,
      'utf8',
    )
    state.media.push({
      alt:
        `Payload Components generated demo media [` +
        `${fixture.target.marker}:media:${ownershipState.token}:` +
        `${ownershipState.mediaOperationToken}]`,
      id: 73,
    })
    state.nextID = 74
    await writeFile(fixture.statePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8')

    await runScript(fixture.scriptPath, fixture.statePath)

    const result = await readState(fixture.statePath)
    expect(
      result.calls.filter((call) => call.collection === 'media' && call.method === 'create'),
    ).toHaveLength(0)
    expect(result.media).toEqual(state.media)
    expect(await readOwnershipState(fixture.ownershipStatePath)).toMatchObject({
      mediaId: 73,
      mediaOperationToken: ownershipState.mediaOperationToken,
    })
  })

  it('persists a newly created media ID before a failed Page write and reuses it on retry', async () => {
    const fixture = await createRuntimeFixture()
    tempDirs.push(fixture.fixtureDir)

    await expect(
      runScript(fixture.scriptPath, fixture.statePath, { PAYLOAD_STUB_FAIL_PAGE_WRITE: '1' }),
    ).rejects.toMatchObject({ stderr: expect.stringContaining('injected page write failure') })

    const result = await readState(fixture.statePath)
    const ownershipAfterFailure = await readOwnershipState(fixture.ownershipStatePath)
    expect(result.media).toHaveLength(1)
    expect(ownershipAfterFailure).toMatchObject({
      mediaId: result.media[0].id,
      pageId: null,
      pageOperationToken: expect.stringMatching(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      ),
    })
    expect(result.calls.some((call) => call.method === 'delete')).toBe(false)

    await runScript(fixture.scriptPath, fixture.statePath)

    const afterRetry = await readState(fixture.statePath)
    expect(
      afterRetry.calls.filter((call) => call.collection === 'media' && call.method === 'create'),
    ).toHaveLength(1)
    expect(afterRetry.media).toHaveLength(1)
    expect(afterRetry.pages).toHaveLength(1)
    expect(await readOwnershipState(fixture.ownershipStatePath)).toMatchObject({
      mediaId: afterRetry.media[0].id,
      pageId: afterRetry.pages[0].id,
    })
  })

  it('adopts the exact Page created by an interrupted journaled operation', async () => {
    const state = emptyState()
    const fixture = await createRuntimeFixture({ manifestName: 'hero-basic', state })
    tempDirs.push(fixture.fixtureDir)
    const ownershipState = await readOwnershipState(fixture.ownershipStatePath)
    ownershipState.pageOperationToken = '33333333-3333-4333-8333-333333333333'
    await writeFile(
      fixture.ownershipStatePath,
      `${JSON.stringify(ownershipState, null, 2)}\n`,
      'utf8',
    )
    state.pages.push({
      _status: 'draft',
      id: 91,
      layout: [
        {
          blockType: 'heroBasic',
          id:
            `${fixture.target.marker}:${ownershipState.token}:` + ownershipState.pageOperationToken,
        },
      ],
      slug: fixture.target.slug,
      title: fixture.target.title,
    })
    state.nextID = 92
    await writeFile(fixture.statePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8')

    await runScript(fixture.scriptPath, fixture.statePath)

    const result = await readState(fixture.statePath)
    expect(
      result.calls.filter((call) => call.collection === 'pages' && call.method === 'create'),
    ).toHaveLength(0)
    expect(result.pages).toHaveLength(1)
    expect(await readOwnershipState(fixture.ownershipStatePath)).toMatchObject({
      pageId: 91,
      pageOperationToken: ownershipState.pageOperationToken,
    })
  })

  it('creates placeholder uploads in an OS temp directory and removes it afterward', async () => {
    const fixture = await createRuntimeFixture()
    tempDirs.push(fixture.fixtureDir)

    await runScript(fixture.scriptPath, fixture.statePath)

    const result = await readState(fixture.statePath)
    const mediaCreate = result.calls.find(
      (call) => call.collection === 'media' && call.method === 'create',
    )

    expect(mediaCreate?.filePath).toContain(
      path.join(os.tmpdir(), 'payload-components-demo-logo-cloud-grid-'),
    )
    await expect(access(path.dirname(mediaCreate?.filePath ?? ''))).rejects.toThrow()
  })

  it('fills upload references that manifests express as empty strings', async () => {
    const fixture = await createRuntimeFixture({ emptyUploadReference: true })
    tempDirs.push(fixture.fixtureDir)

    await runScript(fixture.scriptPath, fixture.statePath)

    const result = await readState(fixture.statePath)
    const firstLogo = (result.pages[0].layout as Array<{ logos: Array<{ logo: unknown }> }>)[0]
      .logos[0]

    expect(firstLogo.logo).toBe(result.media[0].id)
  })

  it('assigns the generated image only to the poster and leaves video empty', async () => {
    const fixture = await createRuntimeFixture({ manifestName: 'hero-video' })
    tempDirs.push(fixture.fixtureDir)

    await runScript(fixture.scriptPath, fixture.statePath)

    const result = await readState(fixture.statePath)
    const hero = (result.pages[0].layout as Array<{ poster: unknown; video: unknown }>)[0]

    expect(hero.poster).toBe(result.media[0].id)
    expect(hero).not.toHaveProperty('video')
  })

  it('fills missing upload references inside arbitrary nested arrays', async () => {
    const fixture = await createRuntimeFixture({ manifestName: 'feature-cards-media' })
    tempDirs.push(fixture.fixtureDir)

    await runScript(fixture.scriptPath, fixture.statePath)

    const result = await readState(fixture.statePath)
    const featureItems = (result.pages[0].layout as Array<{ items: Array<{ image: unknown }> }>)[0]
      .items

    expect(featureItems.map((item) => item.image)).toEqual([result.media[0].id, result.media[0].id])
  })

  it('creates one draft Page holding every block of a template page', async () => {
    const componentNames = ['hero-basic', 'faq-card', 'call-to-action-centered']
    const fixture = await createTemplateRuntimeFixture({ componentNames })
    tempDirs.push(fixture.fixtureDir)

    await runScript(fixture.scriptPath, fixture.statePath)

    const state = await readState(fixture.statePath)
    const created = state.calls.filter(
      (call) => call.collection === 'pages' && call.method === 'create',
    )

    expect(created).toHaveLength(1)

    const layout = (created[0].data as { layout: Array<{ blockType: string }> }).layout
    const expectedBlockTypes = await Promise.all(
      componentNames.map(async (name) => (await loadManifest(name)).sampleContent.blockType),
    )

    /* Blocks land in the page's own order, not the catalog's. */
    expect(layout.map(({ blockType }) => blockType)).toEqual(expectedBlockTypes)
    expect((created[0].data as { _status: string })._status).toBe('draft')

    /* The record is keyed to the template page, so sibling pages that start with
       the same block cannot claim it. */
    const ownership = await readOwnershipState(fixture.ownershipStatePath)

    expect(ownership.component).toBe('template:demo-template:home')
  })

  it('keeps two template pages that share a first block fully independent', async () => {
    const home = await createTemplateRuntimeFixture({
      componentNames: ['hero-basic', 'faq-card'],
      pageKey: 'home',
    })
    tempDirs.push(home.fixtureDir)

    /* Same fixture project, same leading block, different page. */
    const aboutTarget = {
      ...home.target,
      marker: 'payload-components:demo:template:demo-template-about',
      ownership: { id: 'template:demo-template:about', version: '3.0.0' },
      ownershipStateRelPath: path.join(
        '.payload-components',
        'demo-state',
        'template-demo-template-about.json',
      ),
      scriptRelPath: path.join('payload-components', 'seed-template-demo-template-about.ts'),
      slug: 'payload-components-demo-demo-template-about',
    }
    const aboutScript = await writeSeedScript(
      home.fixtureDir,
      [await loadManifest('hero-basic')],
      aboutTarget,
    )

    await runScript(home.scriptPath, home.statePath)
    await runScript(aboutScript, home.statePath)

    const state = await readState(home.statePath)
    const created = state.calls.filter(
      (call) => call.collection === 'pages' && call.method === 'create',
    )

    /* Two pages, two records — neither refuses the other's document. */
    expect(created).toHaveLength(2)
    expect(created.map((call) => (call.data as { slug: string }).slug)).toEqual([
      'payload-components-demo-demo-template-home',
      'payload-components-demo-demo-template-about',
    ])
  })

  it.each([
    ['agency-studio', '5.0.0'],
    ['agency-studio', '6.0.0'],
    ['event-conference', '3.0.0'],
    ['event-conference', '4.0.0'],
  ])(
    'keeps existing %s drafts and pins regenerated scripts to the saved %s record',
    async (slug, version) => {
      const { fixtureDir, statePath, target } = await createRuntimeFixture()
      tempDirs.push(fixtureDir)
      const template = await loadTemplateManifest(slug)
      const manifests = new Map(
        await Promise.all(
          template.components.map(async (name) => [name, await loadManifest(name)] as const),
        ),
      )
      const options = { configFileRelPath: target.configFileRelPath, manifests, template }
      const samples = prepareTemplateSeedPages(options)
      const oldRunner = templateRunnerPath(slug)
      for (const { target } of samples) {
        target.ownership = { id: target.ownership!.id, version }
      }
      await writeSeedBatch(fixtureDir, oldRunner, samples)
      await runScript(path.join(fixtureDir, oldRunner), statePath)
      const before = await readState(statePath)
      before.pages[0].title = 'An editor renamed this page'
      await writeFile(statePath, JSON.stringify(before))
      const records = () =>
        Promise.all(
          samples.map(({ target }) =>
            readFile(path.join(fixtureDir, target.ownershipStateRelPath), 'utf8'),
          ),
        )
      const original = await records()
      for (const curated of [true, false]) {
        const pages = prepareTemplateSeedPages({ ...options, curated })
        const runner = selectedTemplateRunnerPath(template, curated)
        await writeSeedBatch(fixtureDir, runner, pages)
        await runScript(path.join(fixtureDir, runner), statePath)
      }
      expect(await records()).toEqual(original)
      const after = await readState(statePath)
      expect(after.pages).toEqual(before.pages)
      expect(after.media).toEqual(before.media)
      expect(after.calls.slice(before.calls.length).every(({ method }) => method === 'find')).toBe(
        true,
      )

      const stateFile = path.join(fixtureDir, samples[0].target.ownershipStateRelPath)
      const changed = { ...JSON.parse(original[0]), manifestVersion: '999.0.0' }
      await writeFile(stateFile, JSON.stringify(changed))
      await expect(
        writeSeedBatch(fixtureDir, oldRunner, prepareTemplateSeedPages(options)),
      ).rejects.toThrow('mismatched demo ownership')
      await expect(runScript(path.join(fixtureDir, oldRunner), statePath)).rejects.toMatchObject({
        stderr: expect.stringContaining('does not match this generated script'),
      })
      expect(await readState(statePath)).toEqual(after)
    },
    20_000,
  )

  it('resets a verified Page between generated modes but refuses edited titles and ambiguous recovery', async () => {
    const { fixtureDir, statePath, target } = await createRuntimeFixture()
    tempDirs.push(fixtureDir)
    const template = selectTemplatePages(await loadTemplateManifest('restaurant-bistro'), 'home')
    const manifests = new Map(
      await Promise.all(
        template.components.map(async (name) => [name, await loadManifest(name)] as const),
      ),
    )
    const prepare = async (curated: boolean) => {
      const pages = prepareTemplateSeedPages({
        configFileRelPath: target.configFileRelPath,
        curated,
        manifests,
        template,
      })
      const runner = selectedTemplateRunnerPath(template, curated)
      await writeSeedBatch(fixtureDir, runner, pages)
      return {
        runner: path.join(fixtureDir, runner),
        reset: path.join(fixtureDir, pages[0].target.scriptRelPath),
        record: path.join(fixtureDir, pages[0].target.ownershipStateRelPath),
      }
    }
    const sample = await prepare(false)
    await runScript(sample.runner, statePath)
    const first = await readState(statePath)
    const curated = await prepare(true)
    await runScript(curated.runner, statePath)
    expect((await readState(statePath)).pages).toEqual(first.pages)
    await runScript(curated.reset, statePath)
    const second = await readState(statePath)
    const [home] = template.pages
    expect(second.pages).toHaveLength(1)
    expect(second.pages[0]).toMatchObject({
      id: first.pages[0].id,
      title: home.title,
      _status: 'draft',
    })
    expect((second.pages[0].layout as StubDocument[])[0]).toMatchObject(
      home.curated!.sections[0].content,
    )
    await runScript(sample.reset, statePath)
    const third = await readState(statePath)
    expect(third.pages).toEqual(first.pages)
    expect(third.calls.filter(({ method }) => method === 'update')).toEqual([
      expect.objectContaining({ id: first.pages[0].id, draft: true, overrideLock: false }),
      expect.objectContaining({ id: first.pages[0].id, draft: true, overrideLock: false }),
    ])
    const record = await readOwnershipState(sample.record)
    await writeFile(sample.record, JSON.stringify({ ...record, pageId: null }))
    await expect(runScript(curated.reset, statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('no matching local ownership record'),
    })
    expect((await readOwnershipState(sample.record)).pageId).toBeNull()
    await writeFile(sample.record, JSON.stringify(record))
    third.pages[0].title = 'Edited title'
    await writeFile(statePath, JSON.stringify(third))
    await expect(runScript(curated.reset, statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('does not match its private ownership record'),
    })
    expect((await readState(statePath)).pages).toEqual(third.pages)
  }, 20_000)

  it.each(['restaurant-bistro', 'civic-council', 'marketplace-wholesale'])(
    'creates the editable %s homepage and preserves edits across curated and sample reruns',
    async (slug) => {
      const { fixtureDir, statePath, target } = await createRuntimeFixture({
        manifestName: 'hero-basic',
      })
      tempDirs.push(fixtureDir)
      const template = selectTemplatePages(await loadTemplateManifest(slug), 'home', true)
      const manifests = new Map(
        await Promise.all(
          template.components.map(async (name) => [name, await loadManifest(name)] as const),
        ),
      )
      const [home] = template.pages
      const createRunner = async (curated: boolean) => {
        const runner = selectedTemplateRunnerPath(template, curated)
        const pages = prepareTemplateSeedPages({
          configFileRelPath: target.configFileRelPath,
          curated,
          manifests,
          template,
        })
        await writeSeedBatch(fixtureDir, runner, pages)
        return path.join(fixtureDir, runner)
      }

      const runner = await createRunner(true)
      await runScript(runner, statePath)
      const once = await readState(statePath)
      expect(once.pages).toHaveLength(1)
      const [draft] = once.pages
      expect(draft).toMatchObject({
        title: home.title,
        _status: 'draft',
        slug: `payload-components-demo-${slug}-home`,
      })
      const layout = draft.layout as StubDocument[]
      expect(layout).toHaveLength(home.components.length)
      expect(new Set(layout.map(({ id }) => id)).size).toBe(layout.length)
      for (const [index, section] of home.curated!.sections.entries()) {
        expect(layout[index]).toMatchObject({
          ...section.content,
          blockType: manifests.get(section.component)!.sampleContent.blockType,
        })
      }
      expect(once.media).toHaveLength(home.curated!.placeholderMedia.length ? 1 : 0)

      draft.title = 'Editor title'
      layout[0].title = 'Edited main heading'
      await writeFile(statePath, JSON.stringify(once))
      const samples = await createRunner(false)
      expect(samples).not.toBe(runner)
      await runScript(samples, statePath)
      await runScript(runner, statePath)
      const after = await readState(statePath)
      expect(after.pages).toEqual(once.pages)
      expect(after.media).toEqual(once.media)
      expect(after.calls.slice(once.calls.length).every((call) => call.method === 'find')).toBe(
        true,
      )
    },
    20_000,
  )

  it('resumes a real template in order, keeps editor changes and repeats blocks with unique IDs', async () => {
    const fixture = await templateRunnerFixture()
    tempDirs.push(fixture.fixtureDir)
    const { pages, runner, statePath } = fixture

    await expect(
      runScript(runner, statePath, { PAYLOAD_STUB_FAIL_SLUG: pages[1].target.slug }),
    ).rejects.toMatchObject({ stderr: expect.stringContaining('injected page write failure') })

    const partial = await readState(statePath)
    expect(partial.pages).toHaveLength(1)
    const edited = partial.pages[0].layout as StubDocument[]
    edited[0].title = 'An editor changed this'
    await writeFile(statePath, JSON.stringify(partial))

    await runScript(runner, statePath)
    const once = await readState(statePath)
    expect(once.pages.map((page) => page.slug)).toEqual(pages.map(({ target }) => target.slug))
    expect(once.pages[0]).toEqual(partial.pages[0])

    for (const [index, page] of once.pages.entries()) {
      const layout = page.layout as StubDocument[]
      const expected = pages[index].manifests.map(({ sampleContent }) => sampleContent.blockType)
      expect(page._status).toBe('draft')
      expect(layout.map((block) => block.blockType)).toEqual(expected)
      expect(new Set(layout.map((block) => block.id)).size).toBe(expected.length)
      const record = await readOwnershipState(
        path.join(fixture.fixtureDir, pages[index].target.ownershipStateRelPath),
      )
      expect(record.pageId).toBe(page.id)
    }
    const tour = once.pages[1].layout as StubDocument[]
    expect(tour.filter((block) => block.blockType === 'contentRows')).toHaveLength(2)
    await runScript(runner, statePath)
    const twice = await readState(statePath)
    expect(twice.pages).toEqual(once.pages)
    expect(twice.media).toEqual(once.media)
    expect(twice.calls.slice(once.calls.length).every((call) => call.method === 'find')).toBe(true)
  }, 30_000)

  it.each(['indexed', 'legacy'])(
    'resumes after a rename and layout edits with one %s marker, even if the original slug is reused',
    async (format) => {
      const { fixtureDir, pages, runner, statePath } = await templateRunnerFixture()
      tempDirs.push(fixtureDir)
      await expect(
        runScript(runner, statePath, { PAYLOAD_STUB_FAIL_SLUG: pages[1].target.slug }),
      ).rejects.toMatchObject({ stderr: expect.stringContaining('injected page write failure') })

      const partial = await readState(statePath)
      const home = partial.pages[0]
      home.title = 'New title'
      home.slug = 'new-home'
      const layout = home.layout as StubDocument[]
      // Only one of the original markers survives. Its block has moved.
      const survivor = layout.at(-1)!
      if (format === 'legacy') {
        const { target, manifests } = pages[0]
        const record = await readOwnershipState(path.join(fixtureDir, target.ownershipStateRelPath))
        survivor.id = `${target.marker}:${record.token}:${record.pageOperationToken}:${manifests.at(-1)!.name}`
      }
      home.layout = [{ id: 'custom', blockType: 'custom' }, survivor]
      partial.pages.push({ id: 900, slug: pages[0].target.slug, title: 'Another Page' })
      await writeFile(statePath, JSON.stringify(partial))

      await runScript(runner, statePath)
      const result = await readState(statePath)
      expect(result.pages.slice(0, 2)).toEqual(partial.pages)
      expect(result.pages.slice(2).map(({ slug }) => slug)).toEqual(
        pages.slice(1).map(({ target }) => target.slug),
      )
      expect(
        result.calls.slice(partial.calls.length).some(({ method }) => method === 'update'),
      ).toBe(false)
    },
    30_000,
  )

  it.each([
    'missing Page',
    'different ID',
    'removed markers',
    'altered marker',
    'wrong block type',
    'stale operation',
  ])(
    'stops before later drafts when the recorded Page cannot be verified (%s)',
    async (edit) => {
      const { fixtureDir, pages, runner, statePath } = await templateRunnerFixture()
      tempDirs.push(fixtureDir)
      const { target } = pages[0]
      await runScript(path.join(fixtureDir, target.scriptRelPath), statePath)
      const partial = await readState(statePath)
      const home = partial.pages[0]
      const block = (home.layout as StubDocument[])[1]
      home.layout = [block]
      if (edit === 'missing Page') partial.pages = []
      if (edit === 'different ID') home.id = 901
      if (edit === 'removed markers') home.layout = []
      if (edit === 'altered marker') block.id += ':suffix'
      if (edit === 'wrong block type') block.blockType = 'other'
      if (edit === 'stale operation') {
        const record = await readOwnershipState(path.join(fixtureDir, target.ownershipStateRelPath))
        block.id = String(block.id).replace(
          record.pageOperationToken!,
          '22222222-2222-4222-8222-222222222222',
        )
      }
      await writeFile(statePath, JSON.stringify(partial))

      await expect(runScript(runner, statePath)).rejects.toMatchObject({
        stderr: expect.stringMatching(
          /database.*Trash.*only for Pages that were never created.*recover-a-deleted-template-page/,
        ),
      })
      const result = await readState(statePath)
      expect(result.pages).toEqual(partial.pages)
      expect(result.media).toEqual(partial.media)
      expect(result.calls.slice(partial.calls.length).map(({ method }) => method)).toEqual(['find'])
    },
    20_000,
  )

  it('recreates a permanently deleted draft only after its record is archived and scripts regenerated', async () => {
    const { fixtureDir, pages, runner, statePath } = await templateRunnerFixture()
    tempDirs.push(fixtureDir)
    await runScript(runner, statePath)
    const partial = await readState(statePath)
    const original = partial.pages.shift()!
    await writeFile(statePath, JSON.stringify(partial))

    const { target } = pages[0]
    const homeScript = path.join(fixtureDir, target.scriptRelPath)
    const homeRecord = path.join(fixtureDir, target.ownershipStateRelPath)
    const old = await readOwnershipState(homeRecord)
    const otherRecord = path.join(fixtureDir, pages[1].target.ownershipStateRelPath)
    const saved = await readOwnershipState(otherRecord)
    await expect(runScript(homeScript, statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('does not match its private ownership record'),
    })
    expect((await readState(statePath)).pages).toEqual(partial.pages)
    expect(await readOwnershipState(homeRecord)).toEqual(old)

    await rename(homeRecord, homeRecord + '.backup')
    await writeSeedBatch(fixtureDir, path.relative(fixtureDir, runner), pages)
    const fresh = await readOwnershipState(homeRecord)
    expect(fresh.pageId).toBeNull()
    expect(fresh.token).not.toBe(old.token)
    await runScript(homeScript, statePath)
    await runScript(runner, statePath)

    const result = await readState(statePath)
    expect(result.pages).toHaveLength(pages.length)
    expect(result.pages.slice(0, -1)).toEqual(partial.pages)
    expect(result.pages.at(-1)?.slug).toBe(original.slug)
    expect(result.pages.at(-1)?.id).not.toBe(original.id)
    expect(result.media.slice(0, partial.media.length)).toEqual(partial.media)
    expect(await readOwnershipState(otherRecord)).toEqual(saved)
    expect(await readOwnershipState(homeRecord + '.backup')).toEqual(old)
  }, 30_000)

  it('requires the original first block for a reset or recovery without a recorded ID', async () => {
    const { fixtureDir, pages, runner, statePath } = await templateRunnerFixture()
    tempDirs.push(fixtureDir)
    const { target } = pages[0]
    const homeScript = path.join(fixtureDir, target.scriptRelPath)
    await runScript(homeScript, statePath)
    const partial = await readState(statePath)
    const home = partial.pages[0]
    const layout = home.layout as StubDocument[]
    home.layout = [...layout.slice(1), layout[0]]
    await writeFile(statePath, JSON.stringify(partial))

    await expect(runScript(homeScript, statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('does not match its private ownership record'),
    })
    const recordPath = path.join(fixtureDir, target.ownershipStateRelPath)
    const record = await readOwnershipState(recordPath)
    await writeFile(recordPath, JSON.stringify({ ...record, pageId: null }))
    await expect(runScript(runner, statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('has no matching local ownership record'),
    })
    expect((await readOwnershipState(recordPath)).pageId).toBeNull()
    const result = await readState(statePath)
    expect(result.pages).toEqual(partial.pages)
    expect(result.calls.slice(partial.calls.length).map(({ method }) => method)).toEqual([
      'find',
      'find',
    ])
  }, 20_000)

  it('stops the template runner before writing a same-slug Page or later drafts', async () => {
    const { fixtureDir, pages, runner, statePath } = await templateRunnerFixture()
    tempDirs.push(fixtureDir)
    const state = emptyState()
    state.pages.push({ id: 90, slug: pages[0].target.slug, title: 'Someone else' })
    await writeFile(statePath, JSON.stringify(state))
    await expect(runScript(runner, statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('Refusing to change'),
    })
    const result = await readState(statePath)
    expect(result.pages).toEqual(state.pages)
    expect(result.calls.map((call) => call.method)).toEqual(['find'])
  })

  it('refuses the entire template when Pages drafts are disabled', async () => {
    const { fixtureDir, runner, statePath } = await templateRunnerFixture(false)
    tempDirs.push(fixtureDir)
    await expect(runScript(runner, statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('requires drafts to be enabled'),
    })
    expect(await readState(statePath)).toEqual(emptyState())
  })

  it('validates the final page record before the first template mutation', async () => {
    const { fixtureDir, pages, runner, statePath } = await templateRunnerFixture()
    tempDirs.push(fixtureDir)
    await rm(path.join(fixtureDir, pages.at(-1)!.target.ownershipStateRelPath))
    await expect(runScript(runner, statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('private ownership state'),
    })
    expect(await readState(statePath)).toEqual(emptyState())
  })

  it('refuses a missing private ownership state before querying or mutating Payload', async () => {
    const fixture = await createRuntimeFixture({ manifestName: 'hero-basic' })
    tempDirs.push(fixture.fixtureDir)
    await rm(fixture.ownershipStatePath)

    await expect(runScript(fixture.scriptPath, fixture.statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('private ownership state'),
    })

    expect(await readState(fixture.statePath)).toEqual(emptyState())
  })

  it('refuses an owned ID when the database marker no longer matches its private token', async () => {
    const fixture = await createRuntimeFixture({ manifestName: 'hero-basic' })
    tempDirs.push(fixture.fixtureDir)
    await runScript(fixture.scriptPath, fixture.statePath)

    const state = await readState(fixture.statePath)
    ;(state.pages[0].layout as Array<Record<string, unknown>>)[0].id =
      'payload-components:demo:hero-basic:forged'
    await writeFile(fixture.statePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8')

    await expect(runScript(fixture.scriptPath, fixture.statePath)).rejects.toMatchObject({
      stderr: expect.stringContaining('does not match its private ownership record'),
    })

    const result = await readState(fixture.statePath)
    expect(
      result.calls.filter((call) => ['create', 'delete', 'update'].includes(call.method)),
    ).toHaveLength(1)
  })
})
