import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { ContactRoutingFormDemo } from '../../src/components/site/demos/ContactRoutingFormDemo'
import type { ContactRoutingFormDemoContent } from '../../src/lib/demo-content'
import { adaptContact } from '../../src/lib/templates/curated-contact'
import { twinContent } from '../../src/lib/templates/inspector'
import { templateShowcases } from '../../src/lib/templates/registry'

vi.mock('@/components/ui/input', () => ({ Input: 'input' }))
vi.mock('@/components/ui/textarea', () => ({ Textarea: 'textarea' }))

const block = '../../payload-components/source/blocks/ContactRoutingForm'
const { ContactRoutingForm } = await import(`${block}/config`)
const { ContactRoutingFormBlock } = await import(`${block}/Component`)
const forms = templateShowcases.flatMap((template) =>
  template.pages.flatMap((page) =>
    page.sections.flatMap((section) =>
      section.componentSlug === 'contact-routing-form'
        ? [{ page: `${template.slug}/${page.path}`, content: section.content }]
        : [],
    ),
  ),
)

describe('curated contact forms', () => {
  it('has a case for every custom form, including both civic routes', () => {
    expect(forms).toHaveLength(14)
    expect(forms.map((item) => item.page)).toEqual(
      expect.arrayContaining(['civic-council/contact', 'civic-council/report']),
    )
  })

  it.each(forms)(
    'keeps every authored label in order and stays disabled on $page',
    ({ content }) => {
      const draft = adaptContact(content)
      expect(draft).not.toHaveProperty('action')
      expect(draft.customFields.map((field) => field.label)).toEqual(content.formLabels)
      expect(
        draft.channels.map(({ description, label, value }) => ({ description, label, value })),
      ).toEqual(content.channels)
      const html = renderToStaticMarkup(<ContactRoutingFormBlock {...draft} />)
      expect(html).not.toContain('<form')
      expect(html).toMatch(/<fieldset[^>]*disabled=""/)
      expect(html).toContain('role="status"')
      const twin = twinContent('contact-routing-form', draft) as ContactRoutingFormDemoContent
      expect(twin.formConfigured).toBe(false)
      const preview = renderToStaticMarkup(<ContactRoutingFormDemo content={twin} />)
      for (const view of [html, preview]) {
        let previous = -1
        for (const label of content.formLabels) {
          const index = view.indexOf(`>${label}<`, previous + 1)
          expect(index).toBeGreaterThan(previous)
          previous = index
        }
      }
      for (const { type, value } of draft.channels) {
        if (type === 'text') expect(html).toContain(`>${value}</span>`)
        if (type === 'email') expect(html).toContain(`href="mailto:${value}"`)
      }
    },
  )

  it('maps native controls to the right positions and only enables a configured handler', () => {
    const health = adaptContact(forms.find((f) => f.page === 'healthcare-clinic/book')!.content)
    expect(health.customFields.map((f) => f.inputType)).toEqual([
      'text',
      'date',
      'tel',
      'email',
      'textarea',
    ])
    const restaurant = adaptContact(
      forms.find((f) => f.page === 'restaurant-bistro/visit')!.content,
    )
    expect(restaurant.customFields.map((f) => f.inputType)).toEqual([
      'text',
      'tel',
      'text',
      'date',
      'textarea',
    ])
    for (const action of ['', 'https://external.invalid', '//external.invalid']) {
      const html = renderToStaticMarkup(<ContactRoutingFormBlock {...restaurant} action={action} />)
      expect(html).not.toContain('<form')
      expect(html).toMatch(/<fieldset[^>]*disabled=""/)
    }
    const html = renderToStaticMarkup(
      <ContactRoutingFormBlock {...restaurant} action="/inquiries" />,
    )
    expect(html).toContain('action="/inquiries"')
    expect(html).toContain('method="post"')
    expect(html).not.toContain('disabled')
    expect(html).toMatch(/type="tel"[^>]*name="phone"/)
    expect(html).toMatch(/type="date"[^>]*name="date"/)
    expect(html).not.toContain('type="email"')
    expect(html).toContain('name="website"')
  })

  it('preserves existing labels, controls and POST keys without custom fields', () => {
    const html = renderToStaticMarkup(
      <ContactRoutingFormBlock
        formTitle="Contact us"
        formLabels={{ name: 'Your full name' }}
        action="/api/contact"
      />,
    )
    expect(html).toContain('Your full name')
    expect(html).toContain('action="/api/contact"')
    expect([...html.matchAll(/ name="([^"]+)"/g)].map((match) => match[1])).toEqual([
      'name',
      'email',
      'organization',
      'phone',
      'message',
      'website',
    ])
    expect(html.match(/ required=""/g)).toHaveLength(3)
  })

  it('keeps field keys distinct and reserves the honeypot', () => {
    const { validate } = ContactRoutingForm.fields.find(
      (field: { name: string }) => field.name === 'customFields',
    )
    for (const { content } of forms) expect(validate(adaptContact(content).customFields)).toBe(true)
    expect(validate([{ fieldName: 'location' }, { fieldName: 'location' }])).not.toBe(true)
    expect(validate([{ fieldName: 'website' }])).not.toBe(true)
    expect(validate([{ fieldName: 'field[]' }])).not.toBe(true)
    expect(validate(13)).not.toBe(true)
    expect(validate([])).toBe(true)
  })
})
