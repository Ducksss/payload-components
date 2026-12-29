import type { templateCommands } from './commands'
import type { InspectorData, InspectorPage } from './inspector-data'
import type { TemplateComponentSlug } from './types'

export type InstallScope = keyof ReturnType<typeof templateCommands>
export type DraftContent = Record<string, unknown>

export function installSelection(
  { blocks }: InspectorData,
  page: InspectorPage,
  index: number,
  scope: InstallScope,
) {
  if (scope === 'one') return [blocks[page.sections[index].componentSlug]]
  if (scope === 'all' || scope === 'drafts' || scope === 'curatedDrafts')
    return Object.values(blocks)
  return [...new Set(page.sections.map(({ componentSlug }) => blocks[componentSlug]))]
}

/* Payload stores several fields in a different shape than the visual twins.
 * Keep the editor on the stored shape and project into the twin at render time.
 * Never fall back to the concept's marketing copy for an uncurated draft. */
export function twinContent(slug: TemplateComponentSlug, content: DraftContent): DraftContent {
  switch (slug) {
    case 'testimonials-quote':
    case 'testimonials-spotlight':
      return { testimonial: content }
    case 'testimonials-rating':
    case 'testimonials-wall':
      return { ...content, items: content.testimonials }
    case 'pricing-cards':
    case 'pricing-cards-muted':
      return {
        ...content,
        plans: (
          content.plans as { features: { feature: string }[]; links: { link: unknown }[] }[]
        ).map((plan) => ({
          ...plan,
          features: plan.features.map(({ feature }) => feature),
          link: plan.links[0].link,
        })),
      }
    case 'contact-routing-form': {
      const custom = content.customFields as DraftContent[] | undefined
      const labels = content.formLabels as DraftContent | undefined
      return {
        ...content,
        formConfigured: Boolean(content.action),
        formLabels: custom?.length
          ? custom.map((field) => field.label)
          : ['name', 'email', 'organization', 'phone', 'message'].map((name) => labels?.[name]),
      }
    }
    case 'integration-grid':
      // This twin repeats a shared caption. Never repeat the first item's
      // description across the others if the registry has six different ones.
      const captions = new Set(
        (content.integrations as DraftContent[]).map((item) => item.description),
      )
      return { ...content, itemDescription: captions.size === 1 ? [...captions][0] : undefined }
    default:
      return content
  }
}
