import { createHash } from 'node:crypto'
import { mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { afterAll, describe, expect, it } from 'vitest'

import { expectInstalledComponents } from './payload-components-assertions'
import { createInstallFixture } from './payload-components-fixture'
import { createEditorFixture } from './editor-fixture'
import { runCommand } from '../../tools/payload-components/utils'

const repoRoot = process.cwd()
const packCommandTimeoutMs = 5 * 60 * 1000

// This test is heavy (it packs the tarball, installs it, and reaches the network
// for shadcn). It only runs when explicitly requested via `pnpm test:pack` so the
// default int gate stays fast. It is the only test that exercises the *published*
// artifact end to end: dist builds, the files whitelist ships the assets, the
// runtime deps resolve, the asset anchor resolves from an installed location, and
// the bin runs under plain Node with no tsx.
const runPackTest = process.env.RUN_PACK_TEST === '1'

/* Paths are relative to `root`, not to the directory being walked, so nested
   entries keep their full package-relative path. */
const listFilesRecursive = async (dir: string, root = dir): Promise<string[]> => {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(dir, entry.name)

      if (entry.isDirectory()) {
        return listFilesRecursive(entryPath, root)
      }

      return [path.relative(root, entryPath).split(path.sep).join('/')]
    }),
  )

  return files.flat().sort()
}

