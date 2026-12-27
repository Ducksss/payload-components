import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

import { expect, test } from '@playwright/test'

import { grantConsent } from './support/consent'

import { blogTitle } from '../../src/lib/site'

import { expectNoHorizontalOverflow } from './support/horizontal-overflow'

const baseURL = `http://localhost:${process.env.E2E_PORT ?? '3100'}`
const blogRoot = path.resolve(import.meta.dirname, '../../content/blog')

type Post = {
  cover: string
  date: string
  figures: string[]
  order: number
  series: string
  slug: string
  title: string
}

const scalar = (frontmatter: string, name: string) =>
  frontmatter
    .match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1]
    ?.trim()
    .replace(/^['"]|['"]$/g, '') ?? ''

const posts: Post[] = readdirSync(blogRoot)
  .filter((filename) => filename.endsWith('.mdx'))
  .map((filename) => {
    const source = readFileSync(path.join(blogRoot, filename), 'utf8')
    const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ''
    const cover = frontmatter.match(/^cover:\s*\r?\n(?:\s{2}.+\r?\n?)+/m)?.[0] ?? ''
    return {
      cover: scalar(cover.replace(/^\s{2}/gm, ''), 'src'),
      date: scalar(frontmatter, 'date'),
      figures: [...source.matchAll(/<BlogFigure[\s\S]*?src="([^"]+)"[\s\S]*?\/>/g)].map(
        (match) => match[1],
      ),
      order: Number(scalar(frontmatter, 'publicationOrder')),
      series: scalar(frontmatter, 'series'),
      slug: filename.replace(/\.mdx$/, ''),
      title: scalar(frontmatter, 'title'),
    }
  })
  .sort((a, b) => {
    const dateDifference = new Date(b.date).getTime() - new Date(a.date).getTime()
    return dateDifference || a.order - b.order
  })

/* Analytics consent granted for the whole file: these specs interact with the
   page, and the undecided-state banner is fixed to the bottom of the viewport
   where it could intercept clicks. The banner has its own spec, and the axe
   suites deliberately run without consent so it is still held to the a11y bar. */
test.beforeEach(async ({ context }) => grantConsent(context))

test.describe('Blog editorial library', () => {
  test('the index publishes all posts in deterministic order', async ({ page }) => {
    await page.goto(`${baseURL}/blog`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Blog')
    await expect(page.getByRole('link', { name: 'RSS feed', exact: true }).first()).toHaveAttribute(
      'href',
      '/blog/rss.xml',
    )
    await expect(page).toHaveTitle(new RegExp(blogTitle))
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /Practical Payload CMS v3 guides/,
    )

    const gateway = page.locator('[data-guide-gateway]')
    await expect(
      gateway.getByRole('link', { name: /Install a wired Payload block/ }),
    ).toHaveAttribute('href', '/docs/installation')
    await expect(gateway.getByRole('link', { name: /Wire a reusable block/ })).toHaveAttribute(
      'href',
      '/docs/payload-blocks',
    )
    await expect(
      gateway.getByRole('link', { name: /Fix a block that will not render/ }),
    ).toHaveAttribute('href', '/blog/anatomy-of-an-install')

    const cards = page.locator('[data-blog-card]')
    await expect(cards).toHaveCount(34)
    await expect(cards.locator('h2')).toHaveText(posts.map((post) => post.title))
    await expect(cards.locator('img').nth(2)).not.toHaveAttribute('loading', 'lazy')
    await expect(cards.locator('img').nth(3)).toHaveAttribute('loading', 'lazy')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${baseURL}/blog`)

    const indexOverflow = await expectNoHorizontalOverflow(page, '/blog')
    expect(indexOverflow.offenders, indexOverflow.message).toEqual([])
  })

  test('every article renders complete shared chrome, metadata, figures, and related reading', async ({
    page,
  }) => {
    for (const post of posts) {
      await page.goto(`${baseURL}/blog/${post.slug}`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(post.title)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${baseURL}/blog/${post.slug}`,
      )
      await expect(page.locator('[data-blog-cover]')).toHaveAttribute('src', /cover\.[\w-]+\.webp/)
      await expect(page.locator('[data-blog-cover]')).toHaveJSProperty('complete', true)

      const figures = page.locator('article [data-blog-figure]')
      await expect(figures).toHaveCount(post.figures.length)
      await expect(figures.locator('figcaption')).toHaveCount(post.figures.length)
      await expect(page.getByRole('heading', { level: 2, name: 'Related reading' })).toBeVisible()
      const relatedSection = page.locator('[aria-labelledby="related-posts-title"]')
      const relatedCards = relatedSection.locator('[data-blog-card]')
      const availableInSeries = posts.filter(
        (candidate) => candidate.slug !== post.slug && candidate.series === post.series,
      ).length
      await expect(relatedCards).toHaveCount(3)
      await expect(
        relatedSection.locator(`[data-blog-card][data-blog-series="${post.series}"]`),
      ).toHaveCount(Math.min(3, availableInSeries))

      const socialImage = `${baseURL}/og/blog/${post.slug}/image.png`
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        socialImage,
      )
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
        'content',
        socialImage,
      )

      const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents()
      const nodes = jsonLd.flatMap((source) => {
        const parsed = JSON.parse(source) as { '@graph'?: Array<Record<string, unknown>> }
        return parsed['@graph'] ?? [parsed]
      })
      const posting = nodes.find((node) => node['@type'] === 'BlogPosting')
      expect(posting).toMatchObject({
        datePublished: new Date(post.date).toISOString(),
        headline: post.title,
        url: `${baseURL}/blog/${post.slug}`,
      })

      const postOverflow = await expectNoHorizontalOverflow(page, `/blog/${post.slug}`)
      expect(postOverflow.offenders, postOverflow.message).toEqual([])
    }
  })

  test('every committed blog image responds successfully', async ({ request }) => {
    const assets = posts.flatMap((post) => [post.cover, ...post.figures])
    expect(new Set(assets).size).toBe(71)

    for (const asset of assets) {
      const response = await request.get(`${baseURL}${asset}`)
      expect(response.ok(), asset).toBe(true)
      expect(response.headers()['content-type'], asset).toMatch(/^image\/(?:svg\+xml|webp)/)
    }
  })

  for (const width of [375, 1440]) {
    test(`the upgrade guide fits at ${width}px and its diagram opens by keyboard`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 850 })
      const route = '/blog/upgrade-payload-3-to-4'
      await page.goto(`${baseURL}${route}`)
      const figure = page.locator('[data-blog-figure]').first()
      await figure.scrollIntoViewIfNeeded()
      const image = figure.getByRole('img')
      await expect(image).toBeVisible()
      await expect
        .poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth))
        .toBeGreaterThan(0)
      const figureWidth = await figure.evaluate((node) => node.clientWidth)
      expect(await image.evaluate((node) => node.clientWidth)).toBeGreaterThanOrEqual(
        figureWidth - 2,
      )

      const commands = page.locator('.blog-prose code[tabindex="0"]')
      await expect(commands.first()).toContainText('@payloadcms/codemod')
      expect(
        await commands.evaluateAll((nodes) =>
          nodes.every((node) => node.scrollWidth <= node.clientWidth + 1),
        ),
      ).toBe(true)
      const overflow = await expectNoHorizontalOverflow(page, route)
      expect(overflow.offenders, overflow.message).toEqual([])

      const trigger = figure.getByRole('button')
      await trigger.press('Enter')
      const viewer = page.getByRole('dialog', { name: 'Image Viewer' })
      await expect(viewer).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(viewer).toBeHidden()
    })
  }

  test('RSS contains 34 unique canonical entries in publication order', async ({ request }) => {
    const response = await request.get(`${baseURL}/blog/rss.xml`)
    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('application/rss+xml')

    const body = await response.text()
    const guids = [...body.matchAll(/<guid isPermaLink="true">([^<]+)<\/guid>/g)].map(
      (match) => match[1],
    )
    const dates = [...body.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map((match) => match[1])
    const enclosures = [
      ...body.matchAll(/<enclosure url="([^"]+)" length="(\d+)" type="image\/webp" \/>/g),
    ]

    expect(guids).toEqual(posts.map((post) => `${baseURL}/blog/${post.slug}`))
    expect(new Set(guids).size).toBe(34)
    expect(dates).toEqual(posts.map((post) => new Date(post.date).toUTCString()))
    expect(enclosures).toHaveLength(34)
  })

  test('every post-specific Open Graph endpoint returns a 1200 by 630 PNG', async ({ request }) => {
    for (const post of posts) {
      const response = await request.get(`${baseURL}/og/blog/${post.slug}/image.png`)
      expect(response.ok(), post.slug).toBe(true)
      expect(response.headers()['content-type'], post.slug).toContain('image/png')

      const body = await response.body()
      expect(body.subarray(1, 4).toString('ascii'), post.slug).toBe('PNG')
      expect(body.readUInt32BE(16), post.slug).toBe(1200)
      expect(body.readUInt32BE(20), post.slug).toBe(630)
    }
  })
})
