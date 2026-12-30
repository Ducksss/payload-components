import type { Metadata } from 'next'

import Link from '@/i18n/Link'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'

import { ArrowLeft } from 'lucide-react'

import { JsonLd } from '@/components/seo/JsonLd'
import { Section, SectionHeading } from '@/components/site/section'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'
import { TranslationNotice } from '@/components/site/TranslationNotice'
import { TemplateDetailView } from '@/components/site/templates/TemplateAnalytics'
import { TemplateContribution } from '@/components/site/templates/TemplateContribution'
import { TemplateDetailPreview } from '@/components/site/templates/TemplateDetailPreview'
import { TemplatePagesGrid } from '@/components/site/templates/TemplatePagesGrid'
import { TemplateRecipe } from '@/components/site/templates/TemplateRecipe'
import { TemplateReveal } from '@/components/site/templates/TemplateReveal'
import { TemplateVisualSystem } from '@/components/site/templates/TemplateVisualSystem'
import { localeDetails, localizeHref } from '@/i18n/config'
import { getPublication, publicationContentAttributes, publicationRobots } from '@/i18n/publication'
import { getSiteLocale } from '@/lib/i18n'
import {
  siteUrl,
  templatesContribution,
  templatesRecipeIntro,
  siteOpenGraphDefaults,
} from '@/lib/site'
import {
  getTemplateShowcase,
  templateDetailHref,
  templateShowcases,
  uniqueTemplateBlockSlugs,
} from '@/lib/templates/registry'
import { templateInspectorData } from '@/lib/templates/inspector-data'
import { breadcrumbNode, graph } from '@/lib/structured-data'

/* /templates/[slug] detail — the indexable editorial page for one full-site
 * concept. Contract: canonical, one H1, concept status + disclosure impossible
 * to miss, exactly one iframe (TemplateDetailPreview), pages-included posters,
 * the ordered block recipe linking every chip to /docs/components/<slug>, the
 * visual-system summary, scope-specific install actions, public
 * contribution links, 404 on unknown slugs.
 *
 * Motion here is deliberately quieter than the gallery: below-fold section
 * CONTENT rises once via TemplateReveal (never the <Section> itself — a
 * translated full-bleed band would slide its own background), the hero and the
 * live preview never animate because they are the page's first frame, and the
 * concept disclosure never animates at all — an honesty notice must not be
 * gated behind a scroll position or a hydrated animation. */

export function generateStaticParams() {
  return templateShowcases.map((template) => ({ slug: template.slug }))
}

type DetailParams = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: DetailParams }): Promise<Metadata> {
  const { slug } = await params
  const locale = await getSiteLocale()
  const template = getTemplateShowcase(slug)
  if (!template) return {}
  const publication = getPublication(templateDetailHref(template.slug), locale)
  const t = await getTranslations({
    locale: publication.contentLocale,
    namespace: 'Templates',
  })

  const title = t('detailTitle', { title: template.title })

  return {
    alternates: {
      canonical: publication.canonical,
      languages: publication.alternates,
      types: { 'text/markdown': `${localizeHref(templateDetailHref(template.slug), locale)}.md` },
    },
    description: template.summary,
    openGraph: {
      ...siteOpenGraphDefaults,
      description: template.summary,
      locale: localeDetails[publication.contentLocale].openGraphLocale,
      title,
      type: 'website',
      url: publication.canonical,
    },
    robots: publicationRobots(publication),
    title,
    twitter: {
      card: 'summary_large_image',
      description: template.summary,
      title,
    },
  }
}

