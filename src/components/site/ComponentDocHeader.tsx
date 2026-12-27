import Link from '@/i18n/Link'
import { useTranslations } from 'next-intl'

import { MarkdownCopyButton, ViewOptionsPopover } from 'fumadocs-ui/layouts/docs/page'
import { ArrowLeft, ArrowRight } from 'lucide-react'

/* The header of a component reference page (src/app/[locale]/docs/[[...slug]]/page.tsx
 * renders it for /docs/components/*): the title, one sentence, and one quiet meta
 * line. The arrows walk the catalog in order. The <h1> stays the page title — the e2e
 * component-page loop asserts H1 === component.title — and the install kind
 * is its own element, which the e2e reads by exact text. The
 * family is not repeated here: the sidebar already groups by it. */

type ComponentNav = { href: string; title: string }

export type ComponentDocMeta = {
  /* "Page block", "Post component" or "Post editor block". */
  kind: string
  /* The install target, e.g. payload-website-starter. */
  target: string
  version: string
}

const control = 'inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-muted/80'

function NavArrow({
  component,
  direction,
}: {
  component?: ComponentNav
  direction: 'next' | 'prev'
}) {
  const t = useTranslations('Docs')
  const Icon = direction === 'prev' ? ArrowLeft : ArrowRight

  if (!component) {
    return (
      <span aria-hidden="true" className={`${control} text-muted-foreground/40`}>
        <Icon className="size-4" />
      </span>
    )
  }

  return (
    <Link
      href={component.href}
      title={component.title}
      aria-label={t(direction === 'prev' ? 'previousComponent' : 'nextComponent', {
        title: component.title,
      })}
      className={`${control} text-foreground transition-colors hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`}
    >
      <Icon className="size-4" aria-hidden="true" />
    </Link>
  )
}

export function ComponentDocHeader({
  description,
  githubUrl,
  markdownUrl,
  meta,
  next,
  prev,
  title,
}: {
  description?: string
  githubUrl: string
  markdownUrl: string
  meta?: ComponentDocMeta
  next?: ComponentNav
  prev?: ComponentNav
  title: string
}) {
  return (
    <div className="docs-intro">
      <h1 className="text-3xl font-semibold tracking-snug text-foreground">{title}</h1>
      <div className="flex gap-1.5">
        <NavArrow direction="prev" component={prev} />
        <NavArrow direction="next" component={next} />
      </div>
      {description ? (
        <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      {meta ? (
        <p className="flex flex-wrap items-baseline gap-x-1.5 text-xs leading-5 text-muted-foreground">
          <span className="font-mono">v{meta.version}</span>
          <span aria-hidden="true">·</span>
          <span>{meta.kind}</span>
          <span className="flex basis-full items-baseline gap-1.5 wrap-anywhere font-mono @xs:basis-auto">
            <span aria-hidden="true" className="hidden @xs:inline">
              ·
            </span>
            {meta.target}
          </span>
        </p>
      ) : null}
      <div className="docs-actions">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={githubUrl} />
      </div>
    </div>
  )
}
