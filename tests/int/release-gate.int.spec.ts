import { execFile } from 'node:child_process'
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'

const execFileAsync = promisify(execFile)
const repoRoot = process.cwd()

const getWorkflowJob = (workflow: string, jobName: string) => {
  const startMarker = `  ${jobName}:\n`
  const start = workflow.indexOf(startMarker)

  expect(start, `missing workflow job ${jobName}`).toBeGreaterThan(-1)

  const remaining = workflow.slice(start + startMarker.length)
  const nextJob = remaining.search(/^  [a-z0-9-]+:\n/m)

  return nextJob === -1 ? remaining : remaining.slice(0, nextJob)
}

const listTypeScriptFiles = async (directory: string): Promise<string[]> => {
  const entries = await readdir(directory, { withFileTypes: true })
  const nestedFiles = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name)

      if (entry.isDirectory()) {
        return listTypeScriptFiles(entryPath)
      }

      return /\.tsx?$/.test(entry.name) ? [entryPath] : []
    }),
  )

  return nestedFiles.flat().sort()
}

describe('release gate configuration', () => {
  it('lints every installable target source file while the site TypeScript project excludes it', async () => {
    const sourceRoot = path.join(repoRoot, 'payload-components', 'source')
    const expectedFiles = await listTypeScriptFiles(sourceRoot)
    const eslint = new ESLint({ cwd: repoRoot })
    const lintResult = await eslint
      .lintFiles(['payload-components/source/**/*.{ts,tsx}'])
      .catch((error: unknown) => error)

    expect(Array.isArray(lintResult), String(lintResult)).toBe(true)
    if (!Array.isArray(lintResult)) return

    const lintedFiles = lintResult.map((result) => result.filePath).sort()
    expect(lintedFiles).toEqual(expectedFiles)
    expect(lintedFiles).toContain(path.join(sourceRoot, 'blocks', 'HeroBasic', 'config.ts'))
    expect(lintedFiles).toContain(path.join(sourceRoot, 'components', 'ui', 'infinite-slider.tsx'))

    const tsconfig = JSON.parse(await readFile(path.join(repoRoot, 'tsconfig.json'), 'utf8')) as {
      exclude?: string[]
    }
    expect(tsconfig.exclude).toContain('payload-components/source')
  }, 60_000)

  it('runs the production build before E2E and selects next start in production mode', async () => {
    const packageJson = JSON.parse(await readFile(path.join(repoRoot, 'package.json'), 'utf8')) as {
      scripts?: Record<string, string>
    }
    const releaseScript = packageJson.scripts?.['test:release'] ?? ''
    const buildIndex = releaseScript.indexOf('pnpm build:e2e')
    const e2eIndex = releaseScript.indexOf('pnpm run test:e2e')

    expect(buildIndex).toBeGreaterThan(-1)
    expect(e2eIndex).toBeGreaterThan(buildIndex)
    expect(releaseScript).toContain('PLAYWRIGHT_SERVER_MODE=production')

    const probe = [
      "import config from './playwright.config.ts'",
      'const webServer = Array.isArray(config.webServer) ? config.webServer[0] : config.webServer',
      "process.stdout.write(String(webServer?.command ?? ''))",
    ].join(';')
    const { stdout } = await execFileAsync(
      process.execPath,
      ['--import', 'tsx/esm', '--input-type=module', '--eval', probe],
      {
        cwd: repoRoot,
        env: { ...process.env, PLAYWRIGHT_SERVER_MODE: 'production' },
        timeout: 10_000,
      },
    )

    expect(stdout).toBe('pnpm start')
    expect(packageJson.scripts?.start).toContain('next start')
  })

  it('builds production E2E metadata with the same origin as the Playwright server', async () => {
    const packageJson = JSON.parse(await readFile(path.join(repoRoot, 'package.json'), 'utf8')) as {
      scripts?: Record<string, string>
    }
    const buildModule = (await import('../../tools/payload-components/build-e2e').catch(
      () => ({}),
    )) as {
      getE2ESiteUrl?: (port?: string) => string
    }

    expect(buildModule.getE2ESiteUrl).toBeTypeOf('function')
    expect(buildModule.getE2ESiteUrl?.('4321')).toBe('http://localhost:4321')

    const probe = [
      "import config from './playwright.config.ts'",
      "import { getE2ESiteUrl } from './tools/payload-components/build-e2e.ts'",
      'const webServer = Array.isArray(config.webServer) ? config.webServer[0] : config.webServer',
      'process.stdout.write(JSON.stringify({ port: webServer?.env?.PORT, siteUrl: getE2ESiteUrl() }))',
    ].join(';')
    const probeEnv = { ...process.env }
    delete probeEnv.E2E_PORT
    const { stdout } = await execFileAsync(
      process.execPath,
      ['--import', 'tsx/esm', '--input-type=module', '--eval', probe],
      {
        cwd: repoRoot,
        env: probeEnv,
        timeout: 10_000,
      },
    )
    const defaults = JSON.parse(stdout) as { port?: string; siteUrl?: string }

    expect(defaults.port).toBeTruthy()
    expect(defaults.siteUrl).toBeTruthy()
    expect(new URL(defaults.siteUrl ?? '').port).toBe(defaults.port)
    expect(packageJson.scripts?.['build:e2e']).toContain('tools/payload-components/build-e2e.ts')
    expect(packageJson.scripts?.['test:release']).toContain('pnpm build:e2e')
  })

  it('requires all four bounded fresh-consumer shards in the PR gate', async () => {
    const workflow = await readFile(
      path.join(repoRoot, '.github', 'workflows', 'registry-verification.yml'),
      'utf8',
    )
    const jobNames = [
      'release-gate',
      'node-20-compat',
      'windows-install',
      'quick-checks',
      'pr-gate',
      'fresh-payload-smoke',
    ]

    expect(getWorkflowJob(workflow, 'fresh-payload-smoke')).toContain('needs: changes')
    const parsed = parse(workflow)
    const smokeJob = getWorkflowJob(workflow, 'fresh-payload-smoke')
    expect(smokeJob).toContain("if: matrix.scenario == 'website' && matrix.shard-index == 0")
    expect(smokeJob).toContain('run: pnpm test:curated\n')
    expect(smokeJob).toContain('run: pnpm test:curated:all')
    expect(smokeJob).toContain('run: pnpm test:sites')
    const cases = parsed.jobs['fresh-payload-smoke'].strategy.matrix.include
    expect(cases.filter((entry: { scenario: string }) => entry.scenario === 'bare')).toHaveLength(1)
    expect(
      cases
        .filter((entry: { scenario: string }) => entry.scenario === 'website')
        .map((entry: { 'shard-index': number }) => entry['shard-index']),
    ).toEqual([0, 1, 2, 3])
    expect(parsed.concurrency['cancel-in-progress']).toContain('pull_request')
    expect(getWorkflowJob(workflow, 'release-gate')).toContain('pnpm test:ci')
    expect(getWorkflowJob(workflow, 'release-gate')).not.toContain('pnpm test:release')
    expect(workflow).toContain('--shard-index "${{ matrix.shard-index }}"')
    expect(workflow).toContain(
      'fresh-payload-artifacts-${{ matrix.scenario }}-${{ matrix.shard-index }}',
    )
    expect(workflow).toContain('SMOKE_REGISTRY_URL:')
    expect(workflow).not.toMatch(/^\s+REGISTRY_URL:/m)
    expect(getWorkflowJob(workflow, 'release-gate')).toContain('npm install --global bun@1.3.14')
    expect(getWorkflowJob(workflow, 'node-20-compat')).toContain('npm install --global bun@1.3.14')

    for (const jobName of jobNames) {
      expect(getWorkflowJob(workflow, jobName), `${jobName} must have a timeout`).toMatch(
        /timeout-minutes: \d+/,
      )
    }

    const prGate = getWorkflowJob(workflow, 'pr-gate')
    expect(prGate).toContain('fresh-payload-smoke')
    expect(prGate).toContain('always()')
    expect(prGate).toContain('needs.fresh-payload-smoke.result')

    /* `add` was broken on Windows while every job ran on Linux (#655). */
    expect(parsed.jobs['windows-install']['runs-on']).toBe('windows-latest')
    expect(getWorkflowJob(workflow, 'windows-install')).toContain('pnpm test:pack')
    expect(parsed.jobs['pr-gate'].needs).toContain('windows-install')
    expect(prGate).toContain('needs.windows-install.result')
    expect(prGate).toContain('exit 1')
  })
})

