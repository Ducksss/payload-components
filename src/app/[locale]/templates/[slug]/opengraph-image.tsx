import { notFound } from 'next/navigation'

import { shareCardResponse, shareCardSize, TextShareCard } from '@/lib/share-card'
import { getTemplateShowcase, templateShowcases } from '@/lib/templates/registry'
import { TEMPLATE_CONCEPT_STATUS_LABEL } from '@/lib/templates/types'

export const alt = 'Payload Components — full-site template concept'
export const contentType = 'image/png'
export const size = shareCardSize

export function generateStaticParams() {
  return templateShowcases.map((template) => ({ slug: template.slug }))
}

export default async function TemplateOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const template = getTemplateShowcase(slug)
  if (!template) notFound()

  return shareCardResponse(
    <TextShareCard
      description={template.summary}
      label={TEMPLATE_CONCEPT_STATUS_LABEL}
      title={`${template.title} template`}
    />,
  )
}
