import { ImageZoom } from 'fumadocs-ui/components/image-zoom'

import { blogImageSrc } from './blogImageSrc'

type BlogFigureProps = {
  alt: string
  caption: string
  height?: number
  src: string
  width?: number
}

export async function BlogFigure({
  alt,
  caption,
  height = 675,
  src,
  width = 1200,
}: BlogFigureProps) {
  return (
    <figure data-blog-figure className="not-prose my-10 sm:my-12">
      <div className="overflow-hidden rounded-xl border border-border/80 bg-muted/20">
        <ImageZoom
          caption={caption}
          alt={alt}
          className="block h-auto w-full"
          height={height}
          sizes="(min-width: 1024px) 896px, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
          src={await blogImageSrc(src)}
          width={width}
        />
      </div>
      <figcaption className="mt-3 max-w-[44rem] text-[0.875rem] leading-6 text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  )
}
