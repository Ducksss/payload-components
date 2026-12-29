import { readFile, readdir, rm } from 'node:fs/promises'
import path from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import * as add from '../../tools/payload-components/commands/add'
import * as batch from '../../tools/payload-components/commands/add-batch'
import { addTemplateCommand } from '../../tools/payload-components/commands/add-template'
import { templatesCommand } from '../../tools/payload-components/commands/templates'
import { loadTemplateManifest } from '../../tools/payload-components/templates'

import { createInstallFixtureForComponents } from './payload-components-fixture'

const fixtureDirs: string[] = []

afterEach(async () => {
  await Promise.all(fixtureDirs.splice(0).map((dir) => rm(dir, { force: true, recursive: true })))
  vi.restoreAllMocks()
})

const captureOutput = () => {
  const output: string[] = []
  vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
    output.push(String(chunk))
    return true
  })
  return () => output.join('')
}

const makeFixture = async () => {
  const { fixtureDir } = await createInstallFixtureForComponents(['hero-basic'])
  fixtureDirs.push(fixtureDir)
  return fixtureDir
}

const setup = async () => ({
  cwd: await makeFixture(),
  install: vi.spyOn(batch, 'addBatchCommand').mockResolvedValue(undefined),
  notice: vi.spyOn(add, 'warnWhenNoLocalesDeclared').mockResolvedValue(undefined),
  output: captureOutput(),
})

describe('add-template', () => {
  it('installs every block once and prints the page plan to assemble in the admin', async () => {
    const { cwd, install, output } = await setup()
    const template = await loadTemplateManifest('portfolio-solo')

    await addTemplateCommand({ cwd, templateSlug: template.slug })

    expect(install).toHaveBeenCalledTimes(1)
    expect(install.mock.calls[0][0].componentNames).toEqual(template.components)
    expect(output()).toContain(`installed ${template.components.length} blocks`)
    expect(output()).toContain('Pages to assemble in /admin:')

    for (const page of template.pages) {
      expect(output()).toContain(`/${page.path} — ${page.label}`)
      expect(output()).toContain(page.components.join(' → '))
    }
  })

  it('installs only one page’s blocks, keeping distinct placements in the plan', async () => {
    const { cwd, install, output } = await setup()
    const template = await loadTemplateManifest('marketplace-wholesale')
    const [home] = template.pages

    await addTemplateCommand({ cwd, page: 'home', templateSlug: template.slug })

    const names = [...new Set(home.components)]
    expect(names.length).toBeLessThan(home.components.length)
    expect(install.mock.calls[0][0].componentNames).toEqual(names)
    expect(output()).toContain(home.components.join(' → '))
    expect(output()).not.toContain('/buyers —')
    expect(output()).toContain('--page home --demo --curated')
  })

  it.each([true, false])(
    'reports the locale situation once when localized=%s',
    async (localized) => {
      const { cwd, install, notice, output } = await setup()
      const template = await loadTemplateManifest('portfolio-solo')

      await addTemplateCommand({ cwd, localized, templateSlug: template.slug })

      expect(install).toHaveBeenCalledTimes(1)
      expect(install.mock.calls[0][0]).toMatchObject({
        componentNames: template.components,
        deferLocaleNotice: true,
        localized,
      })
      expect(notice).toHaveBeenCalledTimes(localized ? 1 : 0)
      expect(output().includes('Localization:')).toBe(localized)
    },
  )

  it('shows the selected page’s combined wiring diff and leaves the project untouched', async () => {
    const output = captureOutput()
    const cwd = await makeFixture()
    const readHost = () => readFile(path.join(cwd, 'src/blocks/RenderBlocks.tsx'), 'utf8')
    const before = await readHost()
    const files = await readdir(cwd, { recursive: true })

    await addTemplateCommand({ cwd, dryRun: true, page: 'menu', templateSlug: 'restaurant-bistro' })

    expect(output()).toContain('dry run for template "restaurant-bistro"')
    expect(output()).toContain('/menu — Menu')
    expect(output().match(/Replace #/g)).toHaveLength(8)
    expect(output()).toContain('Payload wiring:')
    expect(output()).toContain('HeroBasicBlock')
    expect(output()).not.toContain('ContactRoutingForm')
    expect(output()).toContain('No files were changed and no commands ran.')
    expect(await readHost()).toBe(before)
    expect(await readdir(cwd, { recursive: true })).toEqual(files)
  })

  it('rejects unknown templates and unsupported projects before installation', async () => {
    const { cwd, install } = await setup()
    await expect(addTemplateCommand({ cwd, templateSlug: 'no-such-template' })).rejects.toThrow(
      'Unknown template',
    )
    await expect(
      addTemplateCommand({ cwd: process.cwd(), templateSlug: 'portfolio-solo' }),
    ).rejects.toThrow()
    expect(install).not.toHaveBeenCalled()
  })

  it('rejects invalid page requests and missing --demo before touching the project', async () => {
    const { cwd, install } = await setup()
    const options = { cwd, templateSlug: 'restaurant-bistro' }
    await expect(addTemplateCommand({ ...options, page: '../menu' })).rejects.toThrow(
      /Unknown page.*home, menu/,
    )
    await expect(addTemplateCommand({ ...options, page: 'home', curated: true })).rejects.toThrow(
      '--curated requires',
    )
    expect(install).not.toHaveBeenCalled()
  })

  it('shows unresolved forms and uploads for all pages in a full-template dry run', async () => {
    const { cwd, output } = await setup()
    await addTemplateCommand({ cwd, dryRun: true, templateSlug: 'agency-studio' })
    expect(output()).toContain('is disabled. Set a same-origin action')
    expect(output()).toContain('Replace the generated placeholder media in hero')
  })

  it('preflights the final block before installing the first one', async () => {
    captureOutput()
    const cwd = await makeFixture()
    const template = await loadTemplateManifest('portfolio-solo')
    const failPlanFor = template.components.at(-1)!
    const preflight = add.preflightAdd
    vi.spyOn(add, 'preflightAdd').mockImplementation(async (options) => {
      if (options.componentName === failPlanFor)
        throw new Error(`preflight failed for ${failPlanFor}`)
      return preflight(options)
    })
    const before = await readdir(cwd, { recursive: true })
    await expect(addTemplateCommand({ cwd, templateSlug: template.slug })).rejects.toThrow(
      `preflight failed for ${failPlanFor}`,
    )
    expect(await readdir(cwd, { recursive: true })).toEqual(before)
  })

  it('lists page keys and curated coverage before installation', async () => {
    const cwd = await makeFixture()
    const output = captureOutput()
    await templatesCommand({ cwd })
    expect(output()).toContain('--page home*, menu*, private-dining*, story*, visit*')
    expect(output()).toContain('--demo --curated')
  })
})
