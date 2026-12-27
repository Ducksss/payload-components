import { notFound } from 'next/navigation'

import { normalizeSiteLocale } from '@/i18n/config'
import { componentLabels } from '@/lib/component-catalog'
import { BlockShareCard, shareCardResponse, TextShareCard } from '@/lib/share-card'
import { componentEntries } from '@/lib/site'
import { getPageImage, source } from '@/lib/source'

type DocsImageRouteProps = {
  params: Promise<{
    locale: string
    slug: string[]
  }>
}

export const revalidate = false

export async function GET(_request: Request, { params }: DocsImageRouteProps) {
  const { locale, slug } = await params
  const page = source.getPage(slug.slice(0, -1), normalizeSiteLocale(locale))

  if (!page) {
    notFound()
  }

  const { description, title } = page.data
  const component =
    page.slugs.length === 2 && page.slugs[0] === 'components'
      ? componentEntries.find((entry) => entry.slug === page.slugs[1])
      : undefined

  /* Both Pages and Post editor blocks ship a drawer picture. */
  return shareCardResponse(
    component && component.installMode !== 'file-only' ? (
      <BlockShareCard
        label={
          component.installMode === 'editor-block'
            ? componentLabels[component.installMode].kind
            : undefined
        }
        slug={component.slug}
        title={title}
      />
    ) : (
      <TextShareCard
        description={description}
        label={component ? componentLabels[component.installMode].kind : 'Docs'}
        title={title}
      />
    ),
  )
}

export function generateStaticParams() {
  return source.getPages('en').map((page) => ({
    slug: getPageImage(page).segments,
  }))
}
