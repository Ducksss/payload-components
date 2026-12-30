'use client'
import Link from '@/i18n/Link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { motion, useReducedMotion } from 'motion/react'

import type { TemplateShowcase } from '@/lib/templates/types'

import { templatePreviewHref } from '@/lib/templates/registry'
import { cn } from '@/utilities/ui'

/* The studio mark and location stay in the masthead on every page. All
 * interaction lives here, outside the non-interactive demo canvas. */

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function NorthlineHeader({
  activePath,
  template,
}: {
  activePath: string
  template: TemplateShowcase
}) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const reduce = useReducedMotion() ?? false

  const enter = (delay: number) => (reduce ? { duration: 0 } : { delay, duration: 0.7, ease: EASE })

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-northline-menu]'))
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

  // The scroll detail is state-driven (a CSS transform transition renders it),
  // so reduced motion simply skips the transition and lands the final state.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="sticky top-0 z-40 bg-background">
      <nav
        aria-label="Northline site navigation"
        className="northline-nav flex items-center justify-between gap-4"
      >
        <Link
          href={templatePreviewHref(template.slug)}
          className="inline-flex items-center gap-3 text-base font-semibold tracking-tight"
        >
          <motion.span
            className="inline-flex motion-reduce:opacity-100! motion-reduce:transform-none!"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={enter(0)}
          >
            <svg viewBox="0 0 42 32" width="42" height="32" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 32 8 0h8L8 32zm12 0 8-32h2.5L30 32h-8l-2.2-10L17 32zm14-32h8l8 32h-8Z"
              />
            </svg>
          </motion.span>
          {activePath ? 'Northline' : 'Design Studio'}
        </Link>
        <span className="hidden text-sm font-medium tracking-tight lg:block">
          Independent since 2017
        </span>
        <div className="hidden items-center gap-7 md:flex">
          {template.navigation.map((item) => {
            const active = activePath === item.path

            return (
              <Link
                key={item.path}
                href={templatePreviewHref(template.slug, item.path)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative py-1 text-sm font-medium tracking-tight transition-colors',
                  active
                    ? 'text-foreground'
                    : "text-muted-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-border after:transition-transform after:duration-300 after:ease-out after:content-[''] hover:text-foreground hover:after:scale-x-100 motion-reduce:after:transition-none",
                )}
              >
                {item.label}
                {active ? (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand motion-reduce:transform-none!"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={
                      reduce ? { duration: 0 } : { delay: 0.3, duration: 0.6, ease: EASE }
                    }
                  />
                ) : null}
              </Link>
            )
          })}
        </div>

        <div className="relative md:hidden" data-northline-menu>
          <button
            ref={triggerRef}
            type="button"
            aria-expanded={open}
            aria-controls="northline-mobile-navigation"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-11 items-center justify-center border border-foreground px-4 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {open ? 'Close' : 'Menu'}
          </button>
          <div
            id="northline-mobile-navigation"
            hidden={!open}
            className="absolute right-0 top-11 z-50 flex w-52 flex-col border border-border bg-background shadow-lg"
          >
            {template.navigation.map((item) => {
              const active = activePath === item.path

              return (
                <Link
                  key={item.path}
                  href={templatePreviewHref(template.slug, item.path)}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'border-b border-border px-4 py-3 text-sm font-medium transition-colors last:border-b-0',
                    active
                      ? 'bg-secondary text-brand'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      {/* The masthead picks up a thin rule when the
            reader is into the page. */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left bg-brand transition-transform duration-500 ease-out motion-reduce:transition-none',
          scrolled ? 'scale-x-100' : 'scale-x-0',
        )}
      />
    </header>
  )
}
