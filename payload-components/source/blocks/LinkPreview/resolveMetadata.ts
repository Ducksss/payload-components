import type { FieldHook } from 'payload'

import { lookupKey, previewText, publicLink, savedPreview } from './preview'

const maxBytes = 64 * 1024
const day = 24 * 60 * 60 * 1000
const retryDelay = 15 * 60 * 1000

async function loadPreview(key: string, signal: AbortSignal) {
  // Only the fixed provider is contacted. The pasted URL is data, never a fetch target.
  const endpoint = new URL('https://api.microlink.io/')
  endpoint.searchParams.set('url', key)
  try {
    const response = await fetch(endpoint, {
      cache: 'no-store',
      credentials: 'omit',
      headers: { Accept: 'application/json' },
      redirect: 'error',
      signal,
    })
    if (!response.body) return
    const reader = response.body.getReader()
    try {
      if (
        !response.ok ||
        response.redirected ||
        response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !==
          'application/json' ||
        Number(response.headers.get('content-length')) > maxBytes
      )
        return

      // Bound the decoded stream even for compressed or chunked responses.
      const decoder = new TextDecoder()
      let bytes = 0
      let json = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        bytes += value.byteLength
        if (bytes > maxBytes) return
        json += decoder.decode(value, { stream: true })
      }
      const result = JSON.parse(json + decoder.decode())
      if (result?.status === 'success') return previewText(result.data)
    } finally {
      void reader.cancel().catch(() => {})
    }
  } catch {
    // A provider failure must not block publishing or expose the destination in logs.
    return
  }
}

// Lexical walks blocks sequentially. Share one deadline and deduplicate across a save.
const requests = new WeakMap<
  object,
  {
    signal: AbortSignal
    links: Map<string, ReturnType<typeof loadPreview>>
  }
>()

export const resolveMetadata: FieldHook = async ({
  operation,
  previousValue,
  req,
  siblingData,
}) => {
  const link = publicLink(siblingData.url)
  if (!link || siblingData.manualOnly) return null
  const key = lookupKey(link)
  const previous = savedPreview(previousValue, key)
  if (
    process.env.PAYLOAD_LINK_PREVIEW_PROVIDER !== 'microlink' ||
    !req.user ||
    (operation !== 'create' && operation !== 'update') ||
    req.query?.autosave === 'true' ||
    req.query?.autosave === true
  )
    return previous ?? null

  if (previous) {
    const age = Date.now() - previous.checkedAt
    const ttl = previous.title || previous.description || previous.publisher ? day : retryDelay
    if (age >= 0 && age < ttl) return previous
  }

  let request = requests.get(req)
  if (!request) {
    request = { signal: AbortSignal.timeout(2500), links: new Map() }
    requests.set(req, request)
  }
  let lookup = request.links.get(key)
  if (!lookup) {
    if (request.signal.aborted || request.links.size >= 4) return previous ?? null
    lookup = loadPreview(key, request.signal)
    request.links.set(key, lookup)
  }
  const text = await lookup
  return {
    ...(text?.title || text?.description || text?.publisher ? text : previous),
    url: key,
    checkedAt: Date.now(),
  }
}
