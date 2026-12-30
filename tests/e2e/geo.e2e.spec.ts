import { expect, test, type Page } from '@playwright/test'

import { blogTitle, catalogTitle, siteShareImage } from '../../src/lib/site'

const baseURL = `http://localhost:${process.env.E2E_PORT ?? '3100'}`
const githubRepoUrl = 'https://github.com/Ducksss/payload-components'

type StructuredDataNode = Record<string, unknown>

function isStructuredDataNode(value: unknown): value is StructuredDataNode {
  return typeof value === 'object' && value !== null
}

async function getStructuredData(page: Page) {
  const scripts = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((nodes) => nodes.map((node) => node.textContent ?? '').filter(Boolean))

  return scripts.flatMap((script) => {
    const value = JSON.parse(script) as unknown

    if (!isStructuredDataNode(value)) {
      return []
    }

    const graph = value['@graph']

    return Array.isArray(graph) ? graph.filter(isStructuredDataNode) : [value]
  })
}

function findStructuredData(
  nodes: StructuredDataNode[],
  type: string,
  matches: (node: StructuredDataNode) => boolean = () => true,
) {
  return nodes.find((node) => node['@type'] === type && matches(node))
}

test.describe('AI-readable documentation surfaces', () => {
  test('publishes crawl metadata, canonical URL, and JSON-LD', async ({ page, request }) => {
    const robots = await request.get(`${baseURL}/robots.txt`)

    expect(robots.ok()).toBe(true)
    expect(robots.headers()['content-type']).toContain('text/plain')

    const robotsBody = await robots.text()

    expect(robotsBody).toContain('Allow: /')
    expect(robotsBody).toContain('Disallow: /api/')
    expect(robotsBody).toContain(`Sitemap: ${baseURL}/sitemap.xml`)

    const sitemap = await request.get(`${baseURL}/sitemap.xml`, {
      headers: { 'User-Agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)' },
    })

    expect(sitemap.ok()).toBe(true)
    expect(sitemap.headers()['content-type']).toContain('application/xml')

    const sitemapBody = await sitemap.text()

    /* Localized routes carry <xhtml:link> alternates, which Next declares by
       adding the xhtml namespace to <urlset>. */
    expect(sitemapBody).toMatch(
      /^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9" xmlns:xhtml="http:\/\/www.w3.org\/1999\/xhtml">/,
    )
    expect(sitemapBody).toContain(`<loc>${baseURL}/</loc>`)
    expect(sitemapBody).not.toContain('hreflang="zh-CN"')
    expect(sitemapBody).toContain(
      `<xhtml:link rel="alternate" hreflang="en" href="${baseURL}/docs/installation" />`,
    )
    expect(sitemapBody).toContain(`<loc>${baseURL}/components</loc>`)
    expect(sitemapBody).toContain(`<loc>${baseURL}/docs/installation</loc>`)
    expect(sitemapBody).toContain(`<loc>${baseURL}/docs/ai-discovery</loc>`)

    await page.goto(baseURL)

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', baseURL)
    await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute(
      'href',
      `${baseURL}/feed.xml`,
    )

    for (const path of ['/docs/installation', '/blog/hello']) {
      await page.goto(`${baseURL}${path}`)
      await expect(
        page.locator('link[rel="alternate"][type="application/rss+xml"]'),
      ).toHaveAttribute('href', `${baseURL}/feed.xml`)
    }

    await page.goto(baseURL)

    const jsonLdTexts = await page.locator('script[type="application/ld+json"]').allTextContents()
    const schemaTypes = new Set<string>()

    for (const text of jsonLdTexts) {
      const jsonLd = JSON.parse(text) as {
        '@graph'?: Array<{ '@type'?: string | string[] }>
        '@type'?: string | string[]
      }
      const nodes = jsonLd['@graph'] ?? [jsonLd]

      for (const node of nodes) {
        const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']]

        for (const type of types) {
          if (type) schemaTypes.add(type)
        }
      }
    }

    expect(schemaTypes.has('WebSite')).toBe(true)
    expect(schemaTypes.has('Organization')).toBe(true)
    expect(schemaTypes.has('SoftwareApplication')).toBe(true)
    expect(schemaTypes.has('FAQPage')).toBe(true)
  })

  test('/llms.txt publishes a concise text/plain source map', async ({ request }) => {
    const response = await request.get(`${baseURL}/llms.txt`)

    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('text/plain')

    const body = await response.text()

    expect(body).toContain('# Payload Components')
    expect(body).toContain('Fumadocs')
    expect(body).toContain(`- [Home](${baseURL}/)`)
    expect(body).toContain(`- [Docs](${baseURL}/docs)`)
    expect(body).toContain(`- [Component catalog](${baseURL}/components)`)
    expect(body).toContain(`- [Blog](${baseURL}/blog)`)
    expect(body).toContain(`- [Updates feed](${baseURL}/feed.xml)`)
    expect(body).toContain(`- [AI discovery guide](${baseURL}/docs/ai-discovery)`)
    expect(body).toContain(`- [Public registry](${baseURL}/r/registry.json)`)
    expect(body).toContain(`- [GitHub repository](${githubRepoUrl})`)
    expect(body).toContain('Hero Basic: npx payload-components add hero-basic')
  })

  test('/llms-full.txt includes compiled docs content', async ({ request }) => {
    const response = await request.get(`${baseURL}/llms-full.txt`)

    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('text/plain')

    const body = await response.text()

    expect(body).toContain('# Payload Components')
    expect(body).toContain('# Introduction')
    expect(body).toContain('# Architecture')
    expect(body).toContain('AI-readable surfaces')
    expect(body).toContain('# AI discovery and verification')
    expect(body).toContain('# Hello — and why I built Payload Components')
    expect(body).toContain('The itch that started this')
    expect(body).toContain('This site is intentionally not a Payload CMS site.')
    expect(body).toContain('npx payload-components add feature-grid-basic')
    expect(body).toContain('Registers SmartEmbed in Posts.content via BlocksFeature')
    expect(body).toContain('Registers the PollVotes collection')

    // The comparison guide's copy button needs a page locale. Markdown should
    // contain the command itself without invoking or serializing that control.
    const comparison = await request.get(`${baseURL}/docs/shadcn-vs-payload-components.md`)
    expect(comparison.status()).toBe(200)
    expect(comparison.headers()['content-type']).toContain('text/markdown')
    const guide = await comparison.text()
    expect(guide).toContain('```bash\nnpx payload-components add hero-basic\n```')
    expect(guide).not.toContain('Copy install command')
    expect(guide.match(/npx payload-components add hero-basic/g)).toHaveLength(1)
    expect(body).toContain(guide)
  })

  test('/api/search returns docs results', async ({ request }) => {
    const response = await request.get(`${baseURL}/api/search?query=hero`)

    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('application/json')

    const body = await response.text()

    expect(body).toContain('/docs/components/hero-basic')
  })

  test('docs expose per-page markdown and markdown negotiation', async ({ request }) => {
    const direct = await request.get(`${baseURL}/llms.mdx/docs/installation/content.md`)

    expect(direct.ok()).toBe(true)
    expect(direct.headers()['content-type']).toContain('text/markdown')
    await expect(direct.text()).resolves.toContain('# Installation (/docs/installation)')

    const suffix = await request.get(`${baseURL}/docs/installation.md`)

    expect(suffix.ok()).toBe(true)
    expect(suffix.headers()['content-type']).toContain('text/markdown')
    await expect(suffix.text()).resolves.toContain(
      'Use the Payload Components CLI to install a typed block in a supported Payload CMS v3 and Next.js App Router project',
    )

    const negotiated = await request.get(`${baseURL}/docs/architecture`, {
      headers: {
        accept: 'text/markdown',
      },
    })

    expect(negotiated.ok()).toBe(true)
    expect(negotiated.headers()['content-type']).toContain('text/markdown')
    await expect(negotiated.text()).resolves.toContain('# Architecture (/docs/architecture)')

    const discovery = await request.get(`${baseURL}/docs/ai-discovery.md`)

    expect(discovery.ok()).toBe(true)
    expect(discovery.headers()['content-type']).toContain('text/markdown')
    await expect(discovery.text()).resolves.toContain(
      '# AI discovery and verification (/docs/ai-discovery)',
    )
  })

  test('blog and template markdown preserve content, negotiation, and indexing boundaries', async ({
    page,
    request,
  }) => {
    for (const [surface, slug, expected] of [
      ['blog', 'hello', 'The itch that started this'],
      ['templates', 'saas-launch', 'npx payload-components add-template saas-launch'],
    ]) {
      for (const prefix of ['', '/zh']) {
        const path = `${prefix}/${surface}/${slug}`
        const publishedPath = `/${surface}/${slug}`
        if (prefix) {
          // Saved language URLs must converge on the currently published
          // English page, including direct machine-readable routes.
          for (const route of [
            path,
            `${path}.md`,
            `${prefix}/llms.mdx/${surface}/${slug}/content.md`,
          ]) {
            const redirect = await request.get(`${baseURL}${route}`, { maxRedirects: 0 })
            expect(redirect.status()).toBe(307)
            expect(new URL(redirect.headers().location, baseURL).pathname).toBe(
              route.slice(prefix.length),
            )
          }
        }
        const direct = await request.get(
          `${baseURL}${prefix}/llms.mdx/${surface}/${slug}/content.md`,
        )
        const suffix = await request.get(`${baseURL}${path}.md`)
        const negotiated = await request.get(`${baseURL}${path}`, {
          headers: { accept: 'text/markdown' },
        })
        for (const response of [direct, suffix, negotiated]) {
          expect(response.status()).toBe(200)
          expect(response.headers()['content-type']).toContain('text/markdown')
          expect(response.headers()['x-robots-tag']).toBe('noindex')
          expect(await response.text()).toContain(expected)
        }
        expect(await suffix.text()).toBe(await direct.text())
        expect(await negotiated.text()).toBe(await direct.text())
        expect(negotiated.headers()['vary'].toLowerCase()).toContain('accept')
        const html = await request.get(`${baseURL}${path}`, { headers: { accept: 'text/html' } })
        expect(html.headers()['vary'].toLowerCase()).toContain('accept')
        expect(html.headers()['content-type']).toContain('text/html')
        await page.goto(`${baseURL}${path}`)
        await expect(page).toHaveURL(`${baseURL}${publishedPath}`)
        await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
          'href',
          `${baseURL}${publishedPath}.md`,
        )
      }
      expect((await request.get(`${baseURL}/${surface}/missing-markdown-page.md`)).status()).toBe(
        404,
      )
    }
    const template = await request.get(`${baseURL}/templates/saas-launch.md`)
    expect(await template.text()).toContain('## Page plan')
    expect(await template.text()).toContain('Install blocks and editable page drafts')
    const preview = await request.get(`${baseURL}/templates/saas-launch/preview`, {
      headers: { accept: 'text/markdown' },
    })
    expect(preview.headers()['content-type']).toContain('text/html')
  })

  test('article markdown and changelog retain their actual install contracts', async ({
    request,
  }) => {
    const article = await request.get(`${baseURL}/docs/components/post-hero.md`)
    const text = await article.text()
    expect(article.status()).toBe(200)
    expect(text).toContain('File-only installation: no Pages registrations')
    expect(text).toContain('Template usage: import the installed component')
    expect(text).not.toContain('Registers the block in')
    expect(text).not.toContain('Admin usage: add')
    const poll = await request.get(`${baseURL}/docs/components/poll.md`)
    expect(poll.status()).toBe(200)
    const editor = await poll.text()
    expect(editor).toContain('Registers Poll in Posts.content via BlocksFeature')
    expect(editor).toContain('RichText JSX converter for poll')
    expect(editor).toContain('Registers the PollVotes collection')
    expect(editor).not.toContain('RenderBlocks')
    const changelog = await request.get(`${baseURL}/docs/changelog.md`)
    expect(changelog.status()).toBe(200)
    expect(await changelog.text()).toContain('## Post Hero')
    expect(await changelog.text()).toContain('### v0.1.0')
  })

  test('publishes a dated RSS feed and sitewide trust headers', async ({ page, request }) => {
    const [home, feed] = await Promise.all([
      request.get(`${baseURL}/`),
      request.get(`${baseURL}/feed.xml`),
    ])

    expect(home.headers()['strict-transport-security']).toBe('max-age=31536000; includeSubDomains')
    expect(home.headers()['x-content-type-options']).toBe('nosniff')
    expect(home.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin')
    expect(home.headers()['x-frame-options']).toBe('SAMEORIGIN')
    expect(home.headers()['permissions-policy']).toBe(
      'camera=(), geolocation=(), microphone=(), payment=(), usb=()',
    )
    expect(home.headers()['content-security-policy']).toContain("default-src 'self'")
    expect(home.headers()['content-security-policy']).toContain("object-src 'none'")
    expect(home.headers()['x-powered-by']).toBeUndefined()

    expect(feed.ok()).toBe(true)
    expect(feed.headers()['content-type']).toContain('application/rss+xml')
    const body = await feed.text()

    expect(body).toContain('<rss version="2.0"')
    expect(body).toContain(`<atom:link href="${baseURL}/feed.xml" rel="self"`)
    const lastBuildDate = body.match(/<lastBuildDate>([^<]+)<\/lastBuildDate>/)?.[1]
    const newestItemDate = body.match(/<item>[\s\S]*?<pubDate>([^<]+)<\/pubDate>/)?.[1]

    expect(lastBuildDate).toBeTruthy()
    expect(lastBuildDate).toBe(newestItemDate)
    expect(body.indexOf('/blog/anatomy-of-an-install')).toBeLessThan(body.indexOf('/blog/hello'))

    await page.goto(`${baseURL}/components/preview/hero-basic`)
    await expect(page.locator('main')).toBeVisible()
  })

  test('docs pages expose generated open graph images', async ({ request }) => {
    const response = await request.get(`${baseURL}/og/docs/installation/image.png`)

    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('image/png')
    expect((await response.body()).byteLength).toBeGreaterThan(1000)
  })

  for (const path of [
    '/',
    '/about',
    '/about/case-study',
    '/blog',
    '/brand-guide',
    '/components',
    '/privacy',
    '/roadmap/editorial',
  ]) {
    test(`${path} shares the site picture`, async ({ page }) => {
      await page.goto(`${baseURL}${path}`)

      for (const tag of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
        await expect(page.locator(tag)).toHaveAttribute('content', /^https?:.+\/opengraph-image$/)
      }
      await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
        'content',
        siteShareImage.alt,
      )
    })
  }

  test('templates keep their own share picture', async ({ page }) => {
    await page.goto(`${baseURL}/templates`)

    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /\/templates\/opengraph-image/,
    )
  })

  test('the site share picture is a PNG at the size its tags declare', async ({ request }) => {
    const response = await request.get(`${baseURL}${siteShareImage.url}`)

    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain(siteShareImage.type)
    const body = await response.body()
    /* PNG stores width and height as the first two fields of its header. */
    expect({ height: body.readUInt32BE(20), width: body.readUInt32BE(16) }).toEqual({
      height: siteShareImage.height,
      width: siteShareImage.width,
    })
  })

  test('docs pages expose article metadata and searchable headings', async ({ page }) => {
    await page.goto(`${baseURL}/docs/installation`)

    await expect(page).toHaveTitle('Install Payload CMS blocks with the CLI | Payload Components')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /One command wires collection config, rendering, generated types, and the admin import map/,
    )
    await expect(page.getByRole('heading', { level: 1, name: 'Installation' })).toBeVisible()
    await expect(
      page.getByText(/It runs generate:types and generate:importmap, then records the install/),
    ).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'What the CLI does' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Copy Markdown/ })).toBeVisible()
    await expect(page.getByRole('button', { exact: true, name: 'Open' })).toBeVisible()
  })

  test('landing page exposes site and FAQ structured data', async ({ page }) => {
    await page.goto(`${baseURL}/`)

    const nodes = await getStructuredData(page)

    expect(findStructuredData(nodes, 'WebSite')).toMatchObject({
      '@type': 'WebSite',
      name: 'Payload Components',
      url: `${baseURL}/`,
    })
    expect(findStructuredData(nodes, 'SoftwareApplication')).toMatchObject({
      '@type': 'SoftwareApplication',
      isAccessibleForFree: true,
      name: 'payload-components',
    })
    expect(findStructuredData(nodes, 'FAQPage')?.mainEntity).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'What does my project need?',
        }),
      ]),
    )
  })

  test('catalog page exposes component collection structured data', async ({ page }) => {
    await page.goto(`${baseURL}/components`)

    const collection = findStructuredData(
      await getStructuredData(page),
      'CollectionPage',
      (node) => node.url === `${baseURL}/components`,
    )

    expect(collection).toMatchObject({
      '@type': 'CollectionPage',
      name: catalogTitle,
      url: `${baseURL}/components`,
    })
    const itemList = collection?.mainEntity as StructuredDataNode | undefined

    expect(itemList).toMatchObject({
      '@type': 'ItemList',
    })
    expect(Number(itemList?.numberOfItems)).toBeGreaterThanOrEqual(2)
    expect(JSON.stringify(itemList)).toContain('Hero Basic')
    expect(JSON.stringify(itemList)).toContain('Feature Grid Basic')
  })

  test('docs pages expose TechArticle structured data', async ({ page }) => {
    await page.goto(`${baseURL}/docs/installation`)

    expect(findStructuredData(await getStructuredData(page), 'TechArticle')).toMatchObject({
      '@type': 'TechArticle',
      headline: 'Installation',
      mainEntityOfPage: `${baseURL}/docs/installation`,
      url: `${baseURL}/docs/installation`,
    })
  })

  test('blog pages expose Blog and BlogPosting structured data', async ({ page }) => {
    await page.goto(`${baseURL}/blog`)

    expect(findStructuredData(await getStructuredData(page), 'Blog')).toMatchObject({
      '@type': 'Blog',
      name: blogTitle,
      url: `${baseURL}/blog`,
    })

    await page.goto(`${baseURL}/blog/hello`)

    expect(findStructuredData(await getStructuredData(page), 'BlogPosting')).toMatchObject({
      '@type': 'BlogPosting',
      datePublished: '2026-06-18T00:00:00.000Z',
      headline: 'Hello — and why I built Payload Components',
      mainEntityOfPage: `${baseURL}/blog/hello`,
    })
  })
})
