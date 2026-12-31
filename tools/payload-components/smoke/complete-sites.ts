/**
 * pnpm test:sites [slug ...] — run on Node 24.22.3+ with pnpm 10.
 * By default test every site from a fresh tarball. For local development,
 * SITE_SMOKE_CLI and SITE_SMOKE_MODULES can point to a CLI entry file and an
 * already installed generated site's node_modules directory respectively.
 */
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { build } from 'esbuild'

import { templateShowcases } from '../../../src/lib/templates/registry'
import type { TemplateShowcase } from '../../../src/lib/templates/types'
import { loadManifest } from '../manifest'
import { templatePageKey } from '../templates'
import { repoRoot, runCommand } from '../utils'
import { DEFAULT_TIMEOUT_MS } from './fresh-payload-repo'

// Run inside the generated project, in a new Payload process after the seed.
// Render the actual routes against anonymous reads, including async settings.
const checks = String.raw`
import assert from 'node:assert/strict'
import { renderToReadableStream } from 'react-dom/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { SiteRoute } from './src/app/(frontend)/SiteRoute'
import { POST } from './src/app/(frontend)/submit/route'
import { localPath, safeHref } from './src/components/Link'
import { getPublishedPage } from './src/getPublishedPage'
import { pages } from './src/site-data.json'

assert.equal(safeHref('javascript:alert(1)'), undefined)
assert.equal(localPath('//example.com'), undefined)
assert.equal(localPath('/a/..//example.com'), undefined)
assert.equal(localPath('/about#team'), '/about#team')

const render = async (slug) => {
  const stream = await renderToReadableStream(await SiteRoute({ slug, searchParams: Promise.resolve({}) }))
  await stream.allReady
  return new Response(stream).text()
}

async function submit(page, block) {
  const body = new FormData()
  body.set('_page', page.slug)
  body.set('_block', block.id)
  const post = (origin, headers = {}) => POST(new Request('http://localhost/submit', {
    body, method: 'POST', headers: { origin, accept: 'application/json', ...headers },
  }))
  const local = 'http://localhost'
  if (block.blockType === 'contactRoutingForm') {
    body.set('message', 'Test message')
    assert.equal((await post(local)).status, 400, 'Accepted a message without a reply address')
    body.delete('message')
    const values = { email: 'hello@example.com', tel: '+1 202 555 0166', date: '2030-07-02' }
    const required = block.customFields.filter(field => field.isRequired)
    for (const field of required) {
      body.set(field.fieldName, values[field.inputType] || 'Sample answer')
    }
    for (const field of required) {
      const value = body.get(field.fieldName)
      body.set(field.fieldName, '  ')
      assert.equal((await post(local)).status, 400, 'Missing validation for ' + field.label)
      body.set(field.fieldName, value)
    }
  } else body.set('email', 'hello@example.com')
  const publicOrigin = 'https://www.example.com'
  const proxy = { host: 'backend:3000', 'x-forwarded-host': 'www.example.com' }
  assert.equal((await post(publicOrigin, proxy)).status, 403)
  assert.equal((await post('http://localhost')).status, 201)
  try {
    process.env.SITE_ORIGIN = publicOrigin + '/'
    assert.equal((await post('http://www.example.com', proxy)).status, 403)
    assert.equal((await post(local)).status, 403)
    assert.equal((await post(publicOrigin, proxy)).status, 201)
    process.env.SITE_ORIGIN = 'invalid'
    assert.equal((await post(local)).status, 403)
  } finally {
    delete process.env.SITE_ORIGIN
  }
}

const payload = await getPayload({ config })
try {
  assert.equal((await payload.count({ collection: 'users' })).totalDocs, 0)
  assert.equal((await payload.count({ collection: 'pages', overrideAccess: false })).totalDocs, pages.length)
  assert.equal(await getPublishedPage('unknown-page'), null)
  let submissions = 0
  for (const sample of pages) {
    const page = await getPublishedPage(sample.slug)
    assert.equal(page?._status, 'published', sample.slug)
    assert.equal(page.title, sample.title)
    assert.equal(page.description, sample.description)
    assert.equal(page.layout.length, sample.layout.length)
    const html = await render(page.slug)
    assert(html.includes('data-template-theme="' + process.env.SITE_SLUG + '"'))
    assert.deepEqual([...html.matchAll(/data-template-section="([^"]+)"/g)].map(m => m[1]),
      sample.layout.map(block => block.templateSectionKey), sample.slug)
    assert.equal((html.match(/<section data-site-block/g) ?? []).length, page.layout.length)
    assert.doesNotMatch(html, /href="(?:#|\/templates\/[^"]*\/preview[^"]*)"/)
    for (const [i, block] of page.layout.entries()) {
      const expected = sample.layout[i]
      for (const key of ['blockType', 'templateSectionKey', 'templateTone', 'title']) {
        if (expected[key] !== undefined) assert.equal(block[key], expected[key], sample.slug + '.' + key)
      }
      if (expected.action === '/submit') {
        assert(html.includes('action="/submit"'))
        await submit(page, block)
        submissions += 2 // Direct and behind a reverse proxy
      }
    }
  }
  assert.equal((await payload.count({ collection: 'submissions' })).totalDocs, submissions)
  await assert.rejects(payload.find({ collection: 'submissions', overrideAccess: false }))

  // A single upload should update the image, its alternative text and CSS
  // backgrounds on the next request without touching the packaged artwork.
  if (process.env.SITE_SLUG === 'classic-garage') {
    const image = await payload.create({
      collection: 'media', data: { alt: 'Replacement test wing' },
      filePath: 'public/templates/classic-garage/wing.webp',
    })
    const settings = {
      slug: 'site-settings',
      data: { navigation: { home: 'Updated menu' }, artwork: { image_f40_webp: image.id } },
    }
    await assert.rejects(payload.updateGlobal({ ...settings, overrideAccess: false }))
    await payload.updateGlobal(settings)
    const html = await render('home')
    for (const value of ['Updated menu', 'Replacement test wing', '--image_f40_webp', '/api/media/file/' + image.filename]) {
      assert(html.includes(value), 'Missing settings edit: ' + value)
    }
  }

  const home = await getPublishedPage('home')
  // Kinetic headings render each word in a separate animated element.
  const title = 'PublishedHeadingFromPayload'
  const layout = home.layout.map((block, index) => index === 0 ? { ...block, title } : block)
  const target = { collection: 'pages', id: home.id, overrideLock: false }
  await assert.rejects(payload.update({ ...target, overrideAccess: false, data: { layout } }))
  await payload.update({ ...target, draft: true, data: { layout, _status: 'draft' } })
  const draft = await payload.findByID({ collection: 'pages', id: home.id, draft: true })
  assert.equal(draft.layout[0].title, title)
  const anonymous = await payload.find({
    collection: 'pages', draft: true, overrideAccess: false, where: { slug: { equals: 'home' } },
  })
  assert(anonymous.docs.every(doc => doc.layout[0].title !== title), 'Draft leaked to anonymous API')
  assert.equal((await getPublishedPage('home')).layout[0].title, home.layout[0].title)
  assert(!(await render('home')).includes(title), 'Draft leaked to the public site')
  await payload.update({ ...target, draft: false, data: { layout, _status: 'published' } })
  assert((await render('home')).includes(title), 'Published edit missing from the rendered home page')
} finally {
  await payload.destroy()
}
`

