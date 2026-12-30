import { expect, test } from '@playwright/test'

import { grantConsent } from './support/consent'

const baseURL = `http://localhost:${process.env.E2E_PORT ?? '3100'}`

test.beforeEach(async ({ context }) => grantConsent(context))

test('phone navigation keeps search, the docs drawer and site links in a single bar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto(`${baseURL}/docs`)
  const bar = page.getByRole('banner')
  const search = bar.getByRole('button', { name: 'Open Search' })
  const sidebar = bar.getByRole('button', { name: 'Open Sidebar' })
  await expect(bar.getByRole('button', { name: 'Open navigation' })).toBeVisible()
  await expect(search).toBeInViewport({ ratio: 1 })
  await expect(sidebar).toBeInViewport({ ratio: 1 })
  await search.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(search).toBeFocused()
  await sidebar.click()
  const drawer = page.locator('#nd-sidebar-mobile')
  await expect(drawer.getByRole('link', { name: 'Installation', exact: true })).toBeVisible()
  await drawer.getByRole('button', { name: 'Close Sidebar' }).click()
  await expect(drawer).toBeHidden()
  const contents = page.getByRole('navigation', { name: 'On this page' })
  await contents.getByRole('button').click()
  await expect(contents.getByRole('link').first()).toBeVisible()
})

test('component actions fit the article even when the tablet sidebar takes a column', async ({
  page,
}) => {
  await page.goto(`${baseURL}/docs/components/hero-basic`)
  const article = page.locator('#nd-page')
  const preview = article.getByRole('link', { name: 'Open preview in a new tab' })
  const frame = page.locator('iframe[title="Hero Basic preview"]')
  await expect(frame.contentFrame().locator('main')).toBeVisible()
  await expect.poll(async () => (await frame.boundingBox())?.height).toBeGreaterThan(160)
  const next = article.getByRole('link', { name: /^Next component:/ })
  const copy = article.getByRole('button', { name: 'Copy Markdown' })
  const description = article.locator('p').filter({ hasText: /^A headline-led marketing hero/ })
  for (const width of [320, 390, 640, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(() => document.fonts.ready)
    // The docs grid clips overflow. Check the actual controls, including the
    // rightmost button inside the separately clipped preview, against the article.
    const bounds = (await article.boundingBox())!
    for (const control of [next, copy, preview]) {
      const box = (await control.boundingBox())!
      expect(box.x + box.width, `control at ${width}px`).toBeLessThanOrEqual(
        bounds.x + bounds.width,
      )
    }
    expect((await description.boundingBox())!.width, `description at ${width}px`).toBeGreaterThan(
      bounds.width / 2,
    )
    const lines = await copy.evaluate((button) => {
      const range = document.createRange()
      range.selectNodeContents(button.lastChild!)
      return range.getClientRects().length
    })
    expect(lines, `Copy Markdown at ${width}px`).toBe(1)
    await expect(next).toBeInViewport({ ratio: 1 })
    await expect(preview).toBeInViewport({ ratio: 1 })
    // A frame that loaded before hydration must still follow reflow when
    // the user resizes the browser, without a second vertical scrollbar.
    await expect
      .poll(() =>
        frame.evaluate((el: HTMLIFrameElement) => {
          const main = el.contentDocument!.querySelector('main')!
          return Math.abs(el.clientHeight - main.getBoundingClientRect().height)
        }),
      )
      .toBeLessThanOrEqual(1)
  }
})

test('narrow install panels keep both commands readable and in sync', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto(`${baseURL}/docs/components/hero-basic`)
  const install = page.locator('[data-component-install="hero-basic"]')
  // The live frame expands above Installation as its document loads.
  const preview = page.locator('iframe[title="Hero Basic preview"]')
  await expect(preview.contentFrame().locator('main')).toBeVisible()
  await expect.poll(async () => (await preview.boundingBox())?.height).toBeGreaterThan(160)
  await expect(page.locator('html')).toHaveAttribute('data-copy-controller-ready', 'true')
  await install.getByText('pnpm', { exact: true }).click()
  await expect(install.getByRole('radio', { name: 'pnpm' })).toBeChecked()
  const commands = [
    'pnpm dlx payload-components add hero-basic',
    'pnpm dlx shadcn@latest add https://www.payload-components.xyz/r/hero-basic.json',
  ]
  await expect(install.locator('code')).toHaveText(commands)
  for (const [index, command] of commands.entries()) {
    const button = install.getByRole('button').nth(index)
    await expect(button).toHaveAttribute('data-copy-command', command)
    const code = install.locator('code').nth(index)
    expect(await code.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
})

test('catalog preview settings survive collapsing the toolbar, filtering and resizing', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 850 })
  await page.goto(`${baseURL}/components`)
  const toggle = page.getByRole('button', { name: 'Preview colours and corner radius' })
  await expect(toggle).toBeInViewport({ ratio: 1 })
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  const controls = page.locator('#catalog-theme-panel')
  await controls.getByTitle('Preview in Indigo').click()
  await controls.getByTitle('Preview with Round corners').click()
  await toggle.click()
  await expect(controls).toBeHidden()
  await page.getByLabel('Search components').fill('hero-basic')
  const card = page.locator('#hero-basic')
  await card.getByRole('button', { name: 'Add hero-basic to the install command' }).click()
  const tray = page.getByRole('region', { name: 'Selected components' })
  await expect(tray.locator('code:visible')).toHaveText('npx payload-components add hero-basic')
  await expect(tray.getByRole('button', { name: 'Copy install command' })).toBeInViewport({
    ratio: 1,
  })
  await page.setViewportSize({ width: 1024, height: 850 })
  await expect(toggle).toBeHidden()
  await expect(controls.getByRole('radio', { name: 'Indigo' })).toBeChecked()
  await expect(controls.getByRole('radio', { name: 'Round' })).toBeChecked()
  await expect(page.getByLabel('Search components')).toHaveValue('hero-basic')

  // The title link stretches across the preview. Its sibling controls
  // must remain independent without limiting navigation to the footer.
  await page.setViewportSize({ width: 390, height: 850 })
  await tray.getByRole('button', { name: 'Clear' }).click()
  await card.click({ position: { x: 80, y: 60 } })
  await expect(page).toHaveURL(`${baseURL}/docs/components/hero-basic`)
})
