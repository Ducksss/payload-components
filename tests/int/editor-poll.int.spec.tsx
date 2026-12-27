// @vitest-environment jsdom
import path from 'node:path'
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { snapshot } from '../../payload-components/source/blocks/Poll/model'
import { PollDemo } from '../../src/components/site/demos/PollDemo'

// The website does not install Payload. Load target modules at runtime so the
// website's typecheck never resolves the consumer-only imports.
const directory = path.resolve('payload-components/source/blocks/Poll')
const { Poll } = await import(path.join(directory, 'config.ts'))
const { PollVotes } = await import(path.join(directory, 'Votes.ts'))
const { PollBlock } = await import(path.join(directory, 'Component.tsx'))
const { handler } = PollVotes.endpoints.find(
  (endpoint: { path: string; method: string }) =>
    endpoint.path === '/ballot' && endpoint.method === 'post',
)

const options = [
  { id: 'a', label: 'Daily' },
  { id: 'b', label: 'Weekly' },
]
const fields = { id: 'reader', blockType: 'poll', question: 'How often?', options }
const ballot = {
  postSlug: 'updates',
  pollID: fields.id,
  snapshot: snapshot(fields.question, options),
}
const translated = {
  ...fields,
  question: '\u00c0 quelle fr\u00e9quence ?',
  options: [
    { id: 'b', label: 'Chaque semaine' },
    { id: 'a', label: 'Chaque jour' },
  ],
}
const translation = { ...ballot, snapshot: snapshot(translated.question, translated.options) }

type Vote = { ballotKey: string; optionID: string; pollKey: string }
type Filter = { equals: string }
type Localization = {
  defaultLocale: string
  locales?: (string | { code: string; fallbackLocale?: string[] })[]
  localeCodes?: string[]
  fallback?: boolean
}

// Only the Local API is substituted. Model a real unique constraint, including
// a write that wins after both concurrent requests have read an empty result.
function fixture(localization?: Localization) {
  const block = { type: 'block', fields }
  const post = {
    id: 27,
    slug: 'updates',
    _status: 'published',
    content: { root: { type: 'root', children: [block] as unknown[] } },
  }
  const variants = new Map<string, typeof post>()
  const fallbackSlugs = new Set<string>()
  const translate = (locale: string, slug = post.slug) => {
    const variant = {
      ...post,
      slug,
      content: { root: { type: 'root', children: [{ ...block, fields: translated }] } },
    }
    variants.set(locale, variant)
    return variant
  }
  const votes = new Map<string, Vote>()
  const payload = {
    secret: 'test-only',
    config: { serverURL: 'https://example.org', localization },
    find: vi.fn(async ({ collection, where, locale }) => {
      if (collection === 'posts') {
        const code = locale ?? localization?.defaultLocale
        const doc = code === localization?.defaultLocale ? post : variants.get(code)
        if (!doc) return { docs: [] }
        // A localized slug can be absent from the index but populated on read.
        const filter = where.and[0]
        const matches = filter.slug
          ? !fallbackSlugs.has(code) && doc.slug === filter.slug.equals
          : filter.id.in.includes(doc.id)
        return { docs: matches ? [doc] : [] }
      }
      expect(collection).toBe('poll-votes')
      const vote = votes.get(where.ballotKey.equals)
      return { docs: vote ? [vote] : [] }
    }),
    create: vi.fn(async ({ data }: { data: Vote }) => {
      if (votes.has(data.ballotKey)) throw new Error('duplicate key')
      votes.set(data.ballotKey, data)
      return data
    }),
    count: vi.fn(async ({ where }: { where: { pollKey: Filter; optionID: Filter } }) => ({
      totalDocs: [...votes.values()].filter(
        (vote) => vote.pollKey === where.pollKey.equals && vote.optionID === where.optionID.equals,
      ).length,
    })),
  }

  const send = async (body: unknown, cookie = '', headers: Record<string, string> = {}) => {
    const request = new Request('https://example.org/api/poll-votes/ballot', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        origin: 'https://example.org',
        cookie,
        ...headers,
      },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
    const response: Response = await handler(
      Object.assign(request, {
        payload,
        locale: 'all',
        query: { locale: '*', draft: true },
        user: { id: 'preview-user' },
      }),
    )
    expect(response.headers.get('cache-control')).toContain('no-store')
    return response
  }

  const browser = async (initial = ballot) => {
    const response = await send(initial)
    expect(response.status).toBe(200)
    const cookie = response.headers.get('set-cookie')!
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('Secure')
    expect(cookie).toContain('SameSite=Strict')
    return cookie.split(';')[0]
  }
  return { block, browser, fallbackSlugs, payload, post, send, translate, votes }
}

