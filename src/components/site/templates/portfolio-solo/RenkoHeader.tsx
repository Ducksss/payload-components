'use client'

import Link from '@/i18n/Link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import type { TemplateShowcase } from '@/lib/templates/types'

import { templatePreviewHref } from '@/lib/templates/registry'
import { cn } from '@/utilities/ui'

/* Interactive semantics live here, never inside the visual canvas. The mobile
 * disclosure follows the house pattern from src/components/site/SiteHeader.tsx:
 * a real <button> carrying aria-expanded + aria-controls, Escape closes and
 * returns focus to the trigger, pointerdown outside closes, route changes
 * close. Its panel is a full-width sheet flush under the masthead rather than a
 * floating card — chrome-free, like the rest of the site. */

export function RenkoHeader({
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
      if (!(event.target instanceof Element) || !event.target.closest('[data-ir-menu]'))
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
    <header data-ir-menu className="sticky top-0 z-40 bg-background">
      <nav
        aria-label="Ilse Renko site navigation"
        className="ir-nav mx-auto flex items-center justify-between gap-6"
      >
        <Link
          href={templatePreviewHref(template.slug)}
          className="flex items-center gap-2 text-foreground"
        >
          <svg aria-hidden="true" viewBox="0 0 40 40" width="32" height="32">
            <g fill="currentColor">
              {Array.from({ length: 8 }, (_, i) => (
                <ellipse
                  key={i}
                  cx="20"
                  cy="9"
                  rx="4.2"
                  ry="9"
                  transform={`rotate(${i * 45} 20 20)`}
                />
              ))}
            </g>
            <circle cx="20" cy="20" r="4" fill="var(--background)" />
          </svg>
          <span className="text-lg font-semibold tracking-tight">Ilse Renko</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {template.navigation.map((item) => {
            const active = activePath === item.path

            return (
              <Link
                key={item.path}
                href={templatePreviewHref(template.slug, item.path)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative py-1 text-sm transition-colors',
                  active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    data-ir-nav-rule
                    className="absolute inset-x-0 -bottom-0.5 h-px"
                  />
                ) : null}
              </Link>
            )
          })}
        </div>

        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls="portfolio-solo-navigation"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-11 items-center px-2.5 text-base font-medium text-foreground transition-colors hover:border-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </nav>

      <div
        id="portfolio-solo-navigation"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-border bg-background md:hidden"
      >
        {template.navigation.map((item, index) => {
          const active = activePath === item.path

          return (
            <Link
              key={item.path}
              href={templatePreviewHref(template.slug, item.path)}
              aria-current={active ? 'page' : undefined}
              onClick={() => setOpen(false)}
              className={cn(
                'flex items-baseline gap-4 border-t border-border px-6 py-3.5 text-sm transition-colors first:border-t-0 sm:px-8',
                active ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              <span aria-hidden="true" className="font-mono text-xs text-muted-foreground">
                {String(index + 1).padStart(2, '0')}
              </span>
              {item.label}
            </Link>
          )
        })}
      </div>
    </header>
  )
}
