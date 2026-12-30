import { demoLogoNames } from '../demo-logo-names'
import { adaptContact } from './curated-contact'

import type { DemoLinkData } from '../demo-content'
import type { TemplatePage, TemplateSection, TemplateShowcase } from './types'

export type CuratedIssue = { section: string; component: string; reason: string }

export type CuratedPage = {
  sections: { component: string; content: Record<string, unknown> }[]
  unresolvedLinks: { section: string; label: string }[]
  unresolvedActions: { section: string; label: string; action?: string }[]
  placeholderMedia: string[]
}

/* Only advertise pages we can represent in full. The integration gate checks
 * these projections against the actual shipped configs, including nested row
 * limits. A missing adapter never silently substitutes a catalog sample. */
const adaptSection = (
  section: TemplateSection,
  page: CuratedPage,
): Record<string, unknown> | string => {
  const links = (rows: { link: DemoLinkData }[] = []) =>
    rows.map(({ link: { appearance, label } }) => {
      page.unresolvedLinks.push({ section: section.id, label })
      return { link: { appearance, label, type: 'custom', newTab: false, url: '#' } }
    })

  switch (section.componentSlug) {
    case 'contact-routing-form':
      // The preview has labels and contact details, but no real submission endpoint.
      page.unresolvedActions.push({ section: section.id, label: section.content.formTitle })
      return adaptContact(section.content)
    case 'hero-video':
      // The seed runner supplies an image for the poster. Leave the optional
      // video empty until the editor provides a playable asset.
      page.placeholderMedia.push(section.id)
      return { ...section.content, links: links(section.content.links), poster: null }
    case 'call-to-action-signup': {
      const { action, description, emailPlaceholder, submitLabel, title } = section.content
      if (!action || !/^\/[a-z0-9-]+$/.test(action))
        return 'The signup form needs a same-origin action.'
      page.unresolvedActions.push({ section: section.id, label: submitLabel ?? title, action })
      return { action, description, emailPlaceholder, submitLabel, title }
    }
    case 'call-to-action-boxed':
    case 'call-to-action-centered':
    case 'content-columns':
    case 'content-image-lead':
    case 'faq-accordion':
    case 'faq-card':
    case 'faq-split':
    case 'feature-bento':
    case 'feature-icon-grid':
    case 'feature-split':
    case 'feature-steps':
      return { ...section.content, links: links(section.content.links) }
    case 'hero-aurora':
    case 'hero-basic':
    case 'hero-kinetic':
      if (section.componentSlug !== 'hero-basic' && !section.content.links.length)
        return 'The hero requires a link and this preview has none.'
      if (section.componentSlug === 'hero-aurora' && section.content.metrics.length > 4)
        return 'The hero allows at most four metrics.'
      if (section.componentSlug === 'hero-kinetic' && section.content.marqueeItems.length > 12)
        return 'The hero allows at most twelve marquee items.'
      return { ...section.content, links: links(section.content.links) }
    case 'hero-product-tilt':
      page.placeholderMedia.push(section.id)
      return { ...section.content, links: links(section.content.links), productImage: null }
    case 'feature-cards-media':
      if (section.content.items.length > 6) return 'The block allows at most six cards.'
      page.placeholderMedia.push(section.id)
      return {
        ...section.content,
        items: section.content.items.map((item) => ({ ...item, image: null })),
        links: links(section.content.links),
      }
    case 'testimonials-quote':
    case 'testimonials-spotlight':
      return section.content.testimonial ?? 'This block requires a single quotation.'
    case 'testimonials-rating':
    case 'testimonials-wall': {
      const { description, eyebrow, items, title } = section.content
      return { description, eyebrow, testimonials: items, title }
    }
    case 'pricing-cards':
    case 'pricing-cards-muted':
      return {
        ...section.content,
        plans: section.content.plans.map(({ features, link, ...plan }) => ({
          ...plan,
          features: features.map((feature) => ({ feature })),
          links: links([{ link }]),
        })),
      }
    case 'comparator-table':
      return {
        ...section.content,
        plans: section.content.plans.map((plan) => ({ ...plan, links: links(plan.links) })),
      }
    case 'logo-cloud-inline-wrap':
    case 'logo-cloud-marquee': {
      page.placeholderMedia.push(section.id)
      const count = section.componentSlug === 'logo-cloud-marquee' ? 8 : 6
      return {
        heading: section.content.heading,
        logos: section.content.logos ?? demoLogoNames.slice(0, count).map((name) => ({ name })),
      }
    }
    case 'integration-cluster':
    case 'integration-grid': {
      page.placeholderMedia.push(section.id)
      const { heading, itemDescription, subtext } = section.content
      return {
        heading,
        subtext,
        integrations: demoLogoNames
          .slice(0, 6)
          .map((name) => ({ name, description: itemDescription })),
        ...(section.componentSlug === 'integration-cluster' && {
          links: links(section.content.links),
        }),
      }
    }
    case 'team-roster':
    case 'team-grid':
    case 'content-community':
      page.placeholderMedia.push(section.id)
      return section.content
    case 'content-rows':
      if (
        !section.content.rows ||
        section.content.rows.length < 2 ||
        section.content.rows.length > 6
      )
        return 'The block needs two to six rows.'
      return section.content
    case 'content-feature-split':
    case 'content-image-frame':
    case 'content-quote':
    case 'content-showcase':
    case 'content-stats':
    case 'faq-grouped':
    case 'stats-proof':
      return section.content
  }
}

export function projectTemplatePage(page: TemplatePage) {
  const curatedIssues: CuratedIssue[] = []

  const curated: CuratedPage = {
    sections: [],
    unresolvedLinks: [],
    unresolvedActions: [],
    placeholderMedia: [],
  }

  for (const section of page.sections) {
    const content = adaptSection(section, curated)
    if (typeof content === 'string') {
      curatedIssues.push({ section: section.id, component: section.componentSlug, reason: content })
    } else {
      curated.sections.push({ component: section.componentSlug, content })
    }
  }

  return curatedIssues.length ? { curatedIssues } : { curated }
}

export function getCuratedPage(
  template: TemplateShowcase,
  page: TemplatePage,
): CuratedPage | undefined {
  if (!template.pages.some(({ path }) => path === page.path) || !page.sections.length)
    return undefined
  return projectTemplatePage(page).curated
}

export const getCuratedIssues = (page: TemplatePage) =>
  projectTemplatePage(page).curatedIssues ?? []
