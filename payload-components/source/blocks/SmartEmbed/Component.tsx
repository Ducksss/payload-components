import React from 'react'

import type { SmartEmbedBlock as SmartEmbedBlockData } from '@/payload-types'

import { parseShareUrl, playerFor } from './embed'

type Props = SmartEmbedBlockData & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

export function SmartEmbedBlock({
  caption,
  className,
  disableInnerContainer,
  id,
  title,
  url,
}: Props) {
  const link = parseShareUrl(url)
  if (!link) return null

  const player = playerFor(link)
  const label = (typeof title === 'string' && title.trim()) || player?.provider || link.hostname
  const audio = player?.provider === 'Spotify'

  return (
    <figure
      className={[
        'not-prose my-6 w-full overflow-hidden rounded-panel border border-border bg-card text-card-foreground',
        !disableInnerContainer && 'mx-auto max-w-3xl',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      id={id ? `block-${id}` : undefined}
    >
      {player ? (
        <iframe
          allow="encrypted-media; picture-in-picture"
          allowFullScreen
          className={`block w-full border-0 bg-muted ${audio ? '' : 'aspect-video min-h-52'}`}
          height={audio ? 352 : undefined}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation"
          src={player.src}
          title={label}
        />
      ) : null}
      <figcaption className="flex flex-col gap-1 px-5 py-4">
        <a
          className="flex items-center justify-between gap-3 rounded-sm text-sm font-medium text-foreground no-underline hover:text-brand focus-visible:ring-2 focus-visible:ring-ring"
          href={link.href}
          rel="noopener noreferrer"
        >
          <span className="min-w-0 break-words">{label}</span>
          <span className="flex max-w-[50%] items-center gap-1 text-xs text-muted-foreground">
            <span className="truncate">{player?.provider || link.hostname}</span>
            <span aria-hidden="true">&#8599;</span>
          </span>
        </a>
        {typeof caption === 'string' && caption.trim() ? (
          <span className="break-words text-sm leading-6 text-muted-foreground">{caption}</span>
        ) : null}
      </figcaption>
    </figure>
  )
}
