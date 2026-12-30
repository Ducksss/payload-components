'use client'

import Link from '@/i18n/Link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import type { TemplateShowcase } from '@/lib/templates/types'

import { templatePreviewHref } from '@/lib/templates/registry'
import { cn } from '@/utilities/ui'

/* Keep all navigation in the shell. The sprig is a drawing of the button-shaped
 * flowers and feathered leaves that give Tansy its name. */
function TansySprig() {
  return (
    <svg
      aria-hidden="true"
      width="38"
      height="48"
      viewBox="0 0 38 48"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
    >
      <path d="M20 45C20 34 15 21 21 6M18 32Q14 22 7 15M18 27Q24 14 31 12M19 22Q15 11 12 8M19 23Q21 16 25 13" />
      <path d="M19 40Q14 32 3 30Q9 36 19 40ZM19 34Q23 25 35 23Q28 30 19 34ZM18 28Q12 22 4 21Q10 26 18 28Z" />
      <g fill="currentColor" stroke="none">
        <ellipse cx="6" cy="14" rx="3.5" ry="2.5" transform="rotate(30 6 14)" />
        <ellipse cx="12" cy="7" rx="3.5" ry="2.5" transform="rotate(20 12 7)" />
        <ellipse cx="21" cy="5" rx="3.5" ry="2.5" />
        <ellipse cx="25" cy="12" rx="3.5" ry="2.5" transform="rotate(-20 25 12)" />
        <ellipse cx="32" cy="10" rx="3.5" ry="2.5" transform="rotate(-22 32 10)" />
      </g>
    </svg>
  )
}

export function TansyHeader({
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
      if (!(event.target instanceof Element) || !event.target.closest('[data-tansy-menu]'))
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

  return (
    <header data-tansy-menu className="tansy-header z-40">
      <nav aria-label="Tansy site navigation" className="tansy-masthead">
        <Link href={templatePreviewHref(template.slug)} className="tansy-wordmark tansy-focus">
          <TansySprig />
          Tansy
        </Link>
        <div className="hidden items-center gap-1 lg:flex">
          {template.navigation.map((item) => {
            const active = activePath === item.path

            return (
              <Link
                key={item.path}
                href={templatePreviewHref(template.slug, item.path)}
                aria-current={active ? 'page' : undefined}
                data-tansy-active={active ? '' : undefined}
                className="tansy-focus tansy-nav-link inline-flex min-h-11 items-center rounded-md px-3.5"
              >
                {item.label}
              </Link>
            )
          })}
        </div>

        <Link
          href={templatePreviewHref(template.slug, 'visit')}
          className="tansy-action tansy-focus"
        >
          Book a table
        </Link>

        <button
          ref={triggerRef}
          type="button"
          aria-controls="restaurant-bistro-navigation"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
          className="tansy-focus tansy-trigger inline-flex size-11 flex-col items-center justify-center lg:hidden"
        >
          <span aria-hidden="true" className="flex flex-col gap-1">
            <span className="tansy-trigger-bar" />
            <span className="tansy-trigger-bar" />
          </span>
        </button>
      </nav>

      <div
        id="restaurant-bistro-navigation"
        hidden={!open}
        className="tansy-sheet absolute inset-x-0 top-full lg:hidden"
      >
        {template.navigation.map((item) => {
          const active = activePath === item.path

          return (
            <Link
              key={item.path}
              href={templatePreviewHref(template.slug, item.path)}
              aria-current={active ? 'page' : undefined}
              data-tansy-active={active ? '' : undefined}
              onClick={() => setOpen(false)}
              className={cn(
                'tansy-focus tansy-sheet-link flex min-h-14 items-center px-5 text-xl text-foreground sm:px-8',
                active && 'font-medium',
              )}
            >
              {item.label}
            </Link>
          )
        })}
        <p className="tansy-sheet-note px-5 py-4 text-base leading-7 sm:px-8">
          Bookings 01632 960 447 — Joan answers from three each afternoon we cook.
        </p>
      </div>
    </header>
  )
}
