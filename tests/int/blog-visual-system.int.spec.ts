import { once } from 'node:events'
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises'
import { createServer } from 'node:http'
import os from 'node:os'
import path from 'node:path'

import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

import {
  captureBlogFigures,
  captures,
  parseCaptureArgs,
  renderCaptureHtml,
  type CapturePanel,
} from '../../tools/blog/capture-figures'
import { parseCoverRenderArgs, renderCover } from '../../tools/blog/render-covers'
import { blogVisualCatalog } from '../../tools/blog/visual-system/catalog'
import {
  resolveArtifact,
  validateBlogVisualCatalog,
} from '../../tools/blog/visual-system/artifacts'
import { renderCoverSvg } from '../../tools/blog/visual-system/cover-template'
import type { Artifact, ResolvedArtifact } from '../../tools/blog/visual-system/types'

const repoRoot = path.resolve(import.meta.dirname, '../..')
const blogRoot = path.join(repoRoot, 'content', 'blog')
const registryPath = path.join(repoRoot, 'payload-components', 'registry.json')
const captureToolPath = path.join(repoRoot, 'tools', 'blog', 'capture-figures.ts')

const approvedPalette = new Set([
  '#18181b',
  '#52525b',
  '#d4d4d8',
  '#e4e4e7',
  '#f7f5ef',
  '#ffffff',
  '#059669',
  '#047857',
])

const makeDocsCodeFixtureLines = () =>
  Array.from({ length: 14 }, (_, index) => {
    const suffix = index === 7 ? ` ${'long-source-token-'.repeat(40)}` : ''
    const text = `line ${index + 1}${suffix}`
    return {
      html: `<span style="color:#ffffff">${text}</span>`,
      sourceLine: index + 1,
      text,
    }
  })

