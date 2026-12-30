'use client'

import { useEffect, useRef, useState } from 'react'
import Link from '@/i18n/Link'

type SnoutLink = { active: boolean; href: string; label: string }

export function SnoutNavigation({ links }: { links: SnoutLink[] }) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setOpen(false)
    }
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const navLink = ({ active, href, label }: SnoutLink) => (
    <Link
      key={href}
      href={href}
      aria-current={active ? 'page' : undefined}
      onClick={() => setOpen(false)}
    >
      {label}
    </Link>
  )
  return (
    <nav className="snout-nav" ref={menu} aria-label="Snout!">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="snout-pages"
        aria-label={open ? 'Close menu' : 'Open menu'}
        ref={trigger}
        onClick={() => setOpen(!open)}
      >
        <svg
          viewBox="0 0 30 30"
          width="26"
          height="26"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="3"
          aria-hidden="true"
        >
          <path d={open ? 'M6 6l18 18m0-18L6 24' : 'M3 8h24M3 15h24M3 22h24'} />
        </svg>
      </button>
      <div id="snout-pages" data-open={open}>
        {links.map(navLink)}
      </div>
    </nav>
  )
}
