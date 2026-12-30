import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { getPayload } from 'payload'
import { cookieName } from '../src/settings'
import { cleanExpired, startSession, endSession } from '../src/sessions'
import { installGallery } from '../src/gallery'
import samples from '../src/samples.json'

test('provisioning rolls back on failure and cleanup retires only expired owners', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'pc-sandbox-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  process.env.SANDBOX_DATABASE_URL = 'file:' + path.join(dir, 'sandbox.db')
  delete process.env.SANDBOX_DATABASE_TOKEN
  const config = (await import('../src/payload.config')).default
  const payload = await getPayload({ config })
  t.after(() => payload.destroy())
  await payload.db.migrate()
  const auth = async (token: string) =>
    (await payload.auth({ headers: new Headers({ cookie: cookieName + '=' + token }) })).user
  const count = async (collection: 'pages' | 'users' | 'media' | 'posts' | 'categories') =>
    (await payload.count({ collection })).totalDocs
  await assert.rejects(startSession(payload), /Missing sandbox illustration/)
  assert.equal(await count('users'), 0)
  assert.equal(await count('pages'), 0)
  const assets = await installGallery(payload)
  await installGallery(payload)
  assert.equal(await count('media'), assets)
  const first = await startSession(payload)
  const live = await startSession(payload)
  assert.ok(first && live)
  const firstUser = await auth(first.token)
  assert.ok(firstUser)
  assert.equal(await auth('0'.repeat(64)), null)
  await payload.update({
    collection: 'users',
    id: firstUser.id,
    data: { expiresAt: new Date(0).toISOString() },
  })
  assert.equal(await auth(first.token), null)
  assert.equal(await count('pages'), 2 * samples.length)
  assert.equal(await cleanExpired(payload), 1)
  assert.equal(await cleanExpired(payload), 0)
  assert.equal(await count('users'), 1)
  assert.equal(await count('pages'), samples.length)
  const editor = await auth(live.token)
  assert.ok(editor)
  assert.equal(await count('media'), assets)
  assert.equal(await count('posts'), 3)
  assert.equal(await count('categories'), 2)
  for (const collection of ['pages', 'posts'] as const) {
    const versions = await payload.findVersions({
      collection,
      pagination: false,
      depth: 0,
      showHiddenFields: true,
    })
    assert.ok(versions.docs.length)
    for (const entry of versions.docs) assert.equal(entry.version.owner, editor.id)
  }
  await endSession(payload, editor.id)
  for (const collection of ['pages', 'posts', 'categories', 'users'] as const)
    assert.equal(await count(collection), 0)
  for (const collection of ['pages', 'posts'] as const) {
    assert.equal((await payload.findVersions({ collection })).totalDocs, 0)
  }
  assert.equal(await count('media'), assets)
})
