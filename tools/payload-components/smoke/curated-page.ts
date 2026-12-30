/**
 * pnpm test:curated — opt-in, networked consumer smoke. Use Node 24.22.3+
 * and pnpm 10. No running server, account, or database is needed.
 *
 * Exercise the packed CLI and generated batch runner in a new website starter.
 * Check the draft against the authored site recipe, independently of the CLI's
 * manifest adapter. Keep the edit and retry in separate Payload processes.
 */
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { restaurantBistroTemplate } from '../../../src/lib/templates/restaurant-bistro'
import { loadState } from '../state'
import { repoRoot, runCommand } from '../utils'
import { DEFAULT_TIMEOUT_MS, getCreatePayloadAppArgs } from './fresh-payload-repo'

const home = restaurantBistroTemplate.pages.find(({ path }) => !path)!
const runner = 'payload-components/seed-template-restaurant-bistro--page-home--curated.ts'
const sampleRunner = 'payload-components/seed-template-restaurant-bistro--page-home.ts'
const individual = 'payload-components/seed-template-restaurant-bistro-home'
const database = 'file:./curated-smoke.db'

// Run inside the consumer so the generated discriminated union and real
// collection hooks are used. Never copy its private block markers into logs.
const checkDraft = `
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { getPayload } from 'payload'
import config from './src/payload.config'

assert.equal(process.env.DATABASE_URL, ${JSON.stringify(database)})
const expected = ${JSON.stringify(
  home.sections.map((section) =>
    section.componentSlug === 'testimonials-quote' ? section.content.testimonial : section.content,
  ),
)}
const payload = await getPayload({ config })
try {
  const pages = await payload.find({
    collection: 'pages', draft: true, depth: 0, pagination: false, overrideAccess: true,
  })
  assert.equal(pages.totalDocs, 1, 'Expected exactly one Page')
  const page = pages.docs[0]
  assert.equal(page.slug, 'payload-components-demo-restaurant-bistro-home')
  const phase = process.env.CURATED_CHECK
  const sampleTitle = ${JSON.stringify(`${restaurantBistroTemplate.title} — ${home.label}`)}
  assert.equal(page.title, phase === 'samples' ? sampleTitle : ${JSON.stringify(home.title)})
  assert.equal(page._status, 'draft')
  const visible = await payload.count({ collection: 'pages', overrideAccess: false })
  assert.equal(visible.totalDocs, 0, 'Anonymous visitors can see a Page')

  const layout = page.layout
  assert.deepEqual(layout.map(row => row.blockType), [
    'heroBasic', 'contentImageLead', 'contentRows', 'statsProof',
    'testimonialsQuote', 'faqAccordion', 'callToActionBoxed',
  ])
  const hero = layout[0]
  const faq = layout[5]
  assert(hero.blockType === 'heroBasic' && faq.blockType === 'faqAccordion')
  const links = layout.flatMap(row => 'links' in row ? row.links ?? [] : [])
  if (phase !== 'samples') assert.deepEqual(links.map(({ link }) => link.url), Array(6).fill('#'))

  const record = '.payload-components/curated-smoke-check.json'
  const heading = 'An evening by the harbour.'
  const answer = 'Call us after four to reserve a table.'
  if (phase === 'edit' || phase === 'restored') {
    layout.forEach((row, index) => assert.partialDeepStrictEqual(row, expected[index]))
    assert.equal(hero.blockName, hero.title)
    assert.equal(faq.blockName, faq.title)
    assert.notEqual(hero.title, heading)
    assert.notEqual(faq.items[0].answer, answer)
  }
  if (phase === 'edit') {
    hero.title = heading
    faq.items[0].answer = answer
    const saved = await payload.update({
      collection: 'pages', id: page.id, context: { disableRevalidate: true },
      draft: true, overrideAccess: true, overrideLock: false, data: { layout, _status: 'draft' },
    })
    await writeFile(record, JSON.stringify({ id: saved.id, updatedAt: saved.updatedAt }), {flag: 'wx'})
  } else {
    const saved = JSON.parse(await readFile(record, 'utf8'))
    assert.equal(page.id, saved.id)
    if (phase === 'verify') {
      assert.equal(page.updatedAt, saved.updatedAt)
      assert.equal(hero.title, heading)
      assert.equal(faq.items[0].answer, answer)
    }
    if (phase === 'samples') {
      assert.notEqual(hero.title, heading)
      assert.notEqual(faq.items[0].answer, answer)
    }
  }
} finally {
  await payload.destroy()
}
`

async function smoke() {
  const root = await mkdtemp(path.join(tmpdir(), 'payload-components-curated-'))
  const projectName = 'curated-website'
  const cwd = path.join(root, projectName)
  // Override the developer's environment even for generators and subprocesses.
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
  const install = (curated = true) =>
    pnpm([
      'exec',
      'payload-components',
      'add-template',
      'restaurant-bistro',
      '--page',
      'home',
      '--demo',
      ...(curated ? ['--curated'] : []),
    ])
  const seed = (script = runner) => pnpm(['exec', 'payload', 'run', script])
  const check = (phase: 'edit' | 'verify' | 'samples' | 'restored') =>
    runCommand({
      command: 'pnpm',
      args: ['exec', 'payload', 'run', 'check-draft.ts'],
      cwd,
      env: { ...env, CURATED_CHECK: phase },
      timeoutMs: DEFAULT_TIMEOUT_MS,
    })

  console.log('[curated] Temporary SQLite fixture at ' + root)
  await pnpm(['pack', '--pack-destination', root], repoRoot)
  const tgz = (await readdir(root)).find((name) => name.endsWith('.tgz'))
  assert(tgz, 'Package tarball is missing')
  await pnpm(getCreatePayloadAppArgs({ projectName, payloadVersion: '3.97.0' }), root)
  await pnpm(['add', path.join(root, tgz)])
  await install()
  const { components } = await loadState(cwd)
  assert.deepEqual(Object.keys(components).sort(), home.sections.map((s) => s.componentSlug).sort())
  assert(Object.values(components).every((entry) => entry.status === 'installed'))
  assert(
    !(await readdir(cwd)).includes('curated-smoke.db'),
    'Install opened SQLite before the seed',
  )
  await writeFile(path.join(cwd, 'check-draft.ts'), checkDraft, { flag: 'wx' })
  await pnpm(['exec', 'tsc', '--noEmit', '--incremental', 'false'])
  await seed()
  await check('edit')
  await install()
  await seed()
  await check('verify')
  await install(false)
  await seed(sampleRunner)
  await check('verify')
  await seed(individual + '.ts')
  await check('samples')
  await seed(individual + '--curated.ts')
  await check('restored')
  // Payload can finish writing src/payload-types.ts during fixture cleanup.
  await rm(root, { recursive: true, force: true, maxRetries: 5 })
  console.log(
    '[curated] Tansy Home passed. Both runners kept editor changes and both explicit resets kept the same private draft.',
  )
}

smoke().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
