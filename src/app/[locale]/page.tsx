import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Host_Grotesk } from 'next/font/google'

import { JsonLd } from '@/components/seo/JsonLd'
import { LandingFooter } from '@/components/site/landing/LandingFooter'
import { LandingHeader } from '@/components/site/landing/LandingHeader'
import { LandingPage } from '@/components/site/landing/LandingPage'
import { TranslationNotice } from '@/components/site/TranslationNotice'
import { localeDetails } from '@/i18n/config'
import { getPublication, publicationContentAttributes, publicationRobots } from '@/i18n/publication'
import { getSiteLocale } from '@/lib/i18n'
import { feedMetadataAlternates, landingFaq, siteShareImage } from '@/lib/site'
import { faqNode, graph, softwareApplicationNode } from '@/lib/structured-data'

import '@/components/site/landing/landing.css'

/* The landing's text face. Loaded here, not in the root layout, so only this
   route preloads it; .lp (landing.css) reads the variable off the wrapper. */
const hostGrotesk = Host_Grotesk({
  subsets: ['latin'],
  variable: '--font-host-grotesk',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getSiteLocale()
  const publication = getPublication('/', locale)
  const t = await getTranslations({ locale, namespace: 'HomeMetadata' })

  return {
    alternates: {
      canonical: publication.canonical,
      languages: publication.alternates,
      ...feedMetadataAlternates,
    },
    description: t('description'),
    openGraph: {
      description: t('description'),
      images: siteShareImage,
      locale: localeDetails[locale].openGraphLocale,
      siteName: 'Payload Components',
      title: t('title'),
      type: 'website',
      url: publication.canonical,
    },
    robots: publicationRobots(publication),
    title: t('title'),
    twitter: {
      card: 'summary_large_image',
      description: t('description'),
      title: t('title'),
    },
  }
}

/* SoftwareApplication answers "what is Payload Components" for AI engines; FAQPage
   mirrors the on-page FAQ (both read landingFaq) for rich results. */
export default async function HomePage() {
  const locale = await getSiteLocale()
  const publication = getPublication('/', locale)
  const entries = landingFaq.map(({ answer, question }) => ({
    answer: answer.replaceAll('`', ''),
    question,
  }))
  const homeStructuredData = graph(softwareApplicationNode(), faqNode({ entries, locale }))

  return (
    <div className={`lp ${hostGrotesk.variable}`}>
      <JsonLd data={homeStructuredData} />
      <LandingHeader />
      <TranslationNotice pathname="/" />

      <main {...publicationContentAttributes(publication)} id="main">
        <LandingPage />
      </main>

      <LandingFooter />
    </div>
  )
}
