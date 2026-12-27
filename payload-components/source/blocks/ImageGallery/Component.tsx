'use client'

import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import Image from 'next/image'
import React, { useRef, useState } from 'react'

import type { ImageGalleryBlock as ImageGalleryBlockData } from '@/payload-types'

import { articleUpload } from '@/blocks/shared/articleMedia'
import { cn } from '@/utilities/ui'

type Props = ImageGalleryBlockData & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

export const ImageGalleryBlock: React.FC<Props> = ({
  className,
  disableInnerContainer,
  id,
  images,
  title,
}) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const slides = (images ?? []).flatMap((row) => {
    const image = articleUpload(row?.image, 'image')
    return image ? [{ ...image, caption: row.caption, id: row.id }] : []
  })
  const count = slides.length
  if (!count) return null

  const current = index === null ? null : (slides[index] ?? slides[0])
  const move = (step: number) => setIndex((i) => ((i ?? 0) + step + count) % count)

  return (
    <div
      className={cn(
        'not-prose my-8 min-w-0 text-foreground',
        !disableInnerContainer && 'mx-auto w-full max-w-4xl',
        className,
      )}
      id={id ? `block-${id}` : undefined}
    >
      {title ? <p className="mb-4 text-lg font-medium break-words">{title}</p> : null}
      <div
        className={cn('grid gap-5', count > 1 && 'sm:grid-cols-2', count > 2 && 'lg:grid-cols-3')}
      >
        {slides.map(({ alt, caption, id, url }, i) => (
          <figure className="min-w-0" key={id || i}>
            <button
              aria-haspopup="dialog"
              aria-label={`Open image ${i + 1} of ${count}: ${alt || caption || title || 'Gallery'}`}
              className="group relative block aspect-[8/5] w-full cursor-zoom-in overflow-hidden rounded-lg border border-border bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              onClick={(event) => {
                // Some browsers do not focus a button on pointer activation.
                // Give the native dialog a return target before opening it.
                event.currentTarget.focus()
                setIndex(i)
                dialog.current?.showModal()
              }}
              type="button"
            >
              <Image alt={alt} className="object-cover" fill src={url} unoptimized />
              <span className="absolute end-2 bottom-2 flex size-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm group-hover:bg-background">
                <Expand aria-hidden="true" className="size-4" />
              </span>
            </button>
            {caption ? (
              <figcaption className="mt-2 text-sm leading-6 break-words text-muted-foreground">
                {caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
      <dialog
        aria-label={title || 'Image gallery'}
        className="m-auto max-h-[90dvh] w-full max-w-5xl overflow-y-auto rounded-lg bg-background p-4 text-foreground shadow-xl backdrop:bg-foreground/70"
        onClose={() => setIndex(null)}
        onKeyDown={(event) => {
          if (event.altKey || event.metaKey || event.ctrlKey) return
          switch (event.key) {
            case 'ArrowLeft':
              move(-1)
              break
            case 'ArrowRight':
              move(1)
              break
            case 'Home':
              setIndex(0)
              break
            case 'End':
              setIndex(count - 1)
              break
            default:
              return
          }
          event.preventDefault()
        }}
        ref={dialog}
      >
        <div className="mb-3 flex items-center gap-2">
          <button
            aria-label="Close gallery"
            className="flex size-11 items-center justify-center rounded-full border border-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            onClick={() => dialog.current?.close()}
            type="button"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
          {count > 1 ? (
            <div className="ms-auto flex gap-2" dir="ltr">
              <button
                aria-label="Previous image"
                className="flex size-11 items-center justify-center rounded-full border border-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                onClick={() => move(-1)}
                type="button"
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
              </button>
              <button
                aria-label="Next image"
                className="flex size-11 items-center justify-center rounded-full border border-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                onClick={() => move(1)}
                type="button"
              >
                <ChevronRight aria-hidden="true" className="size-5" />
              </button>
            </div>
          ) : null}
        </div>
        <figure aria-atomic="true" aria-live="polite">
          {current ? (
            <>
              <div className="relative h-[60dvh]">
                <Image
                  alt={current.alt}
                  className="object-contain"
                  fill
                  loading="eager"
                  src={current.url}
                  unoptimized
                />
              </div>
              <figcaption className="mt-3 flex items-baseline gap-4 text-sm">
                <span className="shrink-0 font-mono text-muted-foreground">
                  {slides.indexOf(current) + 1} / {count}
                </span>
                <span className="min-w-0 break-words">{current.caption || current.alt}</span>
              </figcaption>
            </>
          ) : null}
        </figure>
      </dialog>
    </div>
  )
}