const env = {
  ...process.env,
  NEXT_TELEMETRY_DISABLED: '1',
  NODE_ENV: 'development' as const,
  PAYLOAD_TELEMETRY_DISABLED: 'true',
  PAYLOAD_DROP_DATABASE: 'false',
}

async function run(
  cwd: string,
  args: string[],
  command = 'pnpm',
  extra: Record<string, string> = {},
) {
  await runCommand({
    command,
    args,
    cwd,
    env: { ...env, ...extra },
    timeoutMs: DEFAULT_TIMEOUT_MS,
    captureOutput: true,
  })
}

async function pack(root: string) {
  await run(repoRoot, ['pack', '--pack-destination', root])
  const tarball = (await readdir(root)).find((name) => name.endsWith('.tgz'))
  assert(tarball, 'Missing CLI tarball')
  await writeFile(path.join(root, 'package.json'), '{"private":true}\n')
  await run(root, ['add', '--ignore-scripts', path.join(root, tarball)])
  return path.join(root, 'node_modules/payload-components/dist/cli.js')
}

async function checkSite(cwd: string, template: TemplateShowcase) {
  const site = {
    PAYLOAD_SECRET: randomUUID(),
    PAYLOAD_CONFIG_PATH: path.join(cwd, 'src/payload.config.ts'),
    SITE_SLUG: template.slug,
    SITE_ORIGIN: '',
  }
  assert(!(await readdir(cwd)).includes('site.db'), 'CLI created the database before seed')
  // Check the seed independently of the generator, including repeated block types.
  const { pages } = JSON.parse(await readFile(path.join(cwd, 'src/site-data.json'), 'utf8'))
  assert.equal(pages.length, template.pages.length)
  for (const [index, page] of template.pages.entries()) {
    const saved = pages[index]
    assert.equal(saved.slug, templatePageKey(page))
    assert.equal(saved.title, page.title)
    assert.equal(saved.layout.length, page.sections.length)
    for (const [i, section] of page.sections.entries()) {
      const manifest = await loadManifest(section.componentSlug)
      const row = saved.layout[i]
      assert.equal(row.blockType, manifest.sampleContent.blockType)
      assert.equal(row.templateSectionKey, section.id)
      assert.equal(row.templateTone, section.tone ?? 'base')
    }
  }
  await run(cwd, ['seed'], 'pnpm', site)
  await run(cwd, ['exec', 'tsc', '--noEmit'], 'pnpm', site)
  // Next compiles local fonts and CSS at build time. Skip those two transforms
  // here and keep all runtime imports, including Next's actual image component.
  await writeFile(path.join(cwd, 'font.mjs'), 'export default () => ({ variable: "" })')
  await writeFile(
    path.join(cwd, 'image.mjs'),
    'import image from "next/image.js"; export default image.default',
  )
  await build({
    absWorkingDir: cwd,
    alias: {
      'next/font/local': './font.mjs',
      'next/image': './image.mjs',
      'next/link': 'next/link.js',
      'next/navigation': 'next/navigation.js',
    },
    bundle: true,
    external: ['@payload-config'],
    format: 'esm',
    jsx: 'automatic',
    loader: { '.css': 'empty' },
    outfile: 'check.mjs',
    packages: 'external',
    platform: 'node',
    stdin: { contents: checks, resolveDir: cwd },
  })
  await run(cwd, ['exec', 'payload', 'run', './check.mjs'], 'pnpm', site)
  console.log('[sites] Passed ' + template.slug)
}

