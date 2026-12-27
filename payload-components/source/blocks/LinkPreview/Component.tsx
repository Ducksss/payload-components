import Image from 'next/image'
import React from 'react'

import type { LinkPreviewBlock as LinkPreviewBlockData } from '@/payload-types'

import { articleUpload } from '@/blocks/shared/articleMedia'

import { lookupKey, previewText, publicLink, savedPreview } from './preview'

type Props = LinkPreviewBlockData & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

function coverUrl(cover: Props['cover']) {
  if (!cover || typeof cover !== 'object') return
  return articleUpload(cover, cover.mimeType ? 'image' : undefined)?.url
}

export function LinkPreviewBlock(props: Props) {
  const { className, cover, disableInnerContainer, id, manualOnly, metadata, url } = props
  const link = publicLink(url)
  if (!link) return null

  const saved = manualOnly ? undefined : savedPreview(metadata, lookupKey(link))
  const custom = previewText(props)
  const title = custom.title || saved?.title || link.hostname
  const description = custom.description || saved?.description
  const publisher = custom.publisher || saved?.publisher
  const image = coverUrl(cover)

  return (
    <div
      className={['not-prose my-6 w-full', !disableInnerContainer && 'mx-auto max-w-3xl', className]
        .filter(Boolean)
        .join(' ')}
      id={id ? `block-${id}` : undefined}
    >
      <a
        className="group flex flex-col overflow-hidden rounded-panel border border-border bg-card text-card-foreground no-underline transition-colors hover:border-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:flex-row"
        href={link.href}
        rel="noopener noreferrer"
      >
        <span className="relative flex h-32 shrink-0 items-center justify-center overflow-hidden bg-brand-100 text-brand-600 sm:h-auto sm:w-1/4 [&_img]:object-cover">
          {image ? (
            <Image
              alt=""
              fill
              loading="lazy"
              referrerPolicy="no-referrer"
              src={image}
              unoptimized
            />
          ) : (
            <span aria-hidden="true" className="absolute inset-0 grid size-full place-items-center">
              <span className="absolute inset-x-0 inset-y-1/5 border-y border-brand/20" />
              <span className="absolute inset-x-1/5 inset-y-0 border-x border-brand/20" />
              <span className="font-serif text-6xl uppercase">
                {Array.from(publisher || link.hostname)[0]}
              </span>
            </span>
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-2 break-words p-5 sm:p-6">
          <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <bdi dir="ltr" className="min-w-0 break-all">
              {link.hostname}
            </bdi>
            <span aria-hidden="true" className="text-lg leading-none text-brand">
              &#8599;
            </span>
          </span>
          <span className="text-xl font-medium leading-snug tracking-title text-foreground group-hover:text-brand">
            {title}
          </span>
          {description ? (
            <span className="line-clamp-3 text-sm leading-6 text-muted-foreground">
              {description}
            </span>
          ) : null}
          {publisher ? (
            <span className="mt-1 text-xs font-medium text-foreground">{publisher}</span>
          ) : null}
        </span>
      </a>
    </div>
  )
}