describe('package publish guard', () => {
  it('rejects a release tag that does not exactly match the package version', async () => {
    const guardModule = (await import('../../tools/payload-components/publish-guard').catch(
      () => ({}),
    )) as {
      assertPublishAllowed?: (input: {
        packageVersion: string
        releaseCommitOnMain: boolean
        releaseTag: string
      }) => void
    }

    expect(guardModule.assertPublishAllowed).toBeTypeOf('function')
    expect(() =>
      guardModule.assertPublishAllowed?.({
        packageVersion: '1.2.3',
        releaseCommitOnMain: true,
        releaseTag: 'v1.2.4',
      }),
    ).toThrow(/v1\.2\.3/)
  })

  it('rejects a release commit that is not reachable from main', async () => {
    const guardModule = (await import('../../tools/payload-components/publish-guard').catch(
      () => ({}),
    )) as {
      assertPublishAllowed?: (input: {
        packageVersion: string
        releaseCommitOnMain: boolean
        releaseTag: string
      }) => void
    }

    expect(guardModule.assertPublishAllowed).toBeTypeOf('function')
    expect(() =>
      guardModule.assertPublishAllowed?.({
        packageVersion: '1.2.3',
        releaseCommitOnMain: false,
        releaseTag: 'v1.2.3',
      }),
    ).toThrow(/main/)
  })

  it('reads the package version from the candidate tag instead of the trusted worktree', async () => {
    const guardModule = (await import('../../tools/payload-components/publish-guard').catch(
      () => ({}),
    )) as {
      getCandidatePackageVersion?: (input: { cwd: string; releaseTag: string }) => Promise<string>
    }

    expect(guardModule.getCandidatePackageVersion).toBeTypeOf('function')
    if (!guardModule.getCandidatePackageVersion) return

    const tempDir = await mkdtemp(path.join(os.tmpdir(), 'payload-components-publish-guard-'))
    const runGit = (args: string[]) =>
      execFileAsync('git', args, {
        cwd: tempDir,
        timeout: 10_000,
      })

    try {
      await runGit(['init', '--initial-branch=main'])
      await runGit(['config', 'user.email', 'test@example.com'])
      await runGit(['config', 'user.name', 'Publish Guard Test'])
      await writeFile(
        path.join(tempDir, 'package.json'),
        `${JSON.stringify({ version: '9.9.9' }, null, 2)}\n`,
      )
      await runGit(['add', 'package.json'])
      await runGit(['commit', '-m', 'trusted main'])
      await runGit(['checkout', '-b', 'candidate'])
      await writeFile(
        path.join(tempDir, 'package.json'),
        `${JSON.stringify({ version: '1.2.3' }, null, 2)}\n`,
      )
      await runGit(['add', 'package.json'])
      await runGit(['commit', '-m', 'candidate release'])
      await runGit(['tag', 'v1.2.3'])
      await runGit(['checkout', 'main'])

      const trustedPackage = JSON.parse(
        await readFile(path.join(tempDir, 'package.json'), 'utf8'),
      ) as { version: string }

      expect(trustedPackage.version).toBe('9.9.9')
      await expect(
        guardModule.getCandidatePackageVersion({
          cwd: tempDir,
          releaseTag: 'v1.2.3',
        }),
      ).resolves.toBe('1.2.3')
    } finally {
      await rm(tempDir, { force: true, recursive: true })
    }
  })

  it('validates from trusted main before candidate checkout, install, and publish gates', async () => {
    const workflow = await readFile(
      path.join(repoRoot, '.github', 'workflows', 'package-publish.yml'),
      'utf8',
    )

    expect(workflow).toContain('release:')
    expect(workflow).toContain('- published')
    expect(workflow).not.toContain('workflow_dispatch')
    expect(workflow).toContain('environment: npm-production')
    expect(workflow).toMatch(/publish:\n[\s\S]*?timeout-minutes: \d+/)
    expect(workflow).toContain('fetch-depth: 0')
    expect(workflow).toContain('ref: main')
    expect(workflow).not.toContain('ref: ${{ github.event.release.tag_name }}')
    expect(workflow).toContain('refs/remotes/origin/main')
    expect(workflow).toContain('tools/payload-components/publish-guard.ts')
    expect(workflow).toContain('pnpm install --frozen-lockfile --ignore-scripts')
    expect(workflow).toContain('npm install --global bun@1.3.14')
    expect(workflow).toContain(
      'pnpm/action-setup@ea17c68df8912ef543352723c149a84f56e3d413 # v6.1.0',
    )
    expect(workflow).not.toContain('pnpm/action-setup@v6')
    // Trusted publishing (OIDC) needs npm 11.5.1+ before the publish step runs.
    expect(workflow).toContain('id-token: write')
    expect(workflow.indexOf('npm install --global npm@11.21.0')).toBeGreaterThan(-1)
    expect(workflow.indexOf('npm install --global npm@11.21.0')).toBeLessThan(
      workflow.indexOf('npm publish --provenance'),
    )

    const fetchCandidateIndex = workflow.indexOf('Fetch candidate release tag')
    const trustedInstallIndex = workflow.indexOf('Install trusted guard dependencies')
    const guardIndex = workflow.indexOf('Verify candidate from trusted main')
    const checkoutCandidateIndex = workflow.indexOf('Checkout validated release candidate')
    const installCandidateIndex = workflow.indexOf('Install validated release dependencies')
    const releaseGateIndex = workflow.indexOf('pnpm test:release')
    const packGateIndex = workflow.indexOf('pnpm test:pack')
    const siteGateIndex = workflow.indexOf('pnpm sites:verify-release')
    const publishIndex = workflow.indexOf('npm publish --provenance')

    expect(fetchCandidateIndex).toBeGreaterThan(-1)
    expect(trustedInstallIndex).toBeGreaterThan(fetchCandidateIndex)
    expect(guardIndex).toBeGreaterThan(trustedInstallIndex)
    expect(checkoutCandidateIndex).toBeGreaterThan(guardIndex)
    expect(installCandidateIndex).toBeGreaterThan(checkoutCandidateIndex)
    expect(releaseGateIndex).toBeGreaterThan(installCandidateIndex)
    expect(packGateIndex).toBeGreaterThan(releaseGateIndex)
    expect(siteGateIndex).toBeGreaterThan(packGateIndex)
    expect(publishIndex).toBeGreaterThan(siteGateIndex)
  })

  it('pins every remote GitHub Action to an immutable full commit SHA', async () => {
    const workflowsDir = path.join(repoRoot, '.github', 'workflows')
    const workflowNames = (await readdir(workflowsDir)).filter((name) => /\.ya?ml$/.test(name))

    for (const workflowName of workflowNames) {
      const workflow = await readFile(path.join(workflowsDir, workflowName), 'utf8')
      const parsed = parse(workflow) as {
        jobs?: Record<string, { steps?: Array<{ uses?: unknown }>; uses?: unknown }>
      }
      const references = Object.values(parsed.jobs ?? {}).flatMap((job) => [
        job.uses,
        ...(job.steps ?? []).map((step) => step.uses),
      ])

      for (const uses of references) {
        if (uses === undefined) continue

        expect(typeof uses, `${workflowName}: every uses value must be a string`).toBe('string')
        if (typeof uses !== 'string' || uses.startsWith('./') || uses.startsWith('docker://')) {
          continue
        }

        const separatorIndex = uses.lastIndexOf('@')
        expect(
          separatorIndex,
          `${workflowName}: ${uses} must include an immutable ref`,
        ).toBeGreaterThan(0)
        const action = uses.slice(0, separatorIndex)
        const reference = uses.slice(separatorIndex + 1)

        expect(reference, `${workflowName}: ${action} must use a full commit SHA`).toMatch(
          /^[a-f0-9]{40}$/,
        )
      }
    }
  })

  it('constrains visual-baseline dispatches to known spec names and quoted argv', async () => {
    const workflow = await readFile(
      path.join(repoRoot, '.github', 'workflows', 'visual-baselines.yml'),
      'utf8',
    )

    const parsed = parse(workflow) as {
      on?: { workflow_dispatch?: { inputs?: { spec?: { options?: unknown } } } }
    }

    expect(parsed.on?.workflow_dispatch?.inputs?.spec?.options).toEqual([
      'frontend',
      'components-visual',
      'templates-visual',
      'blog-visual',
      'all-visual',
    ])
    expect(workflow).toContain('components-visual|templates-visual|blog-visual)')
    expect(workflow).toContain(
      "spec_args=(frontend --grep 'landing page keeps its desktop and mobile visual contract')",
    )
    expect(workflow).toContain('spec_args=(components-visual templates-visual blog-visual)')
    expect(workflow).toContain('pnpm test:e2e "${spec_args[@]}"')
    expect(workflow).not.toMatch(/pnpm test:e2e \$SPEC/)
  })

  it('points every visual-baseline spec choice at a real e2e spec file', async () => {
    const workflow = await readFile(
      path.join(repoRoot, '.github', 'workflows', 'visual-baselines.yml'),
      'utf8',
    )
    const parsed = parse(workflow) as {
      on?: { workflow_dispatch?: { inputs?: { spec?: { options?: string[] } } } }
    }
    const e2eFiles = await readdir(path.join(repoRoot, 'tests', 'e2e'))
    const visualSpecs = e2eFiles
      .map((file) => /^(.+-visual)\.e2e\.spec\.ts$/.exec(file)?.[1])
      .filter((spec) => spec !== undefined)
      .sort()

    // `pnpm test:e2e` hands each choice to Playwright as a file-path regex. A
    // filter that matches no spec fails alone ("No tests found") and is silently
    // dropped beside filters that do match, which is how `template-visual` kept
    // all-visual from ever minting a template baseline.
    for (const spec of parsed.on?.workflow_dispatch?.inputs?.spec?.options ?? []) {
      if (spec === 'all-visual') continue

      expect(e2eFiles, `spec choice ${spec} must name a tests/e2e spec`).toContain(
        `${spec}.e2e.spec.ts`,
      )
    }

    const allVisual = /^\s*all-visual\)\s*spec_args=\(([^)]*)\)/m.exec(workflow)?.[1]

    expect(
      allVisual?.trim().split(/\s+/).sort(),
      'all-visual must mint every *-visual spec',
    ).toEqual(visualSpecs)
  })

  it('disables persisted checkout credentials and authenticates writes one command at a time', async () => {
    const workflowsDir = path.join(repoRoot, '.github', 'workflows')
    const workflowNames = (await readdir(workflowsDir)).filter((name) => /\.ya?ml$/.test(name))

    for (const workflowName of workflowNames) {
      const workflow = await readFile(path.join(workflowsDir, workflowName), 'utf8')
      const parsed = parse(workflow) as {
        jobs?: Record<string, { steps?: Array<{ uses?: unknown; with?: Record<string, unknown> }> }>
      }

      for (const job of Object.values(parsed.jobs ?? {})) {
        for (const step of job.steps ?? []) {
          if (typeof step.uses === 'string' && step.uses.startsWith('actions/checkout@')) {
            expect(
              step.with?.['persist-credentials'],
              `${workflowName}: checkout credentials must not persist`,
            ).toBe(false)
          }
        }
      }
    }

    for (const workflowName of ['package-publish.yml', 'visual-baselines.yml']) {
      const workflow = await readFile(path.join(workflowsDir, workflowName), 'utf8')

      expect(workflow).toContain('-c credential.helper=')
      expect(workflow).toContain('password=\\$GH_TOKEN')
    }
  })
})
