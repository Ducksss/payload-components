import Link from '@/i18n/Link'
import { useTranslations } from 'next-intl'

import { ArrowRight } from 'lucide-react'

import { getCuratedPage } from '@/lib/templates/curated'
import type { TemplateShowcase } from '@/lib/templates/types'

import { TemplateCardPoster } from '@/components/site/templates/TemplateCardPoster'
import { TemplateTrackedLink } from '@/components/site/templates/TemplateTrackedLink'
import {
  templateDetailHref,
  templatePosterSrc,
  templatePreviewHref,
  uniqueTemplateBlockSlugs,
} from '@/lib/templates/registry'

/* Posters are captured by tools/templates/capture.ts at a 1280x800 viewport
 * (@2x). Declaring the logical size keeps next/image's aspect ratio exact for
 * both the committed captures and the interim placeholders. */
export const TEMPLATE_POSTER_WIDTH = 1280
export const TEMPLATE_POSTER_HEIGHT = 800

/* One editorial gallery card: poster-led, with the concept status impossible
 * to miss and exactly two actions — explore the indexable detail page, or open
 * the raw full preview. No install command, no price, no capture.
 *
 * Stays a SERVER component (it reads the registry); the poster's springed
 * hover lift is isolated in the TemplateCardPoster client island, and the
 * entrance/filter choreography belongs to TemplateGalleryFilter. */
export function TemplateCard({
  priority = false,
  template,
}: {
  priority?: boolean
  template: TemplateShowcase
}) {
  const t = useTranslations('Templates')
  const detailHref = templateDetailHref(template.slug)
  const curatedPages = template.pages.filter((page) => getCuratedPage(template, page)).length
  const blockCount = uniqueTemplateBlockSlugs(template).length

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-card shadow-card transition-shadow duration-300 hover:shadow-frame">
      <TemplateCardPoster
        alt={t('posterAlt', { title: template.title })}
        height={TEMPLATE_POSTER_HEIGHT}
        href={detailHref}
        label={t('posterLabel', { title: template.title })}
        priority={priority}
        sizes="(min-width: 80rem) 27rem, (min-width: 48rem) 46vw, 100vw"
        src={templatePosterSrc(template.slug)}
        width={TEMPLATE_POSTER_WIDTH}
      />

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-eyebrow text-brand">
            {t(`categories.${template.category}`)}
          </span>
          <span aria-hidden="true" className="hidden h-3 w-px bg-border sm:inline-block" />
          <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-eyebrow text-muted-foreground">
            {t('status')}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <h2 className="text-xl font-semibold leading-snug tracking-heading text-foreground">
            {template.title}
          </h2>
          <p className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span>{t('counts', { blocks: blockCount, pages: template.pages.length })}</span>
            <span className="font-medium text-foreground">
              {t('curatedCount', { count: curatedPages })}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            href={detailHref}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {t('explore')}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <TemplateTrackedLink
            event="template_preview_open"
            href={templatePreviewHref(template.slug)}
            properties={{
              page: '',
              revision: template.revision,
              source: 'gallery',
              template: template.slug,
            }}
            className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {t('openPreview')}
          </TemplateTrackedLink>
        </div>
        <details className="text-sm text-muted-foreground">
          <summary className="min-h-7 cursor-pointer text-xs font-medium leading-7 focus-visible:outline-ring">
            {t('visualTone')} · {template.visualTone.join(', ')}
          </summary>
          <p className="mt-1 text-pretty leading-6">{template.summary}</p>
        </details>
      </div>
    </article>
  )
}
