import Image from 'next/image'

/* A block's picture from Payload's admin Blocks Drawer, as a file. `pnpm
 * thumbnails:build` writes public/block-pictures from the same recipe as the
 * thumbnail.ts each block installs. Decorative: the block's name sits beside
 * it wherever it is used. */
export function BlockPicture({ slug }: { slug: string }) {
  return (
    <Image
      alt=""
      className="lp-picture"
      height={160}
      src={`/block-pictures/${slug}.svg`}
      unoptimized
      width={240}
    />
  )
}
