import { shareCardResponse, shareCardSize, TextShareCard } from '@/lib/share-card'
import { TEMPLATE_CONCEPT_STATUS_LABEL } from '@/lib/templates/types'

export const alt = 'Payload Components — full-site template concepts'
export const contentType = 'image/png'
export const size = shareCardSize

export default function TemplatesOpenGraphImage() {
  return shareCardResponse(
    <TextShareCard
      description="Complete site concepts composed from open-source Payload blocks."
      label={TEMPLATE_CONCEPT_STATUS_LABEL}
      title="Full-site template concepts"
    />,
  )
}
