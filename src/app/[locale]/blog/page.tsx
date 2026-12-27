import type { Metadata } from 'next'
import Link from '@/i18n/Link'
import { getTranslations } from 'next-intl/server'

import { ArrowRight, Rss } from 'lucide-react'

import { BlogCard } from '@/components/blog/BlogCard'
import { JsonLd } from '@/components/seo/JsonLd'
import { localeDetails, localizeHref } from '@/i18n/config'
import { getPublication, publicationContentAttributes, publicationRobots } from '@/i18n/publication'
import { sortBlogPages } from '@/lib/blog'
import { blogSource } from '@/lib/blog-source'
import { getSiteLocale } from '@/lib/i18n'
import {
  componentEntries,
  feedMetadataAlternates,
  siteOpenGraphDefaults,
  siteShareImage,
} from '@/lib/site'
import { blogNode, breadcrumbNode, graph } from '@/lib/structured-data'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getSiteLocale()
  const publication = getPublication('/blog', locale)
  const t = await getTranslations({ locale: publication.contentLocale, namespace: 'Blog' })

  return {
    title: t('metadataTitle'),
    description: t('metadataDescription'),
    alternates: {
      canonical: publication.canonical,
      languages: publication.alternates,
      ...feedMetadataAlternates,
    },
    openGraph: {
      ...siteOpenGraphDefaults,
      title: t('metadataTitle'),
      description: t('metadataDescription'),
      images: siteShareImage,
      locale: localeDetails[publication.contentLocale].openGraphLocale,
      url: publication.canonical,
      type: 'website',
    },
    robots: publicationRobots(publication),
    twitter: {
      card: 'summary_large_image',
      title: t('metadataTitle'),
      description: t('metadataDescription'),
    },
  }
}

const featuredGuides = [
  {
    href: '/docs/installation',
    labelKey: 'installationLabel',
    titleKey: 'installationTitle',
    descriptionKey: 'installationDescription',
    actionKey: 'installationAction',
  },
  {
    href: '/docs/payload-blocks',
    labelKey: 'wiringLabel',
    titleKey: 'wiringTitle',
    descriptionKey: 'wiringDescription',
    actionKey: 'readGuide',
  },
  {
    href: '/blog/anatomy-of-an-install',
    labelKey: 'troubleshootingLabel',
    titleKey: 'troubleshootingTitle',
    descriptionKey: 'troubleshootingDescription',
    actionKey: 'readGuide',
  },
] as const

export default async function BlogIndex() {
  const locale = await getSiteLocale()
  const publication = getPublication('/blog', locale)
  const t = await getTranslations({ locale: publication.contentLocale, namespace: 'Blog' })
  const commonT = await getTranslations({
    locale: publication.contentLocale,
    namespace: 'Common',
  })
  const posts = sortBlogPages(blogSource.getPages(publication.contentLocale))
  const [leadPost, ...restPosts] = posts
  const highlightPosts = restPosts.slice(0, 2)
  const archivePosts = restPosts.slice(2)

  const blogStructuredData = graph(
    breadcrumbNode([
      { name: commonT('home'), path: localizeHref('/', locale) },
      { name: t('metadataTitle'), path: localizeHref('/blog', locale) },
    ]),
    blogNode({
      description: t('metadataDescription'),
      locale: publication.contentLocale,
      name: t('metadataTitle'),
    }),
  )

  return (
    <main
      {...publicationContentAttributes(publication)}
      id="main"
      className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 md:py-12"
    >
      <JsonLd data={blogStructuredData} />

      <header className="flex items-baseline justify-between gap-5 pb-7 sm:pb-9">
        <div>
          <h1 className="text-4xl font-semibold tracking-display sm:text-5xl">{commonT('blog')}</h1>
          <p className="mt-2 text-pretty text-base text-muted-foreground sm:text-lg">
            {t('eyebrow')}
          </p>
        </div>
        <a
          href="/blog/rss.xml"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-brand-600"
        >
          <Rss aria-hidden="true" className="size-4" />
          {t('rss')}
        </a>
      </header>

      {!leadPost ? (
        <p className="border-t border-border pt-10 text-muted-foreground">{t('empty')}</p>
      ) : (
        <section aria-label={t('notesEyebrow')} className="border-t border-border pt-8 sm:pt-10">
          <BlogCard page={leadPost} variant="featured" />

          {highlightPosts.length > 0 ? (
            <div className="mt-10 grid gap-x-8 gap-y-10 border-t border-border pt-10 sm:grid-cols-2 lg:mt-12 lg:gap-x-10 lg:pt-12">
              {highlightPosts.map((post) => (
                <BlogCard key={post.url} page={post} variant="highlight" />
              ))}
            </div>
          ) : null}
        </section>
      )}

      <section
        aria-labelledby="featured-guides-title"
        className="mt-14 border-y border-border lg:mt-16"
        data-guide-gateway
      >
        <h2 id="featured-guides-title" className="sr-only">
          {t('featured')}
        </h2>

        <div className="grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {featuredGuides.map((guide) => (
            <Link
              key={guide.href}
              href={guide.href}
              className="group flex flex-col justify-between gap-5 py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600 md:px-7 md:py-8 md:first:ps-0 md:last:pe-0"
            >
              <div>
                <p className="text-xs font-medium text-brand-600">{t(guide.labelKey)}</p>
                <h3 className="mt-2 text-balance text-lg font-semibold leading-[1.25] tracking-[-0.015em] text-foreground transition-colors group-hover:text-brand-600">
                  {t(guide.titleKey)}
                </h3>
                <p className="mt-2 text-pretty text-sm leading-[1.58] text-muted-foreground">
                  {t(guide.descriptionKey)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                {t(guide.actionKey)}
                <ArrowRight
                  className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-brand-600 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="blog-archive-title" className="mt-14 lg:mt-20">
        <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
          <h2
            id="blog-archive-title"
            className="text-balance text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-[1.75rem]"
          >
            {t('notesTitle')}
          </h2>
          <Link
            href="/components"
            className="inline-flex min-h-10 shrink-0 items-center text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            {t('browseComponents', { count: componentEntries.length })}
          </Link>
        </div>

        {archivePosts.length > 0 ? (
          <div>
            {archivePosts.map((post) => (
              <BlogCard key={post.url} page={post} variant="row" />
            ))}
          </div>
        ) : null}
      </section>
    </main>
  )
}
