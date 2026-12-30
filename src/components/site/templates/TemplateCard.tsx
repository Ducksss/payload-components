import Link from '@/i18n/Link'
import { useTranslations } from 'next-intl'

import { ArrowUpRight, ChevronDown } from 'lucide-react'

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

  // The fictional site's document title starts with its masthead name.
  const brand = template.pages[0].title.split(' — ')[0]

  return (
    <article className="min-w-0">
      <TemplateCardPoster
        alt={t('posterAlt', { title: template.title })}
        height={TEMPLATE_POSTER_HEIGHT}
        href={detailHref}
        label={t('posterLabel', { title: template.title })}
        priority={priority}
        sizes="(min-width: 80rem) 27rem, (min-width: 48rem) 46vw, 100vw"
        src={`${templatePosterSrc(template.slug)}?v=${template.revision}`}
        width={TEMPLATE_POSTER_WIDTH}
      />

      <div className="mt-2 flex items-baseline justify-between gap-3">
        <h2 className="min-w-0 text-lg font-semibold leading-6 tracking-heading">
          <Link
            href={detailHref}
            className="py-1 underline-offset-4 hover:underline focus-visible:outline-ring"
          >
            {brand}
          </Link>
        </h2>
        <TemplateTrackedLink
          event="template_preview_open"
          href={templatePreviewHref(template.slug)}
          properties={{
            page: '',
            revision: template.revision,
            source: 'gallery',
            template: template.slug,
          }}
          className="group inline-flex min-h-8 shrink-0 items-center gap-1 text-[13px] font-medium text-brand underline-offset-4 hover:underline focus-visible:outline-ring"
        >
          {t('status')}
          <span className="sr-only"> — {brand}</span>
          <ArrowUpRight
            className="size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </TemplateTrackedLink>
      </div>
      <details className="group/details text-[13px] text-muted-foreground">
        <summary className="flex min-h-7 w-fit cursor-pointer list-none flex-wrap items-center gap-x-1.5 leading-5 hover:text-foreground focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          {template.title} <span aria-hidden="true">·</span>{' '}
          {t('counts', { blocks: blockCount, pages: template.pages.length })}
          <ChevronDown aria-hidden="true" className="size-3.5 group-open/details:rotate-180" />
        </summary>
        <p className="mt-2 text-pretty leading-5">{template.summary}</p>
        <p className="mt-1">
          {t('visualTone')} · {template.visualTone.join(', ')}
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-medium text-foreground">
          {t('curatedCount', { count: curatedPages })}
          <Link
            href={detailHref}
            className="inline-flex min-h-9 items-center rounded-md border border-border px-3 transition-colors hover:bg-secondary focus-visible:outline-ring"
          >
            {t('explore')}
            <span className="sr-only"> — {brand}</span>
          </Link>
        </div>
      </details>
    </article>
  )
}
