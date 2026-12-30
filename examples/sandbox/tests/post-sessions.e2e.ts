import { expect, test, type APIRequestContext } from '@playwright/test'

const headers = { Origin: 'http://127.0.0.1:3230' }
const list = '/admin/collections/posts'

async function session(api: APIRequestContext, page: string, action: 'start' | 'reset' = 'start') {
  const response = await api.post('/session', { headers, form: { action, page }, maxRedirects: 0 })
  expect(response.status()).toBe(303)
  const url = new URL(response.headers().location)
  expect(url.origin).toBe(headers.Origin)
  return url.pathname + url.search + url.hash
}

test('each visitor opens their own copy of the selected article and keeps edits until reset', async ({
  page,
  request,
}) => {
  const article = 'posts/pricing-plans'
  const editor = page.request
  const first = await session(editor, article)
  const second = await session(request, article)
  for (const path of [first, second]) expect(path).toMatch(/^\/admin\/collections\/posts\/\d+$/)
  expect(second).not.toBe(first)
  const endpoint = first.replace(list, '/api/posts')
  const original = await (await editor.get(endpoint)).json()
  expect(original.slug).toBe('pricing-plans')
  expect([403, 404]).toContain((await request.get(endpoint)).status())
  const title = 'Our revised pricing plans'
  const update = await editor.patch(endpoint, {
    headers,
    data: { title, slug: original.slug, generateSlug: false, _status: 'published' },
  })
  expect(update.ok()).toBe(true)
  expect(await session(editor, article)).toBe(first)
  expect((await (await editor.get(endpoint)).json()).title).toBe(title)
  expect((await (await request.get(second.replace(list, '/api/posts'))).json()).title).toBe(
    original.title,
  )

  expect(await session(editor, article, 'reset')).toBe('/posts/pricing-plans')
  const restored = await session(editor, article)
  expect((await (await editor.get(restored.replace(list, '/api/posts'))).json()).title).toBe(
    original.title,
  )
  expect(await session(request, article)).toBe(second)
})

test('archive and custom article actions stay in Posts even after deletion', async ({
  request,
}) => {
  expect(await session(request, 'posts')).toBe(list)
  expect(await session(request, 'posts')).toBe(list)
  const { docs } = await (await request.get('/api/posts?limit=1&depth=0')).json()
  const created = await request.post('/api/posts', {
    headers,
    data: {
      title: 'Guest article',
      slug: 'guest-article',
      content: docs[0].content,
      _status: 'published',
    },
  })
  expect(created.status()).toBe(201)
  const { doc } = await created.json()
  expect(await session(request, 'posts/guest-article')).toBe(list + '/' + doc.id)
  expect((await request.delete('/api/posts/' + doc.id, { headers })).ok()).toBe(true)
  expect(await session(request, 'posts/guest-article')).toBe(list)
  expect(await session(request, 'posts/guest-article', 'reset')).toBe('/posts')
  expect(await session(request, 'posts', 'reset')).toBe('/posts')
})

test('unknown or malformed post paths cannot control the redirect', async ({ request }) => {
  for (const path of ['posts/missing', 'posts/../../admin', 'posts//example.org', 'posts/home']) {
    expect(await session(request, path)).toBe(list)
  }
  expect(await session(request, 'posts/../admin?next=//example.org', 'reset')).toBe('/posts')
})
