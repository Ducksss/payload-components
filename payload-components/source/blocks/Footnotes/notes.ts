export const isNoteKey = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-zA-Z0-9_-]+$/.test(value)

export function sourceURL(value: unknown): string | undefined {
  if (typeof value !== 'string' || !/^https:\/\//i.test(value)) return
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href
  } catch {
    // Incomplete draft URLs leave the citation readable as plain text.
  }
}