describe('Field Journal real UI capture contract', () => {
  it('publishes an import-safe capture catalog and HTML renderer', async () => {
    const source = await readFile(captureToolPath, 'utf8')

    expect(source).toContain('export const captures')
    expect(source).toMatch(/export (?:const|function) renderCaptureHtml/)
    expect(source).toMatch(/if \(isMain\(\)\)/)
  })

  it('scopes reproduction captures to explicit blog slugs', () => {
    expect(parseCaptureArgs([])).toEqual({})
    expect(parseCaptureArgs(['--slug', 'templates-are-here'])).toEqual({
      slugs: ['templates-are-here'],
    })
    expect(() => parseCaptureArgs(['--slug'])).toThrow(/requires a value/)
    expect(() => parseCaptureArgs(['--all'])).toThrow(/unknown capture argument/i)
  })

  it('pins the exact nine committed outputs and truthful evidence matrix', () => {
    expect(
      captures.map((capture) => ({
        layout: Reflect.get(capture, 'layout'),
        mode: Reflect.get(capture, 'mode'),
        outputPath: Reflect.get(capture, 'outputPath'),
        panels: Reflect.get(capture, 'panels')?.map((panel: Record<string, unknown>) => ({
          anchor: panel.anchor,
          fixture: panel.fixtureNotice,
          kind: panel.kind,
          label: panel.label,
          registryItem: panel.registryItem,
          route: panel.route,
          sourcePath: panel.sourcePath,
        })),
        slug: Reflect.get(capture, 'slug'),
      })),
    ).toEqual([
      {
        layout: 'quad',
        mode: 'see',
        outputPath:
          'public/blog/build-first-payload-v3-landing-page/figure-01-page-composition.webp',
        panels: [
          {
            anchor: undefined,
            fixture: 'Sample content for layout only',
            kind: 'preview',
            label: 'Hero Basic',
            registryItem: 'hero-basic',
            route: '/components/preview/hero-basic',
            sourcePath: undefined,
          },
          {
            anchor: undefined,
            fixture: 'Sample content for layout only',
            kind: 'preview',
            label: 'Feature Bento',
            registryItem: 'feature-bento',
            route: '/components/preview/feature-bento',
            sourcePath: undefined,
          },
          {
            anchor: "name: 'testimonials'",
            fixture: undefined,
            kind: 'docs-code',
            label: 'Testimonials Grid fields',
            registryItem: 'testimonials-grid',
            route: '/docs/components/testimonials-grid',
            sourcePath: undefined,
          },
          {
            anchor: undefined,
            fixture: 'Sample content for layout only',
            kind: 'preview',
            label: 'Call To Action Centered',
            registryItem: 'call-to-action-centered',
            route: '/components/preview/call-to-action-centered',
            sourcePath: undefined,
          },
        ],
        slug: 'build-first-payload-v3-landing-page',
      },
      {
        layout: 'quad',
        mode: 'see',
        outputPath: 'public/blog/choosing-payload-hero/figure-01-hero-preview.webp',
        panels: [
          {
            anchor: undefined,
            fixture: 'Sample content for layout only',
            kind: 'preview',
            label: 'Desktop preview',
            registryItem: 'hero-basic',
            route: '/components/preview/hero-basic',
            sourcePath: undefined,
          },
          {
            anchor: undefined,
            fixture: 'Sample content for layout only',
            kind: 'preview',
            label: 'Mobile preview',
            registryItem: 'hero-basic',
            route: '/components/preview/hero-basic',
            sourcePath: undefined,
          },
          {
            anchor: undefined,
            fixture: 'Sample content for layout only',
            kind: 'catalog-card',
            label: 'Catalog card',
            registryItem: 'hero-basic',
            route: '/components?q=hero-basic',
            sourcePath: undefined,
          },
          {
            anchor: 'export const HeroBasic',
            fixture: undefined,
            kind: 'docs-code',
            label: 'Payload configuration',
            registryItem: 'hero-basic',
            route: '/docs/components/hero-basic',
            sourcePath: undefined,
          },
        ],
        slug: 'choosing-payload-hero',
      },
      {
        layout: 'quad',
        mode: 'see',
        outputPath:
          'public/blog/editor-friendly-feature-sections/figure-01-feature-comparison.webp',
        panels: [
          ['feature-bento', 'Feature Bento · one featured item'],
          ['feature-split', 'Feature Split · two columns'],
          ['feature-steps', 'Feature Steps · numbered steps'],
          ['feature-grid-basic', 'Feature Grid Basic · equal cards'],
        ].map(([registryItem, label]) => ({
          anchor: undefined,
          fixture: 'Sample content for layout only',
          kind: 'preview',
          label,
          registryItem,
          route: `/components/preview/${registryItem}`,
          sourcePath: undefined,
        })),
        slug: 'editor-friendly-feature-sections',
      },
      {
        layout: 'quad',
        mode: 'see',
        outputPath: 'public/blog/modeling-pricing-pages/figure-01-pricing-montage.webp',
        panels: [
          ['pricing-cards', 'Pricing Cards · 2–4 plans', 'minRows: 2'],
          ['pricing-cards-muted', 'Pricing Cards Muted · 2–4 plans', 'minRows: 2'],
          ['pricing-split', 'Pricing Split · exactly 2 plans', 'maxRows: 2'],
          ['pricing-enterprise', 'Pricing Enterprise · 1 plan, optional logos', "name: 'logos'"],
        ].map(([registryItem, label, anchor]) => ({
          anchor,
          fixture: undefined,
          kind: 'docs-code',
          label,
          registryItem,
          route: `/docs/components/${registryItem}`,
          sourcePath: undefined,
        })),
        slug: 'modeling-pricing-pages',
      },
      {
        layout: 'quad',
        mode: 'see',
        outputPath: 'public/blog/social-proof-sections/figure-01-social-proof-montage.webp',
        panels: [
          ['logo-cloud-grid', 'Logo Cloud Grid · logos', '...logoCloudFields'],
          ['testimonials-grid', 'Testimonials Grid · multiple quotes', "name: 'testimonials'"],
          ['testimonials-rating', 'Testimonials Rating · 1–5 stars', "name: 'rating'"],
          ['testimonials-quote', 'Testimonials Quote · one quote', '...testimonialItemFields'],
        ].map(([registryItem, label, anchor]) => ({
          anchor,
          fixture: undefined,
          kind: 'docs-code',
          label,
          registryItem,
          route: `/docs/components/${registryItem}`,
          sourcePath: undefined,
        })),
        slug: 'social-proof-sections',
      },
      {
        layout: 'quad',
        mode: 'see',
        outputPath: 'public/blog/build-saas-homepage/figure-02-component-montage.webp',
        panels: [
          ['hero-basic', 'Hero Basic · headline and links'],
          ['logo-cloud-grid', 'Logo Cloud Grid · customers'],
          ['feature-bento', 'Feature Bento · feature list'],
          ['pricing-cards', 'Pricing Cards · plans'],
        ].map(([registryItem, label]) => ({
          anchor: undefined,
          fixture: undefined,
          kind: 'docs-section',
          label,
          registryItem,
          route: `/docs/components/${registryItem}`,
          sourcePath: undefined,
        })),
        slug: 'build-saas-homepage',
      },
      {
        layout: 'duo',
        mode: 'see',
        outputPath: 'public/blog/build-payload-blog-frontend/figure-02-post-component-montage.webp',
        panels: [
          {
            anchor: undefined,
            fixture: undefined,
            kind: 'route-viewport',
            label: 'Blog index',
            registryItem: undefined,
            route: '/blog',
            sourcePath: undefined,
          },
          {
            anchor: undefined,
            fixture: undefined,
            kind: 'route-viewport',
            label: 'Article',
            registryItem: undefined,
            route: '/blog/what-is-a-payload-cms-block',
            sourcePath: undefined,
          },
        ],
        slug: 'build-payload-blog-frontend',
      },
      {
        layout: 'quad',
        mode: 'see',
        outputPath: 'public/blog/templates-are-here/figure-01-template-gallery.webp',
        panels: [
          {
            anchor: undefined,
            fixture: undefined,
            kind: 'route-viewport',
            label: 'Templates gallery',
            registryItem: undefined,
            route: '/templates',
            sourcePath: undefined,
          },
          {
            anchor: undefined,
            fixture: undefined,
            kind: 'route-viewport',
            label: 'SaaS Launch',
            registryItem: undefined,
            route: '/templates/saas-launch/preview',
            sourcePath: undefined,
          },
          {
            anchor: undefined,
            fixture: undefined,
            kind: 'route-viewport',
            label: 'Event Conference',
            registryItem: undefined,
            route: '/templates/event-conference/preview',
            sourcePath: undefined,
          },
          {
            anchor: undefined,
            fixture: undefined,
            kind: 'route-viewport',
            label: 'Portfolio Solo',
            registryItem: undefined,
            route: '/templates/portfolio-solo/preview',
            sourcePath: undefined,
          },
        ],
        slug: 'templates-are-here',
      },
      {
        layout: 'triptych',
        mode: 'see',
        outputPath: 'public/blog/demo-twins/figure-02-source-preview.webp',
        panels: [
          {
            anchor: undefined,
            fixture: 'Sample content for layout only',
            kind: 'preview',
            label: 'Hero Basic preview',
            registryItem: 'hero-basic',
            route: '/components/preview/hero-basic',
            sourcePath: undefined,
          },
          {
            anchor: 'overflow-hidden',
            fixture: undefined,
            kind: 'docs-code',
            label: 'Installed component',
            registryItem: 'hero-basic',
            route: '/docs/components/hero-basic',
            sourcePath: undefined,
          },
          {
            anchor: 'const missing = literals.filter',
            fixture: undefined,
            kind: 'source',
            label: 'Test for matching CSS classes',
            registryItem: undefined,
            route: undefined,
            sourcePath: 'tests/int/demo-twins.int.spec.ts',
          },
        ],
        slug: 'demo-twins',
      },
    ])
  })

  it('keeps raster capture issue numbers and series aligned with their articles', () => {
    for (const capture of captures) {
      const entry = blogVisualCatalog.find((candidate) => candidate.slug === capture.slug)

      expect(entry, capture.slug).toBeDefined()
      expect(capture.issue, capture.slug).toBe(entry?.order)
      expect(capture.series, capture.slug).toBe(entry?.series)
    }
  })

  it('binds every route and source panel to local repository evidence', async () => {
    const registry = JSON.parse(await readFile(registryPath, 'utf8')) as {
      items: { name: string }[]
    }
    const registryItems = new Set(registry.items.map((item) => item.name))

    for (const capture of captures) {
      const panels = Reflect.get(capture, 'panels') as unknown as readonly Record<string, unknown>[]

      for (const panel of panels) {
        const context = `${Reflect.get(capture, 'slug')}: ${String(panel.label)}`
        if (typeof panel.route === 'string') {
          expect(panel.route, context).toMatch(
            /^\/(?:blog|components|docs\/components|templates)(?:[/?]|$)/,
          )
          expect(panel.route, context).not.toMatch(/^(?:https?:)?\/\//)
        }
        if (typeof panel.registryItem === 'string') {
          expect(registryItems.has(panel.registryItem), context).toBe(true)
        }
        if (typeof panel.sourcePath === 'string') {
          const source = await readFile(path.join(repoRoot, panel.sourcePath), 'utf8')
          expect(source, context).toContain(panel.anchor)
        }
      }
    }

    for (const slug of ['modeling-pricing-pages', 'social-proof-sections', 'build-saas-homepage']) {
      const capture = captures.find((candidate) => Reflect.get(candidate, 'slug') === slug)
      expect(capture, slug).toBeDefined()
      if (!capture) continue
      expect(
        Reflect.get(capture, 'panels').some(
          (panel: Record<string, unknown>) =>
            panel.kind === 'preview' || String(panel.route).includes('/preview/'),
        ),
        slug,
      ).toBe(false)
    }
  })

  it('marks only panels that contain repository demo pixels as structure-only fixtures', () => {
    const fixtureNotice = 'Sample content for layout only'
    const panels = captures.flatMap(
      (capture) => Reflect.get(capture, 'panels') as unknown as readonly Record<string, unknown>[],
    )
    const fixturePanels = panels.filter((panel) => panel.fixtureNotice)

    expect(fixturePanels).toHaveLength(11)
    expect(new Set(fixturePanels.map((panel) => panel.fixtureNotice))).toEqual(
      new Set([fixtureNotice]),
    )
    expect(
      fixturePanels.every((panel) => panel.kind === 'preview' || panel.kind === 'catalog-card'),
    ).toBe(true)
    expect(
      panels
        .filter((panel) => panel.kind === 'preview' || panel.kind === 'catalog-card')
        .every((panel) => panel.fixtureNotice === fixtureNotice),
    ).toBe(true)
  })

  it('renders a 1600 by 900 comparison with source labels and escaped copy', () => {
    const capture = {
      ...captures[0],
      title: '<script>not allowed</script>',
      panels: [
        {
          ...Reflect.get(captures[0], 'panels')[0],
          label: 'Hero & <proof>',
        },
      ],
    }
    const html = Reflect.apply(renderCaptureHtml, undefined, [
      capture,
      [
        {
          dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
          height: 600,
          width: 1000,
        },
      ],
    ]) as string

    expect(html).toContain('data-mode="see"')
    expect(html).toContain('data-canvas-width="1600"')
    expect(html).toContain('data-canvas-height="900"')
    expect(html).toContain('data-source="/components/preview/hero-basic')
    expect(html).toContain('data-issue="4"')
    expect(html).not.toMatch(/FIELD NOTE|crop-mark|field-grid|data-journal-part/)
    expect(html).toContain('data-callout="01"')
    expect(html).toContain('Sample content for layout only')
    expect(html).toContain('Hero &amp; &lt;proof&gt;')
    expect(html).toContain('&lt;script&gt;not allowed&lt;/script&gt;')
    expect(html).not.toContain('<script>not allowed</script>')
    expect(html).not.toMatch(/<iframe\b|https?:\/\/|browser-chrome/i)

    const notice = html.indexOf('<aside data-fixture-notice')
    const image = html.indexOf('<img')
    const windowStart = html.lastIndexOf('<div class="artifact-window"', image)
    const windowEnd = html.indexOf('</div>', image)
    expect(notice).toBeGreaterThan(windowEnd)
    expect(windowStart).toBeLessThan(image)
  })

  it('allows only the configured loopback origin plus non-network document URLs', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const isAllowedCaptureRequest = Reflect.get(captureModule, 'isAllowedCaptureRequest')

    expect(isAllowedCaptureRequest).toBeTypeOf('function')
    if (typeof isAllowedCaptureRequest !== 'function') return

    const base = 'http://127.0.0.1:3100'
    for (const allowed of [
      'http://127.0.0.1:3100/blog',
      'data:image/png;base64,aA==',
      'blob:http://127.0.0.1:3100/abc',
      'about:blank',
    ]) {
      expect(isAllowedCaptureRequest(allowed, base), allowed).toBe(true)
    }
    for (const blocked of [
      'http://localhost:3100/blog',
      'http://192.168.1.10:3100/blog',
      'https://example.com/track',
      'https://vitals.vercel-insights.com/v1/vitals',
    ]) {
      expect(isAllowedCaptureRequest(blocked, base), blocked).toBe(false)
    }
  })

  it('waits for a unique client-rendered capture target before counting it', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const waitForExactCaptureTarget = Reflect.get(captureModule, 'waitForExactCaptureTarget')

    expect(waitForExactCaptureTarget).toBeTypeOf('function')
    if (typeof waitForExactCaptureTarget !== 'function') return

    const browser = await chromium.launch({ headless: true })
    try {
      const page = await browser.newPage()
      await page.setContent(`
        <main id="catalog"></main>
        <script>
          window.setTimeout(() => {
            const card = document.createElement('article')
            card.id = 'hero-basic'
            card.textContent = 'Hero Basic'
            document.querySelector('#catalog').append(card)
          }, 20)
        </script>
      `)

      const target = await waitForExactCaptureTarget(
        page,
        '#hero-basic',
        'client-rendered catalog card',
      )
      expect(await target.textContent()).toBe('Hero Basic')
    } finally {
      await browser.close()
    }
  })

  it('selects the one visible Shiki block when force-mounted files share an anchor', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const findUniqueVisibleCodeBlock = Reflect.get(captureModule, 'findUniqueVisibleCodeBlock')

    expect(findUniqueVisibleCodeBlock).toBeTypeOf('function')
    if (typeof findUniqueVisibleCodeBlock !== 'function') return

    const browser = await chromium.launch({ headless: true })
    try {
      const page = await browser.newPage()
      await page.setContent(`
        <section id="code-panel">
          <pre hidden><code>export const HeroBasic = hidden</code></pre>
          <pre><code>export const HeroBasic = visible</code></pre>
        </section>
      `)
      const block = await findUniqueVisibleCodeBlock(
        page.locator('#code-panel'),
        'export const HeroBasic',
        'Hero config',
      )
      expect(await block.textContent()).toContain('visible')
    } finally {
      await browser.close()
    }
  })

  it('selects a contiguous docs-code line window with explicit long-line treatment', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const renderDocsCodeExcerptHtml = Reflect.get(captureModule, 'renderDocsCodeExcerptHtml')
    const selectDocsCodeLineWindow = Reflect.get(captureModule, 'selectDocsCodeLineWindow')

    expect(renderDocsCodeExcerptHtml).toBeTypeOf('function')
    expect(selectDocsCodeLineWindow).toBeTypeOf('function')
    if (
      typeof renderDocsCodeExcerptHtml !== 'function' ||
      typeof selectDocsCodeLineWindow !== 'function'
    ) {
      return
    }

    const codeLines = makeDocsCodeFixtureLines()
    const selected = selectDocsCodeLineWindow(codeLines, 7)
    expect(selected).toHaveLength(10)
    expect(selected[0].sourceLine).toBe(4)
    expect(selected.at(-1)?.sourceLine).toBe(13)
    expect(
      selectDocsCodeLineWindow(codeLines, 0).map((line: { sourceLine: number }) => line.sourceLine),
    ).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(
      selectDocsCodeLineWindow(codeLines, 13).map(
        (line: { sourceLine: number }) => line.sourceLine,
      ),
    ).toEqual([5, 6, 7, 8, 9, 10, 11, 12, 13, 14])

    const html = renderDocsCodeExcerptHtml(codeLines, 7, 'dGVzdA==')
    expect(html.match(/data-code-row/g)).toHaveLength(10)
    expect(html).toContain('data-source-line="4"')
    expect(html).toContain('data-source-line="13"')
    expect(html).toMatch(/height:\s*30px/)
    expect(html).toMatch(/text-overflow:\s*ellipsis/)
    expect(html).toMatch(/white-space:\s*pre/)
  })

  it('renders docs-code evidence as complete whole rows on an edge-safe dark canvas', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const renderDocsCodeExcerptHtml = Reflect.get(captureModule, 'renderDocsCodeExcerptHtml')
    const selectDocsCodeLineWindow = Reflect.get(captureModule, 'selectDocsCodeLineWindow')
    const markOverflowingCodeRows = Reflect.get(captureModule, 'markOverflowingCodeRows')
    const validateDocsCodeCanvas = Reflect.get(captureModule, 'validateDocsCodeCanvas')

    expect(renderDocsCodeExcerptHtml).toBeTypeOf('function')
    expect(selectDocsCodeLineWindow).toBeTypeOf('function')
    expect(markOverflowingCodeRows).toBeTypeOf('function')
    expect(validateDocsCodeCanvas).toBeTypeOf('function')
    if (
      typeof renderDocsCodeExcerptHtml !== 'function' ||
      typeof selectDocsCodeLineWindow !== 'function' ||
      typeof markOverflowingCodeRows !== 'function' ||
      typeof validateDocsCodeCanvas !== 'function'
    ) {
      return
    }

    const codeLines = makeDocsCodeFixtureLines()
    const selected = selectDocsCodeLineWindow(codeLines, 7)
    expect(selected).toHaveLength(10)
    expect(selected[0].sourceLine).toBe(4)
    expect(selected.at(-1)?.sourceLine).toBe(13)

    const html = renderDocsCodeExcerptHtml(codeLines, 7, 'dGVzdA==')
    const browser = await chromium.launch({ headless: true })
    try {
      const page = await browser.newPage({
        viewport: { height: 360, width: 1080 },
      })
      await page.setContent(html)
      await page.evaluate(async () => await document.fonts.ready)
      await markOverflowingCodeRows(page)

      const geometry = await page.locator('[data-code-canvas]').evaluate((canvas) => {
        const canvasRect = canvas.getBoundingClientRect()
        const rows = [...canvas.querySelectorAll<HTMLElement>('[data-code-row]')]
        return {
          bottomInset: canvasRect.bottom - (rows.at(-1)?.getBoundingClientRect().bottom ?? 0),
          canvas: {
            height: canvasRect.height,
            width: canvasRect.width,
          },
          firstSourceLine: rows[0]?.dataset.sourceLine,
          lastSourceLine: rows.at(-1)?.dataset.sourceLine,
          rowHeights: rows.map((row) => row.getBoundingClientRect().height),
          topInset: (rows[0]?.getBoundingClientRect().top ?? 0) - canvasRect.top,
        }
      })
      expect(geometry).toEqual({
        bottomInset: 30,
        canvas: { height: 360, width: 1080 },
        firstSourceLine: '4',
        lastSourceLine: '13',
        rowHeights: Array(10).fill(30),
        topInset: 30,
      })

      expect(await page.locator('[data-anchor="true"]').getAttribute('data-source-line')).toBe('8')
      const longLine = page.locator('[data-source-line="8"] [data-code-source]')
      expect(
        await longLine.evaluate((line) => {
          const style = getComputedStyle(line)
          return {
            clientWidth: line.clientWidth,
            overflow: style.overflow,
            scrollWidth: line.scrollWidth,
            textOverflow: style.textOverflow,
            whiteSpace: style.whiteSpace,
          }
        }),
      ).toMatchObject({
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'pre',
      })
      expect(await longLine.evaluate((line) => line.scrollWidth > line.clientWidth)).toBe(true)
      const overflowMarker = longLine.locator('[data-overflow-marker]')
      expect(await overflowMarker.count()).toBe(1)
      expect(
        await overflowMarker.evaluate((marker) => {
          const markerRect = marker.getBoundingClientRect()
          const sourceRect = marker.parentElement?.getBoundingClientRect()
          const style = getComputedStyle(marker)
          return {
            backgroundImage: style.backgroundImage,
            color: style.color,
            fontWeight: style.fontWeight,
            rightInset: sourceRect ? sourceRect.right - markerRect.right : null,
            text: marker.textContent,
            width: markerRect.width,
          }
        }),
      ).toMatchObject({
        color: 'rgb(5, 150, 105)',
        fontWeight: '700',
        text: '…',
        width: expect.any(Number),
      })
      expect(
        await overflowMarker.evaluate((marker) => marker.getBoundingClientRect().width),
      ).toBeGreaterThan(0)
      expect(
        await overflowMarker.evaluate((marker) => {
          const markerRect = marker.getBoundingClientRect()
          const sourceRect = marker.parentElement?.getBoundingClientRect()
          return sourceRect ? Math.abs(sourceRect.right - markerRect.right) : 99
        }),
      ).toBeLessThanOrEqual(1)
      expect(
        await overflowMarker.evaluate((marker) => getComputedStyle(marker).backgroundImage),
      ).not.toBe('none')
      expect(await overflowMarker.getAttribute('data-overflow-reason')).toBe('horizontal-overflow')

      const continuedSourceMarker = page.locator('[data-source-line="13"] [data-overflow-marker]')
      expect(await continuedSourceMarker.count()).toBe(1)
      expect(await continuedSourceMarker.getAttribute('data-overflow-reason')).toBe(
        'continued-source',
      )

      const png = await page.screenshot({ animations: 'disabled', type: 'png' })
      await expect(validateDocsCodeCanvas(png)).resolves.toBeUndefined()

      const raw = await sharp(png).ensureAlpha().raw().toBuffer({
        resolveWithObject: true,
      })
      const edgePixels: number[][] = []
      const pushPixel = (x: number, y: number) => {
        const offset = (y * raw.info.width + x) * raw.info.channels
        edgePixels.push([...raw.data.subarray(offset, offset + raw.info.channels)])
      }
      for (let x = 0; x < raw.info.width; x += 1) {
        pushPixel(x, 0)
        pushPixel(x, raw.info.height - 1)
      }
      for (let y = 1; y < raw.info.height - 1; y += 1) {
        pushPixel(0, y)
        pushPixel(raw.info.width - 1, y)
      }
      expect(new Set(edgePixels.map((pixel) => pixel.join(',')))).toEqual(new Set(['24,24,27,255']))

      const whiteEdge = await sharp({
        create: {
          background: '#18181b',
          channels: 4,
          height: 360,
          width: 1080,
        },
      })
        .composite([
          {
            input: {
              create: {
                background: '#ffffff',
                channels: 4,
                height: 1,
                width: 1080,
              },
            },
            left: 0,
            top: 0,
          },
        ])
        .png()
        .toBuffer()
      await expect(validateDocsCodeCanvas(whiteEdge)).rejects.toThrow(/white|edge|gutter/i)

      const transparentEdge = await sharp({
        create: {
          background: { alpha: 0, b: 27, g: 24, r: 24 },
          channels: 4,
          height: 360,
          width: 1080,
        },
      })
        .png()
        .toBuffer()
      await expect(validateDocsCodeCanvas(transparentEdge)).rejects.toThrow(/transparent|edge/i)
    } finally {
      await browser.close()
    }
  })

  it('extracts visible Shiki lines and renders their whole-row window as one flow', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const captureVisibleDocsCodeEvidence = Reflect.get(
      captureModule,
      'captureVisibleDocsCodeEvidence',
    )
    const validateDocsCodeCanvas = Reflect.get(captureModule, 'validateDocsCodeCanvas')

    expect(captureVisibleDocsCodeEvidence).toBeTypeOf('function')
    expect(validateDocsCodeCanvas).toBeTypeOf('function')
    if (
      typeof captureVisibleDocsCodeEvidence !== 'function' ||
      typeof validateDocsCodeCanvas !== 'function'
    ) {
      return
    }

    const browser = await chromium.launch({ headless: true })
    try {
      const page = await browser.newPage()
      const monoFontBase64 = (
        await readFile(path.join(repoRoot, 'src/app/_fonts/GeistMono-Regular.ttf'))
      ).toString('base64')
      const rows = makeDocsCodeFixtureLines()
        .map((line) => `<span class="line">${line.html}</span>`)
        .join('')
      await page.setContent(`
        <main>
          <pre id="visible-code"><code>${rows}</code></pre>
        </main>
      `)

      const result = await captureVisibleDocsCodeEvidence(
        browser,
        page.locator('#visible-code'),
        'line 8 long-source-token',
        'synthetic visible Shiki integration',
        monoFontBase64,
      )
      expect(result.anchorIndex).toBe(7)
      expect(result.lines).toHaveLength(14)
      expect(result.selectedLines.map((line: { sourceLine: number }) => line.sourceLine)).toEqual([
        4, 5, 6, 7, 8, 9, 10, 11, 12, 13,
      ])
      await expect(validateDocsCodeCanvas(result.png)).resolves.toBeUndefined()
      await expect(sharp(result.png).metadata()).resolves.toMatchObject({
        format: 'png',
        height: 360,
        width: 1080,
      })

      await page.locator('#visible-code code').evaluate((code) => {
        const duplicate = document.createElement('span')
        duplicate.className = 'line'
        duplicate.textContent = 'line 8 long-source-token duplicate'
        code.append(duplicate)
      })
      await expect(
        captureVisibleDocsCodeEvidence(
          browser,
          page.locator('#visible-code'),
          'line 8 long-source-token',
          'duplicate Shiki anchor integration',
          monoFontBase64,
        ),
      ).rejects.toThrow(/matched 2 visible lines/i)
    } finally {
      await browser.close()
    }
  })

  it('rejects escaped source and output paths before reading or writing', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const resolveCaptureOutputPath = Reflect.get(captureModule, 'resolveCaptureOutputPath')
    const resolveCaptureSourcePath = Reflect.get(captureModule, 'resolveCaptureSourcePath')
    const readCaptureSourceExcerpt = Reflect.get(captureModule, 'readCaptureSourceExcerpt')
    const writeValidatedCaptureBatch = Reflect.get(captureModule, 'writeValidatedCaptureBatch')

    expect(resolveCaptureOutputPath).toBeTypeOf('function')
    expect(resolveCaptureSourcePath).toBeTypeOf('function')
    expect(readCaptureSourceExcerpt).toBeTypeOf('function')
    expect(writeValidatedCaptureBatch).toBeTypeOf('function')
    if (
      typeof resolveCaptureOutputPath !== 'function' ||
      typeof resolveCaptureSourcePath !== 'function' ||
      typeof readCaptureSourceExcerpt !== 'function' ||
      typeof writeValidatedCaptureBatch !== 'function'
    ) {
      return
    }

    await expect(resolveCaptureSourcePath('tests/int/demo-twins.int.spec.ts')).resolves.toBe(
      await realpath(path.join(repoRoot, 'tests/int/demo-twins.int.spec.ts')),
    )

    for (const escaped of ['../outside.ts', '/etc/passwd']) {
      await expect(resolveCaptureSourcePath(escaped), escaped).rejects.toThrow(
        /relative|outside|escape/i,
      )
    }

    const sourcePanel = {
      ...Reflect.get(captures[captures.length - 1], 'panels').at(-1),
      sourcePath: '../outside.ts',
    } as Parameters<typeof captureModule.readCaptureSourceExcerpt>[0]
    await expect(readCaptureSourceExcerpt(sourcePanel)).rejects.toThrow(/relative|outside|escape/i)

    const validWebp = await sharp({
      create: {
        background: '#18181b',
        channels: 4,
        height: 900,
        width: 1600,
      },
    })
      .webp()
      .toBuffer()
    const writes: string[] = []
    const outputRoot = await mkdtemp(path.join(os.tmpdir(), 'blog-capture-lexical-'))
    try {
      await expect(
        resolveCaptureOutputPath(outputRoot, 'public/blog/example/figure.webp'),
      ).resolves.toBe(path.join(await realpath(outputRoot), 'public/blog/example/figure.webp'))
      for (const escaped of ['../outside.webp', '/tmp/outside.webp']) {
        await expect(resolveCaptureOutputPath(outputRoot, escaped), escaped).rejects.toThrow(
          /relative|outside|escape/i,
        )
      }

      await expect(
        writeValidatedCaptureBatch(
          [
            {
              buffer: validWebp,
              capture: {
                ...captures[0],
                outputPath: '../outside.webp',
              },
            },
          ],
          {
            outputRoot,
            writeOutput: async (outputPath: string) => {
              writes.push(outputPath)
            },
          },
        ),
      ).rejects.toThrow(/relative|outside|escape/i)
      expect(writes).toEqual([])
    } finally {
      await rm(outputRoot, { force: true, recursive: true })
    }
  })

  it('preflights every canonical output destination before the first write', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const writeValidatedCaptureBatch = Reflect.get(captureModule, 'writeValidatedCaptureBatch')

    expect(writeValidatedCaptureBatch).toBeTypeOf('function')
    if (typeof writeValidatedCaptureBatch !== 'function') return

    const outputRoot = await mkdtemp(path.join(os.tmpdir(), 'blog-capture-batch-'))
    try {
      const validWebp = await sharp({
        create: {
          background: '#18181b',
          channels: 4,
          height: 900,
          width: 1600,
        },
      })
        .webp()
        .toBuffer()
      const writes: string[] = []

      await expect(
        writeValidatedCaptureBatch(
          [
            {
              buffer: validWebp,
              capture: captures[0],
            },
            {
              buffer: validWebp,
              capture: {
                ...captures[1],
                outputPath: '../escaped-second.webp',
              },
            },
          ],
          {
            outputRoot,
            writeOutput: async (outputPath: string) => {
              writes.push(outputPath)
            },
          },
        ),
      ).rejects.toThrow(/relative|outside|escape/i)
      expect(writes).toEqual([])
    } finally {
      await rm(outputRoot, { force: true, recursive: true })
    }
  })

  it('rejects source and output symlinks that escape canonical roots', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const readCaptureSourceExcerpt = Reflect.get(captureModule, 'readCaptureSourceExcerpt')
    const resolveCaptureOutputPath = Reflect.get(captureModule, 'resolveCaptureOutputPath')
    const resolveCaptureSourcePath = Reflect.get(captureModule, 'resolveCaptureSourcePath')

    expect(readCaptureSourceExcerpt).toBeTypeOf('function')
    expect(resolveCaptureOutputPath).toBeTypeOf('function')
    expect(resolveCaptureSourcePath).toBeTypeOf('function')
    if (
      typeof readCaptureSourceExcerpt !== 'function' ||
      typeof resolveCaptureOutputPath !== 'function' ||
      typeof resolveCaptureSourcePath !== 'function'
    ) {
      return
    }

    const fixtureRoot = await mkdtemp(path.join(os.tmpdir(), 'blog-capture-paths-'))
    const sourceRoot = path.join(fixtureRoot, 'source-root')
    const outputRoot = path.join(fixtureRoot, 'output-root')
    const outsideRoot = path.join(fixtureRoot, 'outside-root')
    await Promise.all([
      mkdir(sourceRoot, { recursive: true }),
      mkdir(outputRoot, { recursive: true }),
      mkdir(outsideRoot, { recursive: true }),
    ])

    try {
      const insideSource = path.join(sourceRoot, 'inside.ts')
      const outsideSource = path.join(outsideRoot, 'outside.ts')
      const outsideOutput = path.join(outsideRoot, 'outside.webp')
      await Promise.all([
        writeFile(insideSource, 'const missing = literals.filter((literal) => literal)\\n'),
        writeFile(outsideSource, 'const missing = literals.filter((literal) => literal)\\n'),
        writeFile(outsideOutput, 'outside'),
      ])
      await Promise.all([
        symlink(outsideSource, path.join(sourceRoot, 'escaped-source.ts')),
        symlink(outsideOutput, path.join(outputRoot, 'escaped-target.webp')),
        symlink(outsideRoot, path.join(outputRoot, 'escaped-parent')),
      ])

      const sourcePanel = {
        ...Reflect.get(captures[captures.length - 1], 'panels').at(-1),
        sourcePath: 'inside.ts',
      } as Parameters<typeof captureModule.readCaptureSourceExcerpt>[0]
      await expect(readCaptureSourceExcerpt(sourcePanel, sourceRoot)).resolves.toMatchObject({
        firstLine: 1,
      })

      const canonicalSourceRoot = await realpath(sourceRoot)
      await expect(resolveCaptureSourcePath('inside.ts', sourceRoot)).resolves.toBe(
        path.join(canonicalSourceRoot, 'inside.ts'),
      )

      await expect(resolveCaptureSourcePath('escaped-source.ts', sourceRoot)).rejects.toThrow(
        /canonical|outside|escape|symlink/i,
      )
      await expect(
        readCaptureSourceExcerpt(
          {
            ...sourcePanel,
            sourcePath: 'escaped-source.ts',
          },
          sourceRoot,
        ),
      ).rejects.toThrow(/canonical|outside|escape|symlink/i)

      await expect(resolveCaptureOutputPath(outputRoot, 'escaped-target.webp')).rejects.toThrow(
        /canonical|outside|escape|symlink/i,
      )
      await expect(
        resolveCaptureOutputPath(outputRoot, 'escaped-parent/deep/figure.webp'),
      ).rejects.toThrow(/canonical|outside|escape|symlink/i)

      const canonicalOutputRoot = await realpath(outputRoot)
      await expect(resolveCaptureOutputPath(outputRoot, 'new/deep/figure.webp')).resolves.toBe(
        path.join(canonicalOutputRoot, 'new/deep/figure.webp'),
      )
    } finally {
      await rm(fixtureRoot, { force: true, recursive: true })
    }
  })

  it('only writes the blog montage when both visible covers match the generated files', async () => {
    const outputRoot = await mkdtemp(path.join(os.tmpdir(), 'blog-capture-'))
    const indexPost = '/blog/upgrade-payload-3-to-4'
    const article = '/blog/what-is-a-payload-cms-block'
    const indexAsset = '/_next/static/media/cover.a-b_0.webp'
    const articleAsset = '/_next/static/media/cover.b.webp'
    const webp = (background: string) =>
      sharp({ create: { background, channels: 3, height: 40, width: 80 } })
        .webp()
        .toBuffer()
    const [indexCover, articleCover, resized] = await Promise.all([
      webp('green'),
      webp('blue'),
      webp('gray'),
    ])
    const server = createServer((request, response) => {
      const route = request.url?.split('?')[0]
      if (route === '/blog' || route === article) {
        response.setHeader('Content-Type', 'text/html')
        response.end(
          route === '/blog'
            ? `<a data-blog-card href="${indexPost}"><img src="/_next/image?url=${encodeURIComponent(indexAsset)}&w=80&q=75"></a>`
            : `<img data-blog-cover src="${articleAsset}">`,
        )
        return
      }
      response.setHeader('Content-Type', 'image/webp')
      if (route === indexAsset) response.end(indexCover)
      else if (route === articleAsset) response.end(articleCover)
      else if (route === '/_next/image') response.end(resized)
      else response.writeHead(404).end()
    })
    try {
      server.listen(0, '127.0.0.1')
      await once(server, 'listening')
      const address = server.address()
      if (!address || typeof address === 'string') throw new Error('Missing capture fixture port')
      const writes: string[] = []
      const capture = () =>
        captureBlogFigures({
          baseURL: `http://127.0.0.1:${address.port}`,
          logger: () => {},
          outputRoot,
          slugs: ['build-payload-blog-frontend'],
          writeOutput: async (file) => {
            writes.push(file)
          },
        })
      const save = async (post: string, bytes: Buffer) => {
        const directory = path.join(outputRoot, 'public', post)
        await mkdir(directory, { recursive: true })
        await writeFile(path.join(directory, 'cover.webp'), bytes)
      }

      await save(indexPost, articleCover)
      await save(article, indexCover)
      await expect(capture()).rejects.toThrow(`cover for ${indexPost} differs`)
      await save(indexPost, indexCover)
      await expect(capture()).rejects.toThrow(`cover for ${article} differs`)
      expect(writes).toEqual([])
      await save(article, articleCover)
      await capture()
      expect(writes.map((file) => path.basename(file))).toEqual([
        'figure-02-post-component-montage.webp',
      ])
    } finally {
      server.close()
      await rm(outputRoot, { force: true, recursive: true })
    }
  }, 20_000)

  it('fails capture when a visible image cannot decode', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const waitForTargetAssets = Reflect.get(captureModule, 'waitForTargetAssets')

    expect(waitForTargetAssets).toBeTypeOf('function')
    if (typeof waitForTargetAssets !== 'function') return

    const browser = await chromium.launch({ headless: true })
    try {
      const page = await browser.newPage()
      await page.setContent(`
        <main id="capture-target">
          <img
            alt="Broken visible evidence"
            height="40"
            src="data:image/png;base64,not-a-valid-png"
            width="40"
          />
        </main>
      `)
      await expect(waitForTargetAssets(page, '#capture-target')).rejects.toThrow(
        /broken visible evidence|decode|image/i,
      )
    } finally {
      await browser.close()
    }
  })

  it('embeds vendored Geist Mono in repository source evidence', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const renderSourceExcerptHtml = Reflect.get(captureModule, 'renderSourceExcerptHtml')

    expect(renderSourceExcerptHtml).toBeTypeOf('function')
    if (typeof renderSourceExcerptHtml !== 'function') return

    const sourcePanel = Reflect.get(captures[captures.length - 1], 'panels').at(-1) as Parameters<
      typeof captureModule.renderSourceExcerptHtml
    >[0]
    const html = renderSourceExcerptHtml(
      sourcePanel,
      {
        firstLine: 78,
        lines: ['const missing = literals.filter((literal) => {'],
      },
      'dGVzdA==',
    )
    expect(html).toContain('@font-face')
    expect(html).toContain("font-family: 'Capture Mono'")
    expect(html).toContain('data:font/ttf;base64,dGVzdA==')
    expect(html).not.toMatch(/SFMono|Menlo|Monaco/)
  })

  it('encodes deterministic 1600 by 900 WebP and preflights the batch before writes', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const encodeCaptureWebp = Reflect.get(captureModule, 'encodeCaptureWebp')
    const webpEncodingOptions = Reflect.get(captureModule, 'webpEncodingOptions')
    const writeValidatedCaptureBatch = Reflect.get(captureModule, 'writeValidatedCaptureBatch')

    expect(encodeCaptureWebp).toBeTypeOf('function')
    expect(webpEncodingOptions).toEqual({ effort: 6, quality: 86 })
    expect(Object.isFrozen(webpEncodingOptions)).toBe(true)
    expect(writeValidatedCaptureBatch).toBeTypeOf('function')
    if (
      typeof encodeCaptureWebp !== 'function' ||
      typeof writeValidatedCaptureBatch !== 'function'
    ) {
      return
    }

    const png = await sharp({
      create: {
        background: '#f7f5ef',
        channels: 4,
        height: 900,
        width: 1600,
      },
    })
      .png()
      .toBuffer()
    const [first, second] = await Promise.all([encodeCaptureWebp(png), encodeCaptureWebp(png)])
    const metadata = await sharp(first).metadata()

    expect(first.equals(second)).toBe(true)
    expect({
      format: metadata.format,
      height: metadata.height,
      width: metadata.width,
    }).toEqual({ format: 'webp', height: 900, width: 1600 })
    expect(first.byteLength).toBeLessThanOrEqual(358_400)

    const writes: string[] = []
    await expect(
      writeValidatedCaptureBatch(
        [
          { buffer: first, capture: captures[0] },
          { buffer: Buffer.from('not an image'), capture: captures[1] },
        ],
        {
          outputRoot: repoRoot,
          writeOutput: async (outputPath: string) => {
            writes.push(outputPath)
          },
        },
      ),
    ).rejects.toThrow(/capture batch.*before writing/i)
    expect(writes).toEqual([])
  })

  it('pins the complete production fit and alignment policy with asymmetric pixels', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const precomposePanelImage = Reflect.get(captureModule, 'precomposePanelImage')

    expect(precomposePanelImage).toBeTypeOf('function')
    if (typeof precomposePanelImage !== 'function') return

    const wideSource = await sharp({
      create: {
        background: { alpha: 0, b: 0, g: 0, r: 0 },
        channels: 4,
        height: 20,
        width: 80,
      },
    })
      .composite([
        {
          input: {
            create: {
              background: '#059669',
              channels: 4,
              height: 10,
              width: 80,
            },
          },
          left: 0,
          top: 0,
        },
        {
          input: {
            create: {
              background: '#ffffff',
              channels: 4,
              height: 10,
              width: 80,
            },
          },
          left: 0,
          top: 10,
        },
      ])
      .png()
      .toBuffer()
    const tallSource = await sharp({
      create: {
        background: { alpha: 0, b: 0, g: 0, r: 0 },
        channels: 4,
        height: 80,
        width: 20,
      },
    })
      .composite([
        {
          input: {
            create: {
              background: '#059669',
              channels: 4,
              height: 20,
              width: 20,
            },
          },
          left: 0,
          top: 0,
        },
        {
          input: {
            create: {
              background: '#ffffff',
              channels: 4,
              height: 20,
              width: 20,
            },
          },
          left: 0,
          top: 20,
        },
        {
          input: {
            create: {
              background: '#18181b',
              channels: 4,
              height: 20,
              width: 20,
            },
          },
          left: 0,
          top: 40,
        },
      ])
      .png()
      .toBuffer()
    const target = { height: 100, width: 100 }
    const panels = captures.reduce<CapturePanel[]>((all, capture) => {
      all.push(...(capture.panels as readonly CapturePanel[]))
      return all
    }, [])
    const docsCodePanel = panels.find((panel) => panel.kind === 'docs-code')
    const cardPanel = panels.find((panel) => panel.kind === 'catalog-card')
    const mobilePanel = panels.find(
      (panel) => panel.kind === 'preview' && panel.viewport === 'mobile',
    )
    const docsSectionPanel = panels.find((panel) => panel.kind === 'docs-section')
    const sourcePanel = panels.find((panel) => panel.kind === 'source')
    const coverPanel = panels.find((panel) => panel.kind === 'route-viewport')
    expect(docsCodePanel).toBeDefined()
    expect(cardPanel).toBeDefined()
    expect(mobilePanel).toBeDefined()
    expect(docsSectionPanel).toBeDefined()
    expect(sourcePanel).toBeDefined()
    expect(coverPanel).toBeDefined()
    if (
      !docsCodePanel ||
      !cardPanel ||
      !mobilePanel ||
      !docsSectionPanel ||
      !sourcePanel ||
      !coverPanel
    )
      return

    const pixelAt = async (image: Buffer, left: number, top: number) => [
      ...(await sharp(image)
        .extract({ height: 1, left, top, width: 1 })
        .ensureAlpha()
        .raw()
        .toBuffer()),
    ]
    const transparent = [0, 0, 0, 0]
    const emerald = [5, 150, 105, 255]
    const white = [255, 255, 255, 255]

    const containMatrix = [
      {
        checks: [
          { at: [50, 0], pixel: transparent },
          { at: [50, 42], pixel: emerald },
          { at: [50, 58], pixel: white },
        ],
        label: 'docs-code · contain/centre',
        panel: docsCodePanel,
      },
      ...(
        [
          ['catalog card · contain/north', cardPanel],
          ['mobile preview · contain/north', mobilePanel],
          ['docs section · contain/north', docsSectionPanel],
          ['repository source · contain/north', sourcePanel],
        ] as const
      ).map(([label, panel]) => ({
        checks: [
          { at: [50, 3], pixel: emerald },
          { at: [50, 20], pixel: white },
          { at: [50, 50], pixel: transparent },
        ],
        label,
        panel,
      })),
    ] as const

    for (const policy of containMatrix) {
      const output = await precomposePanelImage(policy.panel, wideSource, target)
      await expect(sharp(output).metadata(), policy.label).resolves.toMatchObject({
        format: 'png',
        height: 100,
        width: 100,
      })
      for (const check of policy.checks) {
        expect(
          await pixelAt(output, check.at[0], check.at[1]),
          `${policy.label} pixel ${check.at.join(',')}`,
        ).toEqual(check.pixel)
      }
    }

    const cover = await precomposePanelImage(coverPanel, tallSource, target)
    await expect(sharp(cover).metadata()).resolves.toMatchObject({
      format: 'png',
      height: 100,
      width: 100,
    })
    for (const [left, top] of [
      [3, 3],
      [50, 50],
      [96, 90],
    ]) {
      expect(
        await pixelAt(cover, left, top),
        `route viewport · cover/north pixel ${left},${top}`,
      ).toEqual(emerald)
    }
  })

  it('captures real catalog-card evidence at DPR 2 source density', async () => {
    const captureModule = await import('../../tools/blog/capture-figures')
    const getCaptureDeviceScaleFactor = Reflect.get(captureModule, 'getCaptureDeviceScaleFactor')
    const panels = captures.reduce<CapturePanel[]>((all, capture) => {
      all.push(...(capture.panels as readonly CapturePanel[]))
      return all
    }, [])
    const catalogPanel = panels.find((panel) => panel.kind === 'catalog-card')
    const routePanel = panels.find((panel) => panel.kind === 'route-viewport')

    expect(getCaptureDeviceScaleFactor).toBeTypeOf('function')
    expect(catalogPanel).toBeDefined()
    expect(routePanel).toBeDefined()
    if (typeof getCaptureDeviceScaleFactor !== 'function' || !catalogPanel || !routePanel) return

    expect(getCaptureDeviceScaleFactor(catalogPanel)).toBe(2)
    expect(getCaptureDeviceScaleFactor(routePanel)).toBe(1)

    const browser = await chromium.launch({ headless: true })
    try {
      const page = await browser.newPage({
        deviceScaleFactor: getCaptureDeviceScaleFactor(catalogPanel),
        viewport: { height: 180, width: 320 },
      })
      const screenshot = await page.screenshot({ type: 'png' })
      await expect(sharp(screenshot).metadata()).resolves.toMatchObject({
        format: 'png',
        height: 360,
        width: 640,
      })
    } finally {
      await browser.close()
    }
  })
})

