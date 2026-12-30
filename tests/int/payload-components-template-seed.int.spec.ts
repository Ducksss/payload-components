import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import * as batch from '../../tools/payload-components/commands/add-batch'
import { addTemplateCommand } from '../../tools/payload-components/commands/add-template'
import { applyPayloadFragments, detectProject } from '../../tools/payload-components/project'
import {
  buildTemplateSeedTarget,
  templatePageKey,
  writeTemplateSeedScripts,
} from '../../tools/payload-components/seed/template-seed'
import { recordInstalledState } from '../../tools/payload-components/state'
import {
  loadAllTemplateManifests,
  loadTemplateManifest,
  selectTemplatePages,
} from '../../tools/payload-components/templates'
import { loadManifest } from '../../tools/payload-components/manifest'

import { createInstallFixtureForComponents } from './payload-components-fixture'

/* A template seeds one draft Page per page of the concept. The contract that
 * matters is isolation: every page must own its own private record, because the
 * shipped templates start several of their pages with the same block and a
 * naive fan-out would have them all claim the same one. */

const fixtureDirs: string[] = []
/* Portfolio pages share hero and content blocks, exercising the collision case. */
const TEMPLATE_SLUG = 'portfolio-solo'

afterEach(async () => {
  await Promise.all(fixtureDirs.splice(0).map((dir) => rm(dir, { force: true, recursive: true })))
  vi.restoreAllMocks()
})

const installTemplateFixture = async (slug = TEMPLATE_SLUG, page?: string) => {
  const template = selectTemplatePages(await loadTemplateManifest(slug), page)
  const { fixtureDir, manifests } = await createInstallFixtureForComponents(template.components, {
    preseedSource: true,
  })

  fixtureDirs.push(fixtureDir)

  for (const manifest of manifests) {
    await applyPayloadFragments(fixtureDir, manifest.payloadFragments)
    await recordInstalledState({
      cwd: fixtureDir,
      manifest,
      patchedFiles: manifest.recovery.patchedFiles,
      targetId: 'payload-website-starter',
    })
  }

  return { fixtureDir, project: await detectProject(fixtureDir), template }
}

describe('template seed targets', () => {
  it('gives the home page a usable slug', async () => {
    const template = await loadTemplateManifest(TEMPLATE_SLUG)
    const [homePage] = template.pages

    /* Every shipped template's home page has path '', which would produce an
       empty demo slug and a find-clause that matches nothing. */
    expect(homePage.path).toBe('')
    expect(templatePageKey(homePage)).toBe('home')

    const target = buildTemplateSeedTarget({
      configFileRelPath: 'src/payload.config.ts',
      page: homePage,
      template,
    })

    expect(target.slug).toBe(`payload-components-demo-${TEMPLATE_SLUG}-home`)
    expect(target.ownership).toEqual({
      id: `template:${TEMPLATE_SLUG}:home`,
      version: '2.0.0',
    })
  })

  it('keys every ownership version to the ordered layout, independently of previews and scope', async () => {
    for (const template of await loadAllTemplateManifests()) {
      for (const page of template.pages) {
        const configFileRelPath = 'src/payload.config.ts'
        const target = buildTemplateSeedTarget({ configFileRelPath, page, template })
        const selected = selectTemplatePages(template, templatePageKey(page), true)
        const preview = { ...selected, revision: template.revision + 1 }
        const ownership = (components: string[]) =>
          buildTemplateSeedTarget({
            configFileRelPath,
            curated: true,
            template: preview,
            page: { ...page, components },
          }).ownership!
        expect(ownership(page.components)).toEqual(target.ownership)
        const repeated = [...page.components, page.components[0]]
        const changed = ownership(repeated)
        expect(changed.id).toBe(target.ownership!.id)
        expect(changed.version).not.toBe(target.ownership!.version)
        expect(changed.compatibleVersions).toBeUndefined()
        // A symmetric layout (e.g. the magazine archive) is unchanged by
        // reversal. Move a distinct block between the ends to test order.
        const other = page.components[0] === 'hero-basic' ? 'content-columns' : 'hero-basic'
        expect(ownership([other, ...repeated]).version).not.toBe(
          ownership([...repeated, other]).version,
        )
      }
    }
  })

  it('derives a distinct identity, script, and state path for every page', async () => {
    const template = await loadTemplateManifest(TEMPLATE_SLUG)
    const targets = template.pages.map((page) =>
      buildTemplateSeedTarget({ configFileRelPath: 'src/payload.config.ts', page, template }),
    )

    for (const key of ['marker', 'ownershipStateRelPath', 'scriptRelPath', 'slug'] as const) {
      expect(new Set(targets.map((target) => target[key])).size).toBe(template.pages.length)
    }

    expect(new Set(targets.map((target) => target.ownership?.id)).size).toBe(template.pages.length)
  })
})

