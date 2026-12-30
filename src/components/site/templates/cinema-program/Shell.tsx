import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'

import type { TemplateShellProps } from '../shells'

import { anton } from '../shared/anton'
import { Showtimes } from './Showtimes'

import './theme.css'

/** A projection lens with a kestrel's wings. */
function Wordmark() {
  return (
    <span className="kc-wordmark">
      <svg aria-hidden="true" viewBox="0 0 96 52" fill="currentColor">
        <path d="M0 2Q21 2 48 11Q75 2 96 2L91 12Q70 13 48 22Q26 13 5 12Z" />
        <path d="M8 16Q27 17 48 25Q69 17 88 16L82 26Q62 27 48 36Q34 27 14 26Z" />
        <path d="M17 30Q36 31 48 39Q60 31 79 30L70 40Q60 41 48 51Q36 41 26 40Z" />
        <path d="M15 24Q48 -12 81 24Q48 60 15 24" fill="var(--kc-surface)" />
        <path
          d="M15 24Q48 -12 81 24Q48 60 15 24Z"
          stroke="currentColor"
          strokeWidth="4"
          fill="none"
        />
        <circle cx="48" cy="24" r="13" />
        <circle cx="53" cy="19" r="4" fill="var(--kc-surface)" />
      </svg>
      The Kestrel
    </span>
  )
}

export function CinemaProgramShell({ activePath, children, template }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const links = template.navigation.map(({ label, path }) => (
    <Link
      key={path}
      href={href(path)}
      className={path === 'club' ? 'kc-club' : 'kc-link'}
      aria-current={path === activePath ? 'page' : undefined}
    >
      {label}
      {path === 'club' && <span aria-hidden="true">↗</span>}
    </Link>
  ))
  return (
    <div data-template-theme="cinema-program" className={anton.variable}>
      <header className="kc-header">
        <nav aria-label="The Kestrel" className="kc-wrap kc-nav">
          <Link className="kc-home" href={href('')} aria-label="The Kestrel home">
            <Wordmark />
          </Link>
          {links}
        </nav>
      </header>
      <main>
        {activePath === '' && <Showtimes />}
        {children}
      </main>
      <footer className="kc-footer">
        <div className="kc-wrap">
          <Wordmark />
          <nav aria-label="Cinema pages">{links}</nav>
          <address>
            14 Chapel Lane, Mereford
            <br />
            access@kestrel.example
          </address>
          <p>
            The Kestrel is a fictional cinema. The films, places and screenings are illustrative.
          </p>
        </div>
      </footer>
    </div>
  )
}
