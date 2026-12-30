import localFont from 'next/font/local'
import Link from '@/i18n/Link'

import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplateShellProps } from '../shells'
import { Breakfast } from './Breakfast'
import { ShelfFilter } from './ShelfFilter'
import './theme.css'

const fraunces = localFont({
  src: './fraunces-latin.woff2',
  display: 'swap',
  preload: false,
  weight: '100 900',
  variable: '--font-pipkin',
})

/** The little slip stamp on the foot of every Pipkin piece. */
function CupStamp() {
  return (
    <svg
      className="pipkin-cup"
      aria-hidden="true"
      viewBox="0 0 64 56"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 19q20 4 44-1l-2 14c-2 12-9 16-20 16S9 44 7 33Z" />
      <path d="M49 22c17-6 13 15-3 13M4 50q22 6 46 0M17 12q5-3 1-8M28 12q5-3 1-8M38 11q5-3 1-8" />
      <path d="M17 30v1m16-1v1m-13 6q5 5 11-.5" />
    </svg>
  )
}

export function CeramicsShopShell({ activePath, children, template }: TemplateShellProps) {
  const link = (path: string) => templatePreviewHref(template.slug, path)
  const shelf = template.pages
    .find((page) => page.path === '')
    ?.sections.find((section) => section.id === 'shelf')
  return (
    <div
      data-template-theme="ceramics-shop"
      data-pipkin-page={activePath || 'shop'}
      className={fraunces.variable}
    >
      <header>
        <Link aria-label="Pipkin home" className="pipkin-sign" href={link('')}>
          <CupStamp />
          Pipkin
        </Link>
        <nav aria-label="Pipkin pages">
          {template.navigation.map(({ label, path }) => (
            <Link
              key={path}
              href={link(path)}
              aria-current={path === activePath ? 'page' : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link className="pipkin-hours" href={link('visit')}>
          <span>Rye, East Sussex</span>
          <span>Thu – Sun, 10 to 5 ↗</span>
        </Link>
      </header>
      <main>
        {activePath === '' && shelf?.componentSlug === 'feature-cards-media' && (
          <>
            <Breakfast />
            <ShelfFilter items={shelf.content.items} />
          </>
        )}
        {children}
      </main>
      <footer>
        <div className="pipkin-bottom">
          <Link className="pipkin-sign" aria-label="Pipkin home" href={link('')}>
            <CupStamp />
            Pipkin
          </Link>
          <nav aria-label="Pipkin footer">
            {template.navigation.map(({ path, label }) => (
              <Link
                key={path}
                href={link(path)}
                aria-current={path === activePath ? 'page' : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
          <address>
            6 Bramble Yard, Rye
            <br />
            Thursday to Sunday, 10 to 5<br />
            hello@pipkin.example
          </address>
        </div>
        <p>Pipkin is a fictional pottery. The studio visits and workshop dates are illustrative.</p>
      </footer>
    </div>
  )
}
