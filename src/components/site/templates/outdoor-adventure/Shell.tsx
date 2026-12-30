import localFont from 'next/font/local'
import Link from '@/i18n/Link'

import { outdoorWalks } from '@/lib/templates/outdoor-adventure'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplateShellProps } from '../shells'
import { PassoNavigation, WalkSelector } from './WalkSelector'
import './theme.css'

const bigShouldersDisplay = localFont({
  src: './big-shoulders-display-latin-900.woff2',
  variable: '--passo-display',
  preload: false,
  display: 'swap',
  weight: '900',
})

function PassoMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 49 32" fill="currentColor" width="48" height="32">
      <path d="M0 30 15 4l6 10-4 7-2-4-7 13H0ZM12 30 29 1l10 17-4 7-6-11-9 16h-8ZM24 30l5-9 5 9H24ZM37 30l6-11 6 11H37Z" />
    </svg>
  )
}

export function OutdoorAdventureShell({ activePath, children, template }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const nav = template.navigation.map(({ path, label }) => ({
    label,
    href: href(path),
    active: activePath === path,
  }))
  return (
    <div
      className={bigShouldersDisplay.variable}
      data-template-theme="outdoor-adventure"
      data-passo-page={activePath || 'home'}
    >
      <header className="passo-header">
        <Link className="passo-brand" href={href('')} aria-label="Passo Nord home">
          <PassoMark />
          Passo Nord
        </Link>
        <PassoNavigation key={activePath} links={nav} />
      </header>
      <main>
        {activePath === '' && (
          <WalkSelector walks={outdoorWalks.map((walk) => ({ ...walk, href: href(walk.path) }))} />
        )}
        {children}
      </main>
      <footer className="passo-footer">
        <div className="passo-footer-top">
          <Link className="passo-brand" href={href('')}>
            <PassoMark />
            Passo Nord
          </Link>
          <nav aria-label="Passo Nord footer">
            {nav.map(({ href, label, active }) => (
              <Link href={href} key={href} aria-current={active ? 'page' : undefined}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="passo-footer-note">
          <span>Dolomiti · Italia</span>
          <p>
            Passo Nord is a fictional walking company. These sample itineraries are for illustration
            only.
          </p>
        </div>
      </footer>
    </div>
  )
}
