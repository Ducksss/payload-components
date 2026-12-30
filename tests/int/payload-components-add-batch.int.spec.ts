import { createRequire } from 'node:module'
import { access, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { captureCommandOutput } from '../../tools/payload-components/command-output'
import { addBatchCommand } from '../../tools/payload-components/commands/add-batch'
import { hashSource } from '../../tools/payload-components/component-files'
import { verifyInstalledPayloadFragments } from '../../tools/payload-components/project'
import { getStatePath, loadState } from '../../tools/payload-components/state'
import * as utils from '../../tools/payload-components/utils'
import { createEditorFixture } from './editor-fixture'
import { createInstallFixtureForComponents } from './payload-components-fixture'

const dirs: string[] = []
const names = ['hero-basic', 'hero-split']
const layout = 'src/collections/Pages/index.ts'
const renderer = 'src/blocks/RenderBlocks.tsx'
const shared = 'src/blocks/shared/heroFields.ts'
const fixture = async (componentNames = names, preseedSource = false) => {
  const { fixtureDir: cwd, manifests } = await createInstallFixtureForComponents(componentNames, {
    preseedSource,
  })
  dirs.push(cwd)
  return { cwd, manifests, read: (file: string) => readFile(path.join(cwd, file), 'utf8') }
}

afterEach(async () => {
  vi.restoreAllMocks()
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { force: true, recursive: true })))
})

