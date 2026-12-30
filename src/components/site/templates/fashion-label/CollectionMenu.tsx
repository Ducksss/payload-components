'use client'

import { useEffect, useRef, useState } from 'react'

import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplateShowcase } from '@/lib/templates/types'

type Props = Pick<TemplateShowcase, 'navigation' | 'slug'> & { activePath: string }

export function CollectionMenu({ activePath, navigation, slug }: Props) {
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
    function dismiss(event: Event) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])

  return (
    <header ref={header} className="orsenne-header">
      <Link
        className="orsenne-wordmark"
        href={templatePreviewHref(slug)}
        aria-label="Orsenne home"
        aria-current={activePath === '' ? 'page' : undefined}
        onClick={() => setOpen(false)}
      >
        Orsenne
      </Link>
      <button
        aria-controls="orsenne-menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        type="button"
        ref={trigger}
      >
        {open ? 'Close menu' : 'Menu'} <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <nav id="orsenne-menu" data-open={open} aria-label="Orsenne collection">
        {navigation
          .filter((item) => item.path)
          .map(({ path, label }) => (
            <Link
              key={path}
              href={templatePreviewHref(slug, path)}
              aria-current={path === activePath ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
      </nav>
    </header>
  )
}
