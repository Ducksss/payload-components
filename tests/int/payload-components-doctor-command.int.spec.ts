import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import semver from 'semver'
import { afterEach, describe, expect, it } from 'vitest'

import { checkRuntimeRequirements } from '../../tools/payload-components/commands/doctor'

import {
  createInstallFixture,
  createInstallFixtureForComponents,
  setInstalledPayloadVersion,
} from './payload-components-fixture'

import type {
  ComponentManifest,
  InstallState,
  SupportMatrix,
} from '../../tools/payload-components/types'
import { runCommand } from '../../tools/payload-components/utils'

const repoRoot = process.cwd()
const payloadComponentBin = path.join(repoRoot, 'bin', 'payload-components.mjs')
const integrationCommandTimeoutMs = 30_000

const runAddCommand = async (fixtureDir: string, componentName: string, extraArgs: string[] = []) =>
  runCommand({
    args: [payloadComponentBin, 'add', componentName, '--cwd', fixtureDir, ...extraArgs],
    captureOutput: true,
    command: process.execPath,
    cwd: repoRoot,
    env: process.env,
    timeoutMs: integrationCommandTimeoutMs,
  })

const runInitScaffoldCommand = async (fixtureDir: string) =>
  runCommand({
    args: [payloadComponentBin, 'init', '--cwd', fixtureDir, '--scaffold'],
    captureOutput: true,
    command: process.execPath,
    cwd: repoRoot,
    env: process.env,
    timeoutMs: integrationCommandTimeoutMs,
  })

const runDoctorCommand = async (fixtureDir: string, extraArgs: string[] = []) => {
  try {
    const result = await runCommand({
      args: [payloadComponentBin, 'doctor', '--cwd', fixtureDir, ...extraArgs],
      captureOutput: true,
      command: process.execPath,
      cwd: repoRoot,
      env: process.env,
      timeoutMs: integrationCommandTimeoutMs,
    })

    return {
      code: 0,
      stderr: result.stderr,
      stdout: result.stdout,
    }
  } catch (error) {
    const result = error as Error & {
      code?: number
      stderr?: string
      stdout?: string
    }

    return {
      code: result.code ?? 1,
      stderr: result.stderr ?? '',
      stdout: result.stdout ?? '',
    }
  }
}

const getStateEntry = (
  manifest: ComponentManifest,
  overrides: Partial<InstallState['components'][string]> = {},
): InstallState['components'][string] => ({
  fileHashes: {},
  installedAt: '2026-04-16T00:00:00.000Z',
  lastAttemptAt: '2026-04-16T00:00:00.000Z',
  lastError: null,
  manifestVersion: manifest.version,
  patchedFiles: manifest.recovery.patchedFiles,
  registryItemName: manifest.registryItemName,
  status: 'installed',
  targetId: 'payload-website-starter',
  ...overrides,
})

const writeInstallState = async ({
  fixtureDir,
  manifest,
  overrides,
}: {
  fixtureDir: string
  manifest: ComponentManifest
  overrides?: Partial<InstallState['components'][string]>
}) => {
  await mkdir(path.join(fixtureDir, '.payload-components'), { recursive: true })

  const state: InstallState = {
    components: {
      [manifest.name]: getStateEntry(manifest, overrides),
    },
    version: 4,
  }

  await writeFile(
    path.join(fixtureDir, '.payload-components', 'state.json'),
    `${JSON.stringify(state, null, 2)}\n`,
    'utf8',
  )
}

/* Exit codes are a contract: 2 means the project itself cannot accept installs
 * (unsupported shape, unreadable state, missing generators), 1 means the project
 * is fine but a recorded install needs attention. CI responds differently to each. */
