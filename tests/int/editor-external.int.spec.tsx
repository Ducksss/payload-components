import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Consumer-only Payload types are erased at runtime and aren't installed by the docs site.
const blocks = '../../payload-components/source/blocks'
const { SmartEmbedBlock } = await import(`${blocks}/SmartEmbed/Component`)
const { LinkPreview } = await import(`${blocks}/LinkPreview/config`)
const { LinkPreviewBlock } = await import(`${blocks}/LinkPreview/Component`)

describe('Smart Embed', () => {
  it.each([
    [
      'www.youtube.com/watch?v=aqz-KE-bpKQ&t=1m5s&list=ignore',
      'www.youtube-nocookie.com/embed/aqz-KE-bpKQ?start=65',
    ],
    ['youtu.be/aqz-KE-bpKQ?si=ignored', 'www.youtube-nocookie.com/embed/aqz-KE-bpKQ'],
    ['m.youtube.com/shorts/aqz-KE-bpKQ', 'www.youtube-nocookie.com/embed/aqz-KE-bpKQ'],
    [
      'open.spotify.com/intl-de/track/4iV5W9uYEdYUVa79Axb7Rh?si=ignored',
      'open.spotify.com/embed/track/4iV5W9uYEdYUVa79Axb7Rh',
    ],
    [
      'open.spotify.com/embed/episode/4iV5W9uYEdYUVa79Axb7Rh',
      'open.spotify.com/embed/episode/4iV5W9uYEdYUVa79Axb7Rh',
    ],
    [
      'www.figma.com/design/nrPSsILSYjesyc5UHjYYa4/File?node-id=1-2&t=ignored',
      'embed.figma.com/design/nrPSsILSYjesyc5UHjYYa4?embed-host=payload-components&amp;node-id=1-2',
    ],
    [
      'figma.com/file/nrPSsILSYjesyc5UHjYYa4/Name',
      'embed.figma.com/design/nrPSsILSYjesyc5UHjYYa4?embed-host=payload-components',
    ],
    [
      'www.loom.com/share/0123456789abcdef0123456789abcdef?sid=ignored',
      'www.loom.com/embed/0123456789abcdef0123456789abcdef',
    ],
  ])('embeds only the canonical player for %s', (link, src) => {
    const html = renderToStaticMarkup(
      <SmartEmbedBlock
        url={`https://${link}`}
        title="Demo"
        caption="Behind the scenes"
        id="one"
        className="col-start-2"
      />,
    )
    expect(html).toContain(`src="https://${src}"`)
    expect(html).toContain('<iframe')
    expect(html).toContain('sandbox="')
    expect(html).not.toMatch(/allow-top-navigation|allow-popups|allow-forms|allow-downloads/)
    expect(html).toContain('loading="lazy"')
    expect(html).toContain('title="Demo"')
    expect(html).toContain('Behind the scenes')
    expect(html).toContain('id="block-one"')
    expect(html).toContain('col-start-2')
    expect(html).toContain('<a ')
  })

  it.each([
    'youtube.com.evil.org/watch?v=aqz-KE-bpKQ',
    'www.youtube.com/redirect?v=aqz-KE-bpKQ',
    'youtu.be/aqz-KE-bpKQ/extra',
    'open.spotify.com/track/bad',
    'www.figma.com/embed?url=https://example.org',
    'www.loom.com/share/bad',
    'example.org/article',
  ])('falls back to a link for %s', (link) => {
    const html = renderToStaticMarkup(<SmartEmbedBlock url={`https://${link}`} />)
    expect(html).not.toContain('<iframe')
    expect(html).toContain(`href="https://${link}"`)
  })

  it.each([
    null,
    3,
    'javascript:alert(1)',
    '//youtu.be/test',
    'http://youtube.com',
    'https://user@youtu.be/test',
    'https://youtu.be:444/aqz-KE-bpKQ',
  ])('never renders an unsafe destination: %s', (url) => {
    expect(renderToStaticMarkup(<SmartEmbedBlock url={url} title="Draft" />)).not.toMatch(
      /<iframe|href=/,
    )
  })
})

const url = 'https://developer.mozilla.org/en-US/docs/Web/CSS?x=1&y=2'
const fields = LinkPreview.fields
const metadata = fields.find((field: { name: string }) => field.name === 'metadata')
const save = (overrides: Record<string, unknown> = {}) =>
  metadata.hooks.beforeChange[0]({
    operation: 'create',
    req: { user: { id: 1 }, query: {} },
    siblingData: { url },
    ...overrides,
  })

const fetchMetadata = vi.fn<typeof fetch>()
const success = () =>
  Response.json({
    status: 'success',
    data: {
      title: 'CSS <style> tips',
      publisher: 'MDN',
      description: '  A   CSS guide. ',
      url: 'https://other.org',
      image: { url: 'https://other.org/pixel.gif' },
      html: '<script>bad()</script>',
    },
  })

