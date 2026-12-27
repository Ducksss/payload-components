'use client'

import React, { useEffect, useRef, useState } from 'react'

import type { TableOfContentsBlock as TableOfContentsBlockData } from '@/payload-types'
import { cn } from '@/utilities/ui'

type Props = TableOfContentsBlockData & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

type Entry = { id: string; level: string; text: string }
type PendingFragment = { hash: string; id: string; heading?: HTMLElement }

const scope = '.payload-richtext, article'

function hasTarget(id: string) {
  return (
    document.getElementById(id) !== null ||
    Array.from(document.getElementsByName(id)).some((element) => element.tagName === 'A')
  )
}

function initialFragment(): PendingFragment | null {
  const { hash } = window.location
  // A reload or history traversal may already have restored the reader's place.
  if (!hash || window.scrollY !== 0) return null
  try {
    const raw = hash.slice(1)
    const id = decodeURIComponent(raw)
    if (hasTarget(id) || (raw !== id && hasTarget(raw))) return null
    return { hash, id }
  } catch {
    return null
  }
}

export const TableOfContentsBlock: React.FC<Props> = ({
  className,
  disableInnerContainer = true,
  id,
  includeSubheadings,
  title,
}) => {
  const marker = useRef<HTMLDivElement>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const pending = useRef<PendingFragment | null | undefined>(undefined)

  useEffect(() => {
    const block = marker.current
    const article = block?.closest(scope)
    if (!article || !block) return

    // Capture only the incoming fragment, before assigning IDs, even on Strict Mode replay.
    if (pending.current === undefined) pending.current = initialFragment()

    const assigned = new Map<HTMLElement, { original: string | null; id: string }>()
    const refresh = () => {
      for (const heading of assigned.keys()) {
        if (!article.contains(heading)) assigned.delete(heading)
      }
      const items: Entry[] = []
      const selector = includeSubheadings === false ? 'h2' : 'h2,h3,h4'
      for (const heading of article.querySelectorAll<HTMLElement>(selector)) {
        if (
          heading.closest(scope) !== article ||
          heading.closest('nav, aside, header, footer, [hidden], [aria-hidden="true"], .not-prose')
        )
          continue
        const text = heading.textContent?.trim()
        if (!text) continue

        // Keep the first owner of an existing fragment. Never rename another article's target.
        if (!heading.id || document.getElementById(heading.id) !== heading) {
          const slug = text
            .toLowerCase()
            .replace(/[^\p{L}\p{N}\p{M}]+/gu, '-')
            .replace(/^-|-$/g, '')
          const base = slug || 'section'
          let target = base
          let suffix = 2
          while (hasTarget(target)) target = `${base}-${suffix++}`
          assigned.set(heading, { original: heading.getAttribute('id'), id: target })
          heading.id = target
          if (pending.current?.id === target) pending.current.heading = heading
        }
        items.push({ id: heading.id, level: heading.tagName, text })
      }
      setEntries(items)
    }

    refresh()
    const observer = new MutationObserver((changes) => {
      if (changes.some(({ target }) => !block.contains(target))) refresh()
    })
    observer.observe(article, {
      childList: true,
      characterData: true,
      subtree: true,
      attributeFilter: ['id', 'hidden', 'aria-hidden'],
    })
    return () => {
      observer.disconnect()
      for (const [heading, { id, original }] of assigned) {
        if (heading.id !== id) continue
        if (original === null) heading.removeAttribute('id')
        else heading.id = original
      }
    }
  }, [includeSubheadings])

  // The outline itself can move the heading. Wait until its links are in the DOM.
  useEffect(() => {
    const fragment = pending.current
    if (!entries.length || !fragment?.heading) return
    pending.current = null
    if (
      window.scrollY === 0 &&
      window.location.hash === fragment.hash &&
      document.getElementById(fragment.id) === fragment.heading
    )
      fragment.heading.scrollIntoView?.()
  }, [entries])

  const label = title?.trim() || 'In this article'
  return (
    <div ref={marker} hidden={!entries.length}>
      {entries.length > 0 && (
        <nav
          aria-label={label}
          className={cn(
            'not-prose my-8 break-words border-s-2 border-brand bg-muted/40 px-5 py-4 text-foreground sm:px-6',
            !disableInnerContainer && 'container',
            className,
          )}
          id={id ? `block-${id}` : undefined}
        >
          <p className="text-lg font-semibold">{label}</p>
          <ol className="mt-3 list-decimal space-y-1 ps-6 marker:font-mono marker:text-sm marker:text-brand">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className={cn(
                  'ps-1',
                  entry.level === 'H2' ? 'font-medium' : 'text-sm text-muted-foreground',
                  entry.level === 'H3' && 'ms-4',
                  entry.level === 'H4' && 'ms-8',
                )}
              >
                <a
                  className="inline-block rounded-sm py-1 leading-6 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  href={`#${encodeURIComponent(entry.id)}`}
                >
                  {entry.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  )
}
