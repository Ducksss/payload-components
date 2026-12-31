import { zipSync } from 'fflate'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { fetchSite, siteIndex } from '../../tools/payload-components/sites/archive'

const manifest = { slug: 'ice-cream', revision: 3 }
const version = '3.3.0'
const bytes = Uint8Array.of(0, 128, 255)
const zip = zipSync({ 'ice-cream/.gitignore': bytes, 'ice-cream/public/art.webp': bytes })
const pin = siteIndex(zip, manifest.revision, version)

afterEach(() => vi.unstubAllGlobals())

describe('release ZIP downloads', () => {
  it('uses the installed version and reads a chunked download without Content-Length', async () => {
    const request = vi.fn(
      async () =>
        new Response(
          new ReadableStream({
            start(controller) {
              controller.enqueue(zip.subarray(0, 7))
              controller.enqueue(zip.subarray(7))
              controller.close()
            },
          }),
        ),
    )
    vi.stubGlobal('fetch', request)
    const files = await fetchSite(manifest, pin, version)
    expect(request).toHaveBeenCalledExactlyOnceWith(
      'https://github.com/Ducksss/payload-components/releases/download/v3.3.0/ice-cream.zip',
      { signal: expect.any(AbortSignal) },
    )
    expect(files).toEqual(
      new Map([
        ['.gitignore', bytes],
        ['public/art.webp', bytes],
      ]),
    )
  })

  it.each([
    { version: '3.3.1' },
    { revision: 42 },
    { bytes: 0 },
    { bytes: 0.5 },
    { bytes: 1024 ** 3 },
    { sha256: 'bad' },
  ])('rejects mismatched or broken package metadata before fetching (%j)', async (change) => {
    const request = vi.fn()
    vi.stubGlobal('fetch', request)
    await expect(fetchSite(manifest, { ...pin, ...change }, version)).rejects.toThrow(/metadata/)
    expect(request).not.toHaveBeenCalled()
  })

  it('rejects a failed HTTP response and identifies the pinned asset', async () => {
    const request = vi.fn(async () => new Response('unavailable', { status: 404 }))
    vi.stubGlobal('fetch', request)
    await expect(fetchSite(manifest, pin, version, true)).rejects.toThrow(
      /v3\.3\.0\/ice-cream\.zip.*HTTP 404[\s\S]*Download project ZIP.*\/templates\/ice-cream/,
    )
    expect(request).toHaveBeenCalledOnce()
  })

  it('can retry a temporary failure once during release verification', async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(new Response('unavailable', { status: 503 }))
      .mockResolvedValueOnce(new Response(Buffer.from(zip)))
    vi.stubGlobal('fetch', request)
    const files = await fetchSite(manifest, pin, version, true)
    expect(files.get('.gitignore')).toEqual(bytes)
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('never treats a stalled or interrupted download as a valid archive', async () => {
    vi.stubGlobal(
      'fetch',
      async () =>
        new Response(
          new ReadableStream({
            start(controller) {
              controller.error(new Error('connection lost'))
            },
          }),
        ),
    )
    await expect(fetchSite(manifest, pin, version)).rejects.toThrow(/connection lost/)
  })

  it('cancels an oversized response even if the advertised size matches', async () => {
    const cancel = vi.fn()
    vi.stubGlobal(
      'fetch',
      async () =>
        new Response(
          new ReadableStream({
            start(controller) {
              controller.enqueue(new Uint8Array(pin.bytes + 1))
            },
            cancel,
          }),
          { headers: { 'content-length': String(pin.bytes) } },
        ),
    )
    await expect(fetchSite(manifest, pin, version)).rejects.toThrow(/exceeds/)
    expect(cancel).toHaveBeenCalledOnce()
  })

  it('checks length and digest before attempting to decode untrusted bytes', async () => {
    vi.stubGlobal('fetch', async () => new Response('short'))
    await expect(fetchSite(manifest, pin, version)).rejects.toThrow(/Incomplete/)
    vi.stubGlobal('fetch', async () => new Response(new Uint8Array(pin.bytes)))
    await expect(fetchSite(manifest, pin, version)).rejects.toThrow(/SHA-256/)
  })

  it('rejects archives rooted in another project even with a matching digest', async () => {
    const wrong = zipSync({ 'other/.gitignore': bytes })
    vi.stubGlobal('fetch', async () => new Response(Buffer.from(wrong)))
    await expect(
      fetchSite(manifest, siteIndex(wrong, manifest.revision, version), version),
    ).rejects.toThrow(/Unexpected ZIP entry/)
  })
})