describe('Link Preview', () => {
  beforeEach(() => {
    fetchMetadata.mockReset().mockImplementation(async () => success())
    vi.stubGlobal('fetch', fetchMetadata)
    vi.stubEnv('PAYLOAD_LINK_PREVIEW_PROVIDER', 'microlink')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it.each(['localhost:3000', '127.0.0.1:3100', '[::1]:3000'])(
    'allows a Payload cover from http://%s but never uses it as a destination',
    async (host) => {
      const cover = { url: `http://${host}/api/media/file/grid.png`, mimeType: 'image/png' }
      const html = renderToStaticMarkup(<LinkPreviewBlock url={url} cover={cover} />)
      expect(html).toContain(`src="${cover.url}"`)
      expect(html).toContain('href="https://developer.mozilla.org/en-US/docs/Web/CSS?x=1&amp;y=2"')
      expect(renderToStaticMarkup(<LinkPreviewBlock url={cover.url} cover={cover} />)).toBe('')
      await save({ siblingData: { url: cover.url, cover } })
      expect(fetchMetadata).not.toHaveBeenCalled()
    },
  )

  it('preserves signed HTTPS cover URLs when Media omits the optional MIME type', () => {
    const cover = { url: 'https://cdn.example.org/grid.png?signature=A%2FB%3D' }
    expect(renderToStaticMarkup(<LinkPreviewBlock url={url} cover={cover} />)).toContain(
      `src="${cover.url}"`,
    )
  })

  it.each([
    { url: 'http://localhost.example.org/file.png' },
    { url: 'http://user@localhost:3000/file.png' },
    { url: 'http://local\nhost:3000/file.png' },
    { url: '/x/..//example.org/file.png' },
    { url: 'http://localhost:3000/file.pdf', mimeType: 'application/pdf' },
  ])('keeps the destination but omits an invalid cover: %j', (cover) => {
    const html = renderToStaticMarkup(
      <LinkPreviewBlock url={url} cover={{ mimeType: 'image/png', ...cover }} />,
    )
    expect(html).toContain('href="https://developer.mozilla.org/')
    expect(html).not.toContain('<img')
  })

  it('only sends the URL parameter to the fixed provider and renders cached plain text', async () => {
    const saved = await save({ siblingData: { url: url + '#private' } })
    expect(fetchMetadata).toHaveBeenCalledOnce()
    const [input, init] = fetchMetadata.mock.calls[0]
    const endpoint = new URL(String(input))
    expect(endpoint.origin + endpoint.pathname).toBe('https://api.microlink.io/')
    expect([...endpoint.searchParams]).toEqual([['url', url]])
    expect(init).toMatchObject({ redirect: 'error', credentials: 'omit', cache: 'no-store' })
    expect(init?.signal).toBeInstanceOf(AbortSignal)
    expect(saved).toEqual({
      title: 'CSS <style> tips',
      publisher: 'MDN',
      description: 'A CSS guide.',
      url,
      checkedAt: expect.any(Number),
    })
    const html = renderToStaticMarkup(<LinkPreviewBlock url={url} metadata={saved} />)
    expect(html).toContain('CSS &lt;style&gt; tips')
    expect(html).toContain('MDN')
    expect(html).toContain('A CSS guide.')
    expect(html).toContain('developer.mozilla.org')
    expect(html).not.toMatch(/<img|other.org|<script/)
    expect(fetchMetadata).toHaveBeenCalledOnce()
  })

  it('prefers individual overrides, handles Media IDs, and ignores stale or malformed data', async () => {
    const saved = await save()
    const html = renderToStaticMarkup(
      <LinkPreviewBlock
        url={url}
        metadata={saved}
        id="two"
        className="col-start-2"
        disableInnerContainer
        title="My title"
        description=" "
        publisher="My source"
        cover={123}
      />,
    )
    expect(html).toContain('id="block-two"')
    expect(html).toContain('col-start-2')
    expect(html).toContain('My title')
    expect(html).toContain('A CSS guide.')
    expect(html).toContain('My source')
    expect(html).not.toMatch(/MDN|CSS &lt;style|<img|max-w-3xl/)
    for (const data of [saved, { title: {} }, null]) {
      const fallback = renderToStaticMarkup(
        <LinkPreviewBlock url="https://www.example.com" metadata={data} />,
      )
      expect(fallback).toContain('href="https://www.example.com/"')
      expect(fallback).not.toMatch(/MDN|CSS/)
    }
    const cover = { id: 3, url: '/api/media/file/grid.png', mimeType: 'image/png' }
    expect(renderToStaticMarkup(<LinkPreviewBlock url={url} cover={cover} />)).toContain(
      'src="/api/media/file/grid.png"',
    )
    for (const src of ['//other.org/pixel.gif', 'javascript:alert(1)', '/\\evil.org/img']) {
      expect(
        renderToStaticMarkup(<LinkPreviewBlock url={url} cover={{ ...cover, url: src }} />),
      ).not.toContain('<img')
    }
  })

  it('uses only the previous saved value and invalidates on URL change', async () => {
    const previousValue = await save()
    const cached = await save({
      operation: 'update',
      previousValue,
      value: { title: 'forged', url },
    })
    expect(cached).toEqual(previousValue)
    expect(fetchMetadata).toHaveBeenCalledOnce()
    fetchMetadata.mockRejectedValueOnce(new Error('offline'))
    const changed = await save({
      operation: 'update',
      previousValue,
      siblingData: { url: 'https://example.com/' },
    })
    expect(fetchMetadata).toHaveBeenCalledTimes(2)
    expect(JSON.stringify(changed)).not.toContain('MDN')
  })

  it('skips metadata requests without server opt-in, during validation, on autosave or without an editor', async () => {
    await save({ operation: undefined })
    await save({ operation: 'validate' })
    await save({ req: { user: null } })
    await save({ req: { user: { id: 1 }, query: { autosave: 'true' } } })
    await save({ siblingData: { url, manualOnly: true } })
    vi.stubEnv('PAYLOAD_LINK_PREVIEW_PROVIDER', 'https://example.com')
    await save()
    vi.stubEnv('PAYLOAD_LINK_PREVIEW_PROVIDER', undefined)
    await save()
    expect(fetchMetadata).not.toHaveBeenCalled()
  })

  it.each([
    'http://example.com',
    'javascript:alert(1)',
    'https://user:password@example.com',
    'https://127.0.0.1',
    'https://0x7f000001',
    'https://[::1]',
    'https://169.254.169.254/',
    'https://intranet',
    'https://home.local',
    'https://service.internal',
    'https://test.localhost',
    'https://example.com:8443',
    'https://example.com/' + 'x'.repeat(2048),
    null,
    {},
  ])('rejects invalid or non-public destinations: %s', async (url) => {
    await save({ siblingData: { url } })
    expect(fetchMetadata).not.toHaveBeenCalled()
    expect(renderToStaticMarkup(<LinkPreviewBlock url={url} />)).toBe('')
  })

  it('stops at the decoded byte limit without waiting for an unbounded response', async () => {
    const cancel = vi.fn()
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(
          new TextEncoder().encode('{"status":"success","data":{"title":"large"}}'),
        )
        controller.enqueue(new Uint8Array(64 * 1024).fill(32))
      },
      cancel,
    })
    fetchMetadata.mockResolvedValueOnce(
      new Response(body, { headers: { 'content-type': 'application/json' } }),
    )
    const result = await save()
    expect(cancel).toHaveBeenCalledOnce()
    expect(result.title).toBeUndefined()
    await save({ operation: 'update', previousValue: result })
    expect(fetchMetadata).toHaveBeenCalledOnce()
  })

  it('does not follow redirects or trust a non-JSON, failed, malformed or timed-out response', async () => {
    const data = { status: 'success', data: { title: 'untrusted' } }
    fetchMetadata
      .mockResolvedValueOnce(Response.redirect('https://example.org/'))
      .mockResolvedValueOnce(new Response(JSON.stringify(data)))
      .mockResolvedValueOnce(Response.json(data, { status: 503 }))
      .mockResolvedValueOnce(new Response('{', { headers: { 'content-type': 'application/json' } }))
      .mockRejectedValueOnce(new DOMException('Timed out', 'TimeoutError'))
    for (let i = 0; i < 5; i++) {
      const result = await save()
      expect(result.title).toBeUndefined()
      expect(renderToStaticMarkup(<LinkPreviewBlock url={url} metadata={result} />)).toContain(
        'developer.mozilla.org',
      )
    }
    expect(fetchMetadata).toHaveBeenCalledTimes(5)
  })

  it('shares a bounded lookup budget across all blocks in one request', async () => {
    const req = { user: { id: 1 } }
    const controller = new AbortController()
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal)
    await Promise.all([save({ req }), save({ req })])
    for (let i = 0; i < 6; i++)
      await save({ req, siblingData: { url: 'https://example.org/' + i } })
    expect(timeout).toHaveBeenCalledExactlyOnceWith(2500)
    expect(fetchMetadata).toHaveBeenCalledTimes(4)
    expect(fetchMetadata.mock.calls.every(([, init]) => init?.signal === controller.signal)).toBe(
      true,
    )
    controller.abort()
    expect(await save()).toBeNull()
    expect(fetchMetadata).toHaveBeenCalledTimes(4)
  })

  it('retains good metadata during refresh outages, and lets a publisher remove it', async () => {
    const previousValue = { ...(await save()), checkedAt: Date.now() - 86400001 }
    fetchMetadata.mockRejectedValueOnce(new Error('offline'))
    expect(await save({ operation: 'update', previousValue })).toMatchObject({ publisher: 'MDN' })
    expect(
      await save({ operation: 'update', previousValue, siblingData: { url, manualOnly: true } }),
    ).toBeNull()
    expect(fetchMetadata).toHaveBeenCalledTimes(2)
    expect(
      renderToStaticMarkup(<LinkPreviewBlock url={url} metadata={previousValue} manualOnly />),
    ).not.toContain('MDN')
  })
})
