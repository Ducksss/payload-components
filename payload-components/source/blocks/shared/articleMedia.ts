// Keep signed query strings intact. A normalized local path must never become
// a protocol-relative URL when passed back to the browser (e.g. /x/..//host).
export function articleMediaUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return
  const url = value.trim()
  if (/[\\\p{Cc}]/u.test(url)) return

  try {
    if (url.startsWith('/') && !url.startsWith('//')) {
      const parsed = new URL(url, 'https://payload-components.local')
      if (!parsed.pathname.startsWith('//')) return url
    } else if (/^https:\/\/[^/?#]/i.test(url)) {
      const parsed = new URL(url)
      if (!parsed.username && !parsed.password) return parsed.href
    }
  } catch {
    return
  }
}

// Payload can prefix upload paths with its HTTP serverURL in local development.
// Check the raw value before trim() or URL parsing can discard controls or empty credentials.
function uploadUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || /[\\\p{Cc}]/u.test(value)) return
  const url = value.trim()
  if (/^https?:\/\/[^/?#]*@/i.test(url)) return
  if (!/^http:\/\/[^/?#]/i.test(url)) return articleMediaUrl(url)

  try {
    const parsed = new URL(url)
    const { hostname } = parsed
    if (hostname === 'localhost' || hostname === '[::1]' || /^127(?:\.\d+){3}$/.test(hostname))
      return parsed.href
  } catch {
    return
  }
}

type Upload = {
  alt?: string | null
  filename?: string | null
  filesize?: number | null
  mimeType?: string | null
  url?: string | null
}

export function articleUpload(
  media: Upload | number | string | null | undefined,
  kind?: 'audio' | 'image',
) {
  if (!media || typeof media !== 'object') return
  if (kind && (typeof media.mimeType !== 'string' || !media.mimeType.startsWith(`${kind}/`))) return

  const url = uploadUrl(media.url)
  if (!url) return
  return {
    url,
    alt: typeof media.alt === 'string' ? media.alt.trim() : '',
    filename: typeof media.filename === 'string' ? media.filename : undefined,
    filesize: media.filesize,
  }
}
