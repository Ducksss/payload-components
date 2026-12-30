import { ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'

import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplateShellProps } from '../shells'
import { Worlds } from './Worlds'
import './theme.css'

export function PlanetariumShowShell({ activePath, template, children }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const index = template.pages.findIndex((page) => page.path === activePath)
  const next = template.navigation[(index + 1) % template.navigation.length]
  return (
    <div data-template-theme="planetarium-show" data-vesper={activePath || 'show'}>
      <header>
        <nav aria-label="Vesper Planetarium">
          <Link href={href('')} className="vp-brand">
            <svg
              aria-hidden="true"
              viewBox="0 0 50 50"
              width="46"
              height="46"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="25" cy="25" r="16" />
              <ellipse cx="25" cy="25" rx="26" ry="7" transform="rotate(-35 25 25)" />
              <path
                fill="currentColor"
                stroke="none"
                d="M34 0q0 11-9 11 9 0 9 11 0-11 9-11-9 0-9-11"
              />
            </svg>
            <span>
              Vesper <small>Planetarium</small>
            </span>
          </Link>
          {template.navigation.map(({ path, label }) => (
            <Link
              key={path}
              aria-current={path === activePath ? 'page' : undefined}
              href={href(path)}
            >
              {label}
              {path === 'visit' && <ArrowUpRight size={17} aria-hidden="true" />}
            </Link>
          ))}
        </nav>
      </header>
      <main style={{ '--vp-count': template.pages[index].sections.length } as CSSProperties}>
        {children}
        <div className="vp-sky" aria-hidden="true">
          <div className="vp-orbit" />
          <div className="vp-world" />
        </div>
        {!activePath && <Worlds slug={template.slug} />}
      </main>
      <footer>
        <div>
          <span>Vesper Planetarium</span>
          <Link href={href(next.path)}>
            {next.label} <ArrowUpRight size={22} aria-hidden="true" />
          </Link>
        </div>
        <p>Fictional venue and programme. Imagery courtesy of NASA and its mission partners.</p>
        <details>
          <summary>Image credits</summary>
          <ul>
            {template.assets.map((a) => (
              <li key={a.path}>{a.provenance}</li>
            ))}
          </ul>
        </details>
      </footer>
    </div>
  )
}
