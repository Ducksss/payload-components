import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import type {
  DetectedProject,
  InstallState,
  ComponentManifest,
} from '../../tools/payload-components/types'

import { makeTestManifest } from './manifest-factory'

/* A single postInstall script + payload-only peer is load-bearing here: the
 * specs below assert runCommand fires exactly once with `generate:types`. */
const baseManifest = makeTestManifest({
  peerDependencies: { payload: '^3.0.0' },
  postInstall: ['generate:types'],
  preview: { summary: 'Preview' },
})

const detectedProject: DetectedProject = {
  cwd: '/tmp/fixture',
  hostFiles: {
    pagesLayout: 'src/collections/Pages/index.ts',
    renderBlocks: 'src/blocks/RenderBlocks.tsx',
  },
  lockfilePath: 'pnpm-lock.yaml',
  nextMajor: 16,
  packageManager: 'pnpm',
  payloadMajor: 3,
  target: {
    allowedNextMajors: [15, 16],
    allowedPayloadMajors: [3],
    description: 'Target',
    hostFiles: {
      pagesLayout: { anchors: [], candidates: ['src/collections/Pages/index.ts'] },
      renderBlocks: { anchors: [], candidates: ['src/blocks/RenderBlocks.tsx'] },
    },
    id: 'payload-website-starter',
    requiredFiles: [],
  },
}

const defaultState: InstallState = {
  components: {},
  version: 4,
}

const fixtureDirs: string[] = []

