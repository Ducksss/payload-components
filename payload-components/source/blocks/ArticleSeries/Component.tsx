import React from 'react'

import type { ArticleSeriesBlock as ArticleSeriesBlockData } from '@/payload-types'
import { cn } from '@/utilities/ui'

type Props = ArticleSeriesBlockData & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

export const ArticleSeriesBlock: React.FC<Props> = ({
  className,
  currentPart,
  disableInnerContainer = true,
  id,
  nextLabel,
  positionLabel,
  posts,
  previousLabel,
  title,
}) => {
  if (
    !title?.trim() ||
    !posts ||
    posts.length < 2 ||
    !Number.isInteger(currentPart) ||
    currentPart < 1 ||
    currentPart > posts.length
  )
    return null

  // Keep unresolved relationships in their slots so part numbers and neighbors never shift.
  const parts = posts.map((post) => {
    if (!post || typeof post !== 'object' || !post.title?.trim()) return null
    const slug = post.slug?.trim()
    if (!slug || slug === '.' || slug === '..' || /[\\/?#]/.test(slug)) return null
    return { title: post.title, href: `/posts/${encodeURIComponent(slug)}` }
  })
  const current = parts[currentPart - 1]
  if (!parts.some((part) => part && part.href !== current?.href)) return null
  const position = (positionLabel?.trim() || 'Part {current} of {total}')
    .replaceAll('{current}', String(currentPart))
    .replaceAll('{total}', String(parts.length))

  return (
    <nav
      aria-label={title}
      className={cn(
        'not-prose my-8 break-words rounded-lg border border-border bg-card text-foreground',
        !disableInnerContainer && 'container',
        className,
      )}
      id={id ? `block-${id}` : undefined}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
        <p className="min-w-0 text-lg font-semibold">{title}</p>
        {current && <span className="font-mono text-sm text-brand">{position}</span>}
      </div>
      <ol className="list-none py-2" role="list">
        {parts.map((part, index) => {
          const active = index + 1 === currentPart
          if (!active && (!part || part.href === current?.href)) return null
          const previous = index + 2 === currentPart
          const next = index === currentPart
          return (
            <li
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-baseline gap-4 border-s-2 px-5 py-3',
                active ? 'border-brand bg-brand/5 font-semibold' : 'border-transparent',
              )}
              key={index}
            >
              <span className="shrink-0 font-mono text-sm tabular-nums text-muted-foreground">
                {String(index + 1).padStart(2, '0')}
              </span>
              {active || !part ? (
                <span className="min-w-0">{part?.title ?? position}</span>
              ) : (
                <a
                  className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  href={part.href}
                  rel={previous ? 'prev' : next ? 'next' : undefined}
                >
                  <span className="min-w-0">{part.title}</span>
                  {(previous || next) && (
                    <span className="text-sm font-medium text-muted-foreground">
                      {previous ? previousLabel?.trim() || 'Previous' : nextLabel?.trim() || 'Next'}
                    </span>
                  )}
                </a>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
