'use client'

import { ChevronsLeftRight } from 'lucide-react'
import Image from 'next/image'
import React, { useState } from 'react'

import type { BeforeAfterBlock as BeforeAfterBlockData } from '@/payload-types'

import { articleUpload } from '@/blocks/shared/articleMedia'
import { cn } from '@/utilities/ui'

type Props = BeforeAfterBlockData & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

export const BeforeAfterBlock: React.FC<Props> = ({
  after,
  afterLabel,
  before,
  beforeLabel,
  caption,
  className,
  disableInnerContainer,
  id,
}) => {
  const [position, setPosition] = useState(50)
  const first = articleUpload(before, 'image')
  const second = articleUpload(after, 'image')
  if (!first || !second) return null
  const left = beforeLabel || 'Before'
  const right = afterLabel || 'After'

  return (
    <figure
      className={cn(
        'not-prose my-8 min-w-0 text-foreground',
        !disableInnerContainer && 'mx-auto w-full max-w-3xl',
        className,
      )}
      id={id ? `block-${id}` : undefined}
    >
      {/* Keep the physical range direction aligned with the two sides of the image. */}
      <div dir="ltr">
        <div className="mb-3 flex items-center gap-4 text-sm font-medium">
          <bdi className="min-w-0 break-words">{left}</bdi>
          <span className="h-px flex-1 bg-border" />
          <bdi className="min-w-0 break-words">{right}</bdi>
        </div>
        <div className="relative aspect-[8/5] overflow-hidden rounded-lg border border-border bg-muted focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
          <Image
            alt={first.alt ? `${left}: ${first.alt}` : left}
            className="object-contain"
            fill
            src={first.url}
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            unoptimized
          />
          <Image
            alt={second.alt ? `${right}: ${second.alt}` : right}
            className="object-contain"
            fill
            src={second.url}
            style={{ clipPath: `inset(0 0 0 ${position}%)` }}
            unoptimized
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 flex w-0.5 -translate-x-1/2 items-center justify-center bg-background shadow-md"
            style={{ left: `${position}%` }}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-md">
              <ChevronsLeftRight className="size-5" />
            </span>
          </div>
          <input
            aria-label={`Compare ${left} and ${right}`}
            aria-valuetext={`${position}% ${left}, ${100 - position}% ${right}`}
            className="absolute inset-0 m-0 h-full w-full cursor-ew-resize opacity-0"
            max={100}
            min={0}
            onChange={(event) => setPosition(event.currentTarget.valueAsNumber)}
            type="range"
            value={position}
          />
        </div>
      </div>
      {caption ? (
        <figcaption className="mt-3 text-sm leading-6 break-words text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