describe('Poll: editor and published ballot boundary', () => {
  it('requires the exact request host when Next normalizes the loopback address', async () => {
    const { send, payload } = fixture()
    const local = { origin: 'https://127.0.0.1:3218', host: '127.0.0.1:3218' }
    expect((await send(ballot, '', local)).status).toBe(403)
    payload.config.serverURL = ''
    expect((await send(ballot, '', local)).status).toBe(200)
    expect((await send(ballot, '', { ...local, host: '127.0.0.1:3000' })).status).toBe(403)
  })

  it('validates the editor fields and locks direct collection access', () => {
    const [question, choices] = Poll.fields
    expect(question.validate('  ')).not.toBe(true)
    expect(question.validate('q'.repeat(241))).not.toBe(true)
    expect(choices.validate(options)).toBe(true)
    for (const rows of [
      [],
      [options[0]],
      [options[0], { label: ' DAILY ' }],
      [...options, null],
      [...options, { label: 'x'.repeat(121) }],
      Array.from({ length: 7 }, (_, i) => ({ label: String(i) })),
    ]) {
      expect(choices.validate(rows)).not.toBe(true)
    }
    expect(PollVotes.fields).toContainEqual(
      expect.objectContaining({ name: 'ballotKey', required: true, unique: true }),
    )
    for (const operation of ['read', 'create', 'update', 'delete']) {
      expect(PollVotes.access[operation]()).toBe(false)
    }
  })

  it('accepts only integral editor row counts from two to six, never as saved options', async () => {
    const choices = Poll.fields.find((field: { name: string }) => field.name === 'options')
    for (const count of [2, 3, 4, 5, 6]) expect(choices.validate(count)).toBe(true)
    for (const count of [0, 1, 2.5, 7, NaN, Infinity, '2', null]) {
      expect(choices.validate(count)).not.toBe(true)
    }
    expect(choices.validate([{ label: 'Yes' }, { label: ' yes ' }])).not.toBe(true)
    expect(renderToStaticMarkup(<PollBlock {...fields} options={2} />)).toBe('')
    const { block, post, send } = fixture()
    post.content.root.children = [{ ...block, fields: { ...fields, options: 2 } }]
    expect((await send(ballot)).status).toBe(404)
  })

  it('only looks up published, anonymously readable Posts, never client-provided content', async () => {
    const { post, send, payload, block } = fixture()
    post._status = 'draft'
    expect((await send(ballot)).status).toBe(404)
    expect(payload.find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'posts',
        overrideAccess: false,
        user: null,
        draft: false,
        depth: 0,
        where: { and: [{ slug: { equals: 'updates' } }, { _status: { equals: 'published' } }] },
      }),
    )
    post._status = 'published'
    for (const children of [
      [],
      [{ type: 'paragraph', fields }],
      [{ ...block, fields: { ...fields, blockType: 'other' } }],
      [{ ...block, fields: { ...fields, options: [options[0], { id: 'a', label: 'Other' }] } }],
      [{ ...block, fields: { ...fields, options: [{ label: 'No ID' }, options[1]] } }],
      [block, block],
    ]) {
      post.content.root.children = children
      expect((await send({ ...ballot, fields })).status).toBe(404)
    }
    expect(payload.create).not.toHaveBeenCalled()
  })

  it('rejects malformed, cross-site and stale ballots, unknown choices and missing cookies', async () => {
    const { send, browser, payload } = fixture()
    for (const invalid of [
      '{',
      null,
      { ...ballot, postSlug: { not_equals: 'updates' } },
      { ...ballot, pollID: [] },
      { ...ballot, optionID: 0 },
    ]) {
      expect((await send(invalid)).status).toBe(400)
    }
    expect((await send(ballot, '', { origin: 'https://other.example' })).status).toBe(403)
    expect((await send(ballot, '', { 'content-type': 'text/plain' })).status).toBe(415)
    expect((await send(ballot, '', { 'content-length': '99999' })).status).toBe(413)
    expect((await send({ ...ballot, ignored: 'a'.repeat(17000) })).status).toBe(413)
    expect(payload.find).not.toHaveBeenCalled()
    const cookie = await browser()
    expect((await send({ ...ballot, optionID: 'a' })).status).toBe(403)
    const forged = cookie.slice(0, -1) + (cookie.endsWith('a') ? 'b' : 'a')
    expect((await send({ ...ballot, optionID: 'a' }, forged)).status).toBe(403)
    expect((await send({ ...ballot, optionID: 'x' }, cookie)).status).toBe(400)
    expect((await send({ ...ballot, optionID: 'a', snapshot: 'old' }, cookie)).status).toBe(409)
    expect(payload.create).not.toHaveBeenCalled()
  })
})

