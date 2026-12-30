import localFont from 'next/font/local'
import Image from 'next/image'

import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'

import type { TemplateShellProps } from '../shells'
import { ConeMixer } from './ConeMixer'
import './theme.css'

const titan = localFont({
  src: './titan-one.woff2',
  weight: '400',
  variable: '--font-doppio',
  preload: false,
  display: 'swap',
})
const pacifico = localFont({
  src: './pacifico.woff2',
  weight: '400',
  variable: '--font-doppio-script',
  preload: false,
  display: 'swap',
})

function Wordmark({ home }: { home: string }) {
  return (
    <Link className="doppio-script" href={home} aria-label="Doppio home">
      Doppio
      <svg aria-hidden="true" viewBox="0 0 180 32" fill="currentColor">
        <path d="M9 22Q90 -8 171 9Q177 13 169 15Q94 3 15 26Q0 30 9 22Z" />
        <path d="M133 20Q153 12 172 20Q175 23 169 24Q151 20 134 24Q128 24 133 20Z" />
      </svg>
    </Link>
  )
}

function Cherries() {
  return (
    <svg
      className="doppio-cherries"
      viewBox="0 0 137 108"
      stroke="currentColor"
      strokeWidth="3.25"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
      aria-hidden="true"
    >
      <path d="M30 54Q71 37 75 9Q68 35 97 60" />
      <path d="M74 16Q95 -1 123 18Q96 33 74 16Z" fill="#9de0ba" />
      <path d="M32 53C12 37 -6 72 17 88C50 111 76 55 48 50Q40 48 32 53Z" fill="#ff505d" />
      <path d="M98 62C79 48 52 79 82 99C115 120 145 64 116 58Q108 57 98 62Z" fill="#ff505d" />
      <path d="M18 64q1-5 5-5m54 19q0-6 7-9" stroke="#fff6d8" />
      <path d="M32 75q5 7 10-1m-13-7v1m15-2v1m46 19q5 6 10-1m-13-7v1m15-2v1" />
    </svg>
  )
}

const fronts: Record<string, { image: string; next: string; cta: string }> = {
  '': { image: 'double', next: '', cta: 'Build a cone' },
  flavours: { image: 'berries', next: '', cta: 'Build a cone' },
  kitchen: { image: 'trays', next: 'flavours', cta: 'See the flavours' },
  parties: { image: 'parties', next: 'visit', cta: 'Find the parlour' },
  visit: { image: 'parlour', next: 'flavours', cta: 'See the flavours' },
}

export function GelatoShopShell({ activePath, children, template }: TemplateShellProps) {
  const home = templatePreviewHref(template.slug)
  const links = template.navigation.map(({ label, path }) => (
    <Link
      key={path}
      href={templatePreviewHref(template.slug, path)}
      aria-current={path === activePath ? 'page' : undefined}
    >
      {label}
    </Link>
  ))
  const { image, next, cta } = fronts[activePath]
  const cover = template.assets.find((asset) => asset.path.endsWith('/' + image + '.webp'))
  return (
    <div
      className={titan.variable + ' ' + pacifico.variable}
      data-template-theme="gelato-shop"
      data-doppio-page={activePath || 'home'}
    >
      <header className="doppio-mast">
        <nav aria-label="Doppio">
          {links.slice(1, 3)}
          <Wordmark home={home} />
          {links.slice(3)}
        </nav>
      </header>
      <main className="doppio-main">
        <div className="doppio-cover">
          {cover && (
            <Image
              unoptimized
              loading="eager"
              src={cover.path}
              alt={cover.alt}
              height={cover.height}
              width={cover.width}
            />
          )}
          {!activePath && (
            <>
              <Cherries />
              <svg
                className="doppio-sparkles"
                aria-hidden="true"
                viewBox="0 0 500 380"
                fill="#fff9dc"
              >
                <path d="M63 5Q65 52 101 54Q65 59 63 106Q58 59 29 54Q58 51 63 5ZM17 82Q19 103 35 105Q19 107 17 133Q15 107 1 105Q15 104 17 82ZM440 225Q443 272 479 274Q443 279 440 326Q435 279 405 274Q435 271 440 225ZM480 304Q482 325 498 327Q482 329 480 355Q478 329 464 327Q478 326 480 304Z" />
              </svg>
            </>
          )}
        </div>
        {children}
        <div className="doppio-cta">
          <Link href={next ? templatePreviewHref(template.slug, next) : home + '#scoop-mixer'}>
            {cta} <span aria-hidden="true">{activePath ? '↗' : '↓'}</span>
          </Link>
        </div>
        {!activePath && <ConeMixer />}
      </main>
      <footer className="doppio-footer">
        <Wordmark home={home} />
        <address>
          6 Ripple Lane, Brighton
          <br />
          hello@doppio.example
        </address>
        <nav aria-label="Doppio footer">{links}</nav>
        <p>Doppio is a fictional gelateria. This preview uses open-source Payload blocks.</p>
      </footer>
    </div>
  )
}