;(runPackTest ? describe : describe.skip)('payload-components packed artifact', () => {
  const tempDirs: string[] = []

  afterAll(async () => {
    await Promise.all(tempDirs.map((tempDir) => rm(tempDir, { force: true, recursive: true })))
  })

  it('installs page blocks and article components via the published bin', async () => {
    const packDir = await mkdtemp(path.join(os.tmpdir(), 'payload-components-pack-'))
    const toolDir = await mkdtemp(path.join(os.tmpdir(), 'payload-components-tool-'))
    tempDirs.push(packDir, toolDir)

    // `pnpm pack` runs the prepack hook (pnpm build:cli) and emits the tarball.
    await runCommand({
      args: ['pack', '--pack-destination', packDir],
      captureOutput: true,
      command: 'pnpm',
      cwd: repoRoot,
      env: process.env,
      timeoutMs: packCommandTimeoutMs,
    })

    const packEntries = await readdir(packDir)
    const tarball = packEntries.find((entry) => entry.endsWith('.tgz'))

    expect(tarball, 'pnpm pack should produce a .tgz').toBeTruthy()

    const tarballPath = path.join(packDir, tarball as string)
    expect((await stat(tarballPath)).size, 'Keep the CLI tarball under 2 MiB').toBeLessThan(
      2 * 1024 * 1024,
    )

    // Install the tarball into an isolated harness so only the package's real
    // runtime deps (ajv + semver) are pulled — never the Next.js site deps.
    await writeFile(
      path.join(toolDir, 'package.json'),
      `${JSON.stringify({ name: 'payload-components-pack-harness', private: true }, null, 2)}\n`,
      'utf8',
    )
    await runCommand({
      args: ['install', tarballPath, '--no-audit', '--no-fund'],
      captureOutput: true,
      command: 'npm',
      cwd: toolDir,
      env: process.env,
      timeoutMs: packCommandTimeoutMs,
    })

    const installedPackageDir = path.join(toolDir, 'node_modules', 'payload-components')
    const cliEntry = path.join(installedPackageDir, 'dist', 'cli.js')
    const filesBefore = await listFilesRecursive(installedPackageDir)
    const installedPackageJson = JSON.parse(
      await readFile(path.join(installedPackageDir, 'package.json'), 'utf8'),
    ) as { dependencies?: Record<string, string>; version: string }
    const bundledCli = await readFile(cliEntry, 'utf8')

    expect(Object.keys(installedPackageJson.dependencies ?? {}).sort()).toEqual(['ajv', 'semver'])
    expect(bundledCli).not.toContain('@playwright/test')
    expect(bundledCli).not.toContain('playwright')
    // Ship exactly one small verification record per template, without the
    // project ZIPs or the previous dist/sites/files directory of asset blobs.
    const catalog = (await readdir(path.join(repoRoot, 'payload-components/templates')))
      .filter((name) => name.endsWith('.json'))
      .sort()
    expect(filesBefore.filter((file) => file.startsWith('dist/sites/'))).toEqual(
      catalog.map((name) => 'dist/sites/' + name),
    )
    expect(filesBefore.filter((file) => file.endsWith('.zip'))).toEqual([])
    for (const name of catalog) {
      const { revision } = JSON.parse(
        await readFile(
          path.join(installedPackageDir, 'payload-components/templates', name),
          'utf8',
        ),
      )
      const index = JSON.parse(
        await readFile(path.join(installedPackageDir, 'dist/sites', name), 'utf8'),
      )
      const zip = await readFile(
        path.join(repoRoot, 'public/sites', path.basename(name, '.json') + '.zip'),
      )
      expect(index, name).toEqual({
        revision,
        version: installedPackageJson.version,
        bytes: zip.length,
        sha256: createHash('sha256').update(zip).digest('hex'),
      })
    }

    /* Every data asset the CLI reads at runtime has to be in the files
       allowlist, or a command silently stops working once published. */
    for (const asset of [
      'dist/THIRD-PARTY-LICENSES.txt',
      'dist/sites/saas-launch.json',
      'payload-components/registry.json',
      'payload-components/install-baselines.json',
      'payload-components/support-matrix.json',
      'payload-components/manifests/hero-basic.json',
      'payload-components/templates/saas-launch.json',
      'payload-components/source/blocks/shared/localizeFields.ts',
    ]) {
      expect(filesBefore, `${asset} must ship in the package`).toContain(asset)
    }

    /* Libraries copied into the CLI have to carry their license text along. */
    const licenses = await readFile(
      path.join(installedPackageDir, 'dist', 'THIRD-PARTY-LICENSES.txt'),
      'utf8',
    )
    for (const library of [
      'cross-spawn',
      'fflate',
      'isexe',
      'path-key',
      'shebang-command',
      'shebang-regex',
      'which',
    ]) {
      expect(licenses, `${library} is bundled without its license`).toMatch(
        new RegExp(`^${library} \\d`, 'm'),
      )
    }

    // Intercept fetch only in these child processes. The candidate release
    // doesn't exist yet, so serve the exact ZIP produced by prepack.
    const newSite = path.join(toolDir, 'my new site')
    const preload = pathToFileURL(
      path.join(repoRoot, 'tools/payload-components/smoke/site-download.mjs'),
    ).href
    const createSite = (mode: 'plan' | 'tampered' | 'install') =>
      runCommand({
        command: process.execPath,
        args: [
          '--import',
          preload,
          cliEntry,
          'create-site',
          'gelato-shop',
          newSite,
          ...(mode === 'plan' ? ['--dry-run'] : []),
        ],
        captureOutput: true,
        cwd: toolDir,
        env: { ...process.env, SITE_SMOKE_CORRUPT: mode === 'tampered' ? '1' : '0' },
        timeoutMs: packCommandTimeoutMs,
      })
    await createSite('plan')
    await expect(stat(newSite)).rejects.toMatchObject({ code: 'ENOENT' })

    // A same-size ZIP with a modified timestamp must fail before any writes.
    await expect(createSite('tampered')).rejects.toMatchObject({
      stderr: expect.stringMatching(/SHA-256/i),
    })
    await expect(stat(newSite)).rejects.toMatchObject({ code: 'ENOENT' })

    await createSite('install')
    const site = await listFilesRecursive(newSite)
    expect(site).toEqual(
      expect.arrayContaining([
        '.env',
        '.gitignore',
        'src/payload.config.ts',
        'src/blocks/index.ts',
        'src/app/(payload)/admin/[[...segments]]/page.tsx',
        'public/templates/gelato-shop/cones.webp',
      ]),
    )
    expect(site).not.toContain('site.db')
    expect(site.some((name) => name.startsWith('node_modules/'))).toBe(false)
    expect(site.some((name) => name.includes('/posters/'))).toBe(false)
    const { fixtureDir, manifest } = await createInstallFixture('hero-basic')
    tempDirs.push(fixtureDir)

    // Run the *installed* bin under plain Node (no tsx) against the fixture.
    await runCommand({
      args: [cliEntry, 'add', manifest.name, '--cwd', fixtureDir, '--demo'],
      captureOutput: true,
      command: process.execPath,
      cwd: toolDir,
      env: process.env,
      timeoutMs: packCommandTimeoutMs,
    })

    await expectInstalledComponents(fixtureDir, [manifest])
    const demoScript = await readFile(
      path.join(fixtureDir, 'payload-components', `seed-${manifest.name}.ts`),
      'utf8',
    )
    const demoState = JSON.parse(
      await readFile(
        path.join(fixtureDir, '.payload-components', 'demo-state', `${manifest.name}.json`),
        'utf8',
      ),
    ) as { component: string; pageId: unknown; token: string }

    expect(demoScript).toContain("_status: 'draft'")
    expect(demoScript).toContain(`const ownershipToken = '${demoState.token}'`)
    expect(demoState).toMatchObject({
      component: manifest.name,
      pageId: null,
    })

    // Every other fixture here is a pnpm project. An npm project goes through npx
    // instead, which is what failed on Windows (#655).
    const { fixtureDir: npmDir, manifest: npmComponent } = await createInstallFixture('hero-basic')
    tempDirs.push(npmDir)
    await rm(path.join(npmDir, 'pnpm-lock.yaml'))
    await writeFile(
      path.join(npmDir, 'package-lock.json'),
      `${JSON.stringify({ lockfileVersion: 3, name: 'npm-project', packages: {}, requires: true })}\n`,
      'utf8',
    )
    await runCommand({
      args: [cliEntry, 'add', npmComponent.name, '--cwd', npmDir],
      captureOutput: true,
      command: process.execPath,
      cwd: toolDir,
      env: process.env,
      timeoutMs: packCommandTimeoutMs,
    })
    await expectInstalledComponents(npmDir, [npmComponent])

    // These commands are advertised by the catalog. Exercise the installed
    // artifact so missing bundled manifests or sources cannot pass unnoticed.
    for (const slug of [
      'collection-query',
      'contact-form-basic',
      'post-hero',
      'author-card',
      'newsletter-callout',
      'related-posts',
      'poll',
    ]) {
      const { fixtureDir: targetDir, manifest: component } = await createInstallFixture(slug)
      tempDirs.push(targetDir)
      const editor =
        component.installMode === 'editor-block'
          ? await createEditorFixture(undefined, targetDir)
          : null
      const hosts = ['src/blocks/RenderBlocks.tsx', 'src/collections/Pages/index.ts']
      const hostsBefore = await Promise.all(
        hosts.map((file) => readFile(path.join(targetDir, file), 'utf8')),
      )

      if (component.installMode === 'file-only') {
        const packagePath = path.join(targetDir, 'package.json')
        const fixturePackage = JSON.parse(await readFile(packagePath, 'utf8'))
        fixturePackage.scripts = {
          'generate:types': 'node -e "process.exit(1)"',
          'generate:importmap': 'node -e "process.exit(1)"',
        }
        await writeFile(packagePath, `${JSON.stringify(fixturePackage, null, 2)}\n`)
      }

      // Reinstall must preserve unique wiring and a complete install record.
      for (let attempt = 0; attempt < 2; attempt += 1) {
        await runCommand({
          args: [cliEntry, 'add', slug, '--cwd', targetDir],
          captureOutput: true,
          command: process.execPath,
          cwd: toolDir,
          env: process.env,
          timeoutMs: packCommandTimeoutMs,
        })
      }

      if (editor) {
        expect(await editor.read('postsContent')).toContain(
          'blocks: [Poll, Banner, Code, MediaBlock]',
        )
        expect(await editor.read('richText')).toContain('poll: ({ node }) => <PollBlock')
        expect(await editor.read('collections')).toContain('[PollVotes, Pages, Posts, Media]')
        expect(
          await Promise.all(hosts.map((file) => readFile(path.join(targetDir, file), 'utf8'))),
        ).toEqual(hostsBefore)
      } else if (component.installMode === 'file-only') {
        expect(
          await Promise.all(hosts.map((file) => readFile(path.join(targetDir, file), 'utf8'))),
        ).toEqual(hostsBefore)
        for (const file of component.files) {
          expect((await readFile(path.join(targetDir, file), 'utf8')).length).toBeGreaterThan(0)
        }
        const state = JSON.parse(
          await readFile(path.join(targetDir, '.payload-components/state.json'), 'utf8'),
        )
        expect(state.components[slug]).toMatchObject({
          status: 'installed',
          manifestVersion: component.version,
          patchedFiles: [],
        })
      } else {
        await expectInstalledComponents(targetDir, [component])
      }
    }

    // The install must not write into the package dir (it may be read-only under
    // a global npx cache); all writes go to an OS tmpdir and the target project.
    const filesAfter = await listFilesRecursive(installedPackageDir)
    expect(filesAfter).toEqual(filesBefore)
  }, 600000)
})
