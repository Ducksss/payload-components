'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'

import type { FootnotesBlock as FootnotesBlockData } from '@/payload-types'
import { cn } from '@/utilities/ui'

import { isNoteKey, sourceURL } from './notes'

type Props = FootnotesBlockData & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

const scope = '.payload-richtext, article'

export const FootnotesBlock: React.FC<Props> = ({
  className,
  disableInnerContainer = true,
  id,
  notes,
  title,
}) => {
  const block = useRef<HTMLElement>(null)
  const [backlinks, setBacklinks] = useState<Map<string, string[]>>(new Map())
  const citations = useMemo(() => {
    const keys = new Set<string>()
    return (
      notes?.filter((note) => {
        if (!isNoteKey(note?.key) || !note.citation?.trim() || keys.has(note.key)) return false
        keys.add(note.key)
        return true
      }) ?? []
    )
  }, [notes])

  useEffect(() => {
    const section = block.current
    const article = section?.closest(scope)
    if (!section || !article) return

    const assigned = new Map<HTMLAnchorElement, { id: string; original: string | null }>()
    const release = (ref: HTMLAnchorElement) => {
      const saved = assigned.get(ref)
      if (saved && ref.id === saved.id) {
        if (saved.original === null) ref.removeAttribute('id')
        else ref.id = saved.original
      }
      assigned.delete(ref)
    }
    const refresh = () => {
      const links = new Map<string, string[]>(citations.map(({ key }) => [key, []]))
      const stale = new Set(assigned.keys())
      // Only augment explicit Lexical fragment links; never replace React-owned text nodes.
      for (const ref of article.querySelectorAll<HTMLAnchorElement>('a[href^="#fn-"]')) {
        if (ref.closest(scope) !== article || section.contains(ref)) continue
        const key = ref.getAttribute('href')?.slice(4)
        const targets = key && links.get(key)
        if (!targets) continue
        stale.delete(ref)
        if (!ref.id || document.getElementById(ref.id) !== ref) {
          let index = targets.length + 1
          while (document.getElementById(`fnref-${key}-${index}`)) index++
          const id = `fnref-${key}-${index}`
          assigned.set(ref, { id, original: ref.getAttribute('id') })
          ref.id = id
        }
        targets.push(ref.id)
      }
      stale.forEach(release)
      setBacklinks(links)
    }

    refresh()
    const observer = new MutationObserver((changes) => {
      if (changes.some(({ target }) => !section.contains(target))) refresh()
    })
    observer.observe(article, { childList: true, subtree: true, attributeFilter: ['href'] })
    return () => {
      observer.disconnect()
      for (const ref of assigned.keys()) release(ref)
    }
  }, [citations])

  if (!citations.length) return null
  const label = title?.trim() || 'Footnotes'

  return (
    <section
      ref={block}
      aria-label={label}
      className={cn(
        'not-prose my-8 break-words border-t border-border pt-5 text-foreground',
        !disableInnerContainer && 'container',
        className,
      )}
      id={id ? `block-${id}` : undefined}
      role="doc-endnotes"
    >
      <p className="text-lg font-semibold">{label}</p>
      <ol className="mt-4 list-decimal space-y-3 ps-6 marker:font-mono marker:text-sm marker:text-brand">
        {citations.map((note, index) => {
          const url = sourceURL(note.url)
          const references = backlinks.get(note.key) ?? []
          return (
            <li
              className="scroll-mt-24 rounded-sm ps-1 text-sm leading-6 text-muted-foreground target:bg-muted"
              id={`fn-${note.key}`}
              key={note.key}
              tabIndex={-1}
            >
              {url ? (
                <a
                  className="rounded-sm text-foreground underline decoration-border underline-offset-4 hover:decoration-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  href={url}
                >
                  {note.citation}
                </a>
              ) : (
                note.citation
              )}
              {references.map((target, occurrence) => (
                <a
                  aria-label={`Back to reference ${index + 1}, mention ${occurrence + 1}`}
                  className="ms-2 inline-block rounded-sm px-1 font-mono text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  href={`#${encodeURIComponent(target)}`}
                  key={target}
                  role="doc-backlink"
                >
                  &crarr;{references.length > 1 && occurrence + 1}
                </a>
              ))}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