describe('payload-components add command orchestration', () => {
  afterEach(() => {
    vi.resetModules()
    vi.restoreAllMocks()
  })

  afterEach(async () => {
    await Promise.all(fixtureDirs.splice(0).map((dir) => rm(dir, { force: true, recursive: true })))
  })

  const setup = async ({
    loadStateValue = defaultState,
    manifest = baseManifest,
  }: {
    loadStateValue?: InstallState
    manifest?: ComponentManifest
  } = {}) => {
    const resolveInstallPlan = vi.fn().mockResolvedValue({
      dependencies: manifest.dependencies,
      files: manifest.files,
      name: manifest.name,
      payloadFragments: manifest.payloadFragments,
      peerDependencies: manifest.peerDependencies,
      postInstall: manifest.postInstall,
      recovery: manifest.recovery,
      registryDependencies: [],
      registryItemName: manifest.registryItemName,
      version: manifest.version,
    })
    const loadManifest = vi.fn().mockResolvedValue(manifest)
    const detectProject = vi.fn().mockResolvedValue(detectedProject)
    const assertManifestSupport = vi.fn()
    const assertSeedLayout = vi.fn().mockResolvedValue(undefined)
    const verifyInstalledManifestFiles = vi.fn().mockResolvedValue({
      isValid: true,
      missingFiles: [],
    })
    const verifyInstalledPayloadFragments = vi.fn().mockResolvedValue({
      isValid: true,
      missingFragments: [],
    })
    const preparePayloadFragments = vi.fn().mockResolvedValue({ changes: [], touchedFiles: [] })
    const applyPreparedPayloadFragments = vi
      .fn()
      .mockResolvedValue(['src/blocks/RenderBlocks.tsx', 'src/collections/Pages/index.ts'])
    const applyLocalizedFields = vi.fn().mockResolvedValue(['src/blocks/HeroBasic/config.ts'])
    const checkDependencyRequirements = vi.fn().mockResolvedValue({ installed: {}, missing: [] })
    const installManifestDependencies = vi.fn().mockResolvedValue(undefined)
    const getRuntimePatchedFiles = vi
      .fn()
      .mockReturnValue(['src/blocks/RenderBlocks.tsx', 'src/collections/Pages/index.ts'])
    const buildRegistry = vi.fn().mockResolvedValue('/tmp/payload-components-registry')
    const installRegistryDependencies = vi.fn().mockResolvedValue(undefined)
    const installRegistryItem = vi.fn().mockResolvedValue(undefined)
    const compareInstalledFiles = vi.fn().mockResolvedValue({
      comparisons: [],
      missing: [],
      modified: [],
    })
    const ensureLocalizationHelper = vi.fn().mockResolvedValue(true)
    const resolveRecordedFileHashes = vi.fn().mockResolvedValue({
      'src/blocks/HeroBasic/Component.tsx': 'component-hash',
      'src/blocks/HeroBasic/config.ts': 'config-hash',
    })
    const loadState = vi.fn().mockResolvedValue(loadStateValue)
    const recordInstallAttempt = vi.fn().mockResolvedValue(undefined)
    const recordInstallFailure = vi.fn().mockResolvedValue(undefined)
    const recordInstalledState = vi.fn().mockResolvedValue(undefined)
    const getRunScriptCommand = vi.fn().mockReturnValue({
      args: ['generate:types'],
      command: 'pnpm',
    })
    const printHeader = vi.fn()
    const runCommand = vi.fn().mockResolvedValue(undefined)
    const seedCommand = vi.fn().mockResolvedValue(undefined)

    vi.doMock('../../tools/payload-components/manifest', () => ({
      loadManifest,
    }))
    vi.doMock('../../tools/payload-components/install-plan', () => ({
      resolveInstallPlan,
    }))
    vi.doMock('../../tools/payload-components/project', async () => {
      const actual = await vi.importActual<typeof import('../../tools/payload-components/project')>(
        '../../tools/payload-components/project',
      )

      return {
        ...actual,
        applyLocalizedFields,
        applyPreparedPayloadFragments,
        preparePayloadFragments,
        assertPostInstallScripts: vi.fn().mockResolvedValue(undefined),
        assertManifestSupport,
        assertSeedLayout,
        detectProject,
        resolveRecoveryPatchedFiles: ({
          recoveryPatchedFiles,
        }: {
          recoveryPatchedFiles: string[]
        }) => recoveryPatchedFiles,
        verifyInstalledManifestFiles,
        verifyInstalledPayloadFragments,
      }
    })
    vi.doMock('../../tools/payload-components/component-files', async () => {
      const actual = await vi.importActual<
        typeof import('../../tools/payload-components/component-files')
      >('../../tools/payload-components/component-files')

      return {
        ...actual,
        compareInstalledFiles,
        resolveRecordedFileHashes,
      }
    })
    vi.doMock('../../tools/payload-components/localization-helper', () => ({
      ensureLocalizationHelper,
      prepareLocalizationHelper: vi.fn().mockResolvedValue([]),
    }))
    vi.doMock('../../tools/payload-components/dependencies', () => ({
      assertSafePackageManagerTargets: vi.fn().mockResolvedValue(undefined),
      checkDependencyRequirements,
      getRuntimePatchedFiles,
      installManifestDependencies,
    }))
    vi.doMock('../../tools/payload-components/registry', () => ({
      getShadcnWritablePaths: vi.fn().mockResolvedValue({}),
      buildRegistry,
      installRegistryDependencies,
      installRegistryItem,
    }))
    vi.doMock('../../tools/payload-components/state', () => ({
      loadState,
      recordInstalledState,
      recordInstallAttempt,
      recordInstallFailure,
    }))
    vi.doMock('../../tools/payload-components/commands/seed', () => ({
      getPayloadConfigFile: vi.fn().mockResolvedValue('src/payload.config.ts'),
      seedCommand,
    }))
    vi.doMock('../../tools/payload-components/utils', async () => {
      const actual = await vi.importActual<typeof import('../../tools/payload-components/utils')>(
        '../../tools/payload-components/utils',
      )

      return {
        ...actual,
        getRunScriptCommand,
        printHeader,
        runCommand,
      }
    })

    const addCommandModule = await import('../../tools/payload-components/commands/add')

    return {
      addCommand: addCommandModule.addCommand,
      mocks: {
        applyLocalizedFields,
        applyPreparedPayloadFragments,
        assertSeedLayout,
        buildRegistry,
        checkDependencyRequirements,
        compareInstalledFiles,
        getRunScriptCommand,
        installManifestDependencies,
        installRegistryDependencies,
        installRegistryItem,
        ensureLocalizationHelper,
        loadState,
        printHeader,
        preparePayloadFragments,
        recordInstallAttempt,
        recordInstallFailure,
        recordInstalledState,
        resolveRecordedFileHashes,
        runCommand,
        seedCommand,
        verifyInstalledManifestFiles,
        verifyInstalledPayloadFragments,
      },
    }
  }

  it('fails peer dependency validation before mutation', async () => {
    const { addCommand, mocks } = await setup()

    mocks.checkDependencyRequirements.mockRejectedValueOnce(
      new Error('Missing required peerDependencies package "payload".'),
    )

    await expect(addCommand({ cwd: '/tmp/fixture', componentName: 'hero-basic' })).rejects.toThrow(
      'Missing required peerDependencies package',
    )

    expect(mocks.recordInstallAttempt).not.toHaveBeenCalled()
    expect(mocks.recordInstallFailure).not.toHaveBeenCalled()
  })

  it('prints the complete install plan without running any mutation stage', async () => {
    const { addCommand, mocks } = await setup()

    mocks.checkDependencyRequirements
      .mockResolvedValueOnce({ installed: { payload: '3.82.1' }, missing: [] })
      .mockResolvedValueOnce({ installed: {}, missing: [] })
    mocks.verifyInstalledManifestFiles.mockResolvedValueOnce({
      isValid: false,
      missingFiles: ['src/blocks/HeroBasic/config.ts', 'src/blocks/HeroBasic/Component.tsx'],
      missingRegistryDependencies: [],
    })
    mocks.verifyInstalledPayloadFragments.mockResolvedValueOnce({
      isValid: false,
      missingFragments: [
        'renderBlocks.import:HeroBasicBlock',
        'renderBlocks.block:heroBasic',
        'pagesLayout.import:HeroBasic',
        'pagesLayout.block:HeroBasic',
      ],
    })

    await addCommand({ cwd: '/tmp/fixture', componentName: 'hero-basic', dryRun: true })

    const output = mocks.printHeader.mock.calls.flat().join('\n')

    expect(output).toContain('dry run for "hero-basic"')
    expect(output).toContain('src/blocks/RenderBlocks.tsx (would patch)')
    expect(output).toContain("add import { HeroBasicBlock } from '@/blocks/HeroBasic/Component'")
    expect(output).toContain('add renderer mapping heroBasic: HeroBasicBlock')
    expect(output).toContain('src/collections/Pages/index.ts (would patch)')
    expect(output).toContain("add import { HeroBasic } from '../../blocks/HeroBasic/config'")
    expect(output).toContain('add HeroBasic in the Pages layout blocks')
    expect(output).toContain('pnpm generate:types (would run)')
    expect(output).toContain(
      '.payload-components/state.json (would record a partial attempt, then mark installed on success)',
    )
    expect(mocks.buildRegistry).not.toHaveBeenCalled()
    expect(mocks.installRegistryItem).not.toHaveBeenCalled()
    expect(mocks.installRegistryDependencies).not.toHaveBeenCalled()
    expect(mocks.installManifestDependencies).not.toHaveBeenCalled()
    expect(mocks.applyPreparedPayloadFragments).not.toHaveBeenCalled()
    expect(mocks.runCommand).not.toHaveBeenCalled()
    expect(mocks.recordInstallAttempt).not.toHaveBeenCalled()
    expect(mocks.recordInstallFailure).not.toHaveBeenCalled()
    expect(mocks.recordInstalledState).not.toHaveBeenCalled()
    expect(mocks.seedCommand).not.toHaveBeenCalled()
  })

  it('records dependency-install failures after partial state creation', async () => {
    const manifest = {
      ...baseManifest,
      dependencies: {
        clsx: '^2.1.1',
      },
    }
    const { addCommand, mocks } = await setup({
      manifest,
    })

    mocks.checkDependencyRequirements
      .mockResolvedValueOnce({ installed: { payload: '3.82.1' }, missing: [] })
      .mockResolvedValueOnce({ installed: {}, missing: ['clsx'] })
    mocks.verifyInstalledManifestFiles.mockResolvedValueOnce({
      isValid: false,
      missingFiles: ['src/blocks/HeroBasic/config.ts'],
    })
    mocks.verifyInstalledPayloadFragments.mockResolvedValueOnce({
      isValid: false,
      missingFragments: ['renderBlocks.block:heroBasic'],
    })
    mocks.installManifestDependencies.mockRejectedValueOnce(new Error('pnpm add failed'))

    await expect(addCommand({ cwd: '/tmp/fixture', componentName: 'hero-basic' })).rejects.toThrow(
      'pnpm add failed',
    )

    expect(mocks.recordInstallAttempt).toHaveBeenCalledOnce()
    expect(mocks.recordInstallFailure).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'pnpm add failed',
        stage: 'dependency-install',
      }),
    )
    expect(mocks.printHeader).toHaveBeenCalledWith(
      expect.stringContaining('payload-components: "hero-basic" failed during dependency-install.'),
    )
    expect(mocks.printHeader).toHaveBeenCalledWith(
      expect.stringContaining(
        'Safest retry: fix the error, then run "payload-components add hero-basic"',
      ),
    )
    expect(mocks.printHeader).toHaveBeenCalledWith(
      expect.stringContaining(
        'Potentially affected project paths: src/blocks/RenderBlocks.tsx, src/collections/Pages/index.ts.',
      ),
    )
  })

  it('records fragment-apply failures after files are already present', async () => {
    const { addCommand, mocks } = await setup()

    mocks.checkDependencyRequirements
      .mockResolvedValueOnce({ installed: { payload: '3.82.1' }, missing: [] })
      .mockResolvedValueOnce({ installed: {}, missing: [] })
    mocks.verifyInstalledManifestFiles.mockResolvedValueOnce({
      isValid: true,
      missingFiles: [],
    })
    mocks.verifyInstalledPayloadFragments.mockResolvedValueOnce({
      isValid: false,
      missingFragments: ['pagesLayout.block:HeroBasic'],
    })
    mocks.preparePayloadFragments.mockResolvedValueOnce({
      changes: [{ projectPath: 'src/collections/Pages/index.ts' }],
    })
    mocks.applyPreparedPayloadFragments.mockRejectedValueOnce(
      new Error('Pages collection patch failed'),
    )

    await expect(addCommand({ cwd: '/tmp/fixture', componentName: 'hero-basic' })).rejects.toThrow(
      'Pages collection patch failed',
    )

    expect(mocks.recordInstallFailure).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Pages collection patch failed',
        stage: 'fragment-apply',
      }),
    )
  })

  it('keeps the stage error visible when recording the failure also fails', async () => {
    const { addCommand, mocks } = await setup()
    mocks.preparePayloadFragments.mockResolvedValueOnce({
      changes: [{ projectPath: 'src/collections/Pages/index.ts' }],
    })
    mocks.applyPreparedPayloadFragments.mockRejectedValueOnce(new Error('host file changed'))
    mocks.recordInstallFailure.mockRejectedValueOnce(new Error('disk full'))

    await expect(
      addCommand({ cwd: '/tmp/fixture', componentName: 'hero-basic', demo: true }),
    ).rejects.toThrow('host file changed')
    const output = mocks.printHeader.mock.calls.flat().join('\n')
    expect(output).toContain('Could not record failure details')
    expect(output).toContain('disk full')
    expect(output).toContain('payload-components add hero-basic --demo')
    expect(output).toContain('Confirmed wiring edits this run: none recorded.')
    expect(output).not.toContain('Partial state was saved')
  })

  it('records post-install failures and leaves the install partial', async () => {
    const { addCommand, mocks } = await setup()

    mocks.checkDependencyRequirements
      .mockResolvedValueOnce({ installed: { payload: '3.82.1' }, missing: [] })
      .mockResolvedValueOnce({ installed: {}, missing: [] })
    mocks.verifyInstalledManifestFiles.mockResolvedValueOnce({
      isValid: false,
      missingFiles: ['src/blocks/HeroBasic/config.ts'],
    })
    mocks.verifyInstalledPayloadFragments.mockResolvedValueOnce({
      isValid: false,
      missingFragments: ['renderBlocks.block:heroBasic'],
    })
    mocks.preparePayloadFragments.mockResolvedValueOnce({
      changes: [{ projectPath: 'src/blocks/RenderBlocks.tsx' }],
    })
    mocks.runCommand.mockRejectedValueOnce(new Error('generate:types failed'))

    await expect(
      addCommand({ cwd: '/tmp/fixture', componentName: 'hero-basic', demo: true }),
    ).rejects.toThrow('generate:types failed')

    expect(mocks.recordInstallFailure).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'generate:types failed',
        stage: 'post-install',
      }),
    )
    expect(mocks.printHeader).toHaveBeenCalledWith(
      expect.stringContaining('Confirmed wiring edits this run: src/blocks/RenderBlocks.tsx.'),
    )
    expect(mocks.recordInstalledState).not.toHaveBeenCalled()
    expect(mocks.seedCommand).not.toHaveBeenCalled()
  })

  it('repairs only missing registry dependencies and re-verifies before recording success', async () => {
    const { addCommand, mocks } = await setup()

    mocks.checkDependencyRequirements
      .mockResolvedValueOnce({ installed: { payload: '3.82.1' }, missing: [] })
      .mockResolvedValueOnce({ installed: {}, missing: [] })
    mocks.verifyInstalledManifestFiles
      .mockResolvedValueOnce({
        isValid: false,
        missingFiles: [],
        missingRegistryDependencies: [
          {
            name: 'badge',
            targetFile: 'src/components/ui/badge.tsx',
          },
        ],
      })
      .mockResolvedValueOnce({
        isValid: true,
        missingFiles: [],
        missingRegistryDependencies: [],
      })
    mocks.verifyInstalledPayloadFragments.mockResolvedValue({
      isValid: true,
      missingFragments: [],
    })

    await addCommand({ cwd: '/tmp/fixture', componentName: 'faq-accordion' })

    expect(mocks.buildRegistry).not.toHaveBeenCalled()
    expect(mocks.installRegistryItem).not.toHaveBeenCalled()
    expect(mocks.installRegistryDependencies).toHaveBeenCalledWith({
      dependencies: ['badge'],
      packageManager: 'pnpm',
      targetDir: '/tmp/fixture',
    })
    expect(mocks.verifyInstalledManifestFiles).toHaveBeenCalledTimes(2)
    expect(mocks.recordInstalledState).toHaveBeenCalledOnce()
  })

  it('refuses to relabel old installed bytes as a newer component version', async () => {
    const { addCommand, mocks } = await setup({
      loadStateValue: {
        version: 4,
        components: {
          'hero-basic': {
            fileHashes: {},
            installedAt: null,
            lastAttemptAt: '2026-09-06',
            lastError: null,
            manifestVersion: '0.0.1',
            patchedFiles: [],
            registryItemName: 'hero-basic',
            status: 'installed',
            targetId: 'payload-website-starter',
          },
        },
      },
    })
    await expect(addCommand({ cwd: '/tmp/fixture', componentName: 'hero-basic' })).rejects.toThrow(
      'payload-components update hero-basic',
    )
    expect(mocks.recordInstalledState).not.toHaveBeenCalled()
    expect(mocks.recordInstallAttempt).not.toHaveBeenCalled()
    expect(mocks.installRegistryItem).not.toHaveBeenCalled()
  })

  it('retries cleanly from a partial state when files and fragments are already present', async () => {
    const { addCommand, mocks } = await setup({
      loadStateValue: {
        components: {
          'hero-basic': {
            fileHashes: {},
            installedAt: null,
            lastAttemptAt: '2026-04-16T00:00:00.000Z',
            lastError: {
              message: 'generate:types failed',
              stage: 'post-install',
            },
            manifestVersion: '0.1.0',
            patchedFiles: ['src/blocks/RenderBlocks.tsx', 'src/collections/Pages/index.ts'],
            registryItemName: 'hero-basic',
            status: 'partial',
            targetId: 'payload-website-starter',
          },
        },
        version: 4,
      },
    })

    mocks.checkDependencyRequirements
      .mockResolvedValueOnce({ installed: { payload: '3.82.1' }, missing: [] })
      .mockResolvedValueOnce({ installed: {}, missing: [] })
    mocks.verifyInstalledManifestFiles.mockResolvedValueOnce({
      isValid: true,
      missingFiles: [],
    })
    mocks.verifyInstalledPayloadFragments.mockResolvedValueOnce({
      isValid: true,
      missingFragments: [],
    })

    await addCommand({ cwd: '/tmp/fixture', componentName: 'hero-basic' })

    expect(mocks.printHeader).toHaveBeenCalledWith(
      expect.stringContaining('payload-components: retrying partial install for "hero-basic".'),
    )
    expect(mocks.printHeader).toHaveBeenCalledWith(
      expect.stringContaining(
        'Last failed stage: post-install. Last error: generate:types failed.',
      ),
    )
    expect(mocks.buildRegistry).not.toHaveBeenCalled()
    expect(mocks.installRegistryItem).not.toHaveBeenCalled()
    expect(mocks.installManifestDependencies).not.toHaveBeenCalled()
    expect(mocks.applyPreparedPayloadFragments).not.toHaveBeenCalled()
    expect(mocks.runCommand).toHaveBeenCalledOnce()
    expect(mocks.recordInstalledState).toHaveBeenCalledOnce()
  })

  it.each(['installed', 'partial'] as const)(
    'preserves localization when a plain repair restores a missing config from %s state',
    async (status) => {
      const { addCommand, mocks } = await setup({
        loadStateValue: {
          components: {
            'hero-basic': {
              fileHashes: {},
              installedAt: '2026-04-16T00:00:00.000Z',
              lastAttemptAt: '2026-04-16T00:00:00.000Z',
              lastError: null,
              localized: true,
              localizationPolicy: 'semantic-v1',
              manifestVersion: '0.1.0',
              patchedFiles: ['src/blocks/RenderBlocks.tsx', 'src/collections/Pages/index.ts'],
              registryItemName: 'hero-basic',
              status,
              targetId: 'payload-website-starter',
            },
          },
          version: 4,
        },
      })

      mocks.checkDependencyRequirements
        .mockResolvedValueOnce({ installed: { payload: '3.82.1' }, missing: [] })
        .mockResolvedValueOnce({ installed: {}, missing: [] })
      mocks.verifyInstalledManifestFiles
        .mockResolvedValueOnce({
          isValid: false,
          missingFiles: ['src/blocks/HeroBasic/config.ts'],
          missingRegistryDependencies: [],
        })
        .mockResolvedValueOnce({
          isValid: true,
          missingFiles: [],
          missingRegistryDependencies: [],
        })

      await addCommand({ cwd: '/tmp/fixture', componentName: 'hero-basic' })

      expect(mocks.applyLocalizedFields).toHaveBeenCalledWith({
        configFiles: ['src/blocks/HeroBasic/config.ts'],
        cwd: '/tmp/fixture',
      })
      expect(mocks.ensureLocalizationHelper).toHaveBeenCalledOnce()
      expect(mocks.recordInstallAttempt).toHaveBeenCalledWith(
        expect.objectContaining({ localized: true }),
      )
      expect(mocks.recordInstalledState).toHaveBeenCalledWith(
        expect.objectContaining({ localized: true }),
      )
    },
  )

  it('refuses to localize an edited recorded config without blessing a new baseline', async () => {
    const { addCommand, mocks } = await setup({
      loadStateValue: {
        components: {
          'hero-basic': {
            fileHashes: {
              'src/blocks/HeroBasic/Component.tsx': 'component-hash',
              'src/blocks/HeroBasic/config.ts': 'config-hash',
            },
            installedAt: '2026-04-16T00:00:00.000Z',
            lastAttemptAt: '2026-04-16T00:00:00.000Z',
            lastError: null,
            manifestVersion: '0.1.0',
            patchedFiles: ['src/blocks/RenderBlocks.tsx', 'src/collections/Pages/index.ts'],
            registryItemName: 'hero-basic',
            status: 'installed',
            targetId: 'payload-website-starter',
          },
        },
        version: 4,
      },
    })

    mocks.checkDependencyRequirements
      .mockResolvedValueOnce({ installed: { payload: '3.82.1' }, missing: [] })
      .mockResolvedValueOnce({ installed: {}, missing: [] })
    mocks.compareInstalledFiles.mockResolvedValueOnce({
      comparisons: [{ projectPath: 'src/blocks/HeroBasic/config.ts', status: 'modified' }],
      missing: [],
      modified: ['src/blocks/HeroBasic/config.ts'],
    })

    await expect(
      addCommand({ componentName: 'hero-basic', cwd: '/tmp/fixture', localized: true }),
    ).rejects.toThrow('payload-components localize hero-basic --force')

    expect(mocks.applyLocalizedFields).not.toHaveBeenCalled()
    expect(mocks.recordInstallAttempt).not.toHaveBeenCalled()
    expect(mocks.recordInstalledState).not.toHaveBeenCalled()
  })

  it('warns when a fresh --localized install has no configured locales', async () => {
    const cwd = await mkdtemp(path.join(os.tmpdir(), 'payload-components-add-localized-'))
    fixtureDirs.push(cwd)
    await mkdir(path.join(cwd, 'src/blocks/HeroBasic'), { recursive: true })
    await writeFile(
      path.join(cwd, 'src/blocks/HeroBasic/config.ts'),
      'export const HeroBasic: Block = { fields: [] }',
    )
    await writeFile(
      path.join(cwd, 'src/payload.config.ts'),
      "import { buildConfig } from 'payload'\nexport default buildConfig({})\n",
      'utf8',
    )
    const { addCommand, mocks } = await setup()

    mocks.checkDependencyRequirements
      .mockResolvedValueOnce({ installed: { payload: '3.82.1' }, missing: [] })
      .mockResolvedValueOnce({ installed: {}, missing: [] })

    await addCommand({ componentName: 'hero-basic', cwd, localized: true })

    expect(mocks.printHeader).toHaveBeenCalledWith(
      expect.stringContaining('does not declare any locales, so localized: true has no effect yet'),
    )
  })

  it('writes the demo seed only after a successful install records installed state', async () => {
    const { addCommand, mocks } = await setup()

    mocks.checkDependencyRequirements
      .mockResolvedValueOnce({ installed: { payload: '3.82.1' }, missing: [] })
      .mockResolvedValueOnce({ installed: {}, missing: [] })

    await addCommand({ cwd: '/tmp/fixture', componentName: 'hero-basic', demo: true })

    expect(mocks.assertSeedLayout).toHaveBeenCalledWith(detectedProject)
    expect(mocks.recordInstalledState).toHaveBeenCalledOnce()
    expect(mocks.assertSeedLayout.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.recordInstalledState.mock.invocationCallOrder[0],
    )
    expect(mocks.seedCommand).toHaveBeenCalledOnce()
    expect(mocks.seedCommand).toHaveBeenCalledWith({
      componentName: 'hero-basic',
      cwd: '/tmp/fixture',
    })
    expect(mocks.recordInstalledState.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.seedCommand.mock.invocationCallOrder[0],
    )
  })

  it('does not write a demo seed unless --demo is set', async () => {
    const { addCommand, mocks } = await setup()

    mocks.checkDependencyRequirements
      .mockResolvedValueOnce({ installed: { payload: '3.82.1' }, missing: [] })
      .mockResolvedValueOnce({ installed: {}, missing: [] })

    await addCommand({ cwd: '/tmp/fixture', componentName: 'hero-basic' })

    expect(mocks.recordInstalledState).toHaveBeenCalledOnce()
    expect(mocks.assertSeedLayout).not.toHaveBeenCalled()
    expect(mocks.seedCommand).not.toHaveBeenCalled()
  })
})
