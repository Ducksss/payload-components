import type { DemoLinkData } from '../../../src/lib/demo-content'
import type { TemplateSection } from '../../../src/lib/templates/types'
import { avatar, chart, partners } from './artwork'

export { artwork } from './artwork'

// The showcase has presentation data. Fill the editor-only fields from
// the manifests and convert the showcase's compact rows to Payload arrays.
function linksFor(links: { link: DemoLinkData }[], page: string) {
  return links.map(({ link }) => {
    let url = '/contact'
    if (/product|integrations|how relay works/i.test(link.label)) url = '/product'
    if (/pricing/i.test(link.label) || (!page && /^start/i.test(link.label))) url = '/pricing'
    if (/metric registry|workflows/i.test(link.label)) url = '/about'
    return { link: { ...link, type: 'custom', url } }
  })
}

export function sampleBlock(
  section: TemplateSection,
  sample: Record<string, unknown>,
  page: string,
) {
  const block: Record<string, unknown> = { ...sample, ...section.content }
  if ('links' in section.content && section.content.links) {
    block.links = linksFor(section.content.links, page)
  }
  switch (section.componentSlug) {
    case 'hero-aurora':
      return {
        ...block,
        links: [
          {
            link: {
              type: 'custom',
              label: 'How we built this',
              url: '/posts',
              appearance: 'default',
            },
          },
          ...linksFor(section.content.links.slice(1), page),
        ],
      }
    case 'hero-basic':
      if (!section.content.links.length) {
        block.links = linksFor(
          [{ link: { label: 'See the product', appearance: 'default' } }],
          page,
        )
      }
      break
    case 'hero-product-tilt':
      return { ...block, productImage: chart('overview') }
    case 'logo-cloud-marquee':
      return { ...block, logos: partners.map(({ name, wordmark }) => ({ name, logo: wordmark })) }
    case 'integration-cluster':
    case 'integration-grid':
      return {
        ...block,
        integrations: partners.map(({ name, icon, description }) => ({
          name,
          logo: icon,
          description,
        })),
      }
    case 'feature-cards-media':
      return {
        ...block,
        items: section.content.items.map((item, index) => ({
          ...item,
          image: chart(index ? 'alerts' : 'retention'),
        })),
      }
    case 'pricing-cards':
    case 'pricing-cards-muted':
      return {
        ...block,
        plans: section.content.plans.map(({ features, link, ...plan }) => ({
          ...plan,
          features: features.map((feature) => ({ feature })),
          links: linksFor([{ link }], page),
        })),
      }
    case 'comparator-table':
      return {
        ...block,
        plans: section.content.plans.map((plan) => ({
          ...plan,
          links: linksFor(plan.links ?? [], page),
        })),
      }
    case 'team-grid':
      return {
        ...block,
        members: section.content.members?.map((item, index) => ({
          ...item,
          avatar: avatar(item.name, index),
        })),
      }
    case 'content-community':
      return {
        ...block,
        avatars: section.content.avatars?.map((item, index) => ({
          ...item,
          avatar: avatar(item.name, index + 6),
        })),
      }
    case 'testimonials-spotlight':
      return { ...sample, ...section.content.testimonial }
    case 'testimonials-rating':
      return { ...sample, title: section.content.title, testimonials: section.content.items }
    case 'contact-routing-form':
      return {
        ...block,
        channels: section.content.channels.map((channel) => ({ ...channel, type: 'email' })),
        formLabels: sample.formLabels,
        formDescription: 'Try the form with fictional details. This sandbox never sends a message.',
      }
    case 'call-to-action-signup':
      return {
        ...block,
        description: 'Try the signup form. This demo does not collect email addresses.',
      }
  }
  return block
}
