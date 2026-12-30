import localFont from 'next/font/local'
import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplateShellProps } from '../shells'
import { Configurator } from './Configurator'
import './theme.css'

const baskervville = localFont({
  src: './baskervville.woff2',
  variable: '--verrin-serif',
  weight: '400',
  display: 'swap',
  preload: false,
})
function Sign() {
  return (
    <>
      <svg viewBox="0 0 26 22" width="25" height="22" aria-hidden="true" fill="currentColor">
        <path d="M0 1H7L13 15L19 1H26L13 21ZM10 1H16L13 9Z" />
      </svg>
      Verrin
    </>
  )
}
export function WatchAtelierShell({ activePath, children, template }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const links = template.navigation.map(({ path, label }) => (
    <Link key={path} href={href(path)} aria-current={path === activePath ? 'page' : undefined}>
      {label}
    </Link>
  ))
  return (
    <div
      data-template-theme="watch-atelier"
      data-verrin-page={activePath || 'home'}
      className={baskervville.variable}
    >
      <header>
        <Link href={href('')} className="verrin-sign" aria-label="Verrin home">
          <Sign />
        </Link>
        <nav aria-label="Verrin pages">{links}</nav>
        <Link className="verrin-address" href={href('workshop')}>
          Jura, Switzerland <span aria-hidden="true"> ↗</span>
        </Link>
      </header>
      <main>
        {!activePath && <Configurator />}
        {children}
      </main>
      <footer>
        <div>
          <Link href={href('')} className="verrin-sign" aria-label="Verrin home">
            <Sign />
          </Link>
          <nav aria-label="Verrin footer">{links}</nav>
        </div>
        <p>
          Verrin is a fictional watchmaker. Specifications and service arrangements are
          illustrative.
        </p>
      </footer>
    </div>
  )
}
