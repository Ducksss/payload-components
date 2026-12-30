'use client'
import Link from '@/i18n/Link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { motion, useReducedMotion } from 'motion/react'

import type { TemplateShowcase } from '@/lib/templates/types'

import { templatePreviewHref } from '@/lib/templates/registry'
import { cn } from '@/utilities/ui'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

function RivermouthWordmark({ href }: { href: string }) {
  return (
    <Link
      href={href}
      aria-label="Rivermouth Trust home"
      className="rivermouth-wordmark flex items-center gap-2"
    >
      <svg aria-hidden="true" viewBox="0 0 40 40" className="size-10 shrink-0" fill="currentColor">
        <path d="M0 16C4 5 12 1 21 1A19 19 0 0 1 39 15C28 20 21 7 11 11C7 12 3 15 0 16Z" />
        <path d="M0 20C11 14 14 13 22 17S34 22 40 19L39 25C32 29 26 24 20 22S10 21 1 26Z" />
        <path d="M3 30C12 25 15 24 23 28C29 31 32 32 37 30C30 42 11 42 3 30Z" />
      </svg>
      <span>
        Rivermouth
        <br />
        Trust
      </span>
    </Link>
  )
}

export function RivermouthHeader({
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

  const donateHref = templatePreviewHref(template.slug, 'donate')

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-rivermouth-menu]'))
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

  // The veil is state-driven and rendered by a CSS opacity transition, so
  // reduced motion simply lands the final state (see the net in theme.css).
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.header
      className="rivermouth-header sticky top-0 z-40"
      data-rivermouth-reveal
      initial={{ y: -14 }}
      animate={{ y: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE }}
    >
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 transition-opacity duration-300',
          scrolled ? 'opacity-100' : 'opacity-0',
        )}
        data-rivermouth-veil
      />

      <nav
        aria-label="Rivermouth Trust site navigation"
        className="relative mx-auto flex items-center justify-between gap-2 py-3 sm:py-4"
      >
        <RivermouthWordmark href={templatePreviewHref(template.slug)} />

        <div className="hidden items-center gap-7 lg:flex">
          {template.navigation
            .filter((item) => item.path !== 'donate')
            .map((item) => {
              const active = activePath === item.path

              return (
                <Link
                  key={item.path}
                  href={templatePreviewHref(template.slug, item.path)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative pb-1.5 text-sm transition-colors',
                    active
                      ? 'font-medium text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {item.label}
                  {active ? (
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand motion-reduce:transform-none!"
                      data-rivermouth-reveal
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={
                        reduce ? { duration: 0 } : { delay: 0.42, duration: 0.55, ease: EASE }
                      }
                    />
                  ) : null}
                </Link>
              )
            })}
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          <Link
            href={donateHref}
            aria-current={activePath === 'donate' ? 'page' : undefined}
            className="rivermouth-donate inline-flex min-h-11 items-center gap-2 px-4 text-sm font-semibold transition-colors sm:px-6"
          >
            Donate{' '}
            <span aria-hidden="true" className="hidden sm:inline">
              ↗
            </span>
          </Link>

          <div className="relative lg:hidden" data-rivermouth-menu>
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={open}
              aria-controls="rivermouth-mobile-navigation"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setOpen((value) => !value)}
              className="inline-flex size-10 items-center justify-center rounded-sm border border-border bg-card text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg
                aria-hidden="true"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.75"
                viewBox="0 0 16 16"
              >
                {open ? <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /> : <path d="M2.5 5h11M2.5 11h11" />}
              </svg>
            </button>

            <div
              id="rivermouth-mobile-navigation"
              hidden={!open}
              className="absolute right-0 top-12 z-50 flex w-60 flex-col gap-0.5 rounded-md border border-border bg-popover p-2 shadow-lg"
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
                      'flex items-center gap-2.5 rounded-sm px-3 py-2.5 text-sm transition-colors',
                      active
                        ? 'bg-secondary font-medium text-foreground'
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn('h-3.5 w-[3px] shrink-0', active ? 'bg-brand' : 'bg-border')}
                    />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </nav>
    </motion.header>
  )
}
