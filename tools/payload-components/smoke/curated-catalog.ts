/**
 * pnpm test:curated:all — networked, disposable SQLite smoke on Node 24.22.3+
 * and pnpm 10. Use the packed CLI and one website, including the default
 * Pages collection hooks, for the entire authored template catalog.
 */
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { getCuratedPage } from '../../../src/lib/templates/curated'
import { templateShowcases, uniqueTemplateBlockSlugs } from '../../../src/lib/templates/registry'
import { loadManifest } from '../manifest'
import { templateRunnerPath } from '../seed/template-seed'
import { loadState } from '../state'
import { templatePageKey } from '../templates'
import { repoRoot, runCommand } from '../utils'
import { DEFAULT_TIMEOUT_MS, getCreatePayloadAppArgs } from './fresh-payload-repo'

const database = 'file:./catalog-smoke.db'
const snapshot = '.payload-components/catalog-smoke.json'
const blocks = [...new Set(templateShowcases.flatMap(uniqueTemplateBlockSlugs))].sort()

// Each generated runner uses Payload's singleton. Import them in order so only
// one connection is needed per pass. A fresh process executes all runners again
// to prove recovery across restarts. Keep private markers out of the snapshot.
const runCatalog = `
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { getPayload } from 'payload'
import config from './src/payload.config'

assert.equal(process.env.DATABASE_URL, ${JSON.stringify(database)})
const payload = await getPayload({ config })
try {
  for (const runner of ${JSON.stringify(
    templateShowcases.map(
      ({ slug }) => './' + templateRunnerPath(slug, undefined, true).replaceAll('\\', '/'),
    ),
  )}) {
    await import(runner)
  }
  const visible = await payload.count({ collection: 'pages', overrideAccess: false })
  assert.equal(visible.totalDocs, 0, 'Anonymous visitors can see a Page')
  const pages = await payload.find({
    collection: 'pages', draft: true, depth: 0, pagination: false, overrideAccess: true, sort: 'slug',
  })
  const media = await payload.find({
    collection: 'media', depth: 0, pagination: false, overrideAccess: true, sort: 'id',
  })
  const result = {
    pages: pages.docs.map(({ id, title, slug, _status, updatedAt, layout }) => ({
      pageID: id, title, slug, _status, updatedAt, layout,
    })),
    media: media.docs.map(({ id, mimeType }) => ({ mediaID: id, mimeType })),
  }
  await writeFile(${JSON.stringify(snapshot)}, JSON.stringify(result,
    (key, value) => key === 'id' ? undefined : value), { mode: 0o600 })
} finally {
  await payload.destroy()
}
`

type Snapshot = {
  pages: {
    pageID: number
    slug: string
    title: string
    _status: string
    layout: (Record<string, unknown> & { blockType: string; blockName: string })[]
  }[]
  media: { mediaID: number; mimeType: string }[]
}

// Payload supplies defaults and data outside the curated fields. Compare the
// projection recursively in order, including repeated rows and upload IDs.
function checkFields(
  actual: unknown,
  expected: unknown,
  label: string,
  mediaID: number | null,
  key = '',
) {
  if (Array.isArray(expected)) {
    if (actual == null && !expected.length) return // SQLite may omit empty arrays.
    assert(Array.isArray(actual), label)
    assert.equal(actual.length, expected.length, label)
    const upload = { avatars: 'avatar', integrations: 'logo', logos: 'logo', members: 'avatar' }[
      key
    ]
    expected.forEach((item, index) => {
      const row = actual[index]
      if (upload) assert.equal(row[upload], mediaID, label + '.' + upload)
      checkFields(row, item, label + '[' + index + ']', mediaID)
    })
  } else if (expected && typeof expected === 'object') {
    assert(actual && typeof actual === 'object', label)
    for (const [field, value] of Object.entries(expected)) {
      checkFields(
        (actual as Record<string, unknown>)[field],
        value,
        label + '.' + field,
        mediaID,
        field,
      )
    }
  } else if (expected !== undefined) {
    const isUpload = ['image', 'poster', 'productImage'].includes(key)
    assert.equal(actual, isUpload ? mediaID : expected, label)
  }
}

