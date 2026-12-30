'use client'

import { useEffect, useRef, useState } from 'react'
import Link from '@/i18n/Link'

type HouseLink = { active: boolean; href: string; label: string }

export function HouseNavigation({ links }: { links: HouseLink[] }) {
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

  const navLink = ({ active, href, label }: HouseLink) => (
    <Link
      key={href}
      href={href}
      aria-current={active ? 'page' : undefined}
      onClick={() => setOpen(false)}
    >
      {label}
    </Link>
  )
  const stay = links.at(-1)
  return (
    <nav className="noria-nav" ref={menu} aria-label="Casa Nòria">
      <div className="noria-sections">{links.slice(0, -1).map(navLink)}</div>
      {stay && (
        <Link
          className="noria-stay"
          href={stay.href}
          aria-current={stay.active ? 'page' : undefined}
          onClick={() => setOpen(false)}
        >
          {stay.label}
          <svg
            viewBox="0 0 20 20"
            width="17"
            height="17"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
            aria-hidden="true"
          >
            <path d="M3 10h14m-6-6 6 6-6 6" />
          </svg>
        </Link>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="noria-pages"
        aria-label={open ? 'Close menu' : 'Open menu'}
        ref={trigger}
        onClick={() => setOpen(!open)}
      >
        <svg
          viewBox="0 0 28 28"
          width="28"
          height="28"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d={open ? 'M5 5l18 18m0-18L5 23' : 'M1 10h26M1 18h26'} />
        </svg>
      </button>
      <div className="noria-sheet" hidden={!open} id="noria-pages">
        {links.map(navLink)}
      </div>
    </nav>
  )
}
