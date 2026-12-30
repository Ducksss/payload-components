import { mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { components } from '../../src/generated/component-catalog.json'
import { parseRecipe, serializeRecipe } from '../../src/lib/install-recipe'
import { captureCommandOutput } from '../../tools/payload-components/command-output'
import { recipeCommand } from '../../tools/payload-components/commands/recipe'
import { loadState, recordInstallAttempt, saveState } from '../../tools/payload-components/state'
import { themeCSS } from '../../tools/payload-components/theme-css'

import { createInstallFixtureForComponents } from './payload-components-fixture'

const hero = components.find(({ slug }) => slug === 'hero-basic')!
const grid = components.find(({ slug }) => slug === 'feature-grid-basic')!
const theme = { hue: 0, radiusRem: 0.625 }
const recipe = { schemaVersion: 1, components: [hero, grid], theme }
const directories: string[] = []

afterEach(async () => {
  await Promise.all(directories.splice(0).map((dir) => rm(dir, { force: true, recursive: true })))
})

const makeDirectory = async () => {
  const cwd = await mkdtemp(path.join(os.tmpdir(), 'payload-recipes-'))
  directories.push(cwd)
  return cwd
}

const makeFixture = async () => {
  const { fixtureDir, manifests } = await createInstallFixtureForComponents(
    [hero.slug, grid.slug],
    { preseedSource: true },
  )
  directories.push(fixtureDir)
  return { cwd: fixtureDir, manifests }
}

const run = (options: Parameters<typeof recipeCommand>[0]) =>
  captureCommandOutput(() => recipeCommand(options))

describe('catalog and CLI recipe format', () => {
  it('keeps the guide example compatible with the shipped catalog', async () => {
    const guide = await readFile('content/docs/recipes.mdx', 'utf8')
    const sample = guide.split('```json\n')[1].split('```')[0]
    const example = parseRecipe(sample)
    for (const { slug, version } of example.components) {
      expect(components).toContainEqual({ slug, version })
    }
  })

  it('serializes the whole catalog and round-trips numeric zero and partial theme choices', () => {
    const json = serializeRecipe({ components, theme: { radiusRem: 0 } })
    expect(json.endsWith('\n')).toBe(true)
    expect(parseRecipe(json)).toEqual({ schemaVersion: 1, components, theme: { radiusRem: 0 } })
    expect(parseRecipe(serializeRecipe({ components: [grid], theme: { hue: 360 } }))).toEqual({
      schemaVersion: 1,
      components: [grid],
      theme: { hue: 360 },
    })
  })

  it.each([
    ['{', /Invalid recipe JSON/],
    ['null', /object/],
    [JSON.stringify({ ...recipe, schemaVersion: 2 }), /schemaVersion/],
    [JSON.stringify({ ...recipe, components: [] }), /at least one/],
    [JSON.stringify({ ...recipe, components: [hero, hero] }), /Duplicate/],
    [JSON.stringify({ ...recipe, components: [{ ...hero, slug: '@remote/block' }] }), /slug/],
    [JSON.stringify({ ...recipe, components: [{ ...hero, version: '^1.0.0' }] }), /exact version/],
    [JSON.stringify({ ...recipe, components: [{ ...hero, localized: 'yes' }] }), /boolean/],
    [JSON.stringify({ ...recipe, postInstall: ['run'] }), /Unexpected key/],
    [
      JSON.stringify({ ...recipe, components: [{ ...hero, target: 'src/code.ts' }] }),
      /Unexpected key/,
    ],
    [JSON.stringify({ ...recipe, theme: { css: '@import url(x)' } }), /Unexpected key/],
    [JSON.stringify({ ...recipe, theme: {} }), /needs hue/],
    [JSON.stringify({ ...recipe, theme: { hue: 361 } }), /hue/],
    [JSON.stringify({ ...recipe, theme: { hue: '0' } }), /hue/],
    [JSON.stringify({ ...recipe, theme: { radiusRem: -1 } }), /radiusRem/],
    [JSON.stringify({ ...recipe, theme: { radiusRem: 2.1 } }), /radiusRem/],
  ] as const)('rejects invalid recipe input %#', (json, message) => {
    expect(() => parseRecipe(json)).toThrow(message)
  })
})

describe('recipe command', () => {
  it('exports a catalog selection in order, previews without creating directories, and refuses overwrite', async () => {
    const cwd = await makeDirectory()
    const file = 'recipes/starter.json'
    const options = { cwd, args: ['export', file, grid.slug, hero.slug], ...theme }
    const json = serializeRecipe({ components: [grid, hero], theme })
    expect(await run({ ...options, dryRun: true })).toContain(json.trim())
    expect(await readdir(cwd)).toEqual([])
    await run(options)
    expect(await readFile(path.join(cwd, file), 'utf8')).toBe(json)
    await expect(run({ cwd, args: ['export', file, hero.slug] })).rejects.toThrow(/already exists/)
    expect(await readFile(path.join(cwd, file), 'utf8')).toBe(json)
  })

  it('can export a single block without importing private project CSS or content', async () => {
    const { cwd } = await makeFixture()
    await writeFile(path.join(cwd, 'src/app/payload-components.css'), '/* custom client CSS */')
    await run({ cwd, args: ['export', 'starter.json', hero.slug] })
    const source = await readFile(path.join(cwd, 'starter.json'), 'utf8')
    expect(parseRecipe(source)).toEqual({ schemaVersion: 1, components: [hero] })
    const output = await run({ cwd, args: ['apply', 'starter.json'], dryRun: true })
    expect(output).toContain(`${hero.slug}@${hero.version}`)
    expect(output).not.toContain('custom client CSS')
  })

  it('rejects extra arguments, missing selections, and unsafe paths even during preview', async () => {
    const cwd = await makeDirectory()
    await expect(run({ cwd, args: ['apply', 'test.json', hero.slug] })).rejects.toThrow(/Use/)
    await expect(run({ cwd, args: ['apply', 'test.json'], hue: 15 })).rejects.toThrow(/export/)
    await expect(run({ cwd, args: ['export', 'test.json'] })).rejects.toThrow(
      /No components installed/,
    )
    await expect(run({ cwd, args: ['export', 'test.json', '@vendor/foo'] })).rejects.toThrow(
      /Unknown/,
    )
    for (const file of ['../other.json', '.payload-components/new.json', 'run.ts']) {
      await expect(run({ cwd, args: ['export', file, hero.slug], dryRun: true })).rejects.toThrow()
    }
    expect(await readdir(cwd)).toEqual([])

    const outside = await makeDirectory()
    await symlink(outside, path.join(cwd, 'linked'), 'junction')
    await expect(run({ cwd, args: ['export', 'linked/test.json', hero.slug] })).rejects.toThrow(
      /symbolic link/,
    )
    expect(await readdir(outside)).toEqual([])
  })

  it('does not silently export an incomplete, stale or unknown install', async () => {
    const {
      cwd,
      manifests: [manifest],
    } = await makeFixture()
    await recordInstallAttempt({
      cwd,
      manifest,
      patchedFiles: [],
      targetId: 'payload-website-starter',
    })
    const args = ['export', 'team.json']
    await expect(run({ cwd, args })).rejects.toThrow(/Finish installing/)
    const state = await loadState(cwd)
    const entry = state.components[manifest.name]
    entry.status = 'installed'
    entry.installedAt = new Date().toISOString()
    entry.manifestVersion = '0.0.1'
    await saveState(cwd, state)
    await expect(run({ cwd, args })).rejects.toThrow(/installed at 0.0.1/)
    state.components = { 'missing-block': entry }
    await saveState(cwd, state)
    await expect(run({ cwd, args })).rejects.toThrow(/Unknown component "missing-block"/)
    expect(await readdir(cwd)).not.toContain('team.json')
  })

  it('checks the last pin and theme conflict before touching the first block', async () => {
    const { cwd } = await makeFixture()
    const file = path.join(cwd, 'starter.json')
    const apply = () => run({ cwd, args: ['apply', 'starter.json'] })
    const original = await readFile(path.join(cwd, 'src/blocks/RenderBlocks.tsx'), 'utf8')
    await writeFile(file, ' '.repeat(256 * 1024 + 1))
    await expect(apply()).rejects.toThrow(/256 KiB/)
    await writeFile(file, serializeRecipe({ components: [hero, { ...grid, version: '0.0.1' }] }))
    await expect(apply()).rejects.toThrow(/requires.*feature-grid-basic.*0.0.1/)
    await writeFile(
      file,
      serializeRecipe({ components: [hero, { ...grid, slug: 'unknown-block' }] }),
    )
    await expect(apply()).rejects.toThrow(/Unknown component "unknown-block"/)
    await writeFile(file, serializeRecipe({ components: [hero, grid], theme }))
    const css = path.join(cwd, 'src/app/payload-components.css')
    await writeFile(css, '/* Custom work */')
    await expect(apply()).rejects.toThrow(/Refusing to overwrite/)
    expect(await readFile(css, 'utf8')).toBe('/* Custom work */')
    expect(await readFile(path.join(cwd, 'src/blocks/RenderBlocks.tsx'), 'utf8')).toBe(original)
    expect((await loadState(cwd)).components).toEqual({})
  })

  it('applies a catalog download through the real installer, preserving per-block localization and theme on re-export', async () => {
    const { cwd } = await makeFixture()
    const json = serializeRecipe({ components: [{ ...hero, localized: true }, grid], theme })
    await writeFile(path.join(cwd, 'team.json'), json)
    const args = ['apply', 'team.json']
    const stylesheet = path.join(cwd, 'src/app/globals.css')
    const before = await readFile(stylesheet, 'utf8')
    const preview = await run({ cwd, args, dryRun: true })
    expect(preview).toContain(`${hero.slug}@${hero.version}`)
    expect(preview).toContain(JSON.stringify(theme))
    expect(preview).toContain(grid.slug)
    expect(preview).toContain('payload-components.css')
    expect(preview).not.toContain('could not verify')
    expect(await readFile(stylesheet, 'utf8')).toBe(before)
    expect((await loadState(cwd)).components).toEqual({})

    await run({ cwd, args })
    const state = await loadState(cwd)
    expect(state.components[hero.slug]).toMatchObject({ status: 'installed', localized: true })
    expect(state.components[grid.slug].localized).not.toBe(true)
    expect(await readFile(path.join(cwd, 'src/app/payload-components.css'), 'utf8')).toBe(
      themeCSS(theme),
    )
    expect(await readFile(stylesheet, 'utf8')).toContain('payload-components.css')
    await run({ cwd, args: ['export', 'copy.json'] })
    expect(await readFile(path.join(cwd, 'copy.json'), 'utf8')).toBe(json)
    await run({ cwd, args })
    expect((await readFile(stylesheet, 'utf8')).match(/payload-components\.css/g)).toHaveLength(1)
  }, 30_000)
})