describe('payload-components doctor', () => {
  const tempDirs: string[] = []

  afterEach(async () => {
    await Promise.all(tempDirs.map((tempDir) => rm(tempDir, { force: true, recursive: true })))
  })

  it('passes a supported project with no recorded installs without writing state', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic')
    tempDirs.push(fixtureDir)

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(0)
    expect(result.stderr).toBe('')
    expect(result.stdout).toContain('[ok] project: payload-website-starter')
    expect(result.stdout).toContain('[ok] state: no recorded components')
    await expect(
      access(path.join(fixtureDir, '.payload-components', 'state.json')),
    ).rejects.toThrow()
  }, 180000)

  it('reports an old installed Payload under a compatible range as one runtime warning', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic', { preseedSource: true })
    tempDirs.push(fixtureDir)
    await runAddCommand(fixtureDir, 'hero-basic')
    await setInstalledPayloadVersion(fixtureDir, '3.78.0')

    const result = await runDoctorCommand(fixtureDir)
    expect(result.code).toBe(0)
    expect(result.stdout).toContain('[warn] runtime: Payload 3 needs Payload 3.79.0')
    expect(result.stdout.match(/3\.78\.0/g)).toHaveLength(1)
  }, 180000)

  it('reports missing component-specific project prerequisites for recorded installs', async () => {
    const { fixtureDir, manifest } = await createInstallFixture('collection-query', {
      preseedSource: true,
    })
    tempDirs.push(fixtureDir)
    await runAddCommand(fixtureDir, manifest.name)
    await rm(path.join(fixtureDir, 'src', 'collections', 'Posts'), {
      force: true,
      recursive: true,
    })

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(1)
    expect(result.stdout).toContain('[error] collection-query: Posts collection:')
    expect(result.stdout).toContain('none of src/collections/Posts/index.ts exists')
  }, 180000)

  /* Internationalization only works when the config declares locales AND the
     installed blocks mark their text localized. Each half is silently inert
     without the other, so doctor names whichever one is missing. */
  it('reports the locales the Payload config declares', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic')
    tempDirs.push(fixtureDir)
    await writeFile(
      path.join(fixtureDir, 'src', 'payload.config.ts'),
      [
        "import { buildConfig } from 'payload'",
        '',
        'export default buildConfig({',
        '  localization: {',
        "    defaultLocale: 'en',",
        '    fallback: true,',
        '    locales: [',
        "      { code: 'en', label: 'English' },",
        "      { code: 'zh', label: '简体中文' },",
        '    ],',
        '  },',
        '  collections: [],',
        '})',
        '',
      ].join('\n'),
      'utf8',
    )

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(0)
    expect(result.stdout).toContain(
      '[ok] localization: 2 locales — en (English), zh (简体中文), default en',
    )
  }, 180000)

  it('names the required localization setting a config is missing', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic')
    tempDirs.push(fixtureDir)
    /* Payload v3 requires defaultLocale alongside locales; reporting a healthy
       locale count around the hole would hide a config Payload rejects. */
    await writeFile(
      path.join(fixtureDir, 'src', 'payload.config.ts'),
      [
        "import { buildConfig } from 'payload'",
        '',
        'export default buildConfig({',
        "  localization: { locales: ['en', 'zh'] },",
        '  collections: [],',
        '})',
        '',
      ].join('\n'),
      'utf8',
    )

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(0)
    expect(result.stdout).toContain('[ok] localization: 2 locales — en (English), zh (简体中文)')
    expect(result.stdout).toContain(
      '[warn] localization: src/payload.config.ts declares locales but no defaultLocale',
    )
  }, 180000)

  it('reads a runtime-computed locale set as configured, not as missing', async () => {
    const { fixtureDir, manifest } = await createInstallFixture('hero-basic', {
      preseedSource: true,
    })
    tempDirs.push(fixtureDir)
    await runAddCommand(fixtureDir, manifest.name)
    await writeFile(
      path.join(fixtureDir, 'src', 'payload.config.ts'),
      [
        "import { buildConfig } from 'payload'",
        '',
        'export default buildConfig({',
        '  localization: {',
        "    defaultLocale: 'en',",
        "    locales: ['en'],",
        '    ...runtimeLocalization,',
        '  },',
        '  collections: [],',
        '})',
        '',
      ].join('\n'),
      'utf8',
    )

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(0)
    expect(result.stdout).toContain('(locales resolved at runtime)')
    expect(result.stdout).not.toContain('declares no locales')
    expect(result.stdout).toContain(
      '[warn] localization: hero-basic does not mark its text localized, so every locale stores the same copy',
    )
  }, 180000)

  it('names every recorded component that is not localized', async () => {
    const { fixtureDir, manifests } = await createInstallFixtureForComponents(
      ['hero-basic', 'faq-card'],
      { preseedSource: true },
    )
    tempDirs.push(fixtureDir)

    for (const manifest of manifests) {
      await runAddCommand(
        fixtureDir,
        manifest.name,
        manifest.name === 'hero-basic' ? ['--localized'] : [],
      )
    }
    await writeFile(
      path.join(fixtureDir, 'src', 'payload.config.ts'),
      [
        "import { buildConfig } from 'payload'",
        '',
        'export default buildConfig({',
        "  localization: { defaultLocale: 'en', locales: ['en', 'zh'] },",
        '  collections: [],',
        '})',
        '',
      ].join('\n'),
      'utf8',
    )

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(0)
    expect(result.stdout).toContain(
      '[warn] localization: faq-card does not mark its text localized, so every locale stores the same copy',
    )
    expect(result.stdout).not.toContain(
      '[warn] localization: hero-basic does not mark its text localized',
    )
  }, 180000)

  it('reports localization: false as disabled rather than runtime-configured', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic')
    tempDirs.push(fixtureDir)
    await writeFile(
      path.join(fixtureDir, 'src', 'payload.config.ts'),
      [
        "import { buildConfig } from 'payload'",
        '',
        'export default buildConfig({',
        '  localization: false,',
        '  collections: [],',
        '})',
        '',
      ].join('\n'),
      'utf8',
    )

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(0)
    expect(result.stdout).toContain('[ok] localization: disabled in src/payload.config.ts')
    expect(result.stdout).not.toContain('(locales resolved at runtime)')
  }, 180000)

  it('warns when a component is localized but the config declares no locales', async () => {
    const { fixtureDir, manifest } = await createInstallFixture('hero-basic', {
      preseedSource: true,
    })
    tempDirs.push(fixtureDir)
    await writeInstallState({ fixtureDir, manifest, overrides: { localized: true } })

    const result = await runDoctorCommand(fixtureDir)

    expect(result.stdout).toContain(
      '[warn] localization: hero-basic marks its text localized, but src/payload.config.ts declares no locales',
    )
    expect(result.stdout).toContain('payload-components localize --locales en,zh')
    expect(result.stdout).toContain('uses the legacy type-inferred field policy')
    expect(result.stdout).toContain('--accept-localization-policy-change')
  }, 180000)

  it('fails when a recorded localized install is missing its shared helper', async () => {
    const { fixtureDir, manifest } = await createInstallFixture('hero-basic', {
      preseedSource: true,
    })
    tempDirs.push(fixtureDir)
    await runAddCommand(fixtureDir, manifest.name, ['--localized'])
    await rm(path.join(fixtureDir, 'src', 'blocks', 'shared', 'localizeFields.ts'))

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(1)
    expect(result.stdout).toContain(
      '[error] localization: missing src/blocks/shared/localizeFields.ts, required by hero-basic',
    )
    expect(result.stdout).toContain('payload-components update hero-basic')
  }, 180000)

  it('fails when a recorded component is missing files and Payload fragments', async () => {
    const { fixtureDir, manifest } = await createInstallFixture('hero-basic')
    tempDirs.push(fixtureDir)
    await writeInstallState({ fixtureDir, manifest })

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(1)
    expect(result.stdout).toContain('[error] hero-basic: missing files')
    expect(result.stdout).toContain('src/blocks/HeroBasic/config.ts')
    expect(result.stdout).toContain('[error] hero-basic: missing Payload fragments')
    expect(result.stdout).toContain('renderBlocks.block:heroBasic')
    expect(result.stdout).toContain('Run "payload-components add hero-basic" to retry the install.')
  }, 180000)

  it('fails when a recorded component is missing a registry dependency target', async () => {
    const { fixtureDir, manifest } = await createInstallFixture('faq-accordion', {
      preseedSource: true,
    })
    tempDirs.push(fixtureDir)
    await runAddCommand(fixtureDir, manifest.name)
    await rm(path.join(fixtureDir, 'src', 'components', 'ui', 'accordion.tsx'))

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(1)
    expect(result.stdout).toContain(
      '[error] faq-accordion: missing registry dependencies accordion (src/components/ui/accordion.tsx)',
    )
    expect(result.stdout).not.toContain('[error] faq-accordion: missing files')

    await writeFile(
      path.join(fixtureDir, 'src', 'components', 'ui', 'accordion.tsx'),
      'export const Accordion = () => null\n',
      'utf8',
    )
    const repairedResult = await runDoctorCommand(fixtureDir)

    expect(repairedResult.code).toBe(0)
    expect(repairedResult.stdout).toContain('[ok] faq-accordion: registry dependencies')
  }, 180000)

  it('scopes an incompatible starter dependency to the base and continues component checks', async () => {
    const { fixtureDir, manifest } = await createInstallFixture('hero-basic', {
      preseedSource: true,
    })
    tempDirs.push(fixtureDir)
    await runAddCommand(fixtureDir, manifest.name)
    await runInitScaffoldCommand(fixtureDir)

    const packageJsonPath = path.join(fixtureDir, 'package.json')
    const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf8')) as {
      dependencies: Record<string, string>
    }

    packageJson.dependencies['tailwind-merge'] = '^2.0.0'
    await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, 'utf8')

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(1)
    expect(result.stdout).toContain(
      '[error] starter base: The target project declares dependencies package "tailwind-merge"',
    )
    expect(result.stdout).toContain('[ok] hero-basic: Payload fragments')
    expect(result.stdout).not.toContain('[error] project: The target project declares')
  }, 180000)

  it('reports partial install state with the failed stage and message', async () => {
    const { fixtureDir, manifest } = await createInstallFixture('hero-basic')
    tempDirs.push(fixtureDir)
    await writeInstallState({
      fixtureDir,
      manifest,
      overrides: {
        installedAt: null,
        lastError: {
          message: 'generate:types failed',
          stage: 'post-install',
        },
        status: 'partial',
      },
    })

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(1)
    expect(result.stdout).toContain('[error] hero-basic: install is partial')
    expect(result.stdout).toContain('post-install: generate:types failed')
    expect(result.stdout).toContain('[warn] hero-basic: owned component files')
    expect(result.stdout).toContain('src/blocks/HeroBasic/config.ts')
    expect(result.stdout).toContain('[warn] hero-basic: patched host files')
    expect(result.stdout).toContain('src/blocks/RenderBlocks.tsx')
  }, 180000)

  it('fails unsupported project shapes', async () => {
    const fixtureDir = await mkdtemp(path.join(os.tmpdir(), 'payload-components-doctor-'))
    tempDirs.push(fixtureDir)
    await writeFile(
      path.join(fixtureDir, 'package.json'),
      `${JSON.stringify({ dependencies: { next: '^16.0.0', payload: '^3.0.0' } }, null, 2)}\n`,
      'utf8',
    )
    // shadcn is initialized (components.json present) but the repo lacks the
    // RenderBlocks/Pages shape, so detection should report an unsupported shape
    // rather than hinting at init.
    await writeFile(path.join(fixtureDir, 'components.json'), '{}\n', 'utf8')

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(2)
    expect(result.stdout).toContain('[error] project:')
    expect(result.stdout).toContain('Unsupported project shape')
  })

  it('hints at init when components.json is missing', async () => {
    const fixtureDir = await mkdtemp(path.join(os.tmpdir(), 'payload-components-doctor-'))
    tempDirs.push(fixtureDir)
    await writeFile(
      path.join(fixtureDir, 'package.json'),
      `${JSON.stringify({ dependencies: { next: '^16.0.0', payload: '^3.0.0' } }, null, 2)}\n`,
      'utf8',
    )

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(2)
    expect(result.stdout).toContain('[error] project:')
    expect(result.stdout).toContain('No components.json found')
    expect(result.stdout).toContain('payload-components init')
  })

  it('fails unsupported install state versions', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic')
    tempDirs.push(fixtureDir)
    await mkdir(path.join(fixtureDir, '.payload-components'), { recursive: true })
    await writeFile(
      path.join(fixtureDir, '.payload-components', 'state.json'),
      `${JSON.stringify({ components: {}, version: 999 }, null, 2)}\n`,
      'utf8',
    )

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(2)
    expect(result.stdout).toContain('[error] state:')
    expect(result.stdout).toContain('Unsupported payload-components state version')
  }, 180000)

  it('fails when required post-install scripts are missing', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic')
    tempDirs.push(fixtureDir)
    const packageJsonPath = path.join(fixtureDir, 'package.json')
    const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf8')) as {
      scripts?: Record<string, string>
    }

    delete packageJson.scripts?.['generate:types']
    await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, 'utf8')

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(2)
    expect(result.stdout).toContain('[error] scripts: missing generate:types')
    expect(result.stdout).toContain('[ok] scripts: generate:importmap')
  }, 180000)
})

