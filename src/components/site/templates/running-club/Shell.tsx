import Link from '@/i18n/Link'

import type { TemplateShellProps } from '../shells'

import { templatePreviewHref } from '@/lib/templates/registry'

import './theme.css'

/** Interlocking lanes form the club's running O. */
function TrackMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 90 42" fill="none" className="orc-mark">
      <g stroke="currentColor" strokeWidth="6" transform="translate(15 1) skewX(-20)">
        <rect x="3" y="3" width="61" height="34" rx="17" />
        <rect x="12" y="12" width="43" height="16" rx="8" />
      </g>
      <path d="M4 18H60L54 24H0Z" fill="currentColor" />
    </svg>
  )
}

export function RunningClubShell({ activePath, children, template }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const current = (path: string) => (activePath === path ? ('page' as const) : undefined)
  return (
    <div
      data-template-theme="running-club"
      data-club-page={activePath || 'home'}
      className="flex min-h-screen flex-col antialiased"
    >
      <header className="orc-header">
        <nav className="orc-nav" aria-label="Overpass Run Club navigation">
          <Link
            className="orc-brand"
            href={href('')}
            aria-current={current('')}
            aria-label="Overpass Run Club home"
          >
            <TrackMark />
            <span>ORC</span>
          </Link>
          {template.navigation
            .filter(({ path }) => path)
            .map(({ label, path }) => (
              <Link
                className={path === 'join' ? 'orc-join' : 'orc-nav-item'}
                key={path}
                href={href(path)}
                aria-current={current(path)}
              >
                {label}
                {path === 'join' && <span aria-hidden="true">↗</span>}
              </Link>
            ))}
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="orc-footer">
        <div className="orc-colophon">
          <div className="orc-ribbon">
            <TrackMark />
            <span>Overpass Run Club</span>
          </div>
          <div className="orc-directory">
            <nav aria-label="Club pages">
              {template.navigation.map(({ label, path }) => (
                <Link key={path} href={href(path)} aria-current={current(path)}>
                  {label}
                </Link>
              ))}
            </nav>
            <div>
              <strong>River runs</strong>
              <p>Tuesday 18:30 / Sunday 08:00</p>
              <p>Yellow bench, Pier Four</p>
            </div>
            <div>
              <strong>Track night</strong>
              <p>Thursday 19:00</p>
              <p>Pool gate, West Oval</p>
            </div>
            <div>
              <strong>Club desk</strong>
              <p>hello@overpass.example</p>
              <p>Eastmere / Since 2018</p>
            </div>
          </div>
          <p className="orc-note">
            Overpass is a fictional run club. The routes, meeting points and people are
            illustrative.
          </p>
        </div>
      </footer>
    </div>
  )
}
