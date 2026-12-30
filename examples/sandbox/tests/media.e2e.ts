import { expect, test, type APIRequestContext } from '@playwright/test'
import sharp from 'sharp'

const headers = { Origin: 'http://127.0.0.1:3230' }
const start = async (api: APIRequestContext) => {
  const res = await api.post('/session', { headers, form: { action: 'start' }, maxRedirects: 0 })
  expect(res.status()).toBe(303)
}

function sample() {
  return sharp({ create: { width: 64, height: 36, channels: 3, background: '#222' } })
    .png()
    .toBuffer()
}

test('a real admin upload can be viewed, renamed and deleted only by its owner', async ({
  page,
  request,
}) => {
  const owner = page.request
  await start(owner)
  await page.goto('/admin/collections/media/create')
  await page.locator('#field-alt').fill('Monochrome sample')
  await page.locator('.file-field__hidden-input').setInputFiles({
    name: 'sample.png',
    mimeType: 'image/png',
    buffer: await sample(),
  })
  const created = page.waitForResponse(
    (r) => r.request().method() === 'POST' && new URL(r.url()).pathname === '/api/media',
  )
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  const response = await created
  expect(response.status()).toBe(201)
  const { doc } = await response.json()
  expect(doc).toMatchObject({
    alt: 'Monochrome sample',
    mimeType: 'image/webp',
    width: 64,
    height: 36,
  })
  expect(doc.imageData).toBeUndefined()
  expect(doc.owner).toBeUndefined()
  expect(doc.url).toMatch(/^\/api\/media\/file\/[a-f0-9-]+\.webp$/)
  const url = '/api/media/' + doc.id
  const file = await owner.get(doc.url)
  expect(file.status()).toBe(200)
  expect(file.headers()['content-type']).toBe('image/webp')
  expect(file.headers()['cache-control']).toContain('no-store')
  expect((await sharp(await file.body()).metadata()).format).toBe('webp')
  expect((await request.get(doc.url)).status()).toBe(403)

  await start(request)
  expect([403, 404]).toContain((await request.get(url)).status())
  expect([403, 404]).toContain((await request.get(doc.url)).status())
  expect([403, 404]).toContain(
    (await request.patch(url, { headers, data: { alt: 'Another guest' } })).status(),
  )
  expect([403, 404]).toContain((await request.delete(url, { headers })).status())
  const changed = await owner.patch(url, {
    headers,
    data: { alt: 'Edited description', owner: null, imageData: 'ignored', mimeType: 'text/plain' },
  })
  expect(changed.ok()).toBe(true)
  expect((await changed.json()).doc).toMatchObject({
    alt: 'Edited description',
    mimeType: 'image/webp',
    url: doc.url,
  })
  expect(await (await owner.get(doc.url)).body()).toEqual(await file.body())
  expect([403, 404]).toContain((await request.get(doc.url)).status())
  expect((await owner.delete(url, { headers })).ok()).toBe(true)
  expect([403, 404]).toContain((await owner.get(doc.url)).status())
})

test('gallery samples stay read-only and guests can only add bounded local rasters', async ({
  request,
}) => {
  await start(request)
  const gallery = await (await request.get('/api/media?limit=1')).json()
  const sampleURL = '/api/media/' + gallery.docs[0].id
  expect(gallery.docs[0].url).toMatch(/^\/samples\//)
  expect([403, 404]).toContain(
    (await request.patch(sampleURL, { headers, data: { alt: 'Changed' } })).status(),
  )
  expect([403, 404]).toContain((await request.delete(sampleURL, { headers })).status())
  const remote = await request.post('/api/media', {
    headers,
    data: { alt: 'No file', filename: 'remote.png', url: 'https://example.invalid/image.png' },
  })
  expect(remote.status()).toBe(400)
  const upload = (buffer: Buffer) =>
    request.post('/api/media', {
      headers,
      multipart: {
        _payload: JSON.stringify({ alt: 'Private sample', owner: null }),
        file: { name: 'sample.png', mimeType: 'image/png', buffer },
      },
    })
  expect(
    (
      await upload(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'))
    ).status(),
  ).toBe(400)
  const file = await sample()
  for (let i = 0; i < 10; i++) expect((await upload(file)).status()).toBe(201)
  expect((await upload(file)).status()).toBe(400)
  const end = await request.post('/session', { headers, form: { action: 'end' }, maxRedirects: 0 })
  expect(end.status()).toBe(303)
})
