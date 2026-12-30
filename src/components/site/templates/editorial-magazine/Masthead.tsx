'use client'

import { useEffect, useRef, useState } from 'react'

import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplateShowcase } from '@/lib/templates/types'

type MastheadProps = Pick<TemplateShowcase, 'navigation' | 'slug'> & { activePath: string }

export function Masthead({ activePath, navigation, slug }: MastheadProps) {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    function outside(event: Event) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])

  return (
    <header ref={header} className="ah-header">
      <div className="ah-masthead">
        <div className="ah-imprint">
          A quarterly journal
          <br />
          of art after dark
        </div>
        <Link href={templatePreviewHref(slug)} className="ah-logotype">
          Afterhours
        </Link>
        <div className="ah-edition">
          <span>Autumn 2026</span>
          <span>Issue N° 08</span>
        </div>
        <button
          ref={trigger}
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-controls="ah-contents"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <nav aria-label="Afterhours sections" id="ah-contents" data-open={open}>
        {navigation.map(({ label, path }) => (
          <Link
            key={path}
            href={templatePreviewHref(slug, path)}
            aria-current={activePath === path ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
