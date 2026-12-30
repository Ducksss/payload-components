import assets from './assets.json'
import samples from './samples.json'
import type { Page } from './payload-types'

export const templateBlockCount = new Set(
  samples.flatMap(({ layout }) => layout.map((block) => block.blockType)),
).size

export const navigation = samples.map(({ title, slug }) => ({
  slug,
  title,
  href: slug === 'home' ? '/' : '/' + slug,
}))

// Resolve the same recipe to static illustrations for visitors and to upload
// IDs for Payload. The CMS validates the complete layout during provisioning.
export function examplePages(ids?: Map<string, number>) {
  const gallery = new Map(
    assets.map((asset) => [asset.filename, { ...asset, url: '/samples/' + asset.filename }]),
  )
  return JSON.parse(JSON.stringify(samples), (_, value) => {
    if (value && typeof value.file === 'string') {
      const asset = (ids || gallery).get(value.file)
      if (!asset) throw new Error('Missing sandbox illustration: ' + value.file)
      return asset
    }
    return value
  }) as Pick<Page, 'slug' | 'title' | 'layout'>[]
}
