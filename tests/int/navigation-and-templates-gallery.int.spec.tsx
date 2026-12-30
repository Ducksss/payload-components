import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { createElement, type FunctionComponent, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

import { LandingHeader } from '../../src/components/site/landing/LandingHeader'
import { SiteHeader, siteNavLinks } from '../../src/components/site/SiteHeader'
import { TemplateGalleryFilter } from '../../src/components/site/templates/TemplateGalleryFilter'

const repoRoot = process.cwd()

type IntlMessages = { [key: string]: string | IntlMessages }

const IntlProvider = NextIntlClientProvider as unknown as FunctionComponent<{
  locale: string
  messages: IntlMessages
}>

async function renderWithMessages(node: ReactNode) {
  const messages = JSON.parse(
    await readFile(path.join(repoRoot, 'messages', 'en.json'), 'utf8'),
  ) as IntlMessages

  return renderToStaticMarkup(createElement(IntlProvider, { locale: 'en', messages }, node))
}

describe('unified navigation header', () => {
  it('renders identical navigation markup and routes on landing and site headers', async () => {
    const [landingMarkup, siteMarkup] = await Promise.all([
      renderWithMessages(createElement(LandingHeader)),
      renderWithMessages(createElement(SiteHeader, {})),
    ])

    expect(landingMarkup).toBe(siteMarkup)
    expect(landingMarkup).toContain('data-brand="datasheet"')
    expect(landingMarkup).toContain('aria-label="Main"')
    expect(landingMarkup).toContain('aria-controls="mobile-navigation"')
    expect(siteNavLinks.map((item) => item.href)).toEqual([
      '/docs',
      '/components',
      '/templates',
      '/blog',
      '/about',
    ])
    for (const item of siteNavLinks) {
      expect(landingMarkup).toContain(`href="${item.href}"`)
    }
  })

  it('keeps landing header CSS free of legacy header rules and leaves .lp overflow unclipped', async () => {
    const landingCss = await readFile(
      path.join(repoRoot, 'src', 'components', 'site', 'landing', 'landing.css'),
      'utf8',
    )

    expect(landingCss).not.toMatch(/\.lp-top\b/)
    expect(landingCss).not.toMatch(/\.lp-nav\b/)
    expect(landingCss).toContain('.lp-logo')
    expect(landingCss).toContain(":not([data-brand='datasheet'] *):focus-visible")
  })
})

describe('TemplateGalleryFilter', () => {
  const singleItemCategories = [
    { count: 1, label: 'SaaS', value: 'saas' },
    { count: 1, label: 'Agency', value: 'agency' },
    { count: 1, label: 'Civic', value: 'civic' },
  ] as const

  const items = singleItemCategories.map((category) => ({
    card: createElement('article', null, category.label),
    category: category.value,
    slug: `${category.value}-template`,
  }))

  it('renders a labelled mobile select, desktop chip group, and single status region', async () => {
    const markup = await renderWithMessages(
      createElement(TemplateGalleryFilter, {
        categories: singleItemCategories,
        items,
      }),
    )

    expect(markup).toContain('<select')
    expect(markup).toContain('class="sr-only"')
    expect(markup).toContain('role="group"')
    expect(markup).toContain('aria-label="Filter templates by category"')
    expect(markup.match(/role="status"/g)).toHaveLength(1)
    expect(markup).toContain('Showing 3 of 3 templates')
  })

  it('hides redundant per-category counts when every category has one concept', async () => {
    const markup = await renderWithMessages(
      createElement(TemplateGalleryFilter, {
        categories: singleItemCategories,
        items,
      }),
    )

    expect(markup).toContain('All templates (3)')
    expect(markup).toContain('>SaaS</option>')
    expect(markup).not.toContain('>SaaS (1)</option>')
    expect(markup).not.toContain('>Agency (1)</option>')
    expect(markup).toContain('xl:grid-cols-3')
  })

  it('restores per-category counts automatically when any category has more than one concept', async () => {
    const markup = await renderWithMessages(
      createElement(TemplateGalleryFilter, {
        categories: [
          { count: 2, label: 'SaaS', value: 'saas' },
          { count: 1, label: 'Agency', value: 'agency' },
        ],
        items: [
          { card: createElement('article', null, 'SaaS 1'), category: 'saas', slug: 'saas-1' },
          { card: createElement('article', null, 'SaaS 2'), category: 'saas', slug: 'saas-2' },
          {
            card: createElement('article', null, 'Agency 1'),
            category: 'agency',
            slug: 'agency-1',
          },
        ],
      }),
    )

    expect(markup).toContain('All templates (3)')
    expect(markup).toContain('>SaaS (2)</option>')
    expect(markup).toContain('>Agency (1)</option>')
  })

  it('uses a single-column layout when only one concept is passed', async () => {
    const markup = await renderWithMessages(
      createElement(TemplateGalleryFilter, {
        categories: [{ count: 1, label: 'SaaS', value: 'saas' }],
        items: [items[0]],
      }),
    )

    expect(markup).toContain('md:max-w-2xl')
    expect(markup).not.toContain('xl:grid-cols-3')
  })
})