export default async function TemplateDetailPage({ params }: { params: DetailParams }) {
  const { slug } = await params
  const locale = await getSiteLocale()
  const template = getTemplateShowcase(slug)
  if (!template) notFound()
  const publication = getPublication(templateDetailHref(template.slug), locale)
  const [t, commonT, inspectorT, inspector] = await Promise.all([
    getTranslations({ locale: publication.contentLocale, namespace: 'Templates' }),
    getTranslations({ locale, namespace: 'Common' }),
    getTranslations({ locale, namespace: 'TemplateInspector' }),
    templateInspectorData(template),
  ])

  const blockCount = uniqueTemplateBlockSlugs(template).length
  const structuredData = graph(
    breadcrumbNode([
      { name: commonT('home'), path: localizeHref('/', locale) },
      { name: t('back'), path: localizeHref('/templates', locale) },
      {
        name: template.title,
        path: publication.canonical,
      },
    ]),
    {
      '@id': `${siteUrl}${publication.canonical}#template`,
      '@type': 'WebPage',
      description: template.summary,
      inLanguage: localeDetails[publication.contentLocale].htmlLang,
      name: t('detailTitle', { title: template.title }),
      url: `${siteUrl}${publication.canonical}`,
    },
  )

  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader activePath="/templates" />
      <TranslationNotice pathname={templateDetailHref(template.slug)} />
      <TemplateDetailView revision={template.revision} template={template.slug} />

      <main {...publicationContentAttributes(publication)} id="main" className="flex-1">
        <section className="container pb-6 pt-4 sm:pt-6">
          <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-eyebrow">
            <Link
              href="/templates"
              className="inline-flex min-h-8 items-center gap-1.5 rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              {t('back')}
            </Link>
            <span aria-hidden="true" className="text-muted-foreground/50">
              /
            </span>
            <span className="text-muted-foreground">{t(`categories.${template.category}`)}</span>
            <span className="ml-auto text-brand-600">{t('status')}</span>
          </div>

          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h1 className="text-balance text-3xl font-medium tracking-display text-foreground sm:text-4xl">
              {template.title}
            </h1>
            <p className="font-mono text-xs text-muted-foreground">
              {inspectorT('size', { pages: template.pages.length, blocks: blockCount })}
            </p>
          </div>
          <div
            id="inspector"
            className="scroll-mt-16"
            role="region"
            aria-label={inspectorT('livePreview', { title: template.title })}
          >
            <TemplateDetailPreview data={inspector} />
          </div>
          <p className="mt-3 max-w-4xl text-sm leading-6 text-muted-foreground">
            {t('disclosure')}
          </p>
        </section>

        <Section containerClassName="py-12 sm:py-14 lg:py-16">
          <TemplateReveal>
            <SectionHeading
              eyebrow="Pages"
              heading="Every page in the template"
              accentWord="template"
              intro={template.description}
            />
          </TemplateReveal>
          <TemplateReveal className="mt-10" delay={0.06}>
            <TemplatePagesGrid template={template} />
          </TemplateReveal>
        </Section>

        <Section className="bg-muted/40" containerClassName="py-12 sm:py-14 lg:py-16">
          <TemplateReveal>
            <SectionHeading
              eyebrow="Recipe"
              heading="The block recipe, page by page"
              accentWord="recipe"
              intro={templatesRecipeIntro}
            />
          </TemplateReveal>
          <TemplateReveal className="mt-10" delay={0.06}>
            <TemplateRecipe template={template} />
          </TemplateReveal>
        </Section>

        <Section containerClassName="py-12 sm:py-14 lg:py-16">
          <TemplateReveal>
            <SectionHeading
              eyebrow="Visual system"
              heading="One theme, carried across every block"
              accentWord="theme"
            />
          </TemplateReveal>
          <div className="mt-10">
            <TemplateVisualSystem
              template={{
                theme: template.theme,
                title: template.title,
                visualTone: template.visualTone,
              }}
            />
          </div>
        </Section>

        <Section className="bg-muted/40" containerClassName="py-12 sm:py-14 lg:py-16">
          <TemplateReveal>
            <SectionHeading
              accentWord="open"
              eyebrow="Community"
              heading={templatesContribution.heading}
              intro={templatesContribution.intro}
            />
          </TemplateReveal>
          <TemplateReveal className="mt-10" delay={0.06}>
            <TemplateContribution
              revision={template.revision}
              source="detail"
              template={template.slug}
            />
          </TemplateReveal>
        </Section>
      </main>

      <SiteFooter />
    </>
  )
}