describe('writeTemplateSeedScripts', () => {
  it('writes one script per page, each owning its own private record', async () => {
    const { fixtureDir, project, template } = await installTemplateFixture()

    const plans = await writeTemplateSeedScripts({ cwd: fixtureDir, project, template })

    expect(plans).toHaveLength(template.pages.length)

    const stateFiles = await readdir(path.join(fixtureDir, '.payload-components', 'demo-state'))
    const records = await Promise.all(
      stateFiles.map(async (file) =>
        JSON.parse(
          await readFile(path.join(fixtureDir, '.payload-components', 'demo-state', file), 'utf8'),
        ),
      ),
    )

    expect(stateFiles).toHaveLength(template.pages.length)

    /* The blocker this feature had to solve: several pages of every shipped
       template start with the same block, so keying the record on that block
       would make them collide. Identities and secrets must both be distinct. */
    expect(new Set(records.map(({ component }) => component)).size).toBe(template.pages.length)
    expect(new Set(records.map(({ token }) => token)).size).toBe(template.pages.length)
    expect(records.every(({ mediaId, pageId }) => pageId === null && mediaId === null)).toBe(true)
  })

  it('seeds each page with its own blocks in the order the page composes them', async () => {
    const { fixtureDir, project, template } = await installTemplateFixture()

    await writeTemplateSeedScripts({ cwd: fixtureDir, project, template })

    for (const page of template.pages) {
      const key = templatePageKey(page)
      const script = await readFile(
        path.join(fixtureDir, 'payload-components', `seed-template-${template.slug}-${key}.ts`),
        'utf8',
      )
      const blockTypes = await Promise.all(
        page.components.map(async (componentName) => {
          const manifest = await loadManifest(componentName)

          return manifest.sampleContent.blockType as string
        }),
      )

      expect(script).toContain(`const demoSlug = 'payload-components-demo-${template.slug}-${key}'`)
      expect(script).toContain(`const expectedComponent = 'template:${template.slug}:${key}'`)
      expect(script).toContain("_status: 'draft'")
      /* Never publishes, never deletes — the same guarantees a single-component
         seed makes. */
      expect(script).not.toContain('payload.delete')
      expect(
        JSON.parse(/const rawLayoutBlockTypes = (\[[^\]]*\])/.exec(script)?.[1] ?? '[]'),
      ).toEqual(blockTypes)
    }
  })

  it('is idempotent — regenerating reuses each page record rather than reclaiming it', async () => {
    const { fixtureDir, project, template } = await installTemplateFixture()

    await writeTemplateSeedScripts({ cwd: fixtureDir, project, template })

    const stateDir = path.join(fixtureDir, '.payload-components', 'demo-state')
    const before = await Promise.all(
      (await readdir(stateDir)).map((file) => readFile(path.join(stateDir, file), 'utf8')),
    )

    await writeTemplateSeedScripts({ cwd: fixtureDir, project, template })

    const after = await Promise.all(
      (await readdir(stateDir)).map((file) => readFile(path.join(stateDir, file), 'utf8')),
    )

    expect(after).toEqual(before)
  })

  it('reports one package-manager command for all the drafts after a successful --demo install', async () => {
    const { fixtureDir, template } = await installTemplateFixture()
    vi.spyOn(batch, 'addBatchCommand').mockResolvedValue(undefined)
    const messages: string[] = []
    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      messages.push(String(chunk))
      return true
    })

    await addTemplateCommand({ cwd: fixtureDir, demo: true, templateSlug: template.slug })

    const output = messages.join('')
    expect(output).toContain(
      'pnpm exec payload run payload-components/seed-template-portfolio-solo.ts',
    )
    expect(output.match(/payload run/g)).toHaveLength(1)
    expect(output).toContain('5 draft Pages')
    expect(output).toContain('Reruns skip verified existing Pages')
    expect(output).toContain('Keep at least one original block')
    expect(output).toContain('only for Pages that were never created')
    expect(output).toContain('resets its verified draft to samples')
    expect(output).toContain('recover-a-deleted-template-page')
    expect(output).not.toContain('Pages to assemble in /admin')
  })

  it('writes only the selected curated draft and lists every unfinished action', async () => {
    const { fixtureDir, template } = await installTemplateFixture(
      'restaurant-bistro',
      'private-dining',
    )
    const messages: string[] = []
    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      messages.push(String(chunk))
      return true
    })

    await addTemplateCommand({
      cwd: fixtureDir,
      demo: true,
      page: 'private-dining',
      curated: true,
      templateSlug: template.slug,
    })

    const output = messages.join('')
    const dir = path.join(fixtureDir, 'payload-components')
    const runner = 'seed-template-restaurant-bistro--page-private-dining--curated.ts'
    const script = 'seed-template-restaurant-bistro-private-dining--curated.ts'
    expect((await readdir(dir)).sort()).toEqual([runner, script].sort())
    expect(await readdir(path.join(fixtureDir, '.payload-components', 'demo-state'))).toEqual([
      'template-restaurant-bistro-private-dining.json',
    ])
    const text = await readFile(path.join(dir, runner), 'utf8')
    expect(text).toContain(template.pages[0].title)
    expect(text).not.toContain('payload.update')
    expect(text).not.toContain('payload.delete')
    expect(output).toContain(`pnpm exec payload run payload-components/${runner}`)
    expect(output).toContain('1 draft Page:')
    expect(output).toContain(
      'Configure a handler for "Send the enquiry" in enquire (/private-dining)',
    )
    for (const { label, section } of template.pages[0].curated!.unresolvedLinks) {
      expect(output).toContain(`Replace # for "${label}" in ${section}`)
    }
  })

  it('prepares five curated pages in one runner and keeps the contact form inactive', async () => {
    const { fixtureDir, template } = await installTemplateFixture('restaurant-bistro')
    const messages: string[] = []
    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      messages.push(String(chunk))
      return true
    })
    await addTemplateCommand({
      cwd: fixtureDir,
      demo: true,
      curated: true,
      templateSlug: template.slug,
    })
    const dir = path.join(fixtureDir, 'payload-components')
    const runner = 'seed-template-restaurant-bistro--curated.ts'
    const script = await readFile(path.join(dir, runner), 'utf8')
    expect(await readdir(dir)).toHaveLength(6)
    for (const page of template.pages) expect(script).toContain(page.title)
    expect(script).toContain('Anything we should know')
    expect(script).not.toContain('payload.update')
    expect(messages.join('')).toContain('"Ask for a table" in book is disabled.')
    expect(messages.join('')).toContain(`pnpm exec payload run payload-components/${runner}`)
  })

  it('writes a single self-contained runner with every draft in page order', async () => {
    const { fixtureDir, project, template } = await installTemplateFixture()
    const plans = await writeTemplateSeedScripts({ cwd: fixtureDir, project, template })
    const runner = await readFile(
      path.join(fixtureDir, 'payload-components', 'seed-template-portfolio-solo.ts'),
      'utf8',
    )

    expect(runner).toMatch(/^\/\/ payload-components:generated-seed:v1\n/)
    expect(runner.match(/await getPayload\(/g)).toHaveLength(1)
    expect(runner).not.toContain('payload.delete')
    expect(runner).not.toContain('payload.update')
    expect(runner).not.toContain("import('./seed-")
    const offsets = plans.map(({ slug }) => runner.indexOf(slug))
    expect(offsets.every((offset) => offset > 0)).toBe(true)
    expect(offsets).toEqual([...offsets].sort((a, b) => a - b))
  })

  it('preserves an unowned runner and refuses the whole script batch', async () => {
    const { fixtureDir, project, template } = await installTemplateFixture()
    const dir = path.join(fixtureDir, 'payload-components')
    const name = 'seed-template-portfolio-solo.ts'
    await mkdir(dir, { recursive: true })
    await writeFile(path.join(dir, name), '// handwritten')

    await expect(writeTemplateSeedScripts({ cwd: fixtureDir, project, template })).rejects.toThrow(
      /unowned seed script/,
    )
    expect(await readFile(path.join(dir, name), 'utf8')).toBe('// handwritten')
    expect(await readdir(dir)).toEqual([name])
  })

  it('rejects conflicting page keys before writing any scripts', async () => {
    const { fixtureDir, project, template } = await installTemplateFixture()
    template.pages.push({ ...template.pages[0], path: 'home' })
    await expect(writeTemplateSeedScripts({ cwd: fixtureDir, project, template })).rejects.toThrow(
      /duplicate.*home/i,
    )
    await expect(readdir(path.join(fixtureDir, 'payload-components'))).rejects.toThrow(/ENOENT/)
  })

  it('refuses when a block the template needs is not fully installed', async () => {
    const { fixtureDir, project, template } = await installTemplateFixture()

    await rm(path.join(fixtureDir, 'src', 'blocks', 'HeroKinetic', 'config.ts'))

    await expect(writeTemplateSeedScripts({ cwd: fixtureDir, project, template })).rejects.toThrow(
      /hero-kinetic[\s\S]*not fully installed/,
    )
  })
})
