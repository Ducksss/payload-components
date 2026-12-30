'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplateShowcase } from '@/lib/templates/types'

type OfficeIndexProps = Pick<TemplateShowcase, 'navigation' | 'slug'> & {
  activePath: string
  children: ReactNode
  plates?: readonly { title: string; description: string }[]
}

const folio = (index: number) => String(index).padStart(2, '0')

/** Navigation and plate controls belong to the shell, outside the hidden demo
 * twins. The visible photograph and the announced caption share one index.
 * No timer advances a drawing while a reader is studying it. */
export function OfficeIndex({ activePath, children, navigation, plates, slug }: OfficeIndexProps) {
  const [plate, setPlate] = useState(0)
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const count = plates?.length ?? 0
  const turn = (step: number) => setPlate((index) => (index + step + count) % count)

  return (
    <div data-template-theme="architecture-office" data-folio={plate + 1}>
      <header>
        <div
          className="fo-index"
          ref={menu}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
          }}
        >
          <Link className="fo-name" href={templatePreviewHref(slug)}>
            Falk Ott <span>Architekten</span>
          </Link>
          <button
            type="button"
            className="fo-menu"
            ref={trigger}
            aria-expanded={open}
            aria-controls="fo-pages"
            onClick={() => setOpen(!open)}
          >
            {open ? 'Close menu' : 'Menu'}
          </button>
          <nav aria-label="Falk Ott" id="fo-pages" data-open={open}>
            {navigation.map((item) => (
              <Link
                key={item.path}
                href={templatePreviewHref(slug, item.path)}
                aria-current={item.path === activePath ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        {plates && count > 1 && (
          <div
            className="fo-turn"
            role="group"
            aria-label="Selected buildings"
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                event.preventDefault()
                turn(event.key === 'ArrowRight' ? 1 : -1)
              }
            }}
          >
            <span role="status" aria-atomic="true">
              {folio(plate + 1)} / {folio(count)}
              <span className="sr-only">
                {' '}
                {plates[plate].title}, {plates[plate].description}
              </span>
            </span>
            <button type="button" aria-label="Previous building" onClick={() => turn(-1)}>
              <ArrowLeft size={25} strokeWidth={1.3} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next building" onClick={() => turn(1)}>
              <ArrowRight size={25} strokeWidth={1.3} aria-hidden="true" />
            </button>
          </div>
        )}
      </header>
      {children}
    </div>
  )
}
