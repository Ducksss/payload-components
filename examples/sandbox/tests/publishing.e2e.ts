import { test, expect } from '@playwright/test'

const headers = { Origin: 'http://127.0.0.1:3230' }

test('direct admin entry opens the native dashboard and can create an editable page', async ({
  page,
}) => {
  await page.goto('/admin')
  await expect(page.getByText('A Payload Components sandbox', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Explore Payload CMS' })).toBeVisible()
  await page.getByRole('button', { name: 'Open CMS' }).click()
  await expect(page.getByRole('heading', { name: 'Make Relay yours.' })).toBeVisible()
  for (const collection of ['Pages', 'Posts', 'Categories', 'Media']) {
    await expect(page.getByRole('link', { name: 'Show all ' + collection })).toBeAttached()
  }
  await page.getByRole('link', { name: 'New page', exact: true }).click()
  await page.locator('#field-title').fill('Release notes')
  await page.getByRole('button', { name: 'Add Layout' }).click()
  const drawer = page.getByRole('dialog')
  await expect(drawer.getByRole('button', { name: 'Hero Video', exact: true })).toBeVisible()
  await drawer.getByRole('button', { name: 'Collection Query', exact: true }).click()
  await expect(page.locator('.blocks-field__row')).toHaveCount(1)
  const published = page.waitForResponse((response) => {
    const url = new URL(response.url())
    return (
      /^\/api\/pages(\/\d+)?$/.test(url.pathname) &&
      !url.searchParams.has('draft') &&
      ['POST', 'PATCH'].includes(response.request().method())
    )
  })
  await page.getByRole('button', { name: /^Publish( changes)?$/ }).click()
  expect((await published).ok()).toBe(true)
  await expect(page).toHaveURL(/\/admin\/collections\/pages\/\d+$/)
  const url = page.url()
  await page.goto('/release-notes')
  await expect(
    page.getByRole('link', { name: 'Ship a new headline without a deploy' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Edit in Payload' }).click()
  await expect(page).toHaveURL(url)
})

test('drafts, publication, restore and deletion stay in one private copy', async ({
  page,
  request,
}) => {
  for (const api of [page.request, request]) {
    const opened = await api.post('/session', {
      headers,
      form: { action: 'dashboard' },
      maxRedirects: 0,
    })
    expect(opened.headers().location).toBe(headers.Origin + '/admin')
  }
  const api = page.request
  const otherEditor = (await (await request.get('/api/users/me')).json()).user.id
  const result = await api.post('/api/pages?draft=true', {
    headers,
    data: {
      title: 'A draft',
      slug: 'first-copy',
      owner: otherEditor,
      layout: [
        {
          blockType: 'collectionQuery',
          populateBy: 'collection',
          layout: 'list',
          sort: '-publishedAt',
          limit: 3,
        },
      ],
    },
  })
  expect(result.status()).toBe(201)
  const { doc } = await result.json()
  const endpoint = '/api/pages/' + doc.id
  expect(doc._status).toBe('draft')
  expect([403, 404]).toContain((await request.get(endpoint + '?draft=true')).status())
  await page.goto('/first-copy')
  await expect(
    page.getByRole('link', { name: 'Ship a new headline without a deploy' }),
  ).toHaveCount(0)
  await page.goto('/preview/pages/' + doc.id)
  await expect(
    page.getByRole('link', { name: 'Ship a new headline without a deploy' }),
  ).toBeVisible()
  const published = await api.patch(endpoint, {
    headers,
    data: { _status: 'published', title: 'Initial release' },
  })
  expect(published.ok()).toBe(true)
  const versions = await (
    await api.get('/api/pages/versions?where[parent][equals]=' + doc.id)
  ).json()
  const version = versions.docs.find(
    (v: { version: { title: string } }) => v.version.title === 'Initial release',
  )
  expect(version).toBeTruthy()
  await page.goto('/first-copy')
  await expect(page.getByRole('link', { name: 'Initial release' })).toBeVisible()
  expect(
    (
      await api.patch(endpoint, {
        headers,
        data: { title: 'Updated release', _status: 'published' },
      })
    ).ok(),
  ).toBe(true)
  expect((await api.post('/api/pages/versions/' + version.id, { headers, data: {} })).ok()).toBe(
    true,
  )
  expect((await (await api.get(endpoint)).json()).title).toBe('Initial release')
  expect((await api.delete(endpoint, { headers })).ok()).toBe(true)
  expect((await api.get(endpoint)).ok()).toBe(false)
  expect((await (await request.get('/api/pages')).json()).totalDocs).toBe(5)
})

test('post filters, articles and the rich text editor share the same content', async ({ page }) => {
  const api = page.request
  await api.post('/session', { headers, form: { action: 'dashboard' }, maxRedirects: 0 })
  await page.goto('/posts')
  await page
    .getByRole('navigation', { name: 'Filter posts by category' })
    .getByRole('link', { name: 'Page blocks' })
    .click()
  await expect(page.getByRole('link', { name: 'Publish once, update two pages' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Ship a new headline without a deploy' }).click()
  await expect(page.getByText(/Relay’s homepage opens/)).toBeVisible()
  await page.getByRole('button', { name: 'Edit in Payload' }).click()
  await expect(page).toHaveURL(/\/admin\/collections\/posts\/\d+$/)
  await expect(page.locator('[contenteditable=true]').first()).toContainText(
    'Relay’s homepage opens',
  )
})
