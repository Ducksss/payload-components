import localFont from 'next/font/local'

import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'

import type { TemplateShellProps } from '../shells'
import { HouseNavigation } from './HouseNavigation'

import './theme.css'

const cormorant = localFont({
  src: './cormorant-latin.woff2',
  weight: '500',
  variable: '--font-noria',
  preload: false,
  display: 'swap',
})

function Sun() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 56"
      width="64"
      height="50"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
    >
      <path d="M19 35a17 17 0 0 1 34 0M2 36h68M8 42q7-4 14 0t14 0t14 0t14 0M14 48q7-4 14 0t14 0t14 0M23 53q6-3 12 0t12 0" />
      {Array.from({ length: 15 }, (_, index) => (
        <path
          key={index}
          transform={`rotate(${(index - 7) * 11.5} 36 35)`}
          d={index % 2 ? 'M36 13V2' : 'M36 13V7'}
        />
      ))}
    </svg>
  )
}

export function HotelRetreatShell({ activePath, children, template }: TemplateShellProps) {
  const home = templatePreviewHref(template.slug)
  const links = template.navigation.map(({ label, path }) => ({
    href: templatePreviewHref(template.slug, path),
    label,
    active: path === activePath,
  }))
  return (
    <div data-template-theme="hotel-retreat" className={cormorant.variable}>
      <header className="noria-masthead">
        <Link className="noria-mark" href={home} aria-label="Casa Nòria home">
          <Sun />
          <span>Casa Nòria</span>
        </Link>
        <HouseNavigation key={activePath} links={links} />
      </header>

      <main>{children}</main>

      <footer className="noria-footer">
        <div className="noria-directory">
          <div>
            <Sun />
            <p>Casa Nòria</p>
            <address>
              Port de Sóller, Mallorca
              <br />
              stay@casanoria.example
            </address>
          </div>
          <div>
            <h2>At the house</h2>
            <p>
              Late March to October
              <br />
              Front desk 08.00 – 21.00
            </p>
            <p>
              Arrivals from 15.00
              <br />
              Departures by 11.00
            </p>
          </div>
          <nav aria-label="Casa Nòria footer">
            {links.map(({ href, label, active }) => (
              <Link href={href} key={href} aria-current={active ? 'page' : undefined}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="noria-colophon">
          Casa Nòria is a fictional hotel. This concept preview uses open-source Payload blocks.
        </p>
      </footer>
    </div>
  )
}
