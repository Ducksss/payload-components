import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'

import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplateShellProps } from '../shells'
import { Waterfall } from './Waterfall'
import './theme.css'

function OffspanMark() {
  return (
    <svg width="34" height="29" aria-hidden="true" viewBox="0 0 34 29" fill="currentColor">
      <path d="M8 1h25v6H8zM1 11h25v6H1zm7 10h18v6H8z" />
    </svg>
  )
}

export function DeveloperToolsShell({ activePath, template, children }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const active = (path: string) => (activePath === path ? 'page' : undefined)
  const instrument = activePath === '' || activePath === 'lab'
  const page = template.pages.find((entry) => entry.path === activePath)
  return (
    <div data-template-theme="developer-tools" data-offspan-page={activePath || 'home'}>
      <header>
        <nav className="os-mast" aria-label="Offspan">
          <Link
            href={href('')}
            aria-label="Offspan overview"
            aria-current={active('')}
            className="os-brand"
          >
            <OffspanMark />
            Offspan
          </Link>
          {template.navigation
            .filter((item) => item.path)
            .map((item) => (
              <Link
                key={item.path}
                href={href(item.path)}
                className={item.path === 'lab' ? 'os-lab-link' : 'os-page'}
                aria-current={active(item.path)}
              >
                {item.label}
                {item.path === 'lab' && <ArrowUpRight size={17} aria-hidden="true" />}
              </Link>
            ))}
        </nav>
      </header>
      <main
        className={instrument ? 'os-demo' : undefined}
        style={
          instrument ? ({ '--os-sections': page?.sections.length } as CSSProperties) : undefined
        }
      >
        {children}
        {activePath === '' && (
          <div className="os-links">
            <Link href={href('lab')}>
              Explore the trace <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href={href('case-study')}>Read the case study</Link>
          </div>
        )}
        {instrument && <Waterfall key={activePath} expanded={activePath === 'lab'} />}
      </main>
      <footer>
        <div className="os-end">
          <Link href={href('')} className="os-brand">
            <OffspanMark />
            Offspan
          </Link>
          <nav aria-label="Offspan footer">
            {template.navigation.map((item) => (
              <Link key={item.path} href={href(item.path)} aria-current={active(item.path)}>
                {item.label}
              </Link>
            ))}
          </nav>
          <span>Fictional product · Local sample data</span>
        </div>
      </footer>
    </div>
  )
}
