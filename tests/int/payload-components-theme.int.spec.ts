import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import postcss, { type Root } from 'postcss'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { captureCommandOutput } from '../../tools/payload-components/command-output'
import { doctorCommand } from '../../tools/payload-components/commands/doctor'
import {
  getThemeWarning,
  prepareTheme,
  readInstalledTheme,
  themeCommand,
} from '../../tools/payload-components/theme'
import { themeCSS } from '../../tools/payload-components/theme-css'
import { createStyleConsumer, tailwindEntry } from '../support/consumer-theme'
import { createInstallFixture } from './payload-components-fixture'

describe('optional Tailwind v4 consumer theme', () => {
  let cwd: string
  beforeEach(async () => {
    cwd = await mkdtemp(path.join(tmpdir(), 'payload-components-theme-'))
  })
  afterEach(async () => {
    await rm(cwd, { recursive: true, force: true })
  })

  const entry = async (text: string) => {
    const folder = path.join(cwd, 'src/app')
    await mkdir(folder, { recursive: true })
    const filePath = path.join(folder, 'globals.css')
    await writeFile(filePath, text)
    return { filePath, themePath: path.join(folder, 'payload-components.css') }
  }
  const run = (options = {}) => captureCommandOutput(() => themeCommand({ cwd, ...options }))

  it('reports missing tokens as a non-blocking doctor finding, then clears it without recording a block', async () => {
    const { fixtureDir } = await createInstallFixture('hero-basic')
    try {
      const report = async () =>
        JSON.parse(await captureCommandOutput(() => doctorCommand({ cwd: fixtureDir, json: true })))
      const before = await report()
      expect(before.exitCode).toBe(0)
      expect(before.findings).toContainEqual(
        expect.objectContaining({
          status: 'warn',
          scope: 'theme',
          message: expect.stringContaining('payload-components theme --dry-run'),
        }),
      )
      await captureCommandOutput(() => themeCommand({ cwd: fixtureDir }))
      expect((await report()).findings).not.toContainEqual(
        expect.objectContaining({ scope: 'theme' }),
      )
    } finally {
      await rm(fixtureDir, { recursive: true, force: true })
    }
  })

  it('preserves the entry byte-for-byte except for one import, previews without writing, and replays cleanly', async () => {
    const source =
      '\uFEFF/* 📦 @import "tailwindcss"; */\r\n@import "tailwindcss";\r\n:root { --radius: 1rem; }\r\n'
    const { filePath, themePath } = await entry(source)
    expect(await run({ dryRun: true })).toContain('payload-components.css')
    expect(await readFile(filePath, 'utf8')).toBe(source)
    await expect(readFile(themePath, 'utf8')).rejects.toMatchObject({ code: 'ENOENT' })
    await run()
    expect(await readFile(filePath, 'utf8')).toBe(
      source.replace(';\r\n:root', `;\r\n@import './payload-components.css';\r\n:root`),
    )
    expect(await readFile(themePath, 'utf8')).toBe(themeCSS())
    expect(themeCSS()).not.toContain('[data-payload-theme]')
    expect(await run()).toContain('already current')
    expect(await getThemeWarning(cwd)).toBeUndefined()
    expect(await readInstalledTheme(cwd)).toBeUndefined()
  })

  it('identifies host defaults, ignored comments and raw colors that are needed by gradients', async () => {
    const host = `@import 'tailwindcss';
@theme { --radius-panel: 9px; /* --tracking-title: -.2em; */ }
`
    const { filePath } = await entry(host)
    const plan = await run({ hue: 310, dryRun: true })
    expect(plan).toContain('Keeping existing Tailwind declarations for --radius-panel.')
    expect(plan).toContain('{"hue":310}')
    expect(plan).not.toContain('--tracking-title')
    await writeFile(
      filePath,
      host + themeCSS().replace('    --brand-200:', '    --other-brand-200:'),
    )
    expect(await getThemeWarning(cwd)).toContain('--brand-200')
    await writeFile(filePath, host + themeCSS())
    expect(await getThemeWarning(cwd)).toBeUndefined()
  })

  it('skips unconfigured hosts and refuses to guess between multiple Tailwind entries', async () => {
    expect(await getThemeWarning(cwd)).toBeUndefined()
    await entry(tailwindEntry)
    await mkdir(path.join(cwd, 'src/app/(frontend)'))
    await writeFile(path.join(cwd, 'src/app/(frontend)/globals.css'), tailwindEntry)
    await expect(run()).rejects.toThrow(/tailwind.css/)
    await writeFile(
      path.join(cwd, 'components.json'),
      JSON.stringify({ tailwind: { css: 'src/app/globals.css' } }),
    )
    const { themePath } = await prepareTheme({ cwd })
    expect(themePath).toBe(path.join(cwd, 'src/app/payload-components.css'))
  })

  it('round-trips zero, keeps the other setting on a partial change, and refuses local edits', async () => {
    const { filePath, themePath } = await entry(tailwindEntry)
    await run({ hue: '0', radiusRem: 0 })
    expect(await readInstalledTheme(cwd)).toEqual({ hue: 0, radiusRem: 0 })
    expect(await readFile(themePath, 'utf8')).toBe(themeCSS({ hue: 0, radiusRem: 0 }))
    await run({ radiusRem: '.75' })
    const changed = themeCSS({ hue: 0, radiusRem: 0.75 })
    expect(await readFile(themePath, 'utf8')).toBe(changed)
    expect(await getThemeWarning(cwd)).toBeUndefined()
    await writeFile(themePath, changed + '/* local */')
    await expect(run({ hue: 180 })).rejects.toThrow(/Refusing to overwrite/)
    expect(await readFile(themePath, 'utf8')).toBe(changed + '/* local */')
    expect(await readInstalledTheme(cwd)).toBeUndefined()
    await rm(themePath)
    expect(await getThemeWarning(cwd)).toContain('cannot find imported')
    await run()
    expect((await readFile(filePath, 'utf8')).match(/payload-components\.css/g)).toHaveLength(1)
  })

  it('rejects unsupported import forms, escapes, symlinks, and conflicting sidecars before any entry edit', async () => {
    const { filePath, themePath } = await entry('@tailwind utilities;')
    await expect(prepareTheme({ cwd })).rejects.toThrow(/Tailwind v4/)
    await writeFile(filePath, tailwindEntry)
    await writeFile(themePath, '/* unrelated */')
    await expect(run()).rejects.toThrow(/Refusing to overwrite/)
    await rm(themePath)
    await symlink(filePath, themePath)
    await expect(run()).rejects.toThrow(/symbolic link/)
    await writeFile(
      path.join(cwd, 'components.json'),
      JSON.stringify({ tailwind: { css: '../other.css' } }),
    )
    await expect(run()).rejects.toThrow(/unsafe project path/)
    expect(await readFile(filePath, 'utf8')).toBe(tailwindEntry)
    expect(await readInstalledTheme(cwd)).toBeUndefined()
  })

  it('accepts only bounded decimal settings', () => {
    for (const hue of [Number.NaN, Infinity, -1, 361, '0; background:red', '0x10', '']) {
      expect(() => themeCSS({ hue })).toThrow(/--hue/)
    }
    for (const radiusRem of [-1, 2.01, '10px'])
      expect(() => themeCSS({ radiusRem })).toThrow(/--radius/)
    expect(themeCSS({ radiusRem: 2, hue: 360 })).toContain('--radius: 2rem')
  })

  it('emits every utility generated by the catalog theme from the shipped source alone', async () => {
    const { compile } = await createStyleConsumer(cwd)
    const selectors = (root: Root) => {
      const set = new Set<string>()
      root.walkAtRules('layer', (layer) => {
        if (layer.params === 'utilities')
          layer.walkRules((rule) => {
            set.add(rule.selector)
          })
      })
      return set
    }
    const tokens: string[] = []
    postcss.parse(await readFile('src/app/globals.css', 'utf8')).walkAtRules('theme', (rule) => {
      tokens.push(rule.toString())
    })
    const reference = selectors(await compile('reference', tailwindEntry + tokens.join('\n')))
    const before = selectors(await compile('before'))
    await run()
    const after = selectors(await compile('after'))
    for (const selector of [
      '.rounded-inset',
      '.rounded-card',
      '.rounded-panel',
      '.rounded-frame',
      '.tracking-display',
      '.tracking-title',
      '.tracking-snug',
      '.tracking-heading',
      '.tracking-eyebrow',
      '.tracking-micro',
      '.bg-brand',
      '.text-brand-foreground',
      '.bg-brand-100',
      '.text-brand-600',
      '.bg-success\\/25',
    ]) {
      expect(reference.has(selector), selector).toBe(true)
      expect(before.has(selector), selector).toBe(false)
      expect(after.has(selector), selector).toBe(true)
    }
    expect([...reference].filter((selector) => !after.has(selector))).toEqual([])
  }, 20_000)
})
