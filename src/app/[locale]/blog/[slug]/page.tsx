import type { Metadata } from 'next'
import Image from 'next/image'
import Link from '@/i18n/Link'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { InlineTOC } from 'fumadocs-ui/components/inline-toc'
import { ArrowLeft } from 'lucide-react'

import { blogImageSrc } from '@/components/blog/blogImageSrc'
import { RelatedPosts } from '@/components/blog/RelatedPosts'
import { getMDXComponents } from '@/components/mdx'
import { JsonLd } from '@/components/seo/JsonLd'
import { localeDetails, localizeHref } from '@/i18n/config'
import { getPublication, publicationContentAttributes, publicationRobots } from '@/i18n/publication'
import { blogSource } from '@/lib/blog-source'
import { getSiteLocale } from '@/lib/i18n'
import { feedMetadataAlternates, siteUrl, siteOpenGraphDefaults } from '@/lib/site'
import { blogPostingNode, breadcrumbNode, graph } from '@/lib/structured-data'

interface BlogPostProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return blogSource.getPages('en').map((page) => ({ slug: page.slugs[0] }))
}

export async function generateMetadata({ params }: BlogPostProps): Promise<Metadata> {
  const { slug } = await params
  const locale = await getSiteLocale()
  const page = blogSource.getPage([slug], locale)
  if (!page) return {}
  const publication = getPublication(page.url, locale)
  /* The OG route resolves its locale from the request, so the advertised URL
     has to carry the prefix — an unprefixed one renders the English card. */
  const socialImage = `${siteUrl}${localizeHref(`/og/blog/${slug}/image.png`, publication.contentLocale)}`

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: {
      canonical: publication.canonical,
      languages: publication.alternates,
      ...feedMetadataAlternates,
      types: {
        ...feedMetadataAlternates.types,
        'text/markdown': `${localizeHref(page.url, locale)}.md`,
      },
    },
    openGraph: {
      ...siteOpenGraphDefaults,
      locale: localeDetails[publication.contentLocale].openGraphLocale,
      type: 'article',
      title: page.data.title,
      description: page.data.description,
      images: [{ alt: page.data.title, height: 630, url: socialImage, width: 1200 }],
      url: publication.canonical,
      publishedTime: new Date(page.data.date).toISOString(),
    },
    robots: publicationRobots(publication),
    twitter: {
      card: 'summary_large_image',
      title: page.data.title,
      description: page.data.description,
      images: [socialImage],
    },
  }
}

export default async function BlogPost({ params }: BlogPostProps) {
  const { slug } = await params
  const locale = await getSiteLocale()
  const t = await getTranslations({ locale, namespace: 'Blog' })
  const commonT = await getTranslations({ locale, namespace: 'Common' })
  const page = blogSource.getPage([slug], locale)
  if (!page) notFound()
  const publication = getPublication(page.url, locale)

  const MDX = page.data.body
  const publishedIso = new Date(page.data.date).toISOString()
  const publishedLabel = new Date(page.data.date).toLocaleDateString(
    localeDetails[locale].htmlLang,
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    },
  )

  const structuredData = graph(
    breadcrumbNode([
      { name: commonT('home'), path: localizeHref('/', locale) },
      { name: commonT('blog'), path: localizeHref('/blog', locale) },
      { name: page.data.title, path: localizeHref(page.url, locale) },
    ]),
    blogPostingNode({
      author: page.data.author,
      datePublished: page.data.date,
      description: page.data.description,
      image: page.data.cover.src,
      locale: publication.contentLocale,
      tags: page.data.tags,
      title: page.data.title,
      url: publication.canonical,
    }),
  )

  return (
    <main
      {...publicationContentAttributes(publication)}
      id="main"
      className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 md:py-9"
    >
      <JsonLd data={structuredData} />

      <div className="mx-auto w-full max-w-[44rem]">
        <Link
          href="/blog"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('back')}
        </Link>

        <header className="mt-5 sm:mt-6">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
            <span className="font-medium text-brand-600">{t(`series.${page.data.series}`)}</span>
            <span aria-hidden="true">·</span>
            <time className="tabular-nums" dateTime={publishedIso}>
              {publishedLabel}
            </time>
          </div>

          <h1 className="mt-3.5 text-balance text-[clamp(2rem,4.4vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-foreground">
            {page.data.title}
          </h1>

          {page.data.description ? (
            <p className="mt-5 text-pretty text-[1.0625rem] leading-[1.6] text-muted-foreground sm:text-[1.2rem]">
              {page.data.description}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{page.data.author}</span>
            {page.data.tags.length > 0 ? (
              <p className="text-[0.8125rem]" aria-label={t('tags')}>
                {page.data.tags.join(' · ')}
              </p>
            ) : null}
          </div>
        </header>
      </div>

      <div className="relative mx-auto mt-7 aspect-[40/21] w-full max-w-4xl overflow-hidden rounded-xl border border-border/80 bg-muted/30 sm:mt-8 sm:rounded-2xl">
        <Image
          alt={page.data.cover.alt}
          className="object-cover"
          data-blog-cover
          fetchPriority="high"
          fill
          preload
          sizes="(min-width: 960px) 896px, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)"
          src={await blogImageSrc(page.data.cover.src)}
        />
      </div>

      <div className="mx-auto mt-7 w-full max-w-4xl sm:mt-9">
        {page.data.toc.length > 0 ? (
          <InlineTOC
            className="blog-toc mx-auto mb-10 max-w-[44rem] sm:mb-12"
            items={page.data.toc}
          />
        ) : null}
        <article className="prose blog-prose">
          <MDX components={getMDXComponents()} />
        </article>
      </div>

      <div className="mx-auto w-full max-w-5xl">
        <RelatedPosts page={page} />
      </div>
    </main>
  )
}
