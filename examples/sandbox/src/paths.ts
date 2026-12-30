const reserved = new Set(['admin', 'api', 'posts', 'samples', 'session', 'preview'])
export function validSlug(value: unknown): boolean {
  return (
    typeof value === 'string' &&
    value.length <= 90 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) &&
    !reserved.has(value)
  )
}

export const pagePath = (slug: string) => (slug === 'home' ? '/' : '/' + slug)
