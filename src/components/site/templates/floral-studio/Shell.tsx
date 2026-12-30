import localFont from 'next/font/local'
import Link from '@/i18n/Link'
import { veloursSeasons } from '@/lib/templates/floral-studio'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplateShellProps } from '../shells'
import { Album } from './Album'
import './theme.css'

const romana = localFont({
  src: './italiana.woff2',
  variable: '--velours-serif',
  weight: '400',
  display: 'swap',
  preload: false,
})
const script = localFont({
  src: './italianno.woff2',
  variable: '--velours-script',
  weight: '400',
  display: 'swap',
  preload: false,
})

function Rosette() {
  return (
    <svg
      viewBox="0 0 64 68"
      width="46"
      height="46"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          transform={'rotate(' + i * 45 + ' 32 34)'}
          d="M32 34C28 26 14 10 27 6c3 0 4-5 7-3 2 3 9 2 8 9-1 10-20 16-10 22Z"
        />
      ))}
      <circle cx="32" cy="34" r="5" />
    </svg>
  )
}

export function FloralStudioShell({ activePath, children, template }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const links = template.navigation.map(({ path, label }) => (
    <Link key={path} href={href(path)} aria-current={activePath === path ? 'page' : undefined}>
      {label}
    </Link>
  ))
  return (
    <div
      data-template-theme="floral-studio"
      data-velours-page={activePath || 'album'}
      className={romana.variable + ' ' + script.variable}
    >
      <header>
        <Link className="velours-mark" href={href('')} aria-label="Velours home">
          <Rosette />
          Velours
        </Link>
        <nav aria-label="Velours pages">{links}</nav>
        <Link className="velours-visit" href={href('visit')}>
          Paris XI <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <main>
        {!activePath && (
          <Album
            plates={veloursSeasons.map((plate) => ({
              ...plate,
              alt: template.assets.find((asset) =>
                asset.path.endsWith('/' + plate.image + '.webp'),
              )!.alt,
            }))}
          />
        )}
        {children}
      </main>
      <footer>
        <div>
          <Link className="velours-mark" href={href('')} aria-label="Velours home">
            <Rosette />
            Velours
          </Link>
          <nav aria-label="Velours footer">{links}</nav>
          <address>
            8 passage du Ruban, Paris XI
            <br />
            bonjour@velours.example
          </address>
        </div>
        <p>
          Velours is a fictional florist. The address, commissions and opening hours are
          illustrative.
        </p>
      </footer>
    </div>
  )
}
