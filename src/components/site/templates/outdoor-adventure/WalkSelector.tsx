'use client'

import { useEffect, useRef, useState } from 'react'
import Link from '@/i18n/Link'

type SiteLink = { active: boolean; href: string; label: string }
type WalkLink = { path: string; href: string; name: string; facts: string[] }

function Arrow() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M3 12h17M13 4l8 8-8 8" />
    </svg>
  )
}

export function PassoNavigation({ links }: { links: SiteLink[] }) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('pointerdown', dismiss)
    }
  }, [open])
  const planner = links.at(-1)
  return (
    <nav ref={menu} className="passo-nav" aria-label="Passo Nord">
      <button
        type="button"
        ref={trigger}
        aria-controls="passo-links"
        aria-expanded={open}
        className="passo-trigger"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Close menu' : 'Menu'}
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          stroke="currentColor"
          width="18"
          height="18"
          strokeWidth="1.6"
        >
          <path d={open ? 'M3 3l14 14M17 3 3 17' : 'M1 6h18M1 14h18'} />
        </svg>
      </button>
      <div className="passo-nav-links" data-open={open} id="passo-links">
        {links.slice(0, -1).map(({ href, label, active }) => (
          <Link
            href={href}
            key={href}
            aria-current={active ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </div>
      {planner && (
        <Link
          className="passo-planner-link"
          href={planner.href}
          aria-current={planner.active ? 'page' : undefined}
          onClick={() => setOpen(false)}
        >
          {planner.label}
          <Arrow />
        </Link>
      )}
    </nav>
  )
}

/* Illustrative silhouettes for the three walks. No navigational data. */
const profiles: Record<string, string> = {
  giau: 'M2 44 13 40 23 29 31 31 41 20 49 24 62 15 71 20 83 10 88 15 96 13 112 25 120 24 129 31 138 26 149 36 158 34 172 44',
  seceda:
    'M2 44 10 41 19 29 30 27 41 16 48 19 55 10 62 16 68 15 75 23 84 21 91 28 104 21 116 23 125 14 133 20 138 16 146 31 152 29 165 43 172 44',
  'tre-cime':
    'M2 44 13 41 23 18 31 20 39 9 48 18 58 12 68 25 74 18 79 22 90 6 98 15 103 13 111 23 118 12 129 19 137 15 146 29 153 32 163 30 172 44',
}

export function WalkSelector({ walks }: { walks: WalkLink[] }) {
  const [index, setIndex] = useState(0)
  const walk = walks[index]
  function move(delta: number) {
    setIndex((current) => (current + delta + walks.length) % walks.length)
  }
  return (
    <section aria-label="Featured walks" className="passo-selector" data-walk={walk.path}>
      <div aria-live="polite" aria-atomic="true" className="passo-current">
        <div className="passo-index">
          <span>0{index + 1}</span>
          <span aria-hidden="true" />
          <span>0{walks.length}</span>
        </div>
        <h2>{walk.name}</h2>
        <p>{walk.facts.join(' · ')}</p>
      </div>
      <svg
        className="passo-profile"
        aria-hidden="true"
        viewBox="0 0 174 54"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <path d="M2 18H172M2 31H172M2 44H172" strokeDasharray="2 4" strokeWidth="1" opacity=".45" />
        <path d={profiles[walk.path]} />
        <circle cx="3" cy="44" r="2.5" fill="currentColor" />
        <circle cx="171" cy="44" r="2.5" fill="currentColor" />
      </svg>
      <div className="passo-arrows">
        <button type="button" aria-label="Previous trip" onClick={() => move(-1)}>
          <Arrow />
        </button>
        <button type="button" aria-label="Next trip" onClick={() => move(1)}>
          <Arrow />
        </button>
      </div>
      <Link
        className="passo-itinerary"
        href={walk.href}
        aria-label={'View itinerary for ' + walk.name}
      >
        View itinerary <Arrow />
      </Link>
    </section>
  )
}
