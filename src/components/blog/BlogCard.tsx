import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import { ArrowRight } from 'lucide-react'

import Link from '@/i18n/Link'
import { localeDetails, normalizeSiteLocale } from '@/i18n/config'
import type { BlogPage } from '@/lib/blog'
import { blogImageSrc } from './blogImageSrc'

type BlogCardVariant = 'featured' | 'highlight' | 'row' | 'related'

type BlogCardProps = {
  page: BlogPage
  variant: BlogCardVariant
}

const coverSizes: Record<BlogCardVariant, string> = {
  featured: '(min-width: 1280px) 686px, (min-width: 1024px) 55vw, calc(100vw - 2.5rem)',
  highlight:
    '(min-width: 1280px) 588px, (min-width: 640px) calc(50vw - 3rem), calc(100vw - 2.5rem)',
  row: '(min-width: 768px) 184px, (min-width: 640px) 160px, 108px',
  related: '(min-width: 1088px) 324px, (min-width: 768px) 30vw, calc(100vw - 2.5rem)',
}

function formatDate(date: Date | string, locale: string) {
  return new Date(date).toLocaleDateString(localeDetails[normalizeSiteLocale(locale)].htmlLang, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export async function BlogCard({ page, variant }: BlogCardProps) {
  const [locale, t, coverSrc] = await Promise.all([
    getLocale(),
    getTranslations('Blog'),
    blogImageSrc(page.data.cover.src),
  ])
  const Heading = variant === 'related' ? 'h3' : 'h2'
  const dateTime = new Date(page.data.date).toISOString()
  const formattedDate = formatDate(page.data.date, locale)
  const seriesLabel = t(`series.${page.data.series}`)
  const featured = variant === 'featured'
  const cover = (
    <div className="relative aspect-[40/21] w-full overflow-hidden rounded-xl bg-muted">
      <Image
        alt=""
        className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.015]"
        fetchPriority={featured ? 'high' : undefined}
        fill
        loading={variant === 'highlight' ? 'eager' : undefined}
        preload={featured}
        sizes={coverSizes[variant]}
        src={coverSrc}
      />
    </div>
  )
  const meta = (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
      <span className="font-medium text-brand-600">{seriesLabel}</span>
      <span aria-hidden="true">·</span>
      <time className="tabular-nums" dateTime={dateTime}>
        {formattedDate}
      </time>
    </div>
  )

  if (variant === 'featured') {
    return (
      <Link
        href={page.url}
        data-blog-card
        data-blog-series={page.data.series}
        className="group grid min-w-0 grid-cols-1 items-center gap-6 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:gap-8 lg:grid-cols-[minmax(0,1.42fr)_minmax(19rem,1fr)] lg:gap-12"
      >
        {cover}
        <div className="flex min-w-0 flex-col">
          {meta}
          <Heading className="mt-3 text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-foreground transition-colors group-hover:text-brand-600 sm:text-[2.25rem] lg:text-[2.5rem]">
            {page.data.title}
          </Heading>

          {page.data.description ? (
            <p className="mt-4 text-pretty text-base leading-[1.65] text-muted-foreground lg:text-[1.0625rem]">
              {page.data.description}
            </p>
          ) : null}

          <div className="mt-6 flex items-center gap-2 text-sm font-medium text-foreground">
            <span>{t('keepReading')}</span>
            <ArrowRight
              className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1 group-hover:text-brand-600 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </div>
        </div>
      </Link>
    )
  }

  if (variant === 'row') {
    return (
      <Link
        href={page.url}
        data-blog-card
        data-blog-series={page.data.series}
        className="group grid min-w-0 grid-cols-[6.75rem_minmax(0,1fr)] items-start gap-x-4 border-b border-border py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center sm:gap-x-6 sm:py-6 md:grid-cols-[11.5rem_minmax(0,1fr)_6.75rem] md:gap-x-8"
      >
        {cover}
        <div className="min-w-0">
          <div className="md:hidden">{meta}</div>
          <p className="hidden text-xs font-medium text-brand-600 md:block">{seriesLabel}</p>

          <Heading className="mt-1 text-balance text-[0.98rem] font-semibold leading-[1.3] tracking-[-0.015em] text-foreground transition-colors group-hover:text-brand-600 sm:text-[1.08rem] md:mt-1.5">
            {page.data.title}
          </Heading>

          {page.data.description ? (
            <p className="mt-1.5 hidden text-pretty text-sm leading-[1.55] text-muted-foreground sm:block">
              {page.data.description}
            </p>
          ) : null}
        </div>

        <time
          className="hidden text-end text-sm tabular-nums text-muted-foreground md:block"
          dateTime={dateTime}
        >
          {formattedDate}
        </time>
      </Link>
    )
  }

  const isHighlight = variant === 'highlight'

  return (
    <Link
      href={page.url}
      data-blog-card
      data-blog-series={page.data.series}
      className="group flex min-w-0 flex-col rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      {cover}
      <div className="mt-4 flex flex-1 flex-col">
        {meta}
        <Heading
          className={
            isHighlight
              ? 'mt-2.5 text-balance text-xl font-semibold leading-[1.2] tracking-[-0.02em] text-foreground transition-colors group-hover:text-brand-600 sm:text-[1.375rem]'
              : 'mt-2 text-balance text-[1.0625rem] font-semibold leading-[1.28] tracking-[-0.015em] text-foreground transition-colors group-hover:text-brand-600'
          }
        >
          {page.data.title}
        </Heading>

        {page.data.description ? (
          <p
            className={
              isHighlight
                ? 'mt-2.5 text-pretty text-[0.9375rem] leading-[1.6] text-muted-foreground'
                : 'mt-2 text-pretty text-sm leading-[1.55] text-muted-foreground'
            }
          >
            {page.data.description}
          </p>
        ) : null}
      </div>
    </Link>
  )
}
