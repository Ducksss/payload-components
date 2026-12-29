import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

import { componentEntries } from '../../src/lib/component-catalog'
import { parseRecipe } from '../../src/lib/install-recipe'
import { themeCSS } from '../../tools/payload-components/theme-css'
import { grantConsent } from './support/consent'
import { expectNoHorizontalOverflow } from './support/horizontal-overflow'

const base = `http://localhost:${process.env.E2E_PORT ?? '3100'}`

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
    const explore = page.getByRole('link', { name: 'Explore template', exact: true }).first()
    await expect(explore).toBeInViewport({ ratio: 1 })
    await expect(explore).toBeEnabled()
    await explore.click({ trial: true })
    if (width >= 1024) {
      await expect(visible.nth(1)).toBeInViewport({ ratio: 0.5 })
      await page.getByRole('button', { name: /Showcase work/ }).click()
    } else {
      await page
        .getByRole('combobox', { name: 'Filter concepts by category' })
        .selectOption('creative')
    }
    await expect(page.locator('main article')).toHaveCount(3)
    await expect(page).toHaveURL(/category=creative/)
    await page.reload()
    await expect(page.locator('main article')).toHaveCount(3)
    await page.goto(`${base}/templates?category=restaurant`)
    await expect(page.locator('main article')).toHaveCount(1)
    await expect(page.locator('main article')).toContainText('Restaurant Bistro')
    await expectNoHorizontalOverflow(page, 'gallery')
  })
}
