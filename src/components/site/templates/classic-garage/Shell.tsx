import localFont from 'next/font/local'
import Link from '@/i18n/Link'
import { garageCars } from '@/lib/templates/classic-garage'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplateShellProps } from '../shells'

import { Showroom } from './Showroom'
import './theme.css'

const lettering = localFont({
  src: './racing-sans-one-latin-400-normal.woff2',
  variable: '--rg-racing',
  weight: '400',
  preload: false,
  display: 'swap',
})

function Registro() {
  return (
    <span className="rg-mark">
      <svg width="55" height="34" aria-hidden="true" viewBox="0 0 55 34" fill="currentColor">
        <path d="M1 31 14 3h5L6 31zM9 31 22 3h5L14 31zM17 31 30 3h17q10 0 5 10-3 7-11 7l6 11H36l-6-13 3-5h8l1.7-3H36l-10 21z" />
      </svg>
      Registro
    </span>
  )
}

export function ClassicGarageShell({ activePath, children, template }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const links = template.navigation.map(({ label, path }) => (
    <Link key={path} href={href(path)} aria-current={path === activePath ? 'page' : undefined}>
      {label}
    </Link>
  ))
  const plates = garageCars.map((car, i) => {
    const photo = template.assets.find((asset) => asset.path.endsWith('/' + car.path + '.webp'))!
    return {
      ...car,
      href: href(car.path),
      photo: photo.path,
      width: photo.width,
      height: photo.height,
      alt: photo.alt,
      thumbnail: '/templates/classic-garage/' + ['alloy', 'spokes', 'bonnet'][i] + '.webp',
    }
  })
  return (
    <div
      data-template-theme="classic-garage"
      data-registro={activePath || 'home'}
      className={lettering.variable}
    >
      <header className="rg-header">
        <Link href={href('')} aria-label="Registro home">
          <Registro />
        </Link>
        <nav aria-label="Registro">{links}</nav>
      </header>
      <main>
        {activePath === '' && <Showroom cars={plates} paths={garageCars.map((car) => car.path)} />}
        {children}
      </main>
      <footer className="rg-footer">
        <Link href={href('')}>
          <Registro />
        </Link>
        <nav aria-label="Model archive">{links}</nav>
        <p>
          Registro is a fictional independent archive. The cars pictured are examples of each model
          and are not for sale.
        </p>
      </footer>
    </div>
  )
}
