import localFont from 'next/font/local'
import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'

import type { TemplateShellProps } from '../shells'
import { Typesetter } from './Typesetter'

import './theme.css'

const unbounded = localFont({
  src: './unbounded-latin.woff2',
  weight: '200 900',
  variable: '--font-unbounded',
  preload: false,
  display: 'swap',
})

function PrinterMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" fill="currentColor">
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path
          key={angle}
          transform={'rotate(' + angle + ' 32 32)'}
          d="M32 32 19 3Q27 -1 38 1L36 20Z"
        />
      ))}
    </svg>
  )
}

export function TypeFoundryShell({ activePath, children, template }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const pages = template.navigation.map(({ label, path }) => (
    <Link key={path} aria-current={activePath === path ? 'page' : undefined} href={href(path)}>
      {label}
    </Link>
  ))
  return (
    <div className={unbounded.variable} data-template-theme="type-foundry">
      <header className="sb-header">
        <Link aria-label="Sorts Bureau home" className="sb-mark" href={href('')}>
          <PrinterMark />
          Sorts Bureau
        </Link>
        <nav aria-label="Sorts Bureau">{pages}</nav>
      </header>
      <main>
        {activePath === '' && <Typesetter />}
        {children}
      </main>
      <footer className="sb-footer">
        <div className="sb-stamp">
          <PrinterMark />
          Sorts Bureau
        </div>
        <nav aria-label="Specimen directory">{pages}</nav>
        <div className="sb-credits">
          <p>Sorts Bureau is a fictional type studio.</p>
          <p>Unbounded © 2022 The Unbounded Project Authors.</p>
          <a href="/templates/type-foundry/Unbounded-OFL.txt">
            Read the SIL Open Font License<span aria-hidden="true"> ↗</span>
          </a>
        </div>
      </footer>
    </div>
  )
}