describe('payload-components doctor --json', () => {
  const jsonTempDirs: string[] = []

  afterEach(async () => {
    await Promise.all(
      jsonTempDirs.splice(0).map((dir) => rm(dir, { force: true, recursive: true })),
    )
  })

  it('emits a machine-readable report instead of the text one', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic')
    jsonTempDirs.push(fixtureDir)

    const result = await runDoctorCommand(fixtureDir, ['--json'])
    const report = JSON.parse(result.stdout) as {
      components: Array<{ healthy: boolean; name: string }>
      exitCode: number
      findings: Array<{ message: string; scope: string; status: string }>
      healthy: boolean
    }

    expect(result.code).toBe(0)
    expect(report).toMatchObject({ components: [], exitCode: 0, healthy: true })
    /* No human formatting leaks into the JSON stream. */
    expect(result.stdout).not.toContain('[ok]')
    expect(report.findings.every(({ status }) => ['error', 'ok', 'warn'].includes(status))).toBe(
      true,
    )
    expect(report.findings.map(({ scope }) => scope)).toContain('project')
  }, 180000)

  it('scopes findings so a consumer can group them without parsing messages', async () => {
    const { fixtureDir, manifest } = await createInstallFixture('hero-basic')
    jsonTempDirs.push(fixtureDir)
    await writeInstallState({ fixtureDir, manifest })

    const result = await runDoctorCommand(fixtureDir, ['--json'])
    const report = JSON.parse(result.stdout) as {
      components: Array<{ healthy: boolean; name: string }>
      exitCode: number
      findings: Array<{ message: string; scope: string; status: string }>
    }

    expect(result.code).toBe(1)
    expect(report.exitCode).toBe(1)
    expect(report.components).toEqual([{ healthy: false, name: 'hero-basic' }])
    expect(
      report.findings.filter(({ scope, status }) => scope === 'hero-basic' && status === 'error')
        .length,
    ).toBeGreaterThan(0)
    /* The project itself is fine here — nothing project-scoped may be an error,
       or the exit code would have been 2. */
    expect(
      report.findings.some(
        ({ scope, status }) =>
          status === 'error' && ['project', 'scripts', 'state'].includes(scope),
      ),
    ).toBe(false)
  }, 180000)
})

