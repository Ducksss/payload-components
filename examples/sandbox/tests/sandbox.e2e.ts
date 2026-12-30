import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type APIRequestContext } from '@playwright/test'
import sharp from 'sharp'
import samples from '../src/samples.json' with { type: 'json' }

const publicRoutes = [
  ...samples.map(({ slug }) => slug),
  'posts',
  'posts/editable-hero',
  'posts/pricing-plans',
  'posts/post-archive',
]
const original = 'Answer every product question with numbers you can trust.'
const edited = 'A headline in one private session.'
const headers = { Origin: 'http://127.0.0.1:3230' }

test('all five public pages render on mobile, with local media and inert forms', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (request) => {
    if (request.method() === 'POST') errors.push(request.url())
  })
  await page.setViewportSize({ width: 375, height: 812 })
  for (const sample of samples) {
    const path = sample.slug === 'home' ? '/' : '/' + sample.slug
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    expect(response?.headers()['x-robots-tag']).toContain('noindex')
    await expect(page.locator('main > section')).toHaveCount(sample.layout.length)
    await expect(page.getByRole('button', { name: 'Edit in Payload' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    await page.locator('main img').evaluateAll((images) =>
      Promise.all(
        images.map(async (image) => {
          const img = image as HTMLImageElement
          img.loading = 'eager'
          await img.decode()
          if (!img.naturalWidth) throw new Error(img.src)
        }),
      ),
    )
  }
  const form = page.locator('main form')
  await form.locator('input[name=name]').fill('Sample')
  await form.locator('input[name=email]').fill('sample@example.com')
  await form.locator('textarea').fill('This should stay in the browser.')
  await form.locator('button[type=submit]').click()
  await expect(page.getByRole('status')).toContainText('No information was sent')
  expect(errors).toEqual([])
})

test('the public demo renders in monochrome, including the illustrations', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  for (const slug of publicRoutes) {
    await page.goto(slug === 'home' ? '/' : '/' + slug)
    await page.locator('main img').evaluateAll(async (images) => {
      await Promise.all(
        images.map((image) => {
          const img = image as HTMLImageElement
          img.loading = 'eager'
          return img.decode()
        }),
      )
    })
    const screenshot = await page.screenshot({ fullPage: true, animations: 'disabled' })
    const pixels = await sharp(screenshot).removeAlpha().raw().toBuffer()
    let colored = 0
    for (let i = 0; i < pixels.length; i += 3) {
      const r = pixels[i],
        g = pixels[i + 1],
        b = pixels[i + 2]
      if (Math.max(r, g, b) - Math.min(r, g, b) > 3) colored++
    }
    expect(colored, slug + ' has non-gray pixels').toBe(0)
  }
})

