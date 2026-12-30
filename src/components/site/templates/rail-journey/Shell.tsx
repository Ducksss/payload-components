import localFont from 'next/font/local'
import Link from '@/i18n/Link'

import { railwayStops } from '@/lib/templates/rail-journey'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplateShellProps } from '../shells'
import { Stations } from './Stations'
import './theme.css'

const title = localFont({
  src: './young-serif-latin.woff2',
  weight: '400',
  preload: false,
  display: 'swap',
  variable: '--nr-display',
})
const japanese = localFont({
  src: './shippori-mincho-600.woff2',
  weight: '600',
  preload: false,
  display: 'swap',
  variable: '--nr-mincho',
})

function Wordmark() {
  return (
    <span className="nr-logo">
      <svg
        aria-hidden="true"
        viewBox="0 0 54 54"
        width="54"
        height="54"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.7"
      >
        <circle cx="27" cy="27" r="25" />
        <path d="M12 32V19q0-7 7-7h16q7 0 7 7v13q0 6-6 6H18q-6 0-6-6Z" fill="currentColor" />
        <path d="M16 19h9v8h-9zm13 0h9v8h-9z" fill="var(--nr-paper)" stroke="none" />
        <path d="M14 46l8-9m18 9-8-9m-14 6h18M21 7l5 5m7-5-5 5" />
        <path d="M17 32h4m12 0h4" stroke="var(--nr-paper)" />
      </svg>
      <span>
        <span lang="ja">夏潮電鉄</span>Natsushio Railway
      </span>
    </span>
  )
}

function Postmark() {
  return (
    <div className="nr-postmark" aria-hidden="true">
      <svg
        viewBox="0 0 139 123"
        fill="none"
        stroke="currentColor"
        width="139"
        height="123"
        strokeWidth="2.2"
      >
        <circle cx="77" cy="61" r="57" />
        <circle cx="77" cy="61" r="52.5" strokeWidth="1" />
        <g strokeLinecap="round">
          <path d="M39 70 56 57l7 4 17-22 17 20 16 9M69 53l6-1 5 4 4-5 6 1" />
          <path d="M4 75c31-12 60 12 108-2M4 81c31-12 60 12 108-2M4 87c31-12 60 12 108-2" />
        </g>
        <circle cx="54" cy="48" r="6" fill="currentColor" />
      </svg>
      <span lang="ja">海辺の旅</span>
      <span>JAPAN</span>
    </div>
  )
}

export function RailJourneyShell({ activePath, children, template }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const nav = template.navigation.map(({ path, label }) => (
    <Link key={path} href={href(path)} aria-current={path === activePath ? 'page' : undefined}>
      {label}
    </Link>
  ))
  const stops = railwayStops.map((s) => ({
    ...s,
    href: href(s.path),
    photo: template.assets.find((a) => a.path.endsWith('/' + s.path + '.webp'))!,
  }))
  return (
    <div
      data-template-theme="rail-journey"
      data-rail-page={activePath || 'home'}
      className={title.variable + ' ' + japanese.variable}
    >
      <header className="nr-header">
        <Link href={href('')} aria-label="Natsushio Railway home">
          <Wordmark />
        </Link>
        <nav aria-label="Natsushio Railway">{nav}</nav>
      </header>
      <main>
        {activePath === '' && (
          <>
            <Postmark />
            <Stations stops={stops} paths={railwayStops.map((s) => s.path)} />
          </>
        )}
        {children}
      </main>
      <footer className="nr-footer">
        <Link href={href('')}>
          <Wordmark />
        </Link>
        <nav aria-label="Travel diary">{nav}</nav>
        <p>
          Natsushio Railway is fictional. The route and times are part of a story set on the coast
          of Japan.
        </p>
      </footer>
    </div>
  )
}
