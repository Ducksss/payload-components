import { normalizeSiteLocale } from '@/i18n/config'
import { blogSource } from '@/lib/blog-source'
import { shareCardResponse, TextShareCard } from '@/lib/share-card'

export const revalidate = false

type BlogImageRouteProps = {
  params: Promise<{ locale: string; slug: string }>
}

export function generateStaticParams() {
  return blogSource.getPages('en').map((page) => ({ slug: page.slugs[0] }))
}

export async function GET(_request: Request, { params }: BlogImageRouteProps) {
  const { locale: localeParam, slug } = await params
  const page = blogSource.getPage([slug], normalizeSiteLocale(localeParam))
  if (!page) return new Response('Not found', { status: 404 })

  return shareCardResponse(
    <TextShareCard description={page.data.description} label="Blog" title={page.data.title} />,
  )
}
