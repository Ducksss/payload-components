import { readdir, readFile } from 'node:fs/promises'

import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

import {
  templatePagePosterSrc,
  templatePosterSrc,
  templateShowcases,
} from '../../src/lib/templates/registry'
import { capturePoster, encodePoster } from '../../tools/templates/capture'

const budget = 250 * 1024

describe('template posters', () => {
  it('accounts for each preview image and its original dimensions', async () => {
    for (const { assets, slug } of templateShowcases) {
      const dir = `/templates/${slug}`
      const files = await readdir('public' + dir, { recursive: true })
      const credits = await readFile(`public${dir}/PROVENANCE.md`, 'utf8')
      const artwork = files
        .map((file) => file.replaceAll('\\', '/'))
        .filter(
          (file) => !file.startsWith('posters/') && /\.(avif|jpe?g|png|svg|webp)$/i.test(file),
        )
        .map((file) => `${dir}/${file}`)
      expect(artwork.sort(), slug).toEqual(assets.map((asset) => asset.path).sort())
      for (const { path, height, width } of assets) {
        expect(credits, path).toContain(path.slice(dir.length + 1))
        expect(await sharp('public' + path).metadata(), path).toMatchObject({ height, width })
      }
    }
  })

  it('ships usable page images and the very same home frame in the gallery', async () => {
    for (const { slug, pages } of templateShowcases) {
      for (const page of pages) {
        const file = `public${templatePagePosterSrc(slug, page.path)}`
        const bytes = await readFile(file)
        const { format, width, height } = await sharp(bytes).metadata()
        expect(format, file).toBe('jpeg')
        expect(bytes.length, file).toBeLessThanOrEqual(budget)
        expect(width, file).toBeGreaterThanOrEqual(1280)
        expect(width * 5, file).toBe(height * 8)
        if (!page.path) {
          const gallery = await readFile(`public${templatePosterSrc(slug)}`)
          expect(gallery.equals(bytes), file).toBe(true)
        }
      }
    }
  })

  it('fits a high-detail frame without dropping below the logical viewport', async () => {
    const frame = await sharp({
      create: {
        width: 2560,
        height: 1600,
        channels: 3,
        background: '#808080',
        noise: { type: 'gaussian', mean: 128, sigma: 55 },
      },
    })
      .png()
      .toBuffer()
    const jpeg = await encodePoster(frame)
    expect(jpeg.length).toBeLessThanOrEqual(budget)
    expect((await sharp(jpeg).metadata()).width).toBeGreaterThanOrEqual(1280)
  }, 30_000)

  it('rejects failed navigations, missing images and corrupt CSS artwork', async () => {
    const browser = await chromium.launch()
    try {
      for (const [status, expected] of [
        [500, /HTTP 500/],
        [404, /HTTP 404.*hero/],
        [200, /decode.*hero/],
      ] as const) {
        const tab = await browser.newPage()
        await tab.route('**/*', (route) => {
          if (route.request().resourceType() === 'image') {
            return route.fulfill({ status, contentType: 'image/webp', body: 'bad bytes' })
          }
          return route.fulfill({
            status: status === 500 ? 500 : 200,
            contentType: 'text/html',
            body: `<main data-template-theme="sample"><div data-template-canvas>
              ${status === 404 ? '<img src="/hero.webp">' : '<div style="height:200px;background:url(/hero.webp)"></div>'}
            </div></main>`,
          })
        })
        await expect(capturePoster(tab, 'https://poster.test/', 'sample')).rejects.toThrow(expected)
        await tab.close()
      }
    } finally {
      await browser.close()
    }
  }, 30_000)
})