test('Open CMS starts a session and returns to its dashboard on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open CMS' }).click()
  await expect(page).toHaveURL(/\/admin$/)
  await expect(page.getByRole('heading', { name: 'Make Relay yours.' })).toBeVisible()
  await expect(page.getByText('A Payload Components sandbox', { exact: true })).toBeVisible()
  const me = async () => (await (await page.request.get('/api/users/me')).json()).user.id
  const editor = await me()
  await page.goto('/')
  await expect(page.locator('main img[src*="/samples/"]').first()).toBeAttached()
  await expect(page.getByRole('button', { name: 'Edit in Payload' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.getByText('Open CMS', { exact: true }).click()
  await expect(page).toHaveURL(/\/admin$/)
  expect(await me()).toBe(editor)
})

test('the sandbox shell and installed blocks pass axe on desktop and mobile', async ({ page }) => {
  for (const width of [1280, 375]) {
    await page.setViewportSize({ width, height: 820 })
    for (const slug of publicRoutes) {
      await page.goto(slug === 'home' ? '/' : '/' + slug)
      await expect(page.getByRole('banner')).toContainText('A Payload Components sandbox')
      await expect(
        page.getByRole('banner').getByRole('link', { name: 'Payload Components' }),
      ).toBeInViewport()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(violations, slug + ' at ' + width + 'px').toEqual([])
    }
  }
})

test('edit in Payload, preview before saving, then reset to a fresh copy', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await page.getByRole('button', { name: 'Edit in Payload' }).click()
  await expect(page).toHaveURL(/\/admin\/collections\/pages\/\d+$/)
  const editorURL = page.url()
  await expect(page.getByRole('heading', { name: 'Home', exact: true })).toBeVisible()
  const add = page.getByRole('button', { name: 'Add Layout' })
  await add.click()
  const drawer = page.getByRole('dialog')
  await expect(drawer.getByRole('button', { name: 'Hero Aurora', exact: true })).toBeVisible()
  await drawer.getByRole('button', { name: 'Hero Basic', exact: true }).click()
  const rows = page.locator('.blocks-field__row')
  await expect(rows).toHaveCount(10)
  await expect(rows.last()).toContainText('Hero Basic')
  await rows.last().locator('.array-actions__button').first().click()
  await page.getByRole('button', { name: 'Move Up', exact: true }).click()
  await expect(rows.nth(8)).toContainText('Hero Basic')
  await rows.nth(8).locator('.array-actions__button').first().click()
  await page.getByRole('button', { name: 'Remove', exact: true }).click()
  await expect(rows).toHaveCount(9)
  await expect(page.getByRole('button', { name: 'Exit Live Preview', exact: true })).toBeVisible()
  const preview = page.frameLocator('iframe').first()
  await expect(preview.getByRole('heading', { name: original })).toBeVisible()
  await page.getByRole('button', { name: 'Show All', exact: true }).first().click()
  await page.locator('#field-layout__0__title').fill(edited)
  await expect(preview.getByRole('heading', { name: edited })).toBeVisible()
  // Live Preview shows the autosave while the public route retains the last publish.
  expect(await (await page.request.get('/')).text()).toContain(original)
  const saved = page.waitForResponse(
    (r) => r.request().method() === 'PATCH' && r.url().includes('/api/pages/'),
  )
  await page.getByRole('button', { name: 'Publish changes', exact: true }).click()
  expect((await saved).ok()).toBe(true)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: edited })).toBeVisible()
  await page.getByRole('button', { name: 'Edit in Payload' }).click()
  await expect(page).toHaveURL(editorURL)
  await page.goto('/')
  await page.getByRole('button', { name: 'Reset sandbox' }).click()
  await page.getByRole('button', { name: 'Keep editing' }).click()
  await expect(page.getByRole('heading', { name: edited })).toBeVisible()
  await page.getByRole('button', { name: 'Reset sandbox' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reset sandbox' }).click()
  await expect(page.getByRole('heading', { name: original })).toBeVisible()
  expect(errors).toEqual([])
})

async function begin(api: APIRequestContext) {
  const response = await api.post('/session', {
    form: { action: 'start', page: 'product' },
    headers,
    maxRedirects: 0,
  })
  expect(response.status()).toBe(303)
  const cookie = response.headers()['set-cookie']
  expect(cookie).toMatch(/HttpOnly/i)
  expect(cookie).toMatch(/SameSite=Lax/i)
  const id = Number(response.headers().location.split('/').at(-1))
  const own = await api.get('/api/pages/' + id)
  expect((await own.json()).slug).toBe('product')
  return id
}

test('the site and admin keep server time when the browser clock is fast', async ({ page }) => {
  await begin(page.request)
  await page.clock.install({ time: Date.now() + 31 * 60_000 })
  for (const route of ['/admin', '/?expired=1']) {
    await page.goto(route)
    const clock = page.locator('.session-time')
    await expect(clock).toHaveText(/^(30:00|29:\d\d)$/)
    await page.clock.fastForward(5_000)
    await expect(clock).toHaveText(/^29:\d\d$/)
    await expect(page.getByText('Your session expired.', { exact: false })).toHaveCount(0)
    expect(new URL(page.url()).pathname).toBe(route.split('?')[0])
  }
  await page.context().clearCookies()
  await page.clock.fastForward(30 * 60_000)
  await expect(page.getByRole('status')).toContainText('Your session expired.')
  await expect(page.locator('.session-time')).toHaveCount(0)
})

