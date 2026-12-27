import { AudioLines, ChevronDown } from 'lucide-react'
import React from 'react'

import type { AudioPlayerBlock as AudioPlayerBlockData } from '@/payload-types'

import { articleMediaUrl, articleUpload } from '@/blocks/shared/articleMedia'
import { cn } from '@/utilities/ui'

type Props = AudioPlayerBlockData & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

export const AudioPlayerBlock: React.FC<Props> = ({
  audio,
  className,
  disableInnerContainer,
  id,
  source,
  title,
  transcript,
  url,
}) => {
  const src = source === 'url' ? articleMediaUrl(url) : articleUpload(audio, 'audio')?.url
  if (!src) return null

  return (
    <figure
      className={cn(
        'not-prose my-8 min-w-0 rounded-lg border border-border bg-card p-5 text-card-foreground sm:p-6',
        !disableInnerContainer && 'mx-auto w-full max-w-2xl',
        className,
      )}
      id={id ? `block-${id}` : undefined}
    >
      <figcaption className="mb-4 flex items-center gap-3 font-medium">
        <AudioLines aria-hidden="true" className="size-6 shrink-0" />
        <span className="min-w-0 break-words">{title || 'Audio'}</span>
      </figcaption>
      <audio
        aria-label={title || 'Audio'}
        className="block w-full min-w-0"
        controls
        preload="none"
        src={src}
      >
        <a className="underline" href={src}>
          Listen to {title || 'audio'}
        </a>
      </audio>
      {transcript?.trim() ? (
        <details className="group mt-5 border-t border-border pt-4 text-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            Transcript
            <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
          </summary>
          <p className="mt-3 leading-6 break-words whitespace-pre-wrap text-muted-foreground">
            {transcript}
          </p>
        </details>
      ) : null}
    </figure>
  )
}
