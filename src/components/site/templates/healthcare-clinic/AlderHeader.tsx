'use client'

import Link from '@/i18n/Link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import type { TemplateShowcase } from '@/lib/templates/types'

import { templatePreviewHref } from '@/lib/templates/registry'
import { cn } from '@/utilities/ui'

/* The booking link stays outside the desktop navigation so it remains
   visible when the five page links collapse into the disclosure. */
const utilityLines = [
  { hideBelow: false, text: '18 Alder Road, Fern Hollow' },
  { hideBelow: true, text: 'Weekdays 8:00 – 18:00 · Saturday mornings 9:00 – 12:00' },
] as const

function AlderMark() {
  return (
    <svg aria-hidden="true" className="alder-mark shrink-0" viewBox="0 0 44 44" fill="currentColor">
      <path d="M22 25Q6 13 22 0Q38 13 22 25M20 38Q-1 38 1 17Q20 17 20 38M24 38Q45 38 43 17Q24 17 24 38" />
      <path d="M22 27v16" fill="none" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  )
}

export function AlderHeader({
  activePath,
  template,
}: {
  activePath: string
  template: TemplateShowcase
}) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-alder-menu]'))
        setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  // Route changes close the disclosure; this state update is intentionally tied to navigation.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false)
  }, [pathname])

  const bookingPath = template.navigation.find((item) => item.path === 'book')?.path ?? ''

  return (
    <header data-alder-menu className="alder-header sticky top-0 z-40">
      <div className="alder-utility">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-5 py-1 text-sm lg:gap-x-7 sm:px-8">
          {utilityLines.map((line) => (
            <span key={line.text} className={cn('leading-6', line.hideBelow && 'hidden lg:inline')}>
              {line.text}
            </span>
          ))}
          <span className="ms-auto font-medium leading-6">Reception 555 0118</span>
        </div>
      </div>

      <div className="alder-masthead">
        <nav
          aria-label="Alder Practice site navigation"
          className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-4 sm:px-8"
        >
          <Link
            href={templatePreviewHref(template.slug)}
            className="alder-focus flex items-center gap-2 rounded-md py-1 text-foreground"
          >
            <AlderMark />
            <span className="alder-name">Alder Practice</span>
          </Link>

          <div className="ms-auto hidden items-center gap-1 lg:flex">
            {template.navigation
              .filter((item) => item.path !== bookingPath)
              .map((item) => {
                const active = activePath === item.path

                return (
                  <Link
                    key={item.path}
                    href={templatePreviewHref(template.slug, item.path)}
                    aria-current={active ? 'page' : undefined}
                    data-alder-active={active ? '' : undefined}
                    className={cn(
                      'alder-focus alder-nav-link inline-flex min-h-11 items-center rounded-md px-3.5 text-base',
                      active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
          </div>

          <Link
            href={templatePreviewHref(template.slug, bookingPath)}
            aria-current={activePath === bookingPath ? 'page' : undefined}
            className="alder-action alder-focus ms-auto inline-flex min-h-12 items-center rounded-full px-4 text-sm font-medium lg:ms-3 lg:px-6"
          >
            <span>
              Book<span className="hidden sm:inline"> an appointment</span>
            </span>
          </Link>

          <button
            ref={triggerRef}
            type="button"
            aria-controls="healthcare-clinic-navigation"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
            className="alder-focus alder-trigger inline-flex min-h-12 min-w-12 items-center justify-center gap-2.5 rounded-full text-base font-medium lg:hidden"
          >
            <span aria-hidden="true" className="flex flex-col gap-1">
              <span className="alder-trigger-bar" />
              <span className="alder-trigger-bar" />
            </span>
            <span className="sr-only">{open ? 'Close' : 'Menu'}</span>
          </button>
        </nav>
      </div>

      <div
        id="healthcare-clinic-navigation"
        hidden={!open}
        className="alder-sheet absolute inset-x-0 top-full lg:hidden"
      >
        {template.navigation.map((item) => {
          const active = activePath === item.path

          return (
            <Link
              key={item.path}
              href={templatePreviewHref(template.slug, item.path)}
              aria-current={active ? 'page' : undefined}
              data-alder-active={active ? '' : undefined}
              onClick={() => setOpen(false)}
              className={cn(
                'alder-focus alder-sheet-link flex min-h-14 items-center px-5 text-lg sm:px-8',
                active ? 'font-medium text-foreground' : 'text-foreground',
              )}
            >
              {item.label}
            </Link>
          )
        })}
        <p className="alder-sheet-note px-5 py-4 text-base leading-7 sm:px-8">
          Reception 555 0118 — lines open at 8:00. If this is an emergency, contact your local
          emergency number.
        </p>
      </div>
    </header>
  )
}
