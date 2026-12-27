// Next gives static imports a content hash. The public paths in MDX, RSS and
// JSON-LD stay stable when the illustration at the same path changes.
export async function blogImageSrc(src: string): Promise<string> {
  const asset = /^\/blog\/([a-z0-9-]+)\/([a-z0-9-]+)\.webp$/.exec(src)
  if (!asset) return src
  const [, slug, name] = asset
  const { default: image } = await import(`../../../public/blog/${slug}/${name}.webp`)
  return image.src
}
