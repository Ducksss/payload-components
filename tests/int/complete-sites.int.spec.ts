import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, readdir, rm, stat, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { unzipSync } from 'fflate'
import { afterEach, describe, expect, it } from 'vitest'

import { templateShowcases } from '../../src/lib/templates/registry'
import { captureCommandOutput } from '../../tools/payload-components/command-output'
import { createSiteCommand } from '../../tools/payload-components/commands/create-site'
import { siteDownload } from '../../tools/payload-components/sites/download'
import { generateSite } from '../../tools/payload-components/sites/generate'
import { artworkKey } from '../../tools/payload-components/sites/settings/keys'
import { validateSite } from '../../tools/payload-components/sites/validate'
import { loadTemplateManifest } from '../../tools/payload-components/templates'

const roots: string[] = []
async function workspace() {
  const root = await mkdtemp(path.join(tmpdir(), 'pc-site-'))
  roots.push(root)
  return root
}

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })))
})

describe('create-site', () => {
  it('plans without creating project, lock, secret or database files', async () => {
    const cwd = await workspace()
    const plan = await captureCommandOutput(() =>
      createSiteCommand({ cwd, templateSlug: 'saas-launch', dryRun: true }),
    )
    expect(plan).toContain('5 pages')
    expect(plan).toContain('/pricing')
    expect(plan).not.toContain('PAYLOAD_SECRET=')
    expect(await readdir(cwd)).toEqual([])
    await expect(createSiteCommand({ cwd, templateSlug: '../saas-launch' })).rejects.toThrow(
      'Unknown template',
    )
  })

  it('reserves a new directory exclusively and never overwrites user files', async () => {
    const cwd = await workspace()
    const templateSlug = 'gelato-shop'
    const create = (directory?: string) =>
      captureCommandOutput(() => createSiteCommand({ cwd, templateSlug, directory }))
    const results = await Promise.allSettled([create(), create()])
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
    const first = path.join(cwd, templateSlug)
    const env = await readFile(path.join(first, '.env'), 'utf8')
    expect(env).toMatch(/^PAYLOAD_SECRET=[a-f0-9]{64}\n$/)
    if (process.platform !== 'win32')
      expect((await stat(path.join(first, '.env'))).mode & 0o077).toBe(0)
    await writeFile(path.join(first, 'README.md'), 'preserve')
    await expect(create()).rejects.toThrow('already exists')
    await expect(create('.')).rejects.toThrow('already exists')
    await symlink(first, path.join(cwd, 'alias'), 'junction')
    await expect(create('alias')).rejects.toThrow('already exists')
    expect(await readFile(path.join(first, 'README.md'), 'utf8')).toBe('preserve')
    const output = await create('second site')
    expect(output).toContain('pnpm seed')
    expect(output).not.toContain(env.trim())
    expect(await readFile(path.join(cwd, 'second site/.env'), 'utf8')).not.toEqual(env)
    expect(await readdir(first)).not.toContain('node_modules')
    expect(await readdir(first)).not.toContain('site.db')
  })

  it('refuses unsafe bundle paths and prebuilt secrets', () => {
    for (const file of [
      '../out',
      '/file',
      'foo//bar',
      'src/../file',
      'a\\b',
      'C:evil',
      '.git/config',
      '.env',
    ]) {
      expect(() => validateSite(new Map([[file, '']]))).toThrow('Invalid site file')
    }
  })

  it('builds the same ZIP from LF and CRLF text without changing binary bytes', async () => {
    const slug = 'gelato-shop'
    const files = await generateSite(await loadTemplateManifest(slug))
    const binary = Uint8Array.of(0, 13, 10, 255)
    files.set('public/test.webp', binary)
    const lf = siteDownload(slug, files)
    for (const [name, file] of files) {
      if (typeof file === 'string') files.set(name, file.replace(/\r?\n/g, '\r\n'))
    }
    const crlf = siteDownload(slug, files)
    expect(Buffer.from(crlf).equals(lf)).toBe(true)
    expect(unzipSync(crlf)[slug + '/public/test.webp']).toEqual(binary)
  })

  it('downloads source without a shared secret, then bootstraps once on the local machine', async () => {
    const slug = 'gelato-shop'
    const files = await generateSite(await loadTemplateManifest(slug))
    const archive = unzipSync(siteDownload(slug, files))
    expect(Object.keys(archive).sort()).toEqual(
      [...files.keys()].map((name) => slug + '/' + name).sort(),
    )
    expect(archive[slug + '/.env']).toBeUndefined()
    const cwd = await workspace()
    const env: NodeJS.ProcessEnv = { ...process.env, NODE_ENV: 'development' }
    delete env.PAYLOAD_SECRET
    await writeFile(path.join(cwd, 'prepare.mjs'), archive[slug + '/scripts/prepare-env.mjs'])
    const prepare = () =>
      execFileSync(process.execPath, ['prepare.mjs'], { cwd, env, stdio: 'pipe' })
    prepare()
    const secret = await readFile(path.join(cwd, '.env'), 'utf8')
    expect(secret).toMatch(/^PAYLOAD_SECRET=[a-f0-9]{64}\n$/)
    prepare()
    expect(await readFile(path.join(cwd, '.env'), 'utf8')).toEqual(secret)
    await rm(path.join(cwd, '.env'))
    await writeFile(path.join(cwd, 'site.db'), 'existing')
    expect(prepare).toThrow(/Restore PAYLOAD_SECRET/)
  })

  for (const template of templateShowcases) {
    it(`ships ${template.slug} with its own design, all registered sections and routable actions`, async () => {
      const manifest = await loadTemplateManifest(template.slug)
      const original = JSON.stringify(manifest)
      const files = await generateSite(manifest)
      validateSite(files)
      // Text assets, including license files and SVGs, need LF normalization.
      for (const [name, file] of files) {
        if (typeof file !== 'string') expect(name).toMatch(/\.(webp|woff2)$/)
      }
      expect(JSON.stringify(manifest)).toEqual(original)
      const names = [...files.keys()]
      for (const asset of template.assets) {
        expect(names).toContain('public' + asset.path)
      }
      const folder = 'src/components/site/templates/' + template.slug
      expect(names).toContain(folder + '/theme.css')
      expect(names).toContain(folder + '/Shell.tsx')
      const css = String(files.get(folder + '/theme.css'))
      expect(css.replace(/\/\*[^]*?\*\//g, '')).not.toMatch(/>\s*\[aria-hidden/)
      const design = JSON.parse(String(files.get('src/site/template.json')))
      for (const page of design.pages) expect(page.sections).toEqual([])
      // A second styled frame on the kinetic hero would duplicate its backdrop.
      if (template.slug === 'agency-studio') {
        expect(files.get('src/blocks/HeroKinetic/Component.tsx')).not.toContain(
          'figcaption data-site-frame',
        )
      }
      for (const asset of template.assets) {
        if (css.includes(asset.path))
          expect(css).toContain('var(--' + artworkKey(asset.path) + ', ')
      }
      const readme = String(files.get('README.md'))
      expect(readme).not.toMatch(/{{(?:slug|title)}}/)
      for (const [, target] of readme.matchAll(/\]\(([^)]+)\)/g)) {
        if (!target.startsWith('http')) expect(files.has(target), target).toBe(true)
      }
      expect(names).toContain('src/SiteSettings.ts')
      expect(names).toContain('src/app/(frontend)/submit/route.ts')
      expect(names).toContain('src/app/(payload)/admin/[[...segments]]/page.tsx')
      expect(names.some((name) => name.includes('/posters/'))).toBe(false)
      expect(
        names
          .filter((name) => name.startsWith('public/templates/'))
          .every((name) => name.startsWith('public/templates/' + template.slug + '/')),
      ).toBe(true)
      expect(
        files
          .get('src/blocks/index.ts')
          ?.toString()
          .match(/\/config'/g),
      ).toHaveLength(manifest.components.length)
      const routes = new Set(
        template.pages.flatMap((page) => [
          '/' + page.path,
          ...page.sections.map((section) => '/' + page.path + '#section-' + section.id),
        ]),
      )
      let links = 0
      const data = JSON.parse(String(files.get('src/site-data.json')))
      expect(data.pages).toHaveLength(template.pages.length)
      for (const [index, page] of template.pages.entries()) {
        const seeded = data.pages[index]
        expect(seeded.slug).toBe(page.path || 'home')
        expect(seeded.layout).toHaveLength(page.sections.length)
        for (const [i, section] of page.sections.entries()) {
          const row = seeded.layout[i]
          expect(row).toMatchObject({
            templateSectionKey: section.id,
            templateTone: section.tone ?? 'base',
          })
          if (['call-to-action-signup', 'contact-routing-form'].includes(section.componentSlug)) {
            expect(row.action).toBe('/submit')
          }
          if (section.componentSlug === 'contact-routing-form') {
            const required = row.customFields
              .filter((field: { isRequired: boolean }) => field.isRequired)
              .map((field: { fieldName: string }) => field.fieldName)
            const route = template.slug + '/' + seeded.slug
            const exceptions: Record<string, string[]> = {
              'civic-council/contact': ['field2', 'message'],
              'civic-council/report': ['field1', 'field2', 'email'],
              'healthcare-clinic/book': ['name', 'phone'],
              'restaurant-bistro/visit': ['name', 'phone', 'field3', 'date'],
            }
            if (exceptions[route]) expect(required).toEqual(exceptions[route])
            else expect(required).toEqual([expect.stringMatching(/^(email|phone)$/), 'message'])
            expect(files.get('src/blocks/ContactRoutingForm/Component.tsx')).toContain('(required)')
          }
          JSON.stringify(row, (key, value) => {
            if (key === 'url') {
              links++
              expect(routes.has(value), `${page.title}: ${value}`).toBe(true)
              expect(value).not.toBe('/' + page.path)
              expect(value).not.toBe('/' + page.path + '#section-' + section.id)
            }
            return value
          })
        }
      }
      expect(links).toBe(manifest.pages.flatMap((page) => page.curated!.unresolvedLinks).length)
    })
  }
})
