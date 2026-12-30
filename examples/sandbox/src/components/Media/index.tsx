import NextImage from 'next/image'
import React from 'react'

import { cn } from '@/utilities/ui'

type MediaResource =
  | {
      alt?: null | string
      height?: null | number
      url?: null | string
      width?: null | number
    }
  | null
  | number
  | string
  | undefined

type MediaProps = {
  size?: string
  className?: string
  imgClassName?: string
  resource?: MediaResource
}

// Both the local gallery and private upload handler provide dimensions.
// Keep the original request cookies when displaying a private WebP.
export const Media: React.FC<MediaProps> = ({ className, imgClassName, resource, size }) => {
  if (!resource || typeof resource === 'number' || typeof resource === 'string') {
    return null
  }

  const { alt, height, url, width } = resource

  if (!url) {
    return null
  }

  /* Payload stores intrinsic dimensions on the upload. Without them next/image
     cannot reserve space, so fall back to a plain img rather than guessing at a
     size and shifting the layout. */
  if (!height || !width) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img alt={alt ?? ''} className={cn(imgClassName, className)} src={url} />
    )
  }

  return (
    <NextImage
      alt={alt ?? ''}
      className={cn(imgClassName, className)}
      height={height}
      loading={url.startsWith('/samples/guide-') ? 'eager' : 'lazy'}
      sizes={size}
      unoptimized
      src={url}
      width={width}
    />
  )
}
