import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

import { componentEntries } from '../../src/lib/component-catalog'
import { parseRecipe } from '../../src/lib/install-recipe'
import { templatePreviewHref, templateShowcases } from '../../src/lib/templates/registry'
import { templateCategoryGroups } from '../../src/lib/templates/types'
import { themeCSS } from '../../tools/payload-components/theme-css'
import { grantConsent } from './support/consent'
import { expectNoHorizontalOverflow } from './support/horizontal-overflow'

const base = `http://localhost:${process.env.E2E_PORT ?? '3100'}`

function groupSize(group: keyof typeof templateCategoryGroups) {
  const categories: readonly string[] = templateCategoryGroups[group]
  return templateShowcases.filter((template) => categories.includes(template.category)).length
}

for (const width of [390, 1280]) {
  test(`exported CSS and pinned recipe match catalog choices at ${width}px`, async ({
    context,
    page,
  }) => {
    await grantConsent(context)
    await page.setViewportSize({ width, height: 844 })
    await page.goto(`${base}/components?q=hero`)
    const add = page.getByRole('button', { name: 'Add hero-basic to the install command' })
    await add.focus()
    await add.press('Space')
    await expect(page).toHaveURL(/add=hero-basic/)
    await page.locator('#hero-basic h3 a').click()
    await expect(page).toHaveURL(/docs\/components\/hero-basic/)
    await page.goBack()
    await expect(page.locator('#hero-basic')).toHaveAttribute('data-selected', 'true')
    await page.getByRole('button', { name: 'Add hero-split to the install command' }).click()
    if (width < 1024)
      await page.getByRole('button', { name: 'Preview colours and corner radius' }).click()
    const brand = page.getByRole('radio', { name: 'Violet' })
    await brand.focus()
    await brand.press('Space')
    const corners = page.getByRole('radio', { name: 'Sharp' })
    await corners.focus()
    await corners.press('Space')
    const theme = { hue: 310, radiusRem: 0 }
    for (const format of ['CSS', 'JSON']) {
      const button = page.getByRole('button', {
        name: format === 'CSS' ? 'Export CSS' : 'Save recipe',
      })
      await button.click()
      const modal = page.getByRole('dialog')
      await expect(modal).toBeVisible()
      await expect(modal.locator('code')).toContainText('--dry-run')
      expect(await modal.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true)
      const done = page.waitForEvent('download')
      await modal.getByRole('button', { name: `Download ${format}` }).click()
      const file = await done
      const text = await readFile(await file.path(), 'utf8')
      if (format === 'CSS') expect(text).toBe(themeCSS(theme))
      else
        expect(parseRecipe(text)).toEqual({
          schemaVersion: 1,
          theme,
          components: ['hero-basic', 'hero-split'].map((slug) => ({
            slug,
            version: componentEntries.find((item) => item.slug === slug)!.version,
          })),
        })
      await page.keyboard.press('Escape')
      await expect(button).toBeFocused()
    }
    const frame = page.locator('#hero-split > .preview-scope > [aria-hidden="true"]')
    expect(await frame.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1)
    await expectNoHorizontalOverflow(page, 'theme and recipe selection')
  })

  test(`gallery artwork and grouped choices fit the first viewport at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto(`${base}/templates`)
    const visible = page.locator('main article img')
    await expect(visible.first()).toBeInViewport({ ratio: 0.5 })
    const explore = page.getByRole('link', { name: /Explore the .+ template/ }).first()
    await expect(explore).toBeInViewport({ ratio: 1 })
    await expect(explore).toBeEnabled()
    await explore.click({ trial: true })
    if (width >= 1024) {
      await expect(visible.nth(1)).toBeInViewport({ ratio: 0.5 })
      await page.getByRole('button', { name: /Showcase work/ }).click()
    } else {
      await page
        .getByRole('combobox', { name: 'Filter templates by category' })
        .selectOption('creative')
    }
    await expect(page.locator('main article')).toHaveCount(groupSize('creative'))
    await expect(page).toHaveURL(/category=creative/)
    await page.reload()
    await expect(page.locator('main article')).toHaveCount(groupSize('creative'))
    await page.goto(`${base}/templates?category=restaurant`)
    await expect(page.locator('main article')).toHaveCount(1)
    await expect(page.locator('main article')).toContainText('Restaurant Bistro')
    await expectNoHorizontalOverflow(page, 'gallery')
  })
}

test('template search combines brand, industry and category and clears without losing focus', async ({
  page,
}) => {
  await page.goto(`${base}/templates?category=business`)
  const search = page.getByRole('searchbox', { name: 'Search templates' })
  const results = page.locator('main article')
  await expect(results).toHaveCount(groupSize('business'))
  await search.fill('  restaurant   TANSY ')
  await expect(results).toHaveCount(1)
  const card = results.first()
  await expect(card.getByRole('heading', { name: 'Tansy' })).toBeVisible()
  await expect(card.getByRole('link', { name: /Concept preview/ })).toHaveAttribute(
    'href',
    '/templates/restaurant-bistro/preview',
  )
  await card.locator('summary').click()
  await expect(card.getByText('5 curated drafts')).toBeVisible()
  await expect(card.getByRole('link', { name: 'Use template — Tansy' })).toHaveAttribute(
    'href',
    '/templates/restaurant-bistro',
  )
  await search.fill('Relay')
  await expect(results).toHaveCount(0)
  await expect(page).toHaveURL(`${base}/templates?category=business`)
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(search).toBeFocused()
  await expect(search).toHaveValue('')
  await expect(page).toHaveURL(`${base}/templates`)
  await expect(results).toHaveCount(templateShowcases.length)
})

test('gallery groups and industry filters lead to the expected previews', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(`${base}/templates`)
  const filter = page.getByRole('combobox', { name: 'Filter templates by category' })
  const gallery = page.locator('main article')
  const previews = gallery.locator('a[href$="/preview"]')
  const industries = (await filter.locator('option').allTextContents()).slice(
    1 + Object.keys(templateCategoryGroups).length,
  )
  expect(industries).toEqual([...industries].sort((a, b) => a.localeCompare(b, 'en')))
  const all: string[] = []
  for (const [group, examples] of [
    [
      'business',
      [
        'hotel-retreat',
        'outdoor-adventure',
        'pet-care',
        'floral-studio',
        'surf-school',
        'rail-journey',
      ],
    ],
    ['creative', ['architecture-office', 'editorial-magazine', 'classic-garage', 'dance-studio']],
    [
      'products',
      [
        'fashion-label',
        'developer-tools',
        'ceramics-shop',
        'type-foundry',
        'gelato-shop',
        'watch-atelier',
      ],
    ],
    ['community', ['running-club', 'cinema-program', 'recipe-journal', 'planetarium-show']],
  ] as const) {
    await filter.selectOption(group)
    await expect(previews).toHaveCount(groupSize(group))
    await expect(gallery.locator(`a[href="${templatePreviewHref(examples[0])}"]`)).toBeVisible()
    const shown = await previews.evaluateAll((links) =>
      links.map((link) => link.getAttribute('href')!),
    )
    expect(shown).toEqual(expect.arrayContaining(examples.map((slug) => templatePreviewHref(slug))))
    all.push(...shown)
  }
  // Every preview must appear in exactly one group.
  expect(all.sort()).toEqual(templateShowcases.map(({ slug }) => templatePreviewHref(slug)).sort())

  for (const category of new Set(templateShowcases.map((template) => template.category))) {
    await filter.selectOption(category)
    const expected = templateShowcases.filter((template) => template.category === category)
    await expect(gallery).toHaveCount(expected.length)
    for (const { slug } of expected) {
      await expect(gallery.locator(`a[href="${templatePreviewHref(slug)}"]`)).toBeVisible()
    }
    await expect(page).toHaveURL(`${base}/templates?category=${category}`)
  }
  await filter.selectOption('all')
  const search = page.getByRole('searchbox', { name: 'Search templates' })
  await search.fill('Vesper Saturn')
  await expect(gallery).toHaveCount(1)
  await expect(previews).toHaveAttribute('href', templatePreviewHref('planetarium-show'))
  // This dish appears in a recipe title, outside the brand and navigation labels.
  await search.fill('burst tomato spaghetti')
  await expect(gallery).toHaveCount(1)
  await expect(previews).toHaveAttribute('href', templatePreviewHref('recipe-journal'))
  await search.fill('grooming')
  await expect(gallery).toHaveCount(1)
  await expect(previews).toHaveAttribute('href', templatePreviewHref('pet-care'))
  await search.fill('casa noria')
  await expect(gallery).toHaveCount(1)
  await expect(gallery.getByRole('heading', { name: 'Casa Nòria' })).toBeVisible()
  await expectNoHorizontalOverflow(page, 'hotel gallery search')
})