/* Payload 4 runs on Node.js 24.22.3 and Next.js 16.4.5 or newer. Detection works
 * in majors and cannot see either, so doctor reports them from the support
 * matrix, as warnings. A Next.js major the matrix does not pair with Payload 4
 * is refused by detection, which doctor reports as a project error. */
describe('payload-components doctor on Payload 4', () => {
  const payload4Dirs: string[] = []

  afterEach(async () => {
    await Promise.all(
      payload4Dirs.splice(0).map((dir) => rm(dir, { force: true, recursive: true })),
    )
  })

  const readStarterTarget = async () => {
    const matrix = JSON.parse(
      await readFile(path.join(repoRoot, 'payload-components', 'support-matrix.json'), 'utf8'),
    ) as SupportMatrix

    return matrix.targets[0]
  }

  const makePackageDir = async (dependencies: Record<string, string>) => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'payload-components-runtime-'))
    payload4Dirs.push(dir)
    await writeFile(
      path.join(dir, 'package.json'),
      `${JSON.stringify({ dependencies }, null, 2)}\n`,
      'utf8',
    )

    return dir
  }

  const usePayload4 = async (fixtureDir: string, next: string) => {
    const packageJsonPath = path.join(fixtureDir, 'package.json')
    const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf8')) as {
      dependencies?: Record<string, string>
    }

    packageJson.dependencies = { ...packageJson.dependencies, next, payload: '4.0.0-beta.0' }
    await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, 'utf8')
  }

  it('warns when Node.js is below the Payload 4 minimum', async () => {
    const cwd = await makePackageDir({ next: '16.4.5', payload: '4.0.0-beta.0' })
    const project = { payloadMajor: 4, target: await readStarterTarget() }

    await expect(
      checkRuntimeRequirements({ cwd, nodeVersion: '24.14.1', project }),
    ).resolves.toEqual([
      {
        message:
          'runtime: Payload 4 (experimental) needs Node.js 24.22.3 or newer, but this is Node.js 24.14.1 — upgrade Node.js',
        status: 'warn',
      },
      {
        message: "runtime: Next.js 16.4.5 meets Payload 4 (experimental)'s minimum of 16.4.5",
        status: 'ok',
      },
    ])
    await expect(
      checkRuntimeRequirements({ cwd, nodeVersion: '24.22.3', project }),
    ).resolves.toContainEqual({
      message: "runtime: Node.js 24.22.3 meets Payload 4 (experimental)'s minimum of 24.22.3",
      status: 'ok',
    })
  })

  it('warns when Next.js is below the Payload 4 minimum, and skips a range it cannot pin', async () => {
    const project = { payloadMajor: 4, target: await readStarterTarget() }
    const pinned = await makePackageDir({ next: '16.1.0', payload: '4.0.0-beta.0' })
    const ranged = await makePackageDir({ next: '^16.0.0', payload: '4.0.0-beta.0' })

    await expect(
      checkRuntimeRequirements({ cwd: pinned, nodeVersion: '24.22.3', project }),
    ).resolves.toContainEqual({
      message:
        'runtime: Payload 4 (experimental) needs Next.js 16.4.5 or newer, but this project has Next.js 16.1.0 — upgrade the next package',
      status: 'warn',
    })
    /* "^16.0.0" with nothing installed could resolve either side of 16.4.5. */
    const findings = await checkRuntimeRequirements({
      cwd: ranged,
      nodeVersion: '24.22.3',
      project,
    })

    expect(findings.map(({ message }) => message)).toEqual([
      "runtime: Node.js 24.22.3 meets Payload 4 (experimental)'s minimum of 24.22.3",
    ])
  })

  it('checks only the Payload 3.79 floor for Payload 3, which sets no Node.js or Next.js minimum', async () => {
    const project = { payloadMajor: 3, target: await readStarterTarget() }

    await expect(
      checkRuntimeRequirements({
        cwd: await makePackageDir({ next: '15.0.0', payload: '3.90.2' }),
        nodeVersion: '20.9.0',
        project,
      }),
    ).resolves.toEqual([
      { message: "runtime: Payload 3.90.2 meets Payload 3's minimum of 3.79.0", status: 'ok' },
    ])
    /* Block configs set admin.group, which older Payload 3 types reject. */
    await expect(
      checkRuntimeRequirements({
        cwd: await makePackageDir({ next: '15.0.0', payload: '3.78.0' }),
        nodeVersion: '20.9.0',
        project,
      }),
    ).resolves.toEqual([
      {
        message:
          'runtime: Payload 3 needs Payload 3.79.0 or newer, but this project has Payload 3.78.0 — upgrade the payload package',
        status: 'warn',
      },
    ])
    /* A range with nothing installed names no one version to compare. */
    await expect(
      checkRuntimeRequirements({
        cwd: await makePackageDir({ next: '15.0.0', payload: '^3.0.0' }),
        nodeVersion: '20.9.0',
        project,
      }),
    ).resolves.toEqual([])
  })

  it('reports the runtime findings in the doctor report without failing it', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic')
    payload4Dirs.push(fixtureDir)
    await usePayload4(fixtureDir, '16.1.0')

    const result = await runDoctorCommand(fixtureDir, ['--json'])
    const report = JSON.parse(result.stdout) as {
      findings: Array<{ message: string; scope: string; status: string }>
    }
    const node = process.versions.node

    /* The command reads the Node.js it runs on, so the expectation follows the
       runner; the branch it does not take is pinned by the tests above. */
    expect(result.code).toBe(0)
    expect(report.findings.filter(({ scope }) => scope === 'runtime')).toEqual([
      semver.gte(node, '24.22.3')
        ? {
            message: `runtime: Node.js ${node} meets Payload 4 (experimental)'s minimum of 24.22.3`,
            scope: 'runtime',
            status: 'ok',
          }
        : {
            message: `runtime: Payload 4 (experimental) needs Node.js 24.22.3 or newer, but this is Node.js ${node} — upgrade Node.js`,
            scope: 'runtime',
            status: 'warn',
          },
      {
        message:
          'runtime: Payload 4 (experimental) needs Next.js 16.4.5 or newer, but this project has Next.js 16.1.0 — upgrade the next package',
        scope: 'runtime',
        status: 'warn',
      },
    ])
  }, 180000)

  it('fails a Payload 4 project on Next.js 15 as a project error', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic')
    payload4Dirs.push(fixtureDir)
    await usePayload4(fixtureDir, '15.5.4')

    const result = await runDoctorCommand(fixtureDir)

    expect(result.code).toBe(2)
    expect(result.stdout).toContain(
      '[error] project: Unsupported Next.js major version 15 for Payload v4',
    )
    expect(result.stdout).toContain('Payload v4 with Next.js 16')
  }, 180000)
})
