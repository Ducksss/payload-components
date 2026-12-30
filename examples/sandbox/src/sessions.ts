import { randomBytes } from 'node:crypto'
import {
  commitTransaction,
  createLocalReq,
  initTransaction,
  killTransaction,
  type Payload,
  type PayloadRequest,
} from 'payload'
import { seedArticles } from './articles'
import { digest } from './collections/Users'
import { examplePages } from './examples'
import { sessionSeconds } from './settings'

// Provisioning and cleanup use one transaction for the whole private workspace.
async function transaction<T>(payload: Payload, work: (req: PayloadRequest) => Promise<T>) {
  const req = await createLocalReq({}, payload)
  if (!(await initTransaction(req))) throw new Error('Sandbox needs database transactions.')
  try {
    const result = await work(req)
    await commitTransaction(req)
    return result
  } catch (error) {
    await killTransaction(req)
    throw error
  }
}

async function removeOwners(req: PayloadRequest, owners: number[]) {
  if (!owners.length) return
  for (const collection of ['pages', 'posts', 'categories', 'media'] as const) {
    const result = await req.payload.delete({
      collection,
      where: { owner: { in: owners } },
      req,
      depth: 0,
    })
    if (result.errors.length) throw new Error('Unable to remove sandbox ' + collection)
  }
  const users = await req.payload.delete({
    collection: 'users',
    where: { id: { in: owners } },
    req,
    depth: 0,
  })
  if (users.errors.length) throw new Error('Unable to remove sandbox sessions.')
}

export function endSession(payload: Payload, userId: number) {
  return transaction(payload, (req) => removeOwners(req, [userId]))
}

export function cleanExpired(payload: Payload) {
  return transaction(payload, async (req) => {
    const { docs } = await payload.find({
      collection: 'users',
      where: { expiresAt: { less_than_equal: new Date().toISOString() } },
      depth: 0,
      limit: 20,
      req,
    })
    await removeOwners(
      req,
      docs.map((doc) => doc.id),
    )
    return docs.length
  })
}

export async function startSession(payload: Payload, replace?: number) {
  await cleanExpired(payload)
  return transaction(payload, async (req) => {
    if (replace) await removeOwners(req, [replace])
    // Bound the work and storage even before a hosting provider's rate limit.
    if ((await payload.count({ collection: 'users', req })).totalDocs >= 100) return null
    const token = randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + sessionSeconds * 1000).toISOString()
    const user = await payload.create({
      collection: 'users',
      req,
      data: {
        name: 'Guest editor',
        tokenHash: digest(token),
        expiresAt,
      },
    })
    const media = await payload.find({
      collection: 'media',
      where: { owner: { exists: false } },
      depth: 0,
      pagination: false,
      req,
    })
    const ids = new Map(media.docs.map((doc) => [doc.filename || '', doc.id]))
    const pages = new Map<string, number>()
    for (const sample of examplePages(ids)) {
      const page = await payload.create({
        collection: 'pages',
        req,
        depth: 0,
        data: { ...sample, owner: user.id, _status: 'published' },
      })
      pages.set(sample.slug, page.id)
    }
    const posts = await seedArticles(req, user.id, ids)
    return { token, pages, posts }
  })
}
