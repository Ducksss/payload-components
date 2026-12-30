import type { Metadata } from 'next'
import Link from '@/i18n/Link'

import { Suspense } from 'react'
import { getTranslations } from 'next-intl/server'

import { JsonLd } from '@/components/seo/JsonLd'
import { ComponentPreviewThumb } from '@/components/site/ComponentPreviewThumb'
import { ComponentCatalogBrowser } from '@/components/site/ComponentCatalogBrowser'
import { Eyebrow } from '@/components/site/section'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'
import { TranslationNotice } from '@/components/site/TranslationNotice'
import { localeDetails, localizeHref } from '@/i18n/config'
import { getPublication, publicationContentAttributes, publicationRobots } from '@/i18n/publication'
import { getSiteLocale } from '@/lib/i18n'
import {
  componentCategories,
  componentEntries,
  componentFamilies,
  feedMetadataAlternates,
  githubRepoUrl,
  upcomingComponents,
  siteOpenGraphDefaults,
  siteShareImage,
} from '@/lib/site'
import { breadcrumbNode, catalogCollectionPageNode, graph } from '@/lib/structured-data'

const guideLink =
  'inline-flex items-center rounded-sm text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 max-lg:min-h-10'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getSiteLocale()
  const publication = getPublication('/components', locale)
  const t = await getTranslations({ locale, namespace: 'Catalog' })

  return {
    alternates: {
      canonical: publication.canonical,
      languages: publication.alternates,
      ...feedMetadataAlternates,
    },
    title: t('metadataTitle', { count: componentEntries.length }),
    description: t('metadataDescription'),
    openGraph: {
      ...siteOpenGraphDefaults,
      description: t('metadataDescription'),
      images: siteShareImage,
      locale: localeDetails[locale].openGraphLocale,
      title: t('metadataTitle', { count: componentEntries.length }),
      type: 'website',
      url: publication.canonical,
    },
    robots: publicationRobots(publication),
    twitter: {
      card: 'summary_large_image',
      description: t('metadataDescription'),
      title: t('metadataTitle', { count: componentEntries.length }),
    },
  }
}

export default async function ComponentsPage() {
  const locale = await getSiteLocale()
  const publication = getPublication('/components', locale)
  const t = await getTranslations({ locale, namespace: 'Catalog' })
  const commonT = await getTranslations({ locale, namespace: 'Common' })
  const browserT = await getTranslations({ locale, namespace: 'CatalogBrowser' })
  const componentT = await getTranslations({ locale, namespace: 'Components' })
  const translateComponent = <T extends { slug: string }>(entry: T) => ({
    ...entry,
    title: componentT(`${entry.slug}.title`),
    description: componentT(`${entry.slug}.description`),
    target: componentT(`${entry.slug}.target`),
  })
  const localizedCategories = Object.fromEntries(
    Object.entries(componentCategories).map(([key, value]) => [
      key,
      { ...value, label: browserT(`categories.${key}`) },
    ]),
  ) as typeof componentCategories
  const localizedFamilies = {
    pages: { ...componentFamilies.pages, name: browserT('families.pages') },
    posts: { ...componentFamilies.posts, name: browserT('families.posts') },
  }
  const catalogStructuredData = graph(
    breadcrumbNode([
      { name: commonT('home'), path: localizeHref('/', locale) },
      {
        name: commonT('componentCatalog'),
        path: localizeHref('/components', locale),
      },
    ]),
    catalogCollectionPageNode(),
  )

  return (
    <>
      <JsonLd data={catalogStructuredData} />
      <SiteHeader activePath="/components" />
      <TranslationNotice pathname="/components" />

      <main {...publicationContentAttributes(publication)} id="main" className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden bg-dots [mask-image:linear-gradient(to_bottom,black,transparent_92%)] lg:block"
          />
          <div className="container relative flex items-end justify-between gap-6 pt-6 pb-3 sm:pt-8 lg:py-10">
            <div className="max-w-2xl">
              <div className="flex items-center justify-between gap-4">
                <Eyebrow>{t('eyebrow')}</Eyebrow>
                <p className="font-mono text-xs text-muted-foreground lg:hidden">{t('license')}</p>
              </div>
              <h1 className="mt-3 text-balance text-3xl font-semibold tracking-snug text-foreground lg:text-4xl">
                {t('title', { count: componentEntries.length })}
              </h1>
              <p className="mt-2 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground lg:mt-3">
                <span className="lg:hidden">{t('compact.description')}</span>
                <span className="hidden lg:inline">
                  {t('description', { count: componentEntries.length })}
                </span>
              </p>
              <p className="mt-2 text-xs leading-5 font-medium text-foreground">
                {t('breakdown', {
                  pages: componentEntries.filter((entry) => entry.installMode === 'page-block')
                    .length,
                  editor: componentEntries.filter((entry) => entry.installMode === 'editor-block')
                    .length,
                  files: componentEntries.filter((entry) => entry.installMode === 'file-only')
                    .length,
                })}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 lg:mt-4 lg:gap-x-5 lg:gap-y-2">
                <Link href="/docs/installation" className={guideLink}>
                  <span className="lg:hidden">{t('compact.installation')}</span>
                  <span className="hidden lg:inline">{t('installation')}</span>
                </Link>
                <Link href="/docs/payload-blocks" className={guideLink}>
                  <span className="lg:hidden">{t('compact.blocksGuide')}</span>
                  <span className="hidden lg:inline">{t('blocksGuide')}</span>
                </Link>
                <Link href="/templates" className={guideLink}>
                  <span className="lg:hidden">{t('compact.templates')}</span>
                  <span className="hidden lg:inline">{t('templates')}</span>
                </Link>
              </div>
            </div>
            <p className="hidden shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground lg:block lg:pb-1">
              {t('license')}
            </p>
          </div>
        </section>

        <Suspense fallback={<div className="container py-12 lg:py-16" />}>
          <ComponentCatalogBrowser
            categories={localizedCategories}
            families={localizedFamilies}
            githubRepoUrl={githubRepoUrl}
            pages={componentEntries.map(translateComponent)}
            posts={upcomingComponents.map(translateComponent)}
            previews={Object.fromEntries(
              componentEntries.map(({ slug }) => [
                slug,
                <ComponentPreviewThumb key={slug} slug={slug} />,
              ]),
            )}
          />
        </Suspense>
      </main>

      <SiteFooter />
    </>
  )
}