test('guest accounts can only read and edit their own pages', async ({
  request,
  browser,
  baseURL,
}) => {
  const other = await browser.newContext({ baseURL })
  try {
    expect((await request.get('/api/pages')).status()).toBe(403)
    expect(
      (
        await request.post('/session', {
          form: { action: 'start' },
          headers: { Origin: 'https://example.net' },
        })
      ).status(),
    ).toBe(403)
    const first = await begin(request)
    const second = await begin(other.request)
    expect(first).not.toBe(second)
    const listing = await (await request.get('/api/pages')).json()
    expect(listing.totalDocs).toBe(5)
    expect(listing.docs.some((p: { id: number }) => p.id === second)).toBe(false)
    const me = await (await request.get('/api/users/me')).json()
    expect(me.user.tokenHash).toBeUndefined()
    expect((await (await request.get('/api/users')).json()).totalDocs).toBe(1)
    expect((await request.post('/api/users/first-register', { headers, data: {} })).status()).toBe(
      403,
    )
    expect(
      (
        await request.post('/api/pages', {
          headers,
          data: { title: 'Reserved path', slug: 'admin' },
        })
      ).status(),
    ).toBe(400)
    expect([403, 404]).toContain(
      (await request.delete('/api/pages/' + second, { headers })).status(),
    )
    expect([403, 404]).toContain((await request.get('/api/pages/' + second)).status())
    expect([403, 404]).toContain(
      (
        await request.patch('/api/pages/' + second, { headers, data: { title: 'Cross-session' } })
      ).status(),
    )
    expect(
      (
        await request.patch('/api/pages/' + first, {
          headers: { Origin: 'https://example.net' },
          data: { title: 'Cross-origin' },
        })
      ).status(),
    ).toBe(403)
    const otherUser = await (await other.request.get('/api/users/me')).json()
    const own = await request.patch('/api/pages/' + first, {
      headers,
      data: { title: 'Private', slug: 'other', owner: otherUser.user.id },
    })
    expect(own.ok()).toBe(true)
    expect(await (await request.get('/api/pages/' + first)).json()).toMatchObject({
      title: 'Private',
      slug: 'other',
    })
    expect((await (await other.request.get('/api/pages/' + second)).json()).title).toBe('Product')
    const versions = await (await other.request.get('/api/pages/versions?limit=20')).json()
    expect(versions.docs.length).toBeGreaterThan(0)
    for (const version of versions.docs) {
      expect([403, 404]).toContain(
        (await request.get('/api/pages/versions/' + version.id)).status(),
      )
    }
    expect([403, 404]).toContain(
      (
        await request.post('/api/pages/versions/' + versions.docs[0].id, { headers, data: {} })
      ).status(),
    )
    expect([403, 404]).toContain(
      (await other.request.get('/api/pages/' + first + '?draft=true')).status(),
    )
    await request.post('/session', { headers, form: { action: 'end' } })
    expect((await request.get('/api/pages')).status()).toBe(403)
    expect((await (await other.request.get('/api/pages')).json()).totalDocs).toBe(5)
  } finally {
    await other.close()
  }
})

test('scheduled cleanup requires the cron token and preserves live editors', async ({
  request,
}) => {
  await request.post('/session', { headers, form: { action: 'dashboard' }, maxRedirects: 0 })
  const route = '/session/cleanup'
  for (const authorization of ['', 'Bearer disposable-cleanup-xxxx']) {
    expect((await request.get(route, { headers: { authorization } })).status()).toBe(401)
  }
  const response = await request.get(route, {
    headers: { authorization: 'Bearer disposable-cleanup-test' },
  })
  expect(response.ok()).toBe(true)
  expect(response.headers()['cache-control']).toContain('no-store')
  expect(await response.json()).toHaveProperty('removed')
  expect((await (await request.get('/api/users/me')).json()).user.id).toBeTruthy()
})