describe('Poll: localized published ballots', () => {
  it.each([
    { locales: ['en', 'fr-CA'] },
    { locales: [{ code: 'fr-CA' }, { code: 'en' }] },
    { localeCodes: ['en', 'fr-CA'] },
  ])(
    'shares the first vote across translations and counts in rendered order: %o',
    async (config) => {
      const { browser, payload, send, translate, votes } = fixture({
        defaultLocale: 'en',
        ...config,
      })
      translate('fr-CA')
      const cookie = await browser(translation)
      const vote = await send({ ...translation, optionID: 'b', locale: 'unconfigured' }, cookie)
      expect(await vote.json()).toEqual({ choice: 'b', counts: [1, 0] })
      const repeat = await send({ ...ballot, optionID: 'a' }, cookie)
      expect(await repeat.json()).toEqual({ choice: 'b', counts: [0, 1] })
      expect(votes.size).toBe(1)
      expect([...votes.values()][0].pollKey).toBe(JSON.stringify([27, 'reader']))
      const reads = payload.find.mock.calls
        .map(([args]) => args)
        .filter(({ collection }) => collection === 'posts')
      expect(new Set(reads.map(({ locale }) => locale))).toEqual(new Set(['en', 'fr-CA']))
      for (const read of reads) {
        expect(read).toMatchObject({
          draft: false,
          depth: 0,
          overrideAccess: false,
          user: null,
          where: { and: [{ slug: { equals: 'updates' } }, { _status: { equals: 'published' } }] },
        })
        expect(read).not.toHaveProperty('req')
        expect(read).not.toHaveProperty('fallbackLocale')
      }
    },
  )

  it('requires one public locale to match the slug, poll, text and row order together', async () => {
    const { browser, payload, send, translate } = fixture({
      defaultLocale: 'en',
      locales: ['en', 'fr'],
    })
    const post = translate('fr', 'actualites')
    translate('unconfigured', 'private')
    const current = { ...translation, postSlug: post.slug }
    const cookie = await browser(current)
    for (const stale of [
      translation,
      { ...ballot, postSlug: post.slug },
      { ...current, snapshot: snapshot(fields.question, translated.options) },
      { ...current, snapshot: snapshot(translated.question, [...options].reverse()) },
      { ...current, snapshot: snapshot(translated.question, [...translated.options].reverse()) },
    ]) {
      expect((await send({ ...stale, optionID: 'a' }, cookie)).status).toBe(409)
    }
    const unknown = { ...translation, postSlug: 'private', locale: 'unconfigured' }
    expect((await send(unknown, cookie)).status).toBe(404)
    post._status = 'draft'
    expect((await send({ ...current, optionID: 'a' }, cookie)).status).toBe(404)
    expect(payload.create).not.toHaveBeenCalled()
  })

  it('verifies the resolved slug on anonymous fallback reads, even for a later fallback locale', async () => {
    const { browser, fallbackSlugs, payload, send, translate } = fixture({
      defaultLocale: 'en',
      locales: [{ code: 'en' }, { code: 'fr-CA', fallbackLocale: ['fr', 'en'] }, { code: 'fr' }],
    })
    const slug = 'actualites'
    const canadian = translate('fr-CA', slug)
    fallbackSlugs.add('fr-CA')
    const french = translate('fr', slug)
    french.content.root.children[0].fields = { ...translated, question: 'Combien de fois ?' }
    const current = { ...translation, postSlug: slug }
    const cookie = await browser(current)
    expect(await (await send({ ...current, optionID: 'a' }, cookie)).json()).toEqual({
      choice: 'a',
      counts: [0, 1],
    })
    expect(payload.find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'posts',
        locale: 'fr-CA',
        user: null,
        overrideAccess: false,
        draft: false,
        where: { and: [{ id: { in: [27] } }, { _status: { equals: 'published' } }] },
      }),
    )
    canadian.slug = 'another-slug'
    expect((await send(current, cookie)).status).toBe(409)
  })

  it('does not synthesize a slug fallback when disabled', async () => {
    const { fallbackSlugs, payload, send, translate } = fixture({
      defaultLocale: 'en',
      locales: ['en', 'fr'],
      fallback: false,
    })
    translate('fr')
    fallbackSlugs.add('fr')
    expect((await send(translation)).status).toBe(409)
    expect(payload.find).toHaveBeenCalledTimes(2)
    expect(payload.count).not.toHaveBeenCalled()
  })
})

