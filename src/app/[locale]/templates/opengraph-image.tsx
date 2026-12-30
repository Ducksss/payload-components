import { shareCardResponse, shareCardSize, TextShareCard } from '@/lib/share-card'

export const alt = 'Payload Components — Payload CMS templates'
export const contentType = 'image/png'
export const size = shareCardSize

export default function TemplatesOpenGraphImage() {
  return shareCardResponse(
    <TextShareCard
      description="Start a new site or add blocks to an existing project."
      label="Next.js + Payload"
      title="Payload CMS templates"
    />,
  )
}