async function smoke() {
  const selection = new Set(process.argv.slice(2).filter((arg) => arg !== '--'))
  const templates = templateShowcases.filter((t) => !selection.size || selection.has(t.slug))
  assert(!selection.size || templates.length === selection.size, 'Unknown template in selection')
  const root = await mkdtemp(path.join(tmpdir(), 'payload-complete-sites-'))
  console.log('[sites] Temporary projects at ' + root)
  const cli = process.env.SITE_SMOKE_CLI
    ? path.resolve(process.env.SITE_SMOKE_CLI)
    : await pack(root)

  // Every project has the same pinned dependency set. Install it once, but
  // always give each generated site its own database, config and type output.
  let modules = process.env.SITE_SMOKE_MODULES && path.resolve(process.env.SITE_SMOKE_MODULES)
  const preload = pathToFileURL(
    path.join(repoRoot, 'tools/payload-components/smoke/site-download.mjs'),
  ).href
  let expected
  for (const { slug } of templates) {
    await run(root, ['--import', preload, cli, 'create-site', slug], process.execPath)
    const cwd = path.join(root, slug)
    const { dependencies, devDependencies } = JSON.parse(
      await readFile(path.join(cwd, 'package.json'), 'utf8'),
    )
    expected ??= { dependencies, devDependencies }
    assert.deepEqual({ dependencies, devDependencies }, expected)
    const target = path.join(cwd, 'node_modules')
    if (modules) await symlink(modules, target, 'junction')
    else {
      await run(cwd, ['install', '--no-frozen-lockfile'])
      modules = target
    }
  }

  const queue = [...templates]
  async function worker() {
    while (queue.length) {
      const template = queue.shift()!
      try {
        await checkSite(path.join(root, template.slug), template)
      } catch (error) {
        queue.length = 0
        throw new Error('Failed site: ' + template.slug, { cause: error })
      }
    }
  }
  await Promise.all([worker(), worker()])
  await rm(root, { force: true, recursive: true, maxRetries: 5 })
  const pages = templates.flatMap((t) => t.pages)
  console.log(
    `[sites] ${templates.length} sites, ${pages.length} pages, ${pages.flatMap((p) => p.sections).length} sections`,
  )
}

smoke().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
