import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import TemplateDraftCanvas from '@/components/site/templates/TemplateDraftCanvas'
import { templateInspectorData } from '@/lib/templates/inspector-data'
import { installSelection, twinContent } from '@/lib/templates/inspector'
import { templateShowcases } from '@/lib/templates/registry'

describe('Template inspector', () => {
  it.each(templateShowcases)(
    'renders every $slug draft with real block samples and all available curated pages',
    async (template) => {
      const data = await templateInspectorData(template)
      for (const page of data.pages) {
        const samples = page.sections.map(
          ({ componentSlug }) => data.blocks[componentSlug].sampleContent,
        )
        const sources = [samples]
        if (page.curated) sources.push(page.curated.sections.map(({ content }) => content))
        for (const content of sources) {
          const html = renderToStaticMarkup(
            <TemplateDraftCanvas
              container={{} as HTMLElement}
              page={page}
              content={content}
              selected={0}
              summary={page.label}
            />,
          )
          expect(html.match(/data-draft-section=/g)).toHaveLength(page.sections.length)
          expect(html.match(/data-draft-selected=/g)).toHaveLength(1)
          expect(html).not.toContain('[object Object]')
          expect(html).not.toMatch(/<(?:button|input|a|form)\b/)
        }

        const pageSlugs = [...new Set(page.sections.map(({ componentSlug }) => componentSlug))]
        for (const scope of ['page', 'plan', 'curated'] as const) {
          expect(installSelection(data, page, 0, scope).map(({ slug }) => slug)).toEqual(pageSlugs)
        }
        for (const scope of ['all', 'drafts', 'curatedDrafts'] as const) {
          expect(installSelection(data, page, 0, scope)).toEqual(Object.values(data.blocks))
        }
        page.sections.forEach(({ componentSlug }, index) => {
          const blocks = installSelection(data, page, index, 'one')
          expect(blocks).toHaveLength(1)
          expect(blocks[0].slug).toBe(componentSlug)
          expect(blocks[0].edits.some((edit) => edit.file.includes('RenderBlocks'))).toBe(true)
          expect(blocks[0].edits.some((edit) => edit.file.includes('collections/Pages'))).toBe(true)
          expect(blocks[0].edits.some((edit) => edit.generated)).toBe(true)
        })
      }
    },
  )

  it('maps the stored array and group names to twin presentation fields', () => {
    const link = { label: 'Contact', appearance: 'default' }
    const content = { plans: [{ features: [{ feature: 'Storage' }], links: [{ link }] }] }
    expect(twinContent('pricing-cards', content)).toMatchObject({
      plans: [{ features: ['Storage'], link }],
    })
    expect(content.plans[0].features).toEqual([{ feature: 'Storage' }])
    const quote = { quote: 'Review', author: 'A guest' }
    expect(twinContent('testimonials-quote', quote)).toEqual({ testimonial: quote })
    expect(twinContent('testimonials-wall', { testimonials: [quote] })).toMatchObject({
      items: [quote],
    })
  })
})
