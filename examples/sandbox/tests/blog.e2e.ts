import { expect, test } from '@playwright/test'

const headers = { Origin: 'http://127.0.0.1:3230' }
const guides = [
  { slug: 'editable-hero', block: 'hero-aurora', action: 'Edit the homepage', target: 'home' },
  {
    slug: 'pricing-plans',
    block: 'pricing-cards',
    action: 'Edit the pricing page',
    target: 'pricing',
  },
  {
    slug: 'post-archive',
    block: 'collection-query',
    action: 'Edit this post',
    target: 'post-archive',
  },
]

test('read and filter the public blog without allocating a private session', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/posts')
  await expect(page.locator('.blog h3 a')).toHaveCount(3)
  await page.getByRole('link', { name: 'How we built this' }).click()
  await expect(page.getByRole('heading', { name: 'How we built Relay' })).toBeVisible()
  await expect(page.locator('.blog h3 a')).toHaveCount(3)
  await page.getByRole('link', { name: 'Publishing' }).click()
  await expect(page.locator('.blog h3 a')).toHaveCount(1)
  await page.reload()
  await expect(page.locator('.blog h3 a')).toHaveCount(1)
  await page.getByRole('link', { name: 'Publish once, update two pages' }).click()
  await expect(page).toHaveURL(/\/posts\/post-archive$/)
  await expect(page.getByRole('button', { name: 'Edit this post' })).toBeInViewport()
  expect(
    (await page.context().cookies()).find((cookie) => cookie.name === 'pc-sandbox'),
  ).toBeUndefined()
  expect((await page.request.get('/api/posts')).status()).toBe(403)
  expect((await page.request.get('/posts/no-such-post')).status()).toBe(404)
})

test('the blog offers the whole template and a manual copy fallback', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await page.goto('/posts')
  await page.getByRole('button', { name: 'Copy install command' }).click()
  await expect(page.getByRole('status')).toHaveText('Select and copy the command manually.')
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(
    'npx payload-components add-template saas-launch',
  )
})

test('each guide offers the documented command and opens the exact example it describes', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  for (const { slug, block, action, target } of guides) {
    await page.goto('/posts/' + slug)
    const panel = page.locator('article aside')
    await expect(panel.getByRole('link', { name: 'Block docs' })).toHaveAttribute(
      'href',
      'https://www.payload-components.xyz/docs/components/' + block,
    )
    await panel.getByRole('button', { name: 'Copy install command' }).click()
    await expect(panel.getByRole('status')).toHaveText('Copied')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'npx payload-components add ' + block,
    )
    await panel.getByRole('button', { name: action }).click()
    await expect(page).toHaveURL(/\/admin\/collections\/(pages|posts)\/\d+$/)
    const url = new URL(page.url())
    const doc = await page.request.get(url.pathname.replace('/admin/collections/', '/api/'))
    expect((await doc.json()).slug).toBe(target)
  }
})

test('publishing a card updates the blog and homepage only in this editor’s copy', async ({
  page,
  request,
}) => {
  await page.goto('/posts/post-archive')
  await page.getByRole('button', { name: 'Edit this post' }).click()
  await expect(page).toHaveURL(/\/admin\/collections\/posts\/\d+$/)
  const endpoint = new URL(page.url()).pathname.replace('/admin/collections/', '/api/')
  const api = page.request
  const description = 'A private publishing change visible only in this session.'
  const update = await api.patch(endpoint, {
    headers,
    data: { meta: { description }, _status: 'published' },
  })
  expect(update.ok()).toBe(true)
  for (const path of ['/posts', '/', '/posts/post-archive']) {
    await page.goto(path)
    await expect(page.getByText(description, { exact: true })).toBeVisible()
    expect(await (await request.get(path)).text()).not.toContain(description)
  }
  expect((await api.delete(endpoint, { headers })).ok()).toBe(true)
  expect((await api.get('/posts/post-archive')).status()).toBe(404)
  expect((await request.get('/posts/post-archive')).status()).toBe(200)
  await page.goto('/')
  await expect(page.locator('.blog h3 a')).toHaveCount(2)
})
