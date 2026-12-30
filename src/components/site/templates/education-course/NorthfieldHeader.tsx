'use client'

import Link from '@/i18n/Link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { motion, useReducedMotion } from 'motion/react'

import type { TemplateShowcase } from '@/lib/templates/types'

import { templatePreviewHref } from '@/lib/templates/registry'
import { cn } from '@/utilities/ui'

import { NorthfieldMark } from './NorthfieldMark'

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1]

export function NorthfieldHeader({
  activePath,
  template,
}: {
  activePath: string
  template: TemplateShowcase
}) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const reduceMotion = useReducedMotion() ?? false
  const enrollHref = templatePreviewHref(template.slug, 'enroll')
  const sections = template.navigation.filter((item) => item.path !== 'enroll')

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-nf-menu]'))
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
    <motion.header
      animate={{ y: 0 }}
      className="nf-header sticky top-0 z-40"
      data-nf-reveal
      initial={{ y: -12 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.5, ease: EASE_OUT }}
    >
      <nav
        aria-label="Northfield School site navigation"
        className="mx-auto flex h-[4.75rem] max-w-[84rem] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12"
      >
        <Link
          aria-label="Northfield School home"
          className="flex shrink-0 items-center gap-2.5 text-foreground"
          href={templatePreviewHref(template.slug)}
        >
          <NorthfieldMark />
          <span className="nf-school-name">Northfield School</span>
        </Link>

        <div className="hidden items-baseline gap-1 md:flex">
          {sections.map((item, index) => {
            const active = activePath === item.path

            return (
              <Link
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'nf-nav-item relative px-2 py-1.5 text-sm transition-colors lg:px-3',
                  active
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
                href={templatePreviewHref(template.slug, item.path)}
                key={item.path}
              >
                <span aria-hidden="true" className="nf-nav-index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {item.label}
                {active ? (
                  <motion.span
                    animate={{ scaleX: 1 }}
                    aria-hidden="true"
                    className="nf-nav-mark absolute inset-x-2 bottom-1 origin-left lg:inset-x-3"
                    data-nf-reveal
                    initial={{ scaleX: 0 }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { delay: 0.28, duration: 0.5, ease: EASE_OUT }
                    }
                  />
                ) : null}
              </Link>
            )
          })}
        </div>

        <div className="flex items-center gap-3">
          <Link
            className="nf-action hidden h-11 items-center gap-5 px-4 text-sm font-medium md:inline-flex"
            href={enrollHref}
            aria-current={activePath === 'enroll' ? 'page' : undefined}
          >
            Enroll <span aria-hidden="true">↗</span>
          </Link>

          <div className="relative md:hidden" data-nf-menu>
            <button
              aria-controls="education-course-navigation"
              aria-expanded={open}
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              className="nf-trigger inline-flex h-11 items-center gap-2 px-2.5 text-xs uppercase tracking-eyebrow text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setOpen((value) => !value)}
              ref={triggerRef}
              type="button"
            >
              <svg
                aria-hidden="true"
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.5"
                viewBox="0 0 16 16"
              >
                {open ? <path d="M3 3l10 10M13 3L3 13" /> : <path d="M2 4.5h12M2 8h12M2 11.5h12" />}
              </svg>
              {open ? 'Close' : 'Menu'}
            </button>

            <div
              className="nf-menu absolute right-0 top-12 z-50 flex w-64 flex-col"
              hidden={!open}
              id="education-course-navigation"
            >
              {sections.map((item, index) => {
                const active = activePath === item.path

                return (
                  <Link
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'nf-menu-item flex items-baseline gap-3 px-4 py-3 text-sm transition-colors',
                      active ? 'font-medium text-foreground' : 'text-muted-foreground',
                    )}
                    href={templatePreviewHref(template.slug, item.path)}
                    key={item.path}
                    onClick={() => setOpen(false)}
                  >
                    <span aria-hidden="true" className="nf-nav-index">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {item.label}
                  </Link>
                )
              })}
              <Link
                className="nf-action m-2 inline-flex h-9 items-center justify-center px-3 text-sm font-medium"
                href={enrollHref}
                aria-current={activePath === 'enroll' ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                Enroll
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </motion.header>
  )
}
