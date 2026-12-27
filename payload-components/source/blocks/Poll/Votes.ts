import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import type { CollectionConfig, PayloadRequest, TypedLocale } from 'payload'

import { isRecord, savedOptions, snapshot, validID, validQuestion } from './model'

const collection = 'poll-votes'
const maxBallotBytes = 16 * 1024

function reply(body: unknown, status = 200, cookie?: string) {
  const headers = new Headers({ 'Cache-Control': 'private, no-store' })
  if (cookie) headers.set('Set-Cookie', cookie)
  return Response.json(body, { headers, status })
}

// Walk the editor tree only, not relationship data or arbitrary nested block fields.
function publishedPoll(content: unknown, id: string) {
  if (!isRecord(content) || !isRecord(content.root) || !Array.isArray(content.root.children)) {
    return
  }
  const nodes: unknown[] = [...content.root.children]
  let match: Record<string, unknown> | undefined
  for (const node of nodes) {
    if (!isRecord(node)) continue
    if (node.type !== 'block') {
      if (Array.isArray(node.children)) nodes.push(...node.children)
      continue
    }
    if (!isRecord(node.fields) || node.fields.id !== id) continue
    if (match || node.fields.blockType !== 'poll') return
    match = node.fields
  }
  if (match && validQuestion(match.question) && savedOptions(match.options)) {
    return { question: match.question, options: match.options }
  }
}

function postLocales(localization: PayloadRequest['payload']['config']['localization']) {
  if (!localization) return [undefined]
  const codes = new Set([
    localization.defaultLocale,
    ...(localization.localeCodes ?? []),
    ...(localization.locales ?? []).map((locale) =>
      typeof locale === 'string' ? locale : locale.code,
    ),
  ])
  // Payload's wildcard reads return locale maps, not a rendered post.
  return [...codes].filter((code) => code && code !== 'all' && code !== '*')
}

async function findPublishedPoll(
  payload: PayloadRequest['payload'],
  slug: string,
  pollID: string,
  revision: string,
) {
  const { localization } = payload.config
  const postIDs = new Set<string | number>()
  const missingSlugs: string[] = []
  let changed = false

  async function match(locale: string | undefined, byID = false) {
    // Only use configured locales. Omit req and fallbackLocale so Payload applies
    // its own fallback policy without inheriting preview permissions or query data.
    const { docs } = await payload.find({
      collection: 'posts',
      depth: 0,
      draft: false,
      limit: byID ? postIDs.size : 1,
      locale: locale as TypedLocale | undefined,
      overrideAccess: false,
      user: null,
      select: { slug: true, content: true, _status: true },
      where: {
        and: [
          byID ? { id: { in: [...postIDs] } } : { slug: { equals: slug } },
          { _status: { equals: 'published' } },
        ],
      },
    })
    if (!byID && locale && !docs.length) missingSlugs.push(locale)
    for (const post of docs) {
      if (post._status !== 'published' || post.slug !== slug) continue
      if (byID && !postIDs.has(post.id)) continue
      if (!byID) postIDs.add(post.id)
      const poll = publishedPoll(post.content, pollID)
      if (!poll) continue
      if (snapshot(poll.question, poll.options) === revision) {
        return { postID: post.id, options: poll.options }
      }
      changed = true
    }
  }

  for (const locale of postLocales(localization)) {
    const poll = await match(locale)
    if (poll) return poll
  }
  // A missing localized slug can be filled on read, after the database's slug
  // filter. Recheck only public candidates, still requiring the resolved slug.
  if (postIDs.size && localization && localization.fallback !== false) {
    for (const locale of missingSlugs) {
      const poll = await match(locale, true)
      if (poll) return poll
    }
  }
  return changed
    ? reply({ error: 'Poll changed. Reload the post.' }, 409)
    : reply({ error: 'Poll unavailable.' }, 404)
}

function digest(secret: string, ...parts: string[]) {
  return createHmac('sha256', secret).update(JSON.stringify(parts)).digest('hex')
}

function browserToken(req: PayloadRequest, name: string) {
  const value = req.headers
    .get('cookie')
    ?.split(';')
    .map((pair) => pair.trim())
    .find((pair) => pair.startsWith(name + '='))
    ?.slice(name.length + 1)
  if (!value || !/^[0-9a-f]{64}\.[0-9a-f]{64}$/.test(value)) return
  const [token, signature] = value.split('.')
  const expected = digest(req.payload.secret, 'poll-cookie', token)
  if (timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return token
}

// Also bound chunked requests, where there may be no Content-Length header.
async function readBallot(req: PayloadRequest) {
  const reader = req.body?.getReader()
  if (!reader) return null
  const bytes = new Uint8Array(maxBallotBytes)
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (size + value.byteLength > bytes.length) {
      await reader.cancel()
      return reply({ error: 'Ballot too large.' }, 413)
    }
    bytes.set(value, size)
    size += value.byteLength
  }
  try {
    return JSON.parse(new TextDecoder().decode(bytes.subarray(0, size))) as unknown
  } catch {
    return null
  }
}