describe('batch installs', () => {
  it('delivers shared source once through the pinned shadcn CLI, then generates against the complete layout', async () => {
    const { cwd, manifests, read } = await fixture()
    const componentNames = [...names, names[0]]
    // Use the real shadcn build and add without downloading a CLI via dlx.
    const shadcn = createRequire(import.meta.url).resolve('shadcn')
    vi.spyOn(utils, 'getShadcnCommand').mockReturnValue({
      command: process.execPath,
      args: [shadcn],
    })
    const run = utils.runCommand
    const phases: string[] = []
    const commands = vi.spyOn(utils, 'runCommand').mockImplementation(async (options) => {
      const { args } = options
      if (args[0] === shadcn) {
        phases.push(args[1])
        expect(options.captureOutput).toBe(true)
        if (args[1] === 'add') {
          expect(args[2]).toEqual('./payload-components-batch.json')
          const item = JSON.parse(await readFile(path.join(options.cwd, args[2]), 'utf8')) as {
            files: { target: string }[]
          }
          const targets = item.files.map((file) => file.target)
          expect(targets).toEqual(
            [...new Set(manifests.flatMap((m) => m.files))].map((file) => `~/${file}`),
          )
          expect(targets.filter((file) => file.endsWith(shared))).toHaveLength(1)
        }
      } else {
        const script = args.at(-1)!
        phases.push(script)
        expect(['generate:types', 'generate:importmap']).toContain(script)
        const { components } = await loadState(cwd)
        for (const manifest of manifests) {
          expect(components[manifest.name].status).toBe('partial')
          expect((await verifyInstalledPayloadFragments({ cwd, manifest })).isValid).toBe(true)
        }
      }
      return await run({ ...options, captureOutput: true })
    })
    const add = () => captureCommandOutput(() => addBatchCommand({ cwd, componentNames }))
    const output = await add()
    expect(phases).toEqual(['build', 'add', 'generate:types', 'generate:importmap'])
    expect(output).toContain('2 installed')
    const state = await readFile(getStatePath(cwd), 'utf8')
    const { components } = await loadState(cwd)
    for (const manifest of manifests) {
      expect(components[manifest.name].status).toBe('installed')
      expect(Object.keys(components[manifest.name].fileHashes).sort()).toEqual(
        [...manifest.files].sort(),
      )
    }
    expect(components['hero-basic'].fileHashes[shared]).toBe(hashSource(await read(shared)))
    expect(components['hero-split'].fileHashes[shared]).toBe(
      components['hero-basic'].fileHashes[shared],
    )
    expect(await read('src/payload-types.ts')).toContain('Page')
    expect(await read('src/app/(payload)/admin/importMap.js')).toContain('importMap')

    commands.mockClear()
    expect(await add()).toContain('2 already installed')
    expect(commands).not.toHaveBeenCalled()
    expect(await readFile(getStatePath(cwd), 'utf8')).toBe(state)
  }, 30000)

  it('shows the exact combined changes, deduplicates shared UI and npm dependencies and selects the stricter range', async () => {
    const componentNames = ['pricing-cards', 'feature-icon-grid', 'feature-accordion']
    const { cwd, read } = await fixture(componentNames, true)
    const packageFile = path.join(cwd, 'package.json')
    const pkg = JSON.parse(await read('package.json'))
    delete pkg.dependencies['lucide-react']
    await writeFile(packageFile, JSON.stringify(pkg))
    const badge = path.join(cwd, 'src/components/ui/badge.tsx')
    const badgeSource = await readFile(badge, 'utf8')
    await rm(badge)
    const before = await read(layout)
    const commands = vi.spyOn(utils, 'runCommand').mockImplementation(async ({ args }) => {
      if (args.includes('badge')) {
        await writeFile(badge, badgeSource)
      } else if (args[0] === 'add') {
        pkg.dependencies['lucide-react'] = '0.563.0'
        await writeFile(packageFile, JSON.stringify(pkg))
      }
      return { stdout: '', stderr: '' }
    })
    const add = (dryRun = false) =>
      captureCommandOutput(() => addBatchCommand({ cwd, componentNames, dryRun }))
    const output = await add(true)
    expect(commands).not.toHaveBeenCalled()
    expect(await read(layout)).toBe(before)
    await expect(access(getStatePath(cwd))).rejects.toMatchObject({ code: 'ENOENT' })
    expect(output.match(/would install registry dependency badge/g)).toHaveLength(1)
    expect(output.match(/lucide-react@>=0\.418\.0 <2\.0\.0/g)).toHaveLength(1)
    expect(output.match(/generate:types/g)).toHaveLength(1)
    expect(output.match(/generate:importmap/g)).toHaveLength(1)
    expect(output).toContain(`+++ b/${layout}`)
    expect(output).toContain(`+++ b/${renderer}`)
    const line = output
      .split('\n')
      .find(
        (line) =>
          line.startsWith('+') &&
          line.includes('blocks: [PricingCards, FeatureIconGrid, FeatureAccordion]'),
      )
    expect(line).toBeTruthy()
    await add()
    expect(await read(layout)).toContain(line!.slice(1))
    expect(commands.mock.calls.map(([call]) => call.args)).toEqual([
      ['dlx', utils.shadcnCliPackage, 'add', 'badge', '--cwd', cwd, '--yes'],
      ['add', 'lucide-react@>=0.418.0 <2.0.0'],
      ['generate:types'],
      ['generate:importmap'],
    ])
    commands.mockClear()
    await add()
    expect(commands).not.toHaveBeenCalled()
  })

  it('keeps healthy owners and consumer edits intact across a failed generator and retry', async () => {
    const componentNames = [...names, 'hero-video']
    const { cwd, read } = await fixture(componentNames, true)
    const commands = vi.spyOn(utils, 'runCommand').mockResolvedValue({ stdout: '', stderr: '' })
    await captureCommandOutput(() => addBatchCommand({ cwd, componentNames: [names[0]] }))
    const healthy = (await loadState(cwd)).components[names[0]]
    const edited = (await read(shared)) + '// local change\n'
    await writeFile(path.join(cwd, shared), edited)
    const install = (localizedComponents?: string[]) =>
      captureCommandOutput(() => addBatchCommand({ cwd, componentNames, localizedComponents }))
    commands.mockClear()
    commands
      .mockResolvedValueOnce({ stdout: '', stderr: '' })
      .mockRejectedValueOnce(new Error('import map failed'))
    await expect(install(['hero-split'])).rejects.toThrow('import map failed')
    const partial = await loadState(cwd)
    expect(partial.components[names[0]]).toEqual(healthy)
    for (const name of componentNames.slice(1)) {
      expect(partial.components[name]).toMatchObject({
        status: 'partial',
        lastError: { stage: 'post-install', message: 'import map failed' },
      })
    }
    expect(partial.components['hero-split'].localized).toBe(true)
    expect(partial.components['hero-video'].localized).toBeUndefined()
    const ownPath = 'src/blocks/HeroVideo/Video.tsx'
    const shipped = await read(ownPath)
    const changed = shipped + '// edit between attempts\n'
    await writeFile(path.join(cwd, ownPath), changed)
    const patched = await read(layout)
    commands.mockClear()
    await install()
    expect(commands.mock.calls.map(([call]) => call.args)).toEqual([
      ['generate:types'],
      ['generate:importmap'],
    ])
    const complete = await loadState(cwd)
    expect(complete.components[names[0]]).toEqual(healthy)
    expect(await read(shared)).toBe(edited)
    expect(await read(layout)).toBe(patched)
    expect(await read(ownPath)).toBe(changed)
    expect(complete.components['hero-video'].fileHashes[ownPath]).toBe(hashSource(shipped))
    expect(
      (await read('src/blocks/HeroSplit/config.ts')).match(/fields: localizeFields\(/g),
    ).toHaveLength(1)
    expect(await read('src/blocks/HeroVideo/config.ts')).not.toContain('localizeFields')
    for (const name of componentNames.slice(1)) {
      expect(complete.components[name]).toMatchObject({ status: 'installed', lastError: null })
      expect(complete.components[name].fileHashes[shared]).toBe(healthy.fileHashes[shared])
    }
  })

  it('patches Posts, RichText, collections and Page hosts before generating once for the entire selection', async () => {
    const componentNames = ['smart-embed', 'hero-basic', 'poll']
    const { cwd, manifests } = await fixture(componentNames, true)
    await createEditorFixture(undefined, cwd)
    const commands = vi.spyOn(utils, 'runCommand').mockImplementation(async () => {
      for (const manifest of manifests) {
        expect((await verifyInstalledPayloadFragments({ cwd, manifest })).isValid).toBe(true)
      }
      return { stdout: '', stderr: '' }
    })
    const run = () => captureCommandOutput(() => addBatchCommand({ cwd, componentNames }))
    await run()
    expect(commands.mock.calls.map(([call]) => call.args)).toEqual([
      ['generate:types'],
      ['generate:importmap'],
    ])
    expect((await loadState(cwd)).components.poll.patchedFiles).toContain('src/payload.config.ts')
    commands.mockClear()
    expect(await run()).toContain('3 already installed')
    expect(commands).not.toHaveBeenCalled()
  })

  it('journals a failed registry build and shows its captured diagnostics without touching any hosts', async () => {
    const { cwd, read } = await fixture()
    const before = await read(layout)
    const failure = Object.assign(new Error('registry build failed'), {
      stderr: 'could not read registry input',
    })
    vi.spyOn(utils, 'runCommand').mockRejectedValue(failure)
    const output = await captureCommandOutput(async () => {
      await expect(addBatchCommand({ cwd, componentNames: names })).rejects.toBe(failure)
    })
    expect(output).toContain('could not read registry input')
    expect(output).toContain('Confirmed wiring edits this run: none')
    expect(output).toContain('payload-components doctor')
    expect(await read(layout)).toBe(before)
    const { components } = await loadState(cwd)
    expect(Object.keys(components)).toEqual(names)
    for (const name of names)
      expect(components[name]).toMatchObject({
        status: 'partial',
        lastError: { stage: 'registry-build', message: 'registry build failed' },
      })
  })

  it('stops if a dependency installer touched a planned host and leaves all other hosts alone', async () => {
    const { cwd, read } = await fixture(names, true)
    const badge = path.join(cwd, 'src/components/ui/badge.tsx')
    const badgeSource = await readFile(badge, 'utf8')
    await rm(badge)
    const before = await read(renderer)
    const editedLayout = (await read(layout)) + '// editor changed the layout\n'
    const commands = vi.spyOn(utils, 'runCommand').mockImplementation(async () => {
      await writeFile(badge, badgeSource)
      await writeFile(path.join(cwd, layout), editedLayout)
      return { stdout: '', stderr: '' }
    })
    const install = () =>
      captureCommandOutput(() => addBatchCommand({ cwd, componentNames: names }))
    await expect(install()).rejects.toThrow('changed after preflight')
    expect(commands).toHaveBeenCalledOnce()
    expect(await read(renderer)).toBe(before)
    expect(await read(layout)).toBe(editedLayout)
    const { components } = await loadState(cwd)
    for (const name of names) {
      expect(components[name]).toMatchObject({
        status: 'partial',
        lastError: { stage: 'fragment-apply' },
      })
    }
    commands.mockReset().mockResolvedValue({ stdout: '', stderr: '' })
    await install()
    expect(await read(layout)).toContain('// editor changed the layout')
    expect(commands.mock.calls.map(([call]) => call.args)).toEqual([
      ['generate:types'],
      ['generate:importmap'],
    ])
  })

  it('leaves the attempt journal untouched when child process cleanup is uncertain', async () => {
    const { cwd } = await fixture(names, true)
    const interrupted = new utils.IncompleteCleanupError(new Error('aborted'))
    vi.spyOn(utils, 'runCommand').mockRejectedValue(interrupted)
    await expect(
      captureCommandOutput(() => addBatchCommand({ cwd, componentNames: names })),
    ).rejects.toBe(interrupted)
    const { components } = await loadState(cwd)
    for (const name of names) {
      expect(components[name]).toMatchObject({
        status: 'partial',
        lastError: null,
        installedAt: null,
      })
    }
  })

  it('records a pre-existing install without rewriting it or rerunning commands', async () => {
    const { cwd, read } = await fixture(names, true)
    const commands = vi.spyOn(utils, 'runCommand').mockResolvedValue({ stdout: '', stderr: '' })
    const run = () => captureCommandOutput(() => addBatchCommand({ cwd, componentNames: names }))
    await run()
    await rm(getStatePath(cwd))
    commands.mockClear()
    const before = await read(layout)
    expect(await run()).toContain('2 recorded')
    expect(commands).not.toHaveBeenCalled()
    expect(await read(layout)).toBe(before)
    expect(Object.keys((await loadState(cwd)).components)).toEqual(names)
  })

  it.each([true, false])(
    'preflights the final component and namespace before any writes (dry run %s)',
    async (dryRun) => {
      const { cwd, read } = await fixture()
      const before = await read(renderer)
      const commands = vi
        .spyOn(utils, 'runCommand')
        .mockRejectedValue(new Error('unexpected subprocess'))
      const add = (last: string, demo = false) =>
        addBatchCommand({ cwd, componentNames: [...names, last], dryRun, demo })
      await expect(add('not-a-block')).rejects.toThrow('Unknown component')
      await expect(add('smart-embed', true)).rejects.toThrow('Post editor block')
      await expect(add('@unknown/section')).rejects.toThrow('Unknown registry')
      expect(commands).not.toHaveBeenCalled()
      expect(await read(renderer)).toBe(before)
      await expect(access(getStatePath(cwd))).rejects.toMatchObject({ code: 'ENOENT' })
      await expect(access(path.join(cwd, shared))).rejects.toMatchObject({ code: 'ENOENT' })
    },
  )

  it('leaves the batch partial when the registry reports success without delivering files', async () => {
    const { cwd, read } = await fixture()
    const before = await read(renderer)
    vi.spyOn(utils, 'runCommand').mockResolvedValue({ stdout: '', stderr: '' })
    await expect(
      captureCommandOutput(() => addBatchCommand({ cwd, componentNames: names })),
    ).rejects.toThrow('hero-basic.json')
    const { components } = await loadState(cwd)
    for (const name of names) {
      expect(components[name]).toMatchObject({
        status: 'partial',
        lastError: { stage: 'registry-add' },
      })
    }
    expect(await read(renderer)).toBe(before)
  })
})