describe('Poll: persistent tally', () => {
  it('retains the chosen row after reordering and isolates a second poll in the same post', async () => {
    const { send, browser, post, block } = fixture()
    const cookie = await browser()
    await send({ ...ballot, optionID: 'a' }, cookie)
    const reversed = [...options].reverse()
    post.content.root.children = [
      { ...block, fields: { ...fields, options: reversed } },
      { ...block, fields: { ...fields, id: 'second' } },
    ]
    expect((await send(ballot, cookie)).status).toBe(409)
    const current = { ...ballot, snapshot: snapshot(fields.question, reversed) }
    expect(await (await send(current, cookie)).json()).toEqual({ choice: 'a', counts: [0, 1] })
    const second = await send({ ...ballot, pollID: 'second', optionID: 'a' }, cookie)
    expect(await second.json()).toEqual({ choice: 'a', counts: [1, 0] })
  })

  it('keeps the first vote across retries and races, with independent browsers and posts', async () => {
    const { send, browser, votes, post, payload } = fixture()
    const first = await browser()
    const responses = await Promise.all(
      ['a', 'b'].map((optionID) => send({ ...ballot, optionID }, first)),
    )
    expect(votes.size).toBe(1)
    const winner = [...votes.values()][0]
    expect(JSON.stringify(winner)).not.toContain(first.split('=')[1])
    for (const response of responses) {
      expect(await response.json()).toEqual({
        choice: winner.optionID,
        counts: winner.optionID === 'a' ? [1, 0] : [0, 1],
      })
    }
    const other = winner.optionID === 'a' ? 'b' : 'a'
    expect(await (await send({ ...ballot, optionID: other }, first)).json()).toMatchObject({
      choice: winner.optionID,
    })
    const second = await browser()
    expect(await (await send({ ...ballot, optionID: other }, second)).json()).toEqual({
      choice: other,
      counts: [1, 1],
    })
    expect(await (await send(ballot, first)).json()).toEqual({
      choice: winner.optionID,
      counts: [1, 1],
    })
    post.id++
    expect(await (await send({ ...ballot, optionID: 'b' }, first)).json()).toEqual({
      choice: 'b',
      counts: [0, 1],
    })
    expect(votes.size).toBe(3)
    expect(payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'poll-votes',
        overrideAccess: true,
      }),
    )
  })

  it('reconciles a saved vote after a lost tally and reports actual persistence failures', async () => {
    const { send, browser, votes, payload } = fixture()
    const cookie = await browser()
    const vote = { ...ballot, optionID: 'b' }
    payload.create.mockRejectedValueOnce(new Error('private database detail'))
    const failed = await send(vote, cookie)
    expect(failed.status).toBe(503)
    expect(await failed.text()).not.toContain('private database detail')
    expect(votes.size).toBe(0)
    payload.count.mockRejectedValueOnce(new Error('tally unavailable'))
    expect((await send(vote, cookie)).status).toBe(503)
    expect(votes.size).toBe(1)
    expect(await (await send(vote, cookie)).json()).toEqual({ choice: 'b', counts: [0, 1] })
    expect(votes.size).toBe(1)
  })
})