async function ballot(req: PayloadRequest) {
  const { payload, headers } = req
  const target = new URL(payload.config.serverURL || req.origin || req.url || '')
  // Next normalizes loopback request URLs to localhost. When there is no
  // configured public URL, compare the browser origin with the actual Host.
  const host = headers.get('host')
  const origin = !payload.config.serverURL && host ? target.protocol + '//' + host : target.origin
  const site = headers.get('sec-fetch-site')
  if (headers.get('origin') !== origin || (site && site !== 'same-origin')) {
    return reply({ error: 'Same-origin requests only.' }, 403)
  }
  if (headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return reply({ error: 'Expected JSON.' }, 415)
  }
  if (Number(headers.get('content-length')) > maxBallotBytes) {
    return reply({ error: 'Ballot too large.' }, 413)
  }

  const body = await readBallot(req)
  if (body instanceof Response) return body
  if (
    !isRecord(body) ||
    typeof body.postSlug !== 'string' ||
    !body.postSlug.trim() ||
    body.postSlug.length > 255 ||
    !validID(body.pollID) ||
    typeof body.snapshot !== 'string' ||
    body.snapshot.length > 8192 ||
    (body.optionID !== undefined && !validID(body.optionID))
  ) {
    return reply({ error: 'Invalid ballot.' }, 400)
  }

  const poll = await findPublishedPoll(payload, body.postSlug, body.pollID, body.snapshot)
  if (poll instanceof Response) return poll
  const { optionID } = body
  if (optionID !== undefined && !poll.options.some((row) => row.id === optionID)) {
    return reply({ error: 'Invalid option.' }, 400)
  }

  const secure = origin.startsWith('https:')
  const name = secure ? '__Host-pc-poll' : 'pc-poll'
  const token = browserToken(req, name)
  if (optionID && !token) return reply({ error: 'Enable cookies and reload the post.' }, 403)
  let cookie: string | undefined
  if (!token) {
    const nonce = randomBytes(32).toString('hex')
    const signed = nonce + '.' + digest(payload.secret, 'poll-cookie', nonce)
    cookie =
      name +
      '=' +
      signed +
      '; Path=/; Max-Age=31536000; HttpOnly; SameSite=Strict' +
      (secure ? '; Secure' : '')
  }

  const pollKey = JSON.stringify([poll.postID, body.pollID])
  let choice: string | null = null
  if (token) {
    const ballotKey = digest(payload.secret, 'poll-ballot', pollKey, token)
    const readChoice = async () => {
      const result = await payload.find({
        collection,
        depth: 0,
        limit: 1,
        overrideAccess: true,
        select: { optionID: true },
        where: { ballotKey: { equals: ballotKey } },
      })
      return result.docs[0]?.optionID ?? null
    }
    choice = await readChoice()
    if (optionID && !choice) {
      try {
        await payload.create({
          collection,
          depth: 0,
          overrideAccess: true,
          data: { pollKey, ballotKey, optionID },
        })
        choice = optionID
      } catch (error) {
        // A concurrent submission may have won the unique insert. Only accept
        // that explanation if the exact ballot can now be read back.
        choice = await readChoice()
        if (!choice) throw error
      }
    }
  }
  const counts = await Promise.all(
    poll.options.map(async ({ id }) => {
      const result = await payload.count({
        collection,
        overrideAccess: true,
        where: { pollKey: { equals: pollKey }, optionID: { equals: id } },
      })
      return result.totalDocs
    }),
  )
  return reply({ choice, counts }, 200, cookie)
}

export const PollVotes: CollectionConfig = {
  slug: collection,
  dbName: 'pc_poll_votes',
  admin: { hidden: true },
  access: {
    create: () => false,
    read: () => false,
    update: () => false,
    delete: () => false,
  },
  indexes: [{ fields: ['pollKey', 'optionID'] }],
  fields: [
    {
      name: 'ballotKey',
      type: 'text',
      required: true,
      unique: true,
      custom: { payloadComponents: { localization: 'global' } },
    },
    {
      name: 'pollKey',
      type: 'text',
      required: true,
      custom: { payloadComponents: { localization: 'global' } },
    },
    {
      name: 'optionID',
      type: 'text',
      required: true,
      custom: { payloadComponents: { localization: 'global' } },
    },
  ],
  endpoints: [
    {
      method: 'post',
      path: '/ballot',
      handler: async (req) => {
        try {
          return await ballot(req)
        } catch {
          return reply({ error: 'Unable to confirm the vote. Please retry.' }, 503)
        }
      },
    },
  ],
}
