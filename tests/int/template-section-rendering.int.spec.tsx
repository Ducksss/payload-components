import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { ComparatorTableDemo } from '@/components/site/demos/ComparatorTableDemo'
import { ContentRowsDemo } from '@/components/site/demos/ContentRowsDemo'
import { FeatureCardsMediaDemo } from '@/components/site/demos/FeatureCardsMediaDemo'
import { TeamRosterDemo } from '@/components/site/demos/TeamRosterDemo'
import { templatesBySlug } from '@/lib/templates/registry'

// Render the consumer components with just the host's link and media slots stubbed.
vi.mock('@/components/Link', () => ({ CMSLink: () => null }))
vi.mock('@/components/Media', () => ({ Media: () => null }))

const blocks = '../../payload-components/source/blocks'
const { ComparatorTableBlock } = await import(`${blocks}/ComparatorTable/Component`)
const { ContentRowsBlock } = await import(`${blocks}/ContentRows/Component`)
const { FeatureCardsMediaBlock } = await import(`${blocks}/FeatureCardsMedia/Component`)
const { TeamRosterBlock } = await import(`${blocks}/TeamRoster/Component`)

function rendered(twin: ReactElement, installed: ReactElement) {
  return [renderToStaticMarkup(twin), renderToStaticMarkup(installed)]
}

function sections(slug: string, path: string) {
  return templatesBySlug[slug].pages.find((p) => p.path === path)!.sections
}

describe('Authored template sections in the preview and the installed block', () => {
  it('shows ticket availability independently of price', () => {
    const { content } = sections('event-conference', 'tickets').find(
      (section) => section.componentSlug === 'comparator-table',
    )!
    const [first, second, third] = content.plans
    const plans = [
      first,
      { ...second, price: '€250' },
      { ...third, period: undefined, price: '€0' },
    ]
    for (const html of rendered(
      <ComparatorTableDemo content={{ ...content, plans }} />,
      <ComparatorTableBlock {...content} plans={plans} />,
    )) {
      const columns = html.split('</th>')
      expect(columns[1]).toContain('wave one')
      expect(columns[2]).toContain('€250')
      expect(columns[2]).toContain('wave two')
      expect(columns[3]).toContain('€0')
      expect(columns[3]).not.toContain('by application')
    }
  })

  it('keeps the roster introduction between the heading and the first group', () => {
    const { content } = sections('agency-studio', 'about').find(
      (section) => section.componentSlug === 'team-roster',
    )!
    for (const html of rendered(
      <TeamRosterDemo content={content} />,
      <TeamRosterBlock {...content} />,
    )) {
      expect(html).toContain(content.description)
      expect(html.indexOf(content.title)).toBeLessThan(html.indexOf(content.description!))
      expect(html.indexOf(content.description!)).toBeLessThan(
        html.indexOf(content.groups![0].label),
      )
    }
  })

  it('renders every date on both tour legs in order', () => {
    const legs = sections('music-artist', 'tour').filter(
      (section) => section.componentSlug === 'content-rows',
    )
    expect(legs.map(({ content }) => content.rows?.length)).toEqual([6, 5])
    for (const { content } of legs) {
      for (const html of rendered(
        <ContentRowsDemo content={content} />,
        <ContentRowsBlock {...content} />,
      )) {
        let last = -1
        for (const row of content.rows!) {
          const index = html.indexOf(row.title)
          expect(index).toBeGreaterThan(last)
          last = index
        }
      }
    }
  })

  it('shows all six properties on the listings page', () => {
    const { content } = sections('real-estate-listing', 'properties').find(
      (section) => section.componentSlug === 'feature-cards-media',
    )!
    expect(content.items).toHaveLength(6)
    for (const html of rendered(
      <FeatureCardsMediaDemo content={content} />,
      <FeatureCardsMediaBlock {...content} />,
    )) {
      for (const item of content.items) expect(html).toContain(item.title)
    }
  })
})