describe('Poll rendering', () => {
  it('keeps focus through voting, retry and refresh and announces translated results', async ({
    onTestFinished,
  }) => {
    const { send, translate, payload, votes } = fixture({
      defaultLocale: 'en',
      locales: ['en', 'fr'],
    })
    const slug = 'actualit\u00e9s'
    translate('fr', slug)
    let cookie = ''
    let resume!: () => void
    const pending = new Promise<void>((resolve) => {
      resume = resolve
    })
    const fetchBallot = vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body))
      if (body.optionID) await pending
      const response = await send(body, cookie)
      cookie ||= response.headers.get('set-cookie')?.split(';')[0] ?? ''
      return response
    })
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    const previous = location.href
    onTestFinished(() => {
      act(() => root.unmount())
      host.remove()
      history.replaceState(null, '', previous)
      vi.unstubAllGlobals()
    })
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    vi.stubGlobal('fetch', fetchBallot)
    history.replaceState(null, '', '/fr/posts/' + encodeURIComponent(slug) + '/?locale=all')
    await act(async () => root.render(<PollBlock {...translated} />))
    const button = host.querySelector('button')!
    const status = host.querySelector('[role=status]')!
    const submit = () => act(async () => button.click())
    expect(status.textContent).toContain('Choose one option')
    expect(button.getAttribute('aria-disabled')).toBe('true')
    await submit()
    expect(fetchBallot).toHaveBeenCalledTimes(1)

    const radio = host.querySelector('input')!
    await act(async () => radio.click())
    radio.focus()
    expect(document.activeElement).toBe(radio)
    await act(async () => host.querySelector('form')!.requestSubmit())
    expect(status.textContent).toContain('Saving vote')
    expect(button.disabled).toBe(false)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(document.activeElement).toBe(button)
    await submit()
    expect(fetchBallot).toHaveBeenCalledTimes(2)

    // The vote is saved, but the first tally fails. Retry must recover that same vote.
    payload.count.mockRejectedValueOnce(new Error('unavailable'))
    await act(async () => resume())
    expect(button.textContent).toBe('Retry')
    expect(document.activeElement).toBe(button)
    await submit()
    expect(button.textContent).toBe('Refresh results')
    expect(document.activeElement).toBe(button)
    expect(status.getAttribute('aria-atomic')).toBe('true')
    expect(button.getAttribute('aria-describedby')).toBe(status.id)
    expect(status.textContent).toContain('Vote recorded')
    expect(status.textContent).toContain('Chaque semaine: 1 vote, 100%. Your vote.')
    expect(status.textContent).toContain('Chaque jour: 0 votes, 0%')
    expect(host.querySelector('fieldset')!.disabled).toBe(true)
    await submit()
    expect(document.activeElement).toBe(button)
    expect(fetchBallot).toHaveBeenCalledTimes(4)
    expect(JSON.parse(String(fetchBallot.mock.calls[3][1].body))).toEqual({
      ...translation,
      postSlug: slug,
    })
    expect(votes.size).toBe(1)
  })

  it('server-renders a labelled, initially disabled radio group without browser access', () => {
    const html = renderToStaticMarkup(
      <PollBlock {...fields} disableInnerContainer className="article" />,
    )
    expect(html).toContain('id="block-reader"')
    expect(html).toContain('class="article"')
    expect(html).toContain('<legend')
    const legendID = /<legend id="([^"]+)"/.exec(html)?.[1]
    expect(legendID).toBeTruthy()
    expect(html).toContain(`aria-labelledby="${legendID}"`)
    expect(html).toContain('How often?')
    expect(html).toContain('disabled=""')
    expect(html.match(/type="radio"/g)).toHaveLength(2)
    expect(html).toContain('role="status"')
    expect(html).toContain('Loading results...')
  })

  it('disables incomplete previews and ignores malformed content', () => {
    expect(renderToStaticMarkup(<PollBlock {...fields} id={null} />)).toContain(
      'Voting unavailable.',
    )
    expect(
      renderToStaticMarkup(
        <PollBlock {...fields} options={options.map(({ label }) => ({ label }))} />,
      ),
    ).toContain('Voting unavailable.')
    expect(renderToStaticMarkup(<PollBlock {...fields} options={[null, options[0]]} />)).toBe('')
    expect(renderToStaticMarkup(<PollBlock {...fields} question=" " />)).toBe('')
  })

  it('keeps the catalog example inert and independent from the endpoint', () => {
    const demo = renderToStaticMarkup(<PollDemo />)
    expect(demo).toContain('aria-hidden="true"')
    expect(demo).toContain('256 votes')
    expect(demo).not.toMatch(/<(form|input|button|a|h[1-6])\b/)
  })
})
