import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { sql, sqliteAdapter } from '@payloadcms/db-sqlite'
import { buildConfig, createLocalReq, getPayload } from 'payload'

import * as initial from '../src/migrations/20261230_134704_initial'
import * as publishing from '../src/migrations/20261230_140647_publishing'

test('publishing rollback keeps incomplete drafts and can be upgraded again', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'pc-sandbox-migration-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const payload = await getPayload({
    config: buildConfig({
      secret: randomBytes(32).toString('hex'),
      db: sqliteAdapter({ client: { url: 'file:' + path.join(dir, 'test.db') }, push: false }),
      admin: { importMap: { autoGenerate: false } },
      typescript: { autoGenerate: false },
      telemetry: false,
    }),
  })
  t.after(() => payload.destroy())
  const db = payload.db.drizzle
  const args = { db, payload, req: await createLocalReq({}, payload) }
  await initial.up(args)
  await db.run(sql`INSERT INTO pages (id, title, slug, owner)
    VALUES (1, 'Page one', 'draft-3', 7), (2, 'Page two', 'draft-3-1', 7)`)
  const pages = () =>
    db.all(sql`SELECT id, title, slug, owner, layout, updated_at, created_at
    FROM pages ORDER BY id`)
  const original = await pages()

  await publishing.up(args)
  await db.run(sql`INSERT INTO pages (id, title, slug, owner, layout)
    VALUES (3, NULL, NULL, 7, '[{"blockType":"heroBasic"}]'),
           (4, 'My draft', NULL, 7, NULL),
           (5, NULL, 'my-page', 8, NULL),
           (6, NULL, 'my-page', NULL, NULL),
           (7, NULL, 'my-page', NULL, NULL)`)
  await publishing.down(args)

  const restored = await pages()
  assert.deepEqual(restored.slice(0, 2), original)
  assert.deepEqual(
    await db.all(sql`SELECT id, title, slug, owner, layout FROM pages WHERE id >= 3 ORDER BY id`),
    [
      {
        id: 3,
        title: 'Untitled page 3',
        slug: 'draft-3-2',
        owner: 7,
        layout: '[{"blockType":"heroBasic"}]',
      },
      { id: 4, title: 'My draft', slug: 'draft-4', owner: 7, layout: null },
      { id: 5, title: 'Untitled page 5', slug: 'my-page', owner: 8, layout: null },
      { id: 6, title: 'Untitled page 6', slug: 'my-page', owner: -6, layout: null },
      { id: 7, title: 'Untitled page 7', slug: 'my-page', owner: -7, layout: null },
    ],
  )
  await assert.rejects(async () => db.run(sql`INSERT INTO pages (owner) VALUES (7)`))
  await publishing.up(args)
  assert.deepEqual(await pages(), restored)
  assert.deepEqual(await db.all(sql`SELECT COUNT(*) AS count FROM _pages_v WHERE latest = 1`), [
    { count: 7 },
  ])
})