async function verify(cwd: string, data: Snapshot) {
  const blockTypes = new Map(
    await Promise.all(
      blocks.map(
        async (slug) => [slug, (await loadManifest(slug)).sampleContent.blockType] as const,
      ),
    ),
  )
  const media = new Set(data.media.map(({ mediaID }) => mediaID))
  assert(data.media.every(({ mimeType }) => mimeType.startsWith('image/')))
  let pageCount = 0
  let sections = 0
  for (const template of templateShowcases) {
    for (const page of template.pages) {
      const key = template.slug + '-' + templatePageKey(page)
      const saved = data.pages.find(({ slug }) => slug === 'payload-components-demo-' + key)
      const curated = getCuratedPage(template, page)
      assert(saved && curated, key)
      assert.equal(saved._status, 'draft', key)
      assert.equal(saved.title, page.title, key)
      assert.deepEqual(
        saved.layout.map((row) => row.blockType),
        page.sections.map((row) => blockTypes.get(row.componentSlug)),
        key,
      )
      const { mediaId, pageId } = JSON.parse(
        await readFile(
          path.join(cwd, '.payload-components/demo-state/template-' + key + '.json'),
          'utf8',
        ),
      )
      assert.equal(saved.pageID, pageId, key)
      if (curated.placeholderMedia.length) {
        assert(media.delete(mediaId), 'Missing or shared Media on ' + key)
      } else assert.equal(mediaId, null, key)
      curated.sections.forEach(({ content, component }, index) => {
        const row = saved.layout[index]
        const label = key + '/' + index + '-' + component
        assert(row.blockName?.trim(), label)
        if (component === 'hero-video')
          assert(row.video == null, 'Expected poster only on ' + label)
        if (component === 'contact-routing-form')
          assert(!row.action, 'Unexpected form destination on ' + label)
        checkFields(row, content, label, mediaId)
        sections++
      })
      pageCount++
    }
  }
  assert.equal(data.pages.length, pageCount)
  assert.equal(media.size, 0, 'Unexpected extra Media')
  return { pageCount, sections }
}

async function smoke() {
  assert(templateShowcases.flatMap((template) => template.pages).length >= 125)
  const root = await mkdtemp(path.join(tmpdir(), 'payload-components-catalog-'))
  const projectName = 'catalog-website'
  const cwd = path.join(root, projectName)
  const env = {
    ...process.env,
    DATABASE_URL: database,
    NODE_ENV: 'development' as const,
    PAYLOAD_CONFIG_PATH: path.join(cwd, 'src/payload.config.ts'),
    PAYLOAD_SECRET: randomUUID(),
    PAYLOAD_TELEMETRY_DISABLED: 'true',
    NEXT_TELEMETRY_DISABLED: '1',
  }
  const pnpm = (args: string[], dir = cwd) =>
    runCommand({ args, command: 'pnpm', cwd: dir, env, timeoutMs: DEFAULT_TIMEOUT_MS })
  const seed = async () => {
    await pnpm(['exec', 'payload', 'run', 'check-catalog.ts'])
    return readFile(path.join(cwd, snapshot), 'utf8')
  }

  console.log('[catalog] Temporary SQLite fixture at ' + root)
  await pnpm(['pack', '--pack-destination', root], repoRoot)
  const tgz = (await readdir(root)).find((name) => name.endsWith('.tgz'))
  assert(tgz, 'Package tarball is missing')
  await pnpm(getCreatePayloadAppArgs({ projectName, payloadVersion: '3.97.0' }), root)
  await pnpm(['add', path.join(root, tgz)])
  await pnpm(['exec', 'payload-components', 'add', ...blocks])
  for (const template of templateShowcases) {
    await pnpm(['exec', 'payload-components', 'add-template', template.slug, '--demo', '--curated'])
  }
  const { components } = await loadState(cwd)
  assert.deepEqual(Object.keys(components).sort(), blocks)
  assert(Object.values(components).every((entry) => entry.status === 'installed'))
  assert(
    !(await readdir(cwd)).includes('catalog-smoke.db'),
    'Install opened SQLite before the seed',
  )
  await writeFile(path.join(cwd, 'check-catalog.ts'), runCatalog, { flag: 'wx' })
  await pnpm(['exec', 'tsc', '--noEmit', '--incremental', 'false'])
  const first = await seed()
  const { pageCount, sections } = await verify(cwd, JSON.parse(first))
  const retry = await seed()
  assert(first === retry, 'Retry changed the saved drafts or Media')
  // Payload can finish writing src/payload-types.ts during fixture cleanup.
  await rm(root, { recursive: true, force: true, maxRetries: 5 })
  console.log(
    `[catalog] ${blocks.length} blocks, ${pageCount} private drafts, ${sections} sections. No changes on retry.`,
  )
}

smoke().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
