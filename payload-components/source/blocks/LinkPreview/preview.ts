export function publicLink(value: unknown) {
  if (typeof value !== 'string' || value.length > 2048) return
  const text = value.trim()
  if (!/^https:\/\/[^/@\\\s]+(?:[/?#]|$)/i.test(text) || /[\s\\]/.test(text)) return
  try {
    const link = new URL(text)
    if (link.username || link.password || link.port) return
    // Filter obvious non-public links. Security does not depend on DNS classification:
    // the server never resolves this hostname or connects to it.
    const host = link.hostname
    if (host.length > 253 || !/\.[a-z][a-z0-9-]+$/.test(host)) return
    if (host.split('.').some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)))
      return
    if (/\.(?:localhost|local|internal|lan|home|arpa|onion|invalid|example|test)$/.test(host))
      return
    return link
  } catch {
    return
  }
}

export function lookupKey(link: URL) {
  return link.origin + link.pathname + link.search
}

function plainText(value: unknown, maxLength: number) {
  if (typeof value !== 'string') return
  return (
    value
      .replace(/[\u202a-\u202e\u2066-\u2069]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLength) || undefined
  )
}

export function previewText(value: unknown) {
  if (!value || typeof value !== 'object') return {}
  return {
    title: plainText('title' in value ? value.title : null, 180),
    description: plainText('description' in value ? value.description : null, 360),
    publisher: plainText('publisher' in value ? value.publisher : null, 80),
  }
}

export function savedPreview(value: unknown, key: string) {
  if (!value || typeof value !== 'object' || !('url' in value) || value.url !== key) return
  if (
    !('checkedAt' in value) ||
    typeof value.checkedAt !== 'number' ||
    !Number.isFinite(value.checkedAt)
  )
    return
  return { url: key, checkedAt: value.checkedAt, ...previewText(value) }
}