const fabricatedPresentationMarkers = [
  {
    category: 'invented contributor identity',
    pattern:
      /\b(?:mock|fictional|invented) contributors?\b|\b(?:contributor|maintainer|author)\s*(?:name)?\s*[:=]\s*(?!Ducksss\b)["']?[A-Z][\p{L}'-]+(?:\s+[A-Z][\p{L}'-]+)+["']?/iu,
  },
  {
    category: 'avatar presentation',
    pattern: /\bavatar(?:url|_url|-url|src|source)?\s*[:=]\s*["'][^"']+["']/iu,
  },
  { category: 'invented issue number', pattern: /\b(?:issue|pull request)\s*#\d+\b/iu },
  {
    category: 'fabricated activity count',
    pattern: /\b\d[\d,]*\+?\s+(?:stars?|likes?|reactions?|forks?|commits?|contributors?)\b/iu,
  },
  {
    category: 'invented testimonial attribution',
    pattern: /\btestimonial\s+(?:by|from)\s+["']?[A-Z]|\b(?:customer|user)\s+testimonial\s*[:=]/iu,
  },
  {
    category: 'fabricated terminal outcome',
    pattern:
      /\b(?:fake|mock|invented|simulated)\s+(?:terminal|command|install)\s+(?:outcome|output|result|success)\b|\b(?:terminal|command|install)\s+(?:outcome|result)\s*[:=]\s*(?:success|passed|complete)\b/iu,
  },
  {
    category: 'fabricated GitHub UI',
    pattern:
      /\bgithub\s+(?:activity|avatar|issue|merge|profile|pull request|reaction|stars?)\s+(?:badge|button|card|panel|timeline|ui)\b|\bmerged by\b/iu,
  },
  {
    category: 'fabricated project behavior',
    pattern:
      /\b(?:fake|mock|invented|simulated)\s+(?:project\s+)?(?:behavior|behaviour|outcome|result)\b|\bproject\s+(?:behavior|behaviour|outcome|result)\s*[:=]/iu,
  },
] as const

function scalar(frontmatter: string, name: string) {
  return frontmatter
    .match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1]
    ?.trim()
    .replace(/^['"]|['"]$/g, '')
}

function figureSources(source: string) {
  return [...source.matchAll(/<BlogFigure\s+([\s\S]*?)\/>/g)].map((match) => {
    const figureSource = match[1].match(/\bsrc="([^"]+)"/)?.[1]
    expect(figureSource).toBeTruthy()
    return String(figureSource)
  })
}

async function getMdxVisualContract() {
  const filenames = (await readdir(blogRoot)).filter((filename) => filename.endsWith('.mdx'))

  return Promise.all(
    filenames.map(async (filename) => {
      const source = await readFile(path.join(blogRoot, filename), 'utf8')
      const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ''

      return {
        figures: figureSources(source),
        order: Number(scalar(frontmatter, 'publicationOrder')),
        slug: filename.replace(/\.mdx$/, ''),
      }
    }),
  )
}

function isKnownLocalRoute(route: string) {
  return /^(?:\/blog(?:\/[a-z0-9-]+)?|\/components(?:\?[^#\s]+|\/preview\/[a-z0-9-]+)?|\/docs\/components\/[a-z0-9-]+|\/templates)$/.test(
    route,
  )
}

function expectResolvedArtifactBinding(
  artifact: Artifact,
  resolved: ResolvedArtifact,
  context: string,
) {
  expect(resolved.kind, context).toBe(artifact.kind)
  expect(resolved.label, context).toBe(artifact.label)

  switch (artifact.kind) {
    case 'source':
    case 'diff':
      expect(resolved.provenance, context).toContain(artifact.path)
      expect(resolved.evidence, context).toContain(artifact.anchor)
      break
    case 'registry-item':
      expect(resolved.provenance, context).toContain(artifact.name)
      expect(resolved.evidence, context).toContain(artifact.name)
      break
    case 'route':
      expect(resolved.provenance, context).toContain(artifact.route)
      expect(resolved.evidence, context).toContain(artifact.route)
      break
    case 'command':
      expect(resolved.evidence, context).toContain(artifact.command)
      for (const item of artifact.registryItems ?? []) {
        expect(resolved.evidence, `${context}: registry item ${item}`).toContain(item)
      }
      expect(resolved.provenance, context).toContain(
        artifact.registryItems?.length
          ? 'payload-components/registry.json'
          : 'tools/blog/visual-system/catalog.ts',
      )
      break
    case 'sequence':
      for (const item of artifact.items) {
        expect(resolved.evidence, `${context}: sequence item ${item}`).toContain(item)
      }
      expect(resolved.provenance, context).toContain('tools/blog/visual-system/catalog.ts')
      break
  }
}

function expectNoFabricatedPresentation(value: string, context: string) {
  for (const marker of fabricatedPresentationMarkers) {
    expect(value, `${context}: ${marker.category}`).not.toMatch(marker.pattern)
  }
}

async function getCoverAlt(slug: string) {
  const source = await readFile(path.join(blogRoot, `${slug}.mdx`), 'utf8')
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ''
  return frontmatter
    .match(/^\s*alt:\s*(.+)$/m)?.[1]
    ?.trim()
    .replace(/^['"]|['"]$/g, '')
}

async function getInlineFigureCopy(slug: string, figurePath: string) {
  const source = await readFile(path.join(blogRoot, `${slug}.mdx`), 'utf8')
  const figure = [...source.matchAll(/<BlogFigure\s+([\s\S]*?)\/>/g)]
    .map((match) => match[1])
    .find((attributes) => attributes.includes(`src="${figurePath}"`))

  expect(figure, `${slug}: ${figurePath}`).toBeDefined()

  return {
    alt: figure?.match(/\balt="([^"]+)"/)?.[1] ?? '',
    caption: figure?.match(/\bcaption="([^"]+)"/)?.[1] ?? '',
    source,
  }
}

function getInlineFigureCopies(source: string) {
  return [...source.matchAll(/<BlogFigure\s+([\s\S]*?)\/>/g)].map((match) => {
    const attributes = match[1]
    return {
      alt: attributes.match(/\balt="([^"]+)"/)?.[1] ?? '',
      caption: attributes.match(/\bcaption="([^"]+)"/)?.[1] ?? '',
      src: attributes.match(/\bsrc="([^"]+)"/)?.[1] ?? '',
    }
  })
}

const actionOrAttentionVerb = new RegExp(
  String.raw`\b(?:add(?:s|ed|ing)?|allow(?:s|ed|ing)?|build(?:s|ing)?|compare(?:s|d|ing)?|compose(?:s|d|ing)?|complete(?:s|d|ing)?|contain(?:s|ed|ing)?|declare(?:s|d|ing)?|delegate(?:s|d|ing)?|drive(?:s|n|ing)?|expose(?:s|d|ing)?|follow(?:s|ed|ing)?|highlight(?:s|ed|ing)?|identify(?:s|ied|ing)?|inspect(?:s|ed|ing)?|keep(?:s|ing)?|label(?:s|ed|ing)?|make(?:s|ing)?|map(?:s|ped|ping)?|move(?:s|d|ing)?|narrow(?:s|ed|ing)?|perform(?:s|ed|ing)?|preserve(?:s|d|ing)?|record(?:s|ed|ing)?|reveal(?:s|ed|ing)?|return(?:s|ed|ing)?|separate(?:s|d|ing)?|serve(?:s|d|ing)?|ship(?:s|ped|ping)?|show(?:s|ed|ing)?|skip(?:s|ped|ping)?|trace(?:s|d|ing)?|transcribe(?:s|d|ing)?|turn(?:s|ed|ing)?|use(?:s|d|ing)?|verify(?:s|ied|ing)?)\b`,
  'i',
)

const styleOnlyDescription = new RegExp(
  String.raw`\b(?:green\s+(?:graphic|illustration)|paper\s+texture|decorative\s+illustration|pretty\s+(?:image|graphic)|visual\s+decoration)\b`,
  'i',
)

const invitationVerb =
  /\b(?:bring|build|change|contribut(?:e|ion)|fix|improve|inspect|install|keep|leave|make|map|mint|name|open|paste|pressure-test|propos(?:e|al)|read|record|regenerate|report|request|share|show|start|test|try|turn|verify|what)\b/i

const normaliseTeachingCopy = (value: string) =>
  value
    .toLocaleLowerCase('en-US')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

async function getDiagramVisuals() {
  const diagrams = blogVisualCatalog.flatMap((entry) =>
    entry.figures
      .filter((figure) => figure.path.endsWith('.svg'))
      .map((figure) => ({
        entry,
        figure,
        outputPath: path.join(repoRoot, 'public', figure.path.replace(/^\//, '')),
      })),
  )

  return Promise.all(
    diagrams.map(async (diagram) => ({
      ...diagram,
      source: await readFile(diagram.outputPath, 'utf8'),
    })),
  )
}

describe('Field Journal accessible teaching pairs', () => {
  it('gives every cover, figure, and invitation a distinct, evidence-backed teaching role', async () => {
    for (const entry of blogVisualCatalog) {
      const source = await readFile(path.join(blogRoot, `${entry.slug}.mdx`), 'utf8')
      const coverAlt = await getCoverAlt(entry.slug)
      const figures = getInlineFigureCopies(source)
      const finalSection = source.split(/^## /m).at(-1) ?? ''

      expect(coverAlt, `${entry.slug}: cover alt`).toBeTruthy()
      expect(figures.length, `${entry.slug}: inline figures`).toBeGreaterThan(0)
      expect(
        normaliseTeachingCopy(String(coverAlt)),
        `${entry.slug}: cover and first figure teach different relationships`,
      ).not.toBe(normaliseTeachingCopy(figures[0].alt))

      for (const figure of figures) {
        const context = `${entry.slug}: ${figure.src}`
        expect(figure.alt, `${context}: alt`).toBeTruthy()
        expect(figure.caption, `${context}: caption`).toMatch(actionOrAttentionVerb)
        expect(figure.alt, `${context}: style-only alt`).not.toMatch(styleOnlyDescription)
        expect(figure.caption, `${context}: style-only caption`).not.toMatch(styleOnlyDescription)
        expectNoFabricatedPresentation(figure.alt, `${context}: alt`)
        expectNoFabricatedPresentation(figure.caption, `${context}: caption`)
      }

      expectNoFabricatedPresentation(entry.prompt, `${entry.slug}: catalog prompt`)
      if (!source.includes(entry.prompt)) {
        expect(entry.prompt, `${entry.slug}: actionable catalog prompt`).toMatch(invitationVerb)
        expect(finalSection, `${entry.slug}: compatible final invitation`).toMatch(invitationVerb)
        expectNoFabricatedPresentation(finalSection, `${entry.slug}: final invitation`)
      }
    }
  })
})

describe('Field Journal deterministic diagram assets', () => {
  it('publishes an accessible, self-contained figure for each catalog diagram', async () => {
    const diagrams = await getDiagramVisuals()

    expect(diagrams).toHaveLength(28)
    expect(new Set(diagrams.map(({ figure }) => figure.path)).size).toBe(28)

    for (const { entry, figure, source } of diagrams) {
      const context = `${entry.slug}: ${figure.path}`
      const root = source.match(/^<svg\b[^>]*>/)?.[0] ?? ''

      expect(root, `${context}: root`).toContain('viewBox="0 0 1200 675"')
      expect(root, `${context}: mode`).toContain(`data-mode="${figure.mode}"`)
      expect(root, `${context}: accessible name`).toMatch(
        /\baria-labelledby="diagram-title diagram-description"/,
      )
      expect(source, `${context}: title`).toMatch(/<title id="diagram-title">[^<]+<\/title>/)
      expect(source, `${context}: description`).toMatch(
        /<desc id="diagram-description">[^<]+<\/desc>/,
      )

      expect(source, `${context}: figure title`).toContain('<text class="headline"')
      expect(source, `${context}: content only`).not.toMatch(
        /FIELD NOTE|QUESTION FOR THE NEXT BUILDER|EVIDENCE EXCERPT|class="(?:masthead|folio-label|mode-box)"/,
      )
      expect(source, `${context}: catalog series`).toContain(`data-series="${entry.series}"`)
      expect(source, `${context}: catalog issue`).toContain(
        `data-issue="${String(entry.order).padStart(2, '0')}"`,
      )
      expect(source, `${context}: exact catalog prompt`).toContain(
        entry.prompt
          .replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;')
          .replaceAll('"', '&quot;')
          .replaceAll("'", '&apos;'),
      )
    }
  })

  it('keeps every diagram self-contained, legible, and inside the approved journal palette', async () => {
    for (const { entry, source } of await getDiagramVisuals()) {
      expect(source, `${entry.slug}: active content`).not.toMatch(
        /<script\b|<foreignObject\b|<image\b|@import\b|@font-face\b/i,
      )
      expect(source, `${entry.slug}: external URL`).not.toMatch(
        /(?:href|src)=["'](?:https?:)?\/\/|url\(["']?https?:\/\//i,
      )
      expect(source, `${entry.slug}: alternate color syntax`).not.toMatch(
        /\b(?:rgb|hsl|lab|lch|hwb|color)a?\(/i,
      )

      for (const color of source.match(/#[\da-f]{3,8}\b/gi) ?? []) {
        expect(
          approvedPalette.has(
            color.length === 4
              ? `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`.toLowerCase()
              : color.toLowerCase(),
          ),
          `${entry.slug}: ${color}`,
        ).toBe(true)
      }

      const fontSizes = [
        ...[...source.matchAll(/\bfont-size=["']([\d.]+)(?:px)?["']/gi)].map((match) =>
          Number(match[1]),
        ),
        ...[...source.matchAll(/font-size\s*:\s*([\d.]+)px/gi)].map((match) => Number(match[1])),
        ...[...source.matchAll(/(?:^|[;{])\s*font\s*:[^;{}]*?\b([\d.]+)px/gi)].map((match) =>
          Number(match[1]),
        ),
      ]
      expect(fontSizes.length, `${entry.slug}: declared text sizes`).toBeGreaterThan(0)
      expect(Math.min(...fontSizes), `${entry.slug}: minimum text size`).toBeGreaterThanOrEqual(20)
      expect(source, `${entry.slug}: text scaling`).not.toMatch(
        /<text\b[^>]*\btransform=["'][^"']*\bscale\(\s*(?:0(?:\.\d+)?|\.\d+)/i,
      )
    }
  })
})

describe('Field Journal diagram renderer', () => {
  it('defines the exact catalog paths once with unique node identities', async () => {
    const { diagramDefinitions } = await import('../../tools/blog/visual-system/diagram-data')
    const catalogPaths = blogVisualCatalog
      .flatMap((entry) => entry.figures)
      .filter((figure) => figure.path.endsWith('.svg'))
      .map((figure) => figure.path)

    expect(diagramDefinitions.map((definition) => definition.path)).toEqual(catalogPaths)
    expect(new Set(diagramDefinitions.map((definition) => definition.path)).size).toBe(28)

    for (const definition of diagramDefinitions) {
      const nodeIds = definition.rows.flat().map((node) => node.id)
      expect(new Set(nodeIds).size, definition.path).toBe(nodeIds.length)
    }
  })

  it('hydrates issue, series, mode, invitation, and evidence from repository-backed catalog artifacts', async () => {
    const { diagramDefinitions, hydrateDiagramDefinitions } =
      await import('../../tools/blog/visual-system/diagram-data')
    const hydrated = await hydrateDiagramDefinitions()

    expect(hydrated).toHaveLength(28)

    for (const diagram of hydrated) {
      const entry = blogVisualCatalog.find((candidate) => candidate.slug === diagram.slug)
      const figure = entry?.figures.find((candidate) => candidate.path === diagram.path)
      const definition = diagramDefinitions.find((candidate) => candidate.path === diagram.path)

      expect(entry, diagram.path).toBeDefined()
      expect(definition, diagram.path).toBeDefined()
      expect(diagram.order, diagram.path).toBe(entry?.order)
      expect(diagram.series, diagram.path).toBe(entry?.series)
      expect(diagram.mode, diagram.path).toBe(figure?.mode)
      expect(diagram.prompt, diagram.path).toBe(entry?.prompt)
      expect(diagram.provenance.trim(), diagram.path).not.toBe('')
      expect(diagram.provenance, diagram.path).not.toContain('generate-figures.ts')

      const evidenceRole = definition?.evidenceRole ?? 'primary'
      const artifact = entry?.[evidenceRole]
      expect(artifact, diagram.path).toBeDefined()

      if (artifact) {
        if ('path' in artifact) {
          expect(artifact.path, diagram.path).not.toContain('generate-figures.ts')
        }
        const resolved = await resolveArtifact(artifact)
        expect(diagram.provenance, diagram.path).toBe(resolved.provenance)
        if (definition?.evidenceLines) {
          expect(diagram.evidenceExcerpt, diagram.path).toBe(
            resolved.evidence.split(/\r?\n/).slice(0, definition.evidenceLines).join('\n'),
          )
        }
      }
    }
  })

  it('pins the diagram lessons to current installer, component, and community truth', async () => {
    const { diagramDefinitions } = await import('../../tools/blog/visual-system/diagram-data')
    const text = (suffix: string) => {
      const definition = diagramDefinitions.find((candidate) => candidate.path.endsWith(suffix))
      expect(definition, suffix).toBeDefined()
      return JSON.stringify(definition)
    }

    expect(text('hello/figure-01-origin-story.svg')).toContain('src/blocks/shared/heroFields.ts')

    const install = text('anatomy-of-an-install/figure-01-five-stage-pipeline.svg')
    for (const stage of [
      'registry-build',
      'registry-add',
      'dependency-install',
      'fragment-apply',
      'post-install',
    ]) {
      expect(install).toContain(stage)
    }
    expect(install).toContain('Plan + preflight')
    expect(install).toContain('State records attempt, failure, or success')
    expect(install).toContain('installed after all required stages')
    expect(install).not.toContain('State outcome after every stage')

    const lifecycleDefinition = diagramDefinitions.find((candidate) =>
      candidate.path.endsWith('what-is-a-payload-cms-block/figure-01-block-lifecycle.svg'),
    )
    expect(JSON.stringify(lifecycleDefinition)).toContain('Compile-time guard')
    expect(lifecycleDefinition?.rows.map((row) => row.map((node) => node.id))).toEqual([
      ['config'],
      ['editor', 'types'],
      ['stored', 'renderer', 'component', 'react'],
    ])
    expect(lifecycleDefinition?.edges?.map(({ from, to }) => [from, to])).toEqual([
      ['config', 'editor'],
      ['config', 'types'],
      ['editor', 'stored'],
      ['types', 'renderer'],
      ['stored', 'renderer'],
      ['renderer', 'component'],
      ['component', 'react'],
    ])
    expect(text('production-ready-payload-block-config/figure-01-config-anatomy.svg')).toContain(
      'Reviewable block contract',
    )

    const renderers = text('how-renderblocks-works/figure-01-renderer-dispatch.svg')
    for (const exportedRenderer of ['HeroBasicBlock', 'FeatureBentoBlock', 'ContentQuoteBlock']) {
      expect(renderers).toContain(exportedRenderer)
    }

    const state = text('manifest-wiring-contract/figure-01-manifest-layers.svg')
    for (const field of [
      'manifestVersion',
      'registryItemName',
      'targetId',
      'status',
      'installedAt',
      'lastAttemptAt',
      'lastError',
      'patchedFiles',
      'fileHashes',
    ]) {
      expect(state).toContain(field)
    }

    expect(text('text-anchors-vs-ast/figure-01-scoped-diff.svg')).toContain(
      'heroBasic: HeroBasicBlock',
    )
    const convergenceDefinition = diagramDefinitions.find((candidate) =>
      candidate.path.endsWith('idempotent-code-installer/figure-01-convergence-state.svg'),
    )
    expect(convergenceDefinition?.rows.map((row) => row.map((node) => node.id))).toEqual([
      ['preflight'],
      ['attempt'],
      ['failure', 'installed', 'unchanged'],
    ])
    expect(convergenceDefinition?.edges?.map(({ from, to }) => [from, to])).toEqual([
      ['preflight', 'attempt'],
      ['attempt', 'failure'],
      ['attempt', 'installed'],
      ['installed', 'unchanged'],
    ])
    expect(
      convergenceDefinition?.rows.flat().find((node) => node.id === 'failure')?.body,
    ).toContain('next add rechecks preflight')
    expect(text('payload-components-doctor/figure-01-doctor-report.svg')).not.toContain('Summary:')

    const variants = text(
      'component-variants-without-prop-explosion/figure-01-family-vs-matrix.svg',
    )
    for (const variant of [
      'feature-grid-basic',
      'feature-split',
      'feature-bento',
      'feature-steps',
    ]) {
      expect(variants).toContain(variant)
    }
    expect(variants).not.toMatch(/hero-(?:video|dramatic)/)
    expect(variants).toContain('Heading + CTA beside list')
    expect(variants).not.toContain('Alternating rows')

    expect(text('build-payload-blog-frontend/figure-01-editorial-architecture.svg')).not.toMatch(
      /pagination|docs search/i,
    )
    expect(text('accessible-faq-blocks/figure-01-faq-anatomy.svg')).toContain(
      'Region only when useful',
    )
    const faqDefinition = diagramDefinitions.find((candidate) =>
      candidate.path.endsWith('accessible-faq-blocks/figure-01-faq-anatomy.svg'),
    )
    expect(faqDefinition?.rows.map((row) => row.map((node) => node.id))).toEqual([
      ['block', 'group', 'item'],
      ['trigger', 'panel'],
      ['verify'],
    ])

    const trust = text('safe-links-forms-embeds/figure-01-trust-boundary.svg')
    expect(trust).toContain('Shipped guard')
    expect(trust).toContain('Application policy')

    const motion = text('motion-without-performance-cost/figure-01-motion-timeline.svg')
    expect(motion).toContain('x: 0 → -contentSize / 2')
    expect(motion).toContain('effect returns; row stays static')

    expect(text('demo-twins/figure-01-architecture-mirror.svg')).toContain(
      'one-way class containment',
    )
    const visualGate = text(
      'visual-regression-component-registry/figure-01-regression-pipeline.svg',
    )
    expect(visualGate).toContain('skip comparisons until its first baseline')
    expect(visualGate).toContain('Linux CI requires baselines for every demo')

    const upgrade = diagramDefinitions.find((candidate) =>
      candidate.path.endsWith('upgrade-payload-3-to-4/figure-01-upgrade-path.svg'),
    )
    const steps = upgrade?.rows.flat().map((node) => node.body)
    expect(steps).toHaveLength(7)
    expect(steps?.[1]).toContain('--dry')
    expect(steps?.[2]).toContain('overrideAccess')
    expect(steps?.[3]).toContain('readVersions')
    expect(steps?.[4]).toContain('sizes-to-variants')
    expect(steps?.[5]).toContain('SQL migrations')

    const contribution = text('contribute-payload-component/figure-01-contribution-workflow.svg')
    for (const surface of [
      'Source',
      'Manifest',
      'Registry',
      'Demo twin',
      'Catalog + ledgers',
      'Docs',
      'Tests',
    ]) {
      expect(contribution).toContain(surface)
    }

    const reproducible = text('reproducible-shadcn-registry/figure-01-deterministic-build.svg')
    expect(reproducible).toContain('One temporary build')
    expect(reproducible).toContain('Exact embedded content')
    expect(reproducible).not.toContain('Clean checkout B')

    const feedback = text('community-driven-roadmap/figure-01-feedback-loop.svg')
    expect(feedback).toContain('Public issue or private advisory')
    expect(feedback).toContain('Available to future installs')
    expect(feedback).not.toContain('reaches everyone')
  })

  it('keeps inline descriptions and adjacent state prose aligned with corrected diagrams', async () => {
    const expectedCopy = {
      'anatomy-of-an-install': {
        alt: ['preflight', 'dependency-install', 'post-install'],
        caption: ['failed stage', 'installed state'],
      },
      'build-payload-blog-frontend': {
        alt: ['validated MDX', 'related posts', 'RSS'],
        caption: ['one validated source'],
      },
      'community-driven-roadmap': {
        alt: ['public issue or private advisory', 'future installs'],
        caption: ['routed evidence', 'available release'],
      },
      'component-variants-without-prop-explosion': {
        alt: ['feature-grid-basic', 'feature-split', 'feature-bento', 'feature-steps'],
        caption: ['four shipped'],
      },
      'contribute-payload-component': {
        alt: ['seven', 'catalog and ledgers'],
        caption: ['seven surfaces'],
      },
      'copying-is-not-installing': {
        alt: ['shared fields', 'registry dependencies', 'manifest dependencies'],
        caption: ['Payload integration'],
      },
      'demo-twins': {
        alt: ['one-way', 'class group'],
        caption: ['class-group guard'],
      },
      hello: {
        alt: ['heroFields', 'registration', 'generated'],
        caption: ['shared field source', 'wiring'],
      },
      'idempotent-code-installer': {
        alt: ['preflight', 'partial', 'early return'],
        caption: ['rechecks', 'last failed stage'],
      },
      'manifest-wiring-contract': {
        alt: ['CLI contract', 'install state'],
        caption: ['records outcomes'],
      },
      'motion-without-performance-cost': {
        alt: ['x-axis', 'static'],
        caption: ['returns before animation'],
      },
      'payload-components-doctor': {
        alt: ['exact healthy fixture', 'Payload fragments'],
        caption: ['no invented summary'],
      },
      'reproducible-shadcn-registry': {
        alt: ['one temporary', 'embedded content'],
        caption: ['three comparisons'],
      },
      'safe-links-forms-embeds': {
        alt: ['shipped', 'application-owned'],
        caption: ['safeUrls.ts', 'local policy'],
      },
      'shared-fields-across-component-families': {
        alt: ['featureFields', 'four'],
        caption: ['four Feature configs'],
      },
      'text-anchors-vs-ast': {
        alt: ['heroBasic: HeroBasicBlock', 'deduplicated'],
        caption: ['named import', 'direct map entry'],
      },
      'visual-regression-component-registry': {
        alt: ['zero-baseline', 'minted-platform'],
        caption: ['bootstrap exception'],
      },
      'what-is-a-payload-cms-block': {
        alt: ['TypeScript types', 'At runtime React receives the saved data'],
        caption: ['React reads the saved value at runtime', 'Generated types check your code'],
      },
    } as const

    for (const [slug, expected] of Object.entries(expectedCopy)) {
      const entry = blogVisualCatalog.find((candidate) => candidate.slug === slug)
      const figure = entry?.figures.find((candidate) => candidate.path.endsWith('.svg'))
      expect(figure, slug).toBeDefined()
      if (!figure) continue

      const copy = await getInlineFigureCopy(slug, figure.path)
      for (const term of expected.alt) {
        expect(copy.alt, `${slug}: alt -> ${term}`).toContain(term)
      }
      for (const term of expected.caption) {
        expect(copy.caption, `${slug}: caption -> ${term}`).toContain(term)
      }
    }

    for (const slug of [
      'copying-is-not-installing',
      'idempotent-code-installer',
      'manifest-wiring-contract',
      'payload-components-doctor',
      'text-anchors-vs-ast',
    ]) {
      const source = await readFile(path.join(blogRoot, `${slug}.mdx`), 'utf8')
      expect(source, slug).not.toMatch(
        /\blast completed stage\b|\bcompleted stages\b|\bcurrent stage\b|\bresume point\b/i,
      )
    }

    const idempotentSource = await readFile(
      path.join(blogRoot, 'idempotent-code-installer.mdx'),
      'utf8',
    )
    expect(idempotentSource).not.toContain(
      'Conflicting fragment refuses to overwrite consumer code',
    )
    expect(idempotentSource).toContain(
      'Exact fragment rerun does not duplicate the named import or direct map entry',
    )
    expect(idempotentSource).toContain('Missing anchor fails without a broad rewrite')

    const anchorSource = await readFile(path.join(blogRoot, 'text-anchors-vs-ast.mdx'), 'utf8')
    const normalizedAnchorSource = anchorSource.replace(/\s+/g, ' ')
    expect(anchorSource).not.toContain(
      'Before applying fragments, the installer resolves target files and validates the expected anchors',
    )
    expect(anchorSource).not.toContain(
      'discover obvious incompatibility before writing the first host file',
    )
    expect(normalizedAnchorSource).toContain('Fragment files are read and patched sequentially')
    expect(normalizedAnchorSource).toContain(
      'a later missing anchor can fail after an earlier host file changed',
    )
    expect(normalizedAnchorSource).toContain('recoverable, not globally prevalidated or atomic')

    const anatomySource = await readFile(path.join(blogRoot, 'anatomy-of-an-install.mdx'), 'utf8')
    const normalizedAnatomySource = anatomySource.replace(/\s+/g, ' ')
    expect(anatomySource).not.toContain('a stage whose result is already valid can be skipped')
    expect(normalizedAnatomySource).toContain(
      'File, dependency, and fragment stages are conditional on observed missing work',
    )
    expect(normalizedAnatomySource).toContain('can return early before a staged attempt')
    expect(normalizedAnatomySource).toContain(
      'declared post-install scripts run before installed state is recorded',
    )

    const trustSource = (
      await readFile(path.join(blogRoot, 'safe-links-forms-embeds.mdx'), 'utf8')
    ).replace(/\s+/g, ' ')
    expect(trustSource).not.toContain(
      'A form selects a known server workflow, not a free-form action',
    )
    expect(trustSource).not.toContain('An embed stores a provider and identifier')
    expect(trustSource).not.toContain('a known form identifier')
    expect(trustSource).not.toContain('Model embeds as provider plus identifier')
    expect(trustSource).toContain('The CTA stores a constrained same-origin action path')
    expect(trustSource).toContain('EmbedBasic stores an approved HTTPS URL')
    expect(trustSource).toContain('neither accepts pasted HTML')

    const reproducibilitySource = (
      await readFile(path.join(blogRoot, 'reproducible-shadcn-registry.mdx'), 'utf8')
    ).replace(/\s+/g, ' ')
    expect(reproducibilitySource).not.toContain('`pnpm test:registry` creates one temporary build')
    expect(reproducibilitySource).toContain('`pnpm registry:check` creates one temporary build')
    expect(reproducibilitySource).toContain(
      '`pnpm test:registry` runs `registry:check` and `registry:validate`',
    )

    const contributionSource = await readFile(
      path.join(blogRoot, 'contribute-payload-component.mdx'),
      'utf8',
    )
    expect(contributionSource).not.toContain('`hero-video`')
    expect(contributionSource).toContain('`feature-steps`')
    expect(contributionSource).toContain('`pricing-cards`')

    for (const slug of [
      'how-renderblocks-works',
      'type-safe-block-rendering',
      'what-is-a-payload-cms-block',
    ]) {
      const source = await readFile(path.join(blogRoot, `${slug}.mdx`), 'utf8')
      expect(source, slug).not.toMatch(/\b(?:HeroBasic|FeatureBento|ContentQuote)Component\b/)
    }
  })

  it('rejects duplicate nodes, unknown endpoints, duplicate edges, and traversal paths', async () => {
    const { diagramDefinitions } = await import('../../tools/blog/visual-system/diagram-data')
    const { validateDiagramDefinitions } =
      await import('../../tools/blog/visual-system/diagram-template')
    const base = diagramDefinitions[0]

    expect(() =>
      validateDiagramDefinitions([
        {
          ...base,
          rows: [[base.rows[0][0], { ...base.rows[0][0] }]],
        },
      ]),
    ).toThrow(/duplicate node id/i)
    expect(() =>
      validateDiagramDefinitions([
        {
          ...base,
          edges: [{ from: base.rows[0][0].id, to: 'missing-node' }],
        },
      ]),
    ).toThrow(/unknown edge endpoint/i)
    expect(() =>
      validateDiagramDefinitions([
        {
          ...base,
          edges: [
            { from: base.rows[0][0].id, to: base.rows[0][1].id },
            { from: base.rows[0][0].id, to: base.rows[0][1].id },
          ],
        },
      ]),
    ).toThrow(/duplicate edge/i)
    expect(() =>
      validateDiagramDefinitions([
        {
          ...base,
          path: '/blog/hello/../escaped.svg',
        },
      ]),
    ).toThrow(/canonical blog path|traversal/i)
  })

  it('escapes XML and renders deterministic, metadata-complete diagrams', async () => {
    const { hydrateDiagramDefinitions } =
      await import('../../tools/blog/visual-system/diagram-data')
    const { escapeXml, renderDiagramSvg, unescapeXml } =
      await import('../../tools/blog/visual-system/diagram-template')
    const diagrams = await hydrateDiagramDefinitions()
    const first = diagrams[0]

    expect(escapeXml(`<node id="x">& 'quoted'</node>`)).toBe(
      '&lt;node id=&quot;x&quot;&gt;&amp; &apos;quoted&apos;&lt;/node&gt;',
    )

    /* unescapeXml must be the exact inverse of escapeXml, including for text
       that already looks like an entity. Decoding '&amp;' before the other
       entities (a .replaceAll chain) double-unescapes: "&lt;" escapes to
       "&amp;lt;" and would decode back to "<" instead of "&lt;". */
    for (const original of [
      `<node id="x">& 'quoted'</node>`,
      '&lt;not-a-tag&gt;',
      '&amp;lt;',
      'a & b < c > d "e" \'f\'',
      '&&&',
    ]) {
      expect(unescapeXml(escapeXml(original)), original).toBe(original)
    }

    /* Unknown or partial entities are left untouched rather than mangled. */
    expect(unescapeXml('&nbsp; &amp 5 &')).toBe('&nbsp; &amp 5 &')
    expect(renderDiagramSvg(first)).toBe(renderDiagramSvg(first))

    for (const diagram of diagrams) {
      const svg = renderDiagramSvg(diagram)
      const root = svg.match(/^<svg\b[^>]*>/)?.[0] ?? ''
      const nodeIds = [...svg.matchAll(/data-node-id="([^"]+)"/g)].map((match) => match[1])
      const flatNodes = diagram.rows.flat()
      const effectiveEdges =
        diagram.edges ??
        flatNodes.slice(0, -1).map((node, index) => ({
          from: node.id,
          to: flatNodes[index + 1].id,
        }))
      const renderedEdges = [
        ...svg.matchAll(/data-edge-from="([^"]+)"\s+data-edge-to="([^"]+)"/g),
      ].map((match) => ({ from: match[1], to: match[2] }))
      const headlineBaselines = [...svg.matchAll(/<text class="headline"[^>]*\by="([\d.]+)"/g)].map(
        (match) => Number(match[1]),
      )
      const cardTops = [...svg.matchAll(/<rect class="node-card"[^>]*\by="([\d.]+)"/g)].map(
        (match) => Number(match[1]),
      )
      expect(root, diagram.path).toContain('viewBox="0 0 1200 675"')
      expect(root, diagram.path).toContain(`data-mode="${diagram.mode}"`)
      expect(root, diagram.path).toContain('aria-labelledby="diagram-title diagram-description"')
      expect(new Set(nodeIds).size, diagram.path).toBe(nodeIds.length)
      expect(headlineBaselines.length, `${diagram.path}: headline lines`).toBeGreaterThan(0)
      expect(cardTops.length, `${diagram.path}: node cards`).toBeGreaterThan(0)
      expect(Math.min(...cardTops), `${diagram.path}: headline/card clearance`).toBeGreaterThan(
        Math.max(...headlineBaselines) + 8,
      )
      expect(renderedEdges, `${diagram.path}: effective edge order`).toEqual(
        effectiveEdges.map(({ from, to }) => ({ from, to })),
      )

      for (const nodeMatch of svg.matchAll(
        /<g class="node [^"]+" data-node-id="([^"]+)"[\s\S]*?<\/g>/g,
      )) {
        const nodeSource = nodeMatch[0]
        const card = nodeSource.match(
          /<rect class="node-card"[^>]*\by="([\d.]+)"[^>]*\bheight="([\d.]+)"/,
        )
        const textBaselines = [...nodeSource.matchAll(/<text\b[^>]*\by="([\d.]+)"/g)].map((match) =>
          Number(match[1]),
        )

        expect(card, `${diagram.path}: ${nodeMatch[1]} card`).toBeTruthy()
        expect(textBaselines.length, `${diagram.path}: ${nodeMatch[1]} text`).toBeGreaterThan(0)
        if (!card) continue

        const safeTextBottom = Math.max(...textBaselines) + 5
        const cardBottom = Number(card[1]) + Number(card[2])
        expect(
          safeTextBottom,
          `${diagram.path}: ${nodeMatch[1]} text/card clearance`,
        ).toBeLessThanOrEqual(cardBottom - 8)
      }

      for (const edge of svg.matchAll(/data-edge-from="([^"]+)"\s+data-edge-to="([^"]+)"/g)) {
        expect(nodeIds, `${diagram.path}: edge from`).toContain(edge[1])
        expect(nodeIds, `${diagram.path}: edge to`).toContain(edge[2])
      }

      const decodedBodyLines = [
        ...svg.matchAll(/<text[^>]+data-role="body-line"[^>]*>([^<]*)<\/text>/g),
      ].map((match) => unescapeXml(match[1]))
      expect(decodedBodyLines.length, diagram.path).toBeGreaterThan(0)
      expect(
        Math.max(...decodedBodyLines.map((line) => [...line].length)),
        diagram.path,
      ).toBeLessThanOrEqual(68)
      expect(Buffer.byteLength(svg), diagram.path).toBeLessThanOrEqual(153_600)
      expect(svg, `${diagram.path}: trailing whitespace`).not.toMatch(/[ \t]+$/m)
    }
  })

  it('renders every edge label in full without silently dropping wrapped lines', async () => {
    const { hydrateDiagramDefinitions } =
      await import('../../tools/blog/visual-system/diagram-data')
    const { escapeXml, renderDiagramSvg, wrapDiagramText } =
      await import('../../tools/blog/visual-system/diagram-template')

    const diagrams = await hydrateDiagramDefinitions()
    const synthetic = {
      ...diagrams[0],
      evidenceExcerpt: undefined,
      path: '/blog/hello/figure-99-edge-label-regression.svg',
      rows: [
        [{ id: 'source', title: 'Source', body: 'Observed repository state' }],
        [{ id: 'target', title: 'Target', body: 'Converged repository state' }],
      ],
      edges: [
        {
          from: 'source',
          label: 'attempt · failure · success',
          to: 'target',
        },
      ],
      title: 'Multiline edge-label regression',
    } as const

    for (const diagram of [...diagrams, synthetic]) {
      const svg = renderDiagramSvg(diagram)

      for (const edge of diagram.edges ?? []) {
        if (!edge.label) continue

        const encodedLabel = escapeXml(edge.label)
        const group = svg.match(
          new RegExp(
            `<g class="edge" data-edge-label="${encodedLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}">([\\s\\S]*?)<\\/g>`,
          ),
        )?.[1]
        expect(group, `${diagram.path}: ${edge.label}`).toBeDefined()

        const renderedLines = [
          ...(group ?? '').matchAll(/<text class="edge-label"[^>]*>([^<]*)<\/text>/g),
        ].map((match) => match[1])
        expect(renderedLines, `${diagram.path}: ${edge.label}`).toEqual(
          wrapDiagramText(edge.label, 25).map(escapeXml),
        )
      }
    }
  })

  it('keeps source evidence, legible node text and clear connections in the rendered SVG', async () => {
    const { hydrateDiagramDefinitions } =
      await import('../../tools/blog/visual-system/diagram-data')
    const { renderDiagramSvg } = await import('../../tools/blog/visual-system/diagram-template')
    const browser = await chromium.launch({ headless: true })
    try {
      const page = await browser.newPage({ viewport: { width: 1200, height: 675 } })
      for (const diagram of await hydrateDiagramDefinitions()) {
        const svg = renderDiagramSvg(diagram)
        await page.setContent(`<body style="margin:0">${svg}</body>`)
        const layout = await page.evaluate(() => {
          const issues: string[] = []
          // SVGRect in Chromium only has x, y, width and height.
          const bounds = (element: SVGGraphicsElement) => DOMRect.fromRect(element.getBBox())
          const cards = new Map<string, DOMRect>()
          for (const node of document.querySelectorAll<SVGGElement>('g.node')) {
            const card = bounds(node.querySelector<SVGRectElement>('.node-card')!)
            cards.set(node.dataset.nodeId!, card)
            for (const text of node.querySelectorAll('text')) {
              const box = bounds(text)
              if (
                box.left < card.left + 4 ||
                box.top < card.top + 4 ||
                box.right > card.right - 4 ||
                box.bottom > card.bottom - 4
              ) {
                issues.push(`${node.dataset.nodeId} clips ${text.textContent}`)
              }
            }
          }

          const labels: DOMRect[] = []
          const routes = document.querySelectorAll<SVGPathElement>('.edge-path')
          for (const route of routes) {
            const { edgeFrom, edgeTo, edgeAxis } = route.dataset
            const context = `${edgeFrom} to ${edgeTo}`
            const from = cards.get(edgeFrom!)!
            const to = cards.get(edgeTo!)!
            const vertical = from.y !== to.y
            const axis = vertical ? 'vertical' : 'horizontal'
            if (edgeAxis !== axis) issues.push(`${context}: expected ${axis} connector`)

            // Verify the visible path, including its end tangents, independent of the
            // SVG commands used to route it. A browser reports SVG units as floats.
            const length = route.getTotalLength()
            const start = route.getPointAtLength(0)
            const end = route.getPointAtLength(length)
            const cross = vertical ? 'x' : 'y'
            const along = vertical ? 'y' : 'x'
            const across = vertical ? 'width' : 'height'
            const forward = to[along] > from[along]
            const span = vertical ? 'height' : 'width'
            const exit = from[along] + (forward ? from[span] + 2 : -2)
            const entry = to[along] + (forward ? -7 : to[span] + 7)
            if (
              Math.abs(start[cross] - (from[cross] + from[across] / 2)) > 0.1 ||
              Math.abs(end[cross] - (to[cross] + to[across] / 2)) > 0.1 ||
              Math.abs(start[along] - exit) > 0.1 ||
              Math.abs(end[along] - entry) > 0.1 ||
              Math.abs(route.getPointAtLength(1)[cross] - start[cross]) > 0.1 ||
              Math.abs(route.getPointAtLength(length - 1)[cross] - end[cross]) > 0.1
            )
              issues.push(`${context}: connector misses its anchor`)

            const box = bounds(route)
            for (const card of cards.values()) {
              if (
                box.left < card.right &&
                box.right > card.left &&
                box.top < card.bottom &&
                box.bottom > card.top
              ) {
                issues.push(`${context}: connector crosses a node`)
              }
            }
            const paper = route.parentElement?.querySelector<SVGRectElement>('.edge-label-paper')
            if (!paper) continue
            const label = bounds(paper)
            const clear = vertical
              ? label.left >= box.right + 8 || label.right <= box.left - 8
              : label.top >= box.bottom + 8 || label.bottom <= box.top - 8
            if (!clear) issues.push(`${context}: label overlaps the connector`)
            for (const other of [...cards.values(), ...labels]) {
              if (
                label.left < other.right &&
                label.right > other.left &&
                label.top < other.bottom &&
                label.bottom > other.top
              )
                issues.push(`${context}: label overlaps a node or another label`)
            }
            labels.push(label)
          }
          const metadata = document.querySelector('svg > metadata')
          return {
            evidence: metadata?.textContent,
            provenance: metadata?.getAttribute('data-provenance'),
            nodes: cards.size,
            connectors: routes.length,
            issues,
          }
        })
        expect(layout.issues, diagram.path).toEqual([])
        expect(layout.nodes, diagram.path).toBe(diagram.rows.flat().length)
        expect(layout.connectors, diagram.path).toBe(diagram.edges?.length ?? layout.nodes - 1)
        expect(layout.evidence, diagram.path).toBe(diagram.evidenceExcerpt ?? '')
        expect(layout.provenance, diagram.path).toBe(diagram.provenance)
      }
    } finally {
      await browser.close()
    }
  }, 15_000)

  it('renders every output before the first write and reports exact deterministic stdout', async () => {
    const { diagramDefinitions } = await import('../../tools/blog/visual-system/diagram-data')
    const { generateFigures } = await import('../../tools/blog/generate-figures')
    const outputRoot = await mkdtemp(path.join(os.tmpdir(), 'field-journal-diagrams-'))

    try {
      const writes: string[] = []
      const invalidDefinitions = [
        ...diagramDefinitions.slice(0, -1),
        {
          ...diagramDefinitions.at(-1)!,
          edges: [{ from: 'missing-from', to: 'missing-to' }],
        },
      ]

      await expect(
        generateFigures({
          definitions: invalidDefinitions,
          logger: () => undefined,
          outputRoot,
          writeOutput: async (outputPath) => {
            writes.push(outputPath)
          },
        }),
      ).rejects.toThrow(/unknown edge endpoint/i)
      expect(writes).toEqual([])

      const logs: string[] = []
      const first = await generateFigures({
        logger: (line) => logs.push(line),
        outputRoot,
      })
      const second = await generateFigures({
        logger: () => undefined,
        outputRoot,
      })

      expect(first.map(({ path: figurePath, svg }) => [figurePath, svg])).toEqual(
        second.map(({ path: figurePath, svg }) => [figurePath, svg]),
      )
      for (const { path: figurePath, svg } of first) {
        expect(
          await readFile(path.join(repoRoot, 'public', figurePath.replace(/^\//, '')), 'utf8'),
          `${figurePath}: committed bytes`,
        ).toBe(svg)
      }
      expect(logs).toHaveLength(29)
      expect(logs.slice(0, -1)).toEqual(
        first.map(({ bytes, path: figurePath }) => `Generated ${figurePath} (${bytes} bytes).`),
      )
      expect(logs.at(-1)).toBe('Generated 28 deterministic Field Journal blog figures.')
    } finally {
      await rm(outputRoot, { force: true, recursive: true })
    }
  })
})

describe('Field Journal reproduction tooling', () => {
  it('requires Linux CI to execute blog comparisons instead of skipping an empty baseline set', async () => {
    const visualSpec = await readFile(
      path.join(repoRoot, 'tests/e2e/blog-visual.e2e.spec.ts'),
      'utf8',
    )
    // The blog spec declares the requirement; the shared guard in
    // tests/e2e/support/visual-baselines.ts is what acts on it, so pin both
    // halves — either one alone would let linux CI skip an empty baseline set.
    const baselineGuards = await readFile(
      path.join(repoRoot, 'tests/e2e/support/visual-baselines.ts'),
      'utf8',
    )

    expect(visualSpec).toContain(
      "requireMinted: process.platform === 'linux' && Boolean(process.env.CI)",
    )
    expect(baselineGuards).toMatch(
      /test\.skip\(\s*minted\.length === 0 && !baselines\.requireMinted/,
    )
  })

  it('hydrates and renders a single selected SVG slug without requiring the full catalog', async () => {
    const { buildFigureOutputs } = await import('../../tools/blog/generate-figures')
    const { selectDiagramDefinitions } = await import('../../tools/blog/render-visuals')
    const entries = parseCoverRenderArgs(['--slug', 'hello'], {}).entries
    const definitions = selectDiagramDefinitions(entries)
    const outputRoot = await mkdtemp(path.join(os.tmpdir(), 'field-journal-one-svg-'))

    try {
      const outputs = await buildFigureOutputs(definitions, outputRoot)

      expect(outputs.map(({ path: figurePath }) => figurePath)).toEqual([
        '/blog/hello/figure-01-origin-story.svg',
      ])
      expect(outputs[0]?.svg).toContain('data-issue="01"')
      expect(outputs[0]?.svg).toContain(
        'data-provenance="payload-components/source/blocks/HeroBasic/config.ts"',
      )
    } finally {
      await rm(outputRoot, { force: true, recursive: true })
    }
  })

  it('still requires exact ordered coverage when hydrating a full-size catalog batch', async () => {
    const { diagramDefinitions, hydrateDiagramDefinitions } =
      await import('../../tools/blog/visual-system/diagram-data')
    const reordered = [
      diagramDefinitions[1]!,
      diagramDefinitions[0]!,
      ...diagramDefinitions.slice(2),
    ]

    await expect(hydrateDiagramDefinitions(reordered)).rejects.toThrow(
      /must match the ordered SVG paths/i,
    )
  })

  it('hydrates and renders every SVG in a selected series in catalog order', async () => {
    const { buildFigureOutputs } = await import('../../tools/blog/generate-figures')
    const { selectDiagramDefinitions } = await import('../../tools/blog/render-visuals')
    const entries = parseCoverRenderArgs(['--series', 'foundations'], {}).entries
    const definitions = selectDiagramDefinitions(entries)
    const outputRoot = await mkdtemp(path.join(os.tmpdir(), 'field-journal-series-svg-'))

    try {
      const outputs = await buildFigureOutputs(definitions, outputRoot)

      expect(outputs.map(({ path: figurePath }) => figurePath)).toEqual(
        entries.flatMap((entry) =>
          entry.figures
            .filter((figure) => figure.path.endsWith('.svg'))
            .map((figure) => figure.path),
        ),
      )
      expect(outputs).toHaveLength(5)
    } finally {
      await rm(outputRoot, { force: true, recursive: true })
    }
  })

  it('treats a valid selected slug with no SVG figure as a clean no-op', async () => {
    const { generateFigures } = await import('../../tools/blog/generate-figures')
    const { selectDiagramDefinitions } = await import('../../tools/blog/render-visuals')
    const entries = parseCoverRenderArgs(
      ['--slug', 'build-first-payload-v3-landing-page'],
      {},
    ).entries
    const definitions = selectDiagramDefinitions(entries)
    const logs: string[] = []
    const writes: string[] = []

    await expect(
      generateFigures({
        definitions,
        logger: (line) => logs.push(line),
        writeOutput: async (outputPath) => {
          writes.push(outputPath)
        },
      }),
    ).resolves.toEqual([])
    expect(definitions).toEqual([])
    expect(writes).toEqual([])
    expect(logs).toEqual(['Generated 0 deterministic Field Journal blog figures.'])
  })

  it('publishes the one-command renderer and exact review inputs', async () => {
    const packageJson = JSON.parse(await readFile(path.join(repoRoot, 'package.json'), 'utf8')) as {
      scripts?: Record<string, string>
    }
    const contactSheets = await import('../../tools/blog/render-contact-sheets')
    const renderVisuals = await import('../../tools/blog/render-visuals')

    expect(packageJson.scripts).toMatchObject({
      'blog:visuals': 'cross-env NODE_OPTIONS=--no-deprecation tsx tools/blog/render-visuals.ts',
      'blog:visuals:captures':
        'cross-env NODE_OPTIONS=--no-deprecation tsx tools/blog/capture-figures.ts',
      'blog:visuals:covers':
        'cross-env NODE_OPTIONS=--no-deprecation tsx tools/blog/render-covers.ts',
      'blog:visuals:figures':
        'cross-env NODE_OPTIONS=--no-deprecation tsx tools/blog/generate-figures.ts',
      'blog:visuals:review':
        'cross-env NODE_OPTIONS=--no-deprecation tsx tools/blog/render-contact-sheets.ts',
    })

    const inputs = contactSheets.getContactSheetInputs()
    expect(inputs.covers).toHaveLength(34)
    expect(inputs.figures).toHaveLength(37)
    expect(inputs.covers.map(({ label }) => label)).toEqual(
      blogVisualCatalog.map((entry) => `${String(entry.order).padStart(2, '0')} · ${entry.slug}`),
    )
    expect(inputs.figures.map(({ path: figurePath }) => figurePath)).toEqual(
      blogVisualCatalog.flatMap((entry) => entry.figures.map(({ path: figurePath }) => figurePath)),
    )
    expect(
      renderVisuals
        .selectDiagramDefinitions(parseCoverRenderArgs(['--series', 'foundations'], {}).entries)
        .map(({ path: figurePath }) => figurePath),
    ).toEqual(
      blogVisualCatalog
        .filter((entry) => entry.series === 'foundations')
        .flatMap((entry) =>
          entry.figures
            .filter((figure) => figure.path.endsWith('.svg'))
            .map((figure) => figure.path),
        ),
    )
  })

  it('renders labeled cover and figure contact sheets from the committed asset set', async () => {
    const { renderContactSheets } = await import('../../tools/blog/render-contact-sheets')
    const outputDirectory = await mkdtemp(path.join(os.tmpdir(), 'field-journal-review-'))

    try {
      const results = await renderContactSheets({
        logger: () => undefined,
        outputDirectory,
      })

      expect(results).toEqual([
        expect.objectContaining({ count: 34, kind: 'covers', width: 1800 }),
        expect.objectContaining({ count: 37, kind: 'figures', width: 1800 }),
      ])
      for (const result of results) {
        const metadata = await sharp(result.outputPath).metadata()
        expect(metadata.format, result.kind).toBe('webp')
        expect(metadata.width, result.kind).toBe(1800)
        expect(metadata.height, result.kind).toBe(result.height)
      }
    } finally {
      await rm(outputDirectory, { force: true, recursive: true })
    }
  }, 15_000)

  it('renders the upgrade illustration deterministically and checks the asset inventory', async () => {
    const { validateBlogVisualAssets } = await import('../../tools/blog/render-visuals')
    const { cover } = blogVisualCatalog.find(({ slug }) => slug === 'upgrade-payload-3-to-4')!
    expect(cover.motif).toBe('crossing')
    expect(await getCoverAlt('upgrade-payload-3-to-4')).toMatch(/3 and 4/)
    const first = await renderCover(cover)
    expect(first.equals(await renderCover(cover))).toBe(true)
    await expect(validateBlogVisualAssets()).resolves.toEqual({
      covers: 34,
      figures: 37,
      total: 71,
    })
  })

  it('ships distinct, text-free artwork that matches each local recipe at thumbnail size', async () => {
    const thumbnails = new Set<string>()
    const descriptions = new Set<string>()
    // A small comparison tolerates codec and antialiasing differences across platforms.
    const thumbnail = (input: Buffer | string) =>
      sharp(input).resize(80, 42).removeAlpha().raw().toBuffer()
    for (const { cover, slug } of blogVisualCatalog) {
      const svg = renderCoverSvg(cover)
      expect(svg, slug).not.toMatch(
        /<(?:text|script|image|foreignObject)\b|(?:href|src)=|NaN|undefined|Infinity/i,
      )
      expect(svg, slug).toContain('viewBox="0 0 1200 630"')
      const [expected, actual, alt] = await Promise.all([
        thumbnail(Buffer.from(svg)),
        thumbnail(path.join(repoRoot, 'public', 'blog', slug, 'cover.webp')),
        getCoverAlt(slug),
      ])
      const error = actual.reduce(
        (sum, channel, index) => sum + Math.abs(channel - expected[index]),
        0,
      )
      expect(error / actual.length, slug).toBeLessThan(5)
      expect(thumbnails.has(actual.toString('base64')), slug).toBe(false)
      thumbnails.add(actual.toString('base64'))
      expect(alt, slug).toBeTruthy()
      expect(alt, slug).not.toMatch(/(?:field journal|repository evidence)/i)
      expect(descriptions.has(alt!), slug).toBe(false)
      descriptions.add(alt!)
    }
  }, 15000)
})

describe('Community Field Journal visual catalog', () => {
  it('covers every post and figure exactly once with the approved teaching modes', async () => {
    const mdxEntries = await getMdxVisualContract()
    const mdxEntriesBySlug = new Map(mdxEntries.map((entry) => [entry.slug, entry]))
    const slugs = blogVisualCatalog.map((entry) => entry.slug)
    const orders = blogVisualCatalog.map((entry) => entry.order)

    expect(blogVisualCatalog).toHaveLength(34)
    expect(new Set(slugs).size).toBe(34)
    expect(new Set(orders).size).toBe(34)
    expect([...orders].sort((left, right) => left - right)).toEqual(
      Array.from({ length: 34 }, (_, index) => index + 1),
    )
    expect(
      blogVisualCatalog
        .map(({ order, slug }) => ({ order, slug }))
        .sort((left, right) => left.order - right.order),
    ).toEqual(
      mdxEntries
        .map(({ order, slug }) => ({ order, slug }))
        .sort((left, right) => left.order - right.order),
    )

    for (const entry of blogVisualCatalog) {
      expect(entry.prompt.trim(), entry.slug).not.toBe('')
      expect(entry.primary.kind, entry.slug).not.toBe(entry.secondary.kind)
      expect(entry.figures.length, entry.slug).toBeGreaterThanOrEqual(1)
      expect(
        entry.figures.map((figure) => figure.path),
        `${entry.slug}: figure paths`,
      ).toEqual(mdxEntriesBySlug.get(entry.slug)?.figures)
    }

    const figures = blogVisualCatalog.flatMap((entry) => entry.figures)
    const catalogFigurePaths = figures.map((figure) => figure.path)
    const mdxFigurePaths = mdxEntries.flatMap((entry) => entry.figures)
    const modeCounts = figures.reduce<Record<string, number>>((counts, figure) => {
      counts[figure.mode] = (counts[figure.mode] ?? 0) + 1
      return counts
    }, {})

    expect(catalogFigurePaths).toHaveLength(37)
    expect([...catalogFigurePaths].sort()).toEqual([...mdxFigurePaths].sort())
    expect(modeCounts).toEqual({ inspect: 7, join: 3, see: 9, trace: 18 })
  })

  it('preserves source-anchor-backed diff evidence for diagram hydration', async () => {
    const entry = blogVisualCatalog.find((candidate) => candidate.slug === 'text-anchors-vs-ast')
    expect(entry).toBeDefined()
    if (!entry) return

    const artifact = entry.secondary
    expect(artifact.kind).toBe('diff')
    if (artifact.kind !== 'diff') return

    const resolved = await resolveArtifact(artifact)

    expect(resolved.provenance).toBe(artifact.path)
    expect(resolved.evidence).toMatch(/^Source anchor:\n[^\n]+/)
    expect(resolved.evidence).toContain(
      `\n\nBefore:\n${artifact.before.join('\n')}\n\nAfter:\n${artifact.after.join('\n')}`,
    )
  })

  it('resolves every artifact from repository-backed evidence without fabricated social proof', async () => {
    await expect(validateBlogVisualCatalog()).resolves.toBeUndefined()

    const registry = JSON.parse(await readFile(registryPath, 'utf8')) as {
      items: Array<{ name: string }>
    }
    const registryItems = new Set(registry.items.map((item) => item.name))

    for (const entry of blogVisualCatalog) {
      for (const artifact of [entry.primary, entry.secondary]) {
        if (artifact.kind === 'source' || artifact.kind === 'diff') {
          expect(artifact.anchor.trim(), `${entry.slug}: ${artifact.path} anchor`).not.toBe('')
          const source = await readFile(path.join(repoRoot, artifact.path), 'utf8')
          expect(source, `${entry.slug}: ${artifact.path}`).toContain(artifact.anchor)
        }

        if (artifact.kind === 'registry-item') {
          expect(registryItems.has(artifact.name), `${entry.slug}: ${artifact.name}`).toBe(true)
        }

        if (artifact.kind === 'command') {
          for (const item of artifact.registryItems ?? []) {
            expect(registryItems.has(item), `${entry.slug}: ${artifact.command} -> ${item}`).toBe(
              true,
            )
          }
        }

        if (artifact.kind === 'route') {
          expect(isKnownLocalRoute(artifact.route), `${entry.slug}: ${artifact.route}`).toBe(true)
        }

        const resolved = await resolveArtifact(artifact)
        const context = `${entry.slug}: ${artifact.kind} ${artifact.label}`
        expectResolvedArtifactBinding(artifact, resolved, context)
        expectNoFabricatedPresentation(resolved.evidence, `${context} evidence`)
        expectNoFabricatedPresentation(resolved.provenance, `${context} provenance`)
      }
    }
  })

  it('uses structural source evidence instead of fictional testimonial claims', () => {
    const socialProof = blogVisualCatalog.find((entry) => entry.slug === 'social-proof-sections')

    expect(socialProof?.primary).toMatchObject({
      anchor: "name: 'testimonials'",
      kind: 'source',
      label: 'Testimonials array contract',
      path: 'payload-components/source/blocks/TestimonialsGrid/config.ts',
      take: 10,
    })
    expect(socialProof?.secondary).toMatchObject({
      kind: 'sequence',
      label: 'Registry structure choices',
      items: ['logo-cloud-grid', 'testimonials-grid', 'testimonials-rating', 'testimonials-quote'],
    })
  })

  it('grounds hero and demo-twin examples in source and registry data', () => {
    const landing = blogVisualCatalog.find(
      (entry) => entry.slug === 'build-first-payload-v3-landing-page',
    )
    const choosingHero = blogVisualCatalog.find((entry) => entry.slug === 'choosing-payload-hero')
    const demoTwins = blogVisualCatalog.find((entry) => entry.slug === 'demo-twins')

    expect(landing?.primary).toMatchObject({
      kind: 'registry-item',
      label: 'Hero Basic registry files',
      name: 'hero-basic',
    })
    expect(choosingHero?.primary).toMatchObject({
      anchor: "name: 'description'",
      kind: 'source',
      label: 'Hero description and CTA constraints',
      path: 'payload-components/source/blocks/shared/heroFields.ts',
      take: 11,
    })
    expect(choosingHero?.secondary).toMatchObject({
      items: ['message', 'media', 'action', 'editor limits'],
      kind: 'sequence',
      label: 'Article hero-selection checklist',
    })
    expect(demoTwins?.secondary).toMatchObject({
      items: ['aria-hidden roots', 'no links', 'no buttons', 'no headings'],
      kind: 'sequence',
      label: 'Presentational twin guard',
    })
  })

  it('names all seven contribution surfaces shown by the source excerpt', () => {
    const contribution = blogVisualCatalog.find(
      (entry) => entry.slug === 'contribute-payload-component',
    )

    expect(contribution?.secondary).toMatchObject({
      items: ['source', 'manifest', 'registry', 'demo twin', 'catalog + ledgers', 'docs', 'tests'],
      kind: 'sequence',
      label: 'Seven contribution surfaces',
    })
  })

  it('frames the registry comparison check within the broader build pipeline', () => {
    const reproducibility = blogVisualCatalog.find(
      (entry) => entry.slug === 'reproducible-shadcn-registry',
    )

    expect(reproducibility?.primary).toMatchObject({
      anchor: 'assertEqual(publicRegistry, sourceRegistry',
      kind: 'source',
      label: 'Generated registry comparison check',
      take: 3,
    })
    expect(reproducibility?.secondary).toMatchObject({
      items: ['checkout', 'build', 'validate', 'compare'],
      kind: 'sequence',
      label: 'Broader registry pipeline',
    })
  })

  it('labels answer-panel and reduced-motion checks as guidance around the FAQ blocks', () => {
    const faq = blogVisualCatalog.find((entry) => entry.slug === 'accessible-faq-blocks')

    expect(faq?.secondary).toMatchObject({
      items: ['button', 'expanded state', 'answer panel', 'keyboard', 'reduced motion'],
      kind: 'sequence',
      label: 'Article accessibility checklist',
    })
  })

  it('keeps diagram-backed catalog sequences aligned with repository truth', () => {
    const expected = {
      'build-payload-blog-frontend': [
        'validated MDX entry',
        '/blog + article',
        'related posts',
        'RSS + OG + sitemap',
      ],
      'what-is-a-payload-cms-block': [
        'config → editor → stored data',
        'config → generated type → compile check',
        'stored data → renderer → React',
      ],
    } as const

    for (const [slug, items] of Object.entries(expected)) {
      const entry = blogVisualCatalog.find((candidate) => candidate.slug === slug)
      expect(entry?.secondary, slug).toMatchObject({
        items,
        kind: 'sequence',
      })
    }
  })

  it('keeps the homepage blueprint aligned with the article', () => {
    const homepage = blogVisualCatalog.find((entry) => entry.slug === 'build-saas-homepage')

    expect(homepage?.secondary).toMatchObject({
      items: ['Promise', 'proof', 'explanation', 'trust', 'action'],
      kind: 'sequence',
      label: 'Homepage blueprint',
    })
    expect(homepage?.prompt).toBe("Map the smallest sequence that makes the page's argument clear.")
  })

  it('makes every multi-component install loop fail fast', () => {
    const landing = blogVisualCatalog.find(
      (entry) => entry.slug === 'build-first-payload-v3-landing-page',
    )
    const sharedFields = blogVisualCatalog.find(
      (entry) => entry.slug === 'shared-fields-across-component-families',
    )

    expect(landing?.secondary).toMatchObject({
      command:
        'for b in hero-basic logo-cloud-grid feature-bento faq-accordion call-to-action-centered; do npx payload-components add "$b" || exit 1; done',
      kind: 'command',
    })
    expect(sharedFields?.secondary).toMatchObject({
      command:
        'for b in feature-grid-basic feature-split feature-bento feature-steps; do npx payload-components add "$b" || exit 1; done',
      kind: 'command',
    })
  })

  it('keeps corroborating sequences concise enough to scan', () => {
    for (const entry of blogVisualCatalog) {
      for (const artifact of [entry.primary, entry.secondary]) {
        if (artifact.kind === 'sequence') {
          const maximumItems = entry.slug === 'contribute-payload-component' ? 7 : 5
          expect(artifact.items.length, `${entry.slug}: ${artifact.label}`).toBeLessThanOrEqual(
            maximumItems,
          )
        }
      }
    }

    const doctor = blogVisualCatalog.find((entry) => entry.slug === 'payload-components-doctor')
    const provenance = blogVisualCatalog.find((entry) => entry.slug === 'open-source-provenance')
    expect(doctor?.secondary).toMatchObject({
      items: [
        'project + scripts',
        'state + peer deps',
        'package deps + files',
        'registry deps + fragments',
      ],
      kind: 'sequence',
    })
    expect(provenance?.secondary).toMatchObject({
      items: ['source rev', 'license', 'changes + notice', 'publish'],
      kind: 'sequence',
    })
  })

  it('selects deterministic cover batches and a local capture origin', () => {
    const all = parseCoverRenderArgs([], {})
    expect(all.entries.map((entry) => entry.slug)).toEqual(
      blogVisualCatalog.map((entry) => entry.slug),
    )
    expect(all.baseUrl).toBe('http://127.0.0.1:3100')

    const projectNotes = parseCoverRenderArgs(
      ['--slug', 'anatomy-of-an-install', '--slug', 'hello', '--slug', 'hello'],
      { BLOG_CAPTURE_BASE_URL: 'http://localhost:4100/' },
    )
    expect(projectNotes.entries.map((entry) => entry.slug)).toEqual([
      'hello',
      'anatomy-of-an-install',
    ])
    expect(projectNotes.baseUrl).toBe('http://localhost:4100')

    const foundations = parseCoverRenderArgs(['--series', 'foundations'], {})
    expect(foundations.entries).toHaveLength(6)
    expect(new Set(foundations.entries.map((entry) => entry.series))).toEqual(
      new Set(['foundations']),
    )
  })

  it('rejects ambiguous arguments and non-local capture origins', () => {
    expect(() => parseCoverRenderArgs(['--slug'], {})).toThrow(/requires a value/i)
    expect(() => parseCoverRenderArgs(['--slug', 'not-a-post'], {})).toThrow(
      /unknown blog visual entry/i,
    )
    expect(() => parseCoverRenderArgs(['--series', 'not-a-series'], {})).toThrow(
      /unknown blog visual series/i,
    )
    expect(() => parseCoverRenderArgs(['--wat'], {})).toThrow(/unknown cover-render argument/i)
    expect(() =>
      parseCoverRenderArgs([], { BLOG_CAPTURE_BASE_URL: 'https://example.com' }),
    ).toThrow(/localhost/i)
  })
})
