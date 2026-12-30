/**
 * Deterministic poster capture for the /templates showcase gallery and
 * detail pages. Standalone — NOT part of the e2e suite. Run against a local
 * server after a template's visual direction changes (and bump the template's
 * `revision` in the same change):
 *
 *   pnpm dev                                  # or next start
 *   pnpm templates:capture                    # all templates
 *   pnpm templates:capture --only=saas-launch # one (or comma-separated) slugs
 *   pnpm templates:capture --base-url=http://localhost:3211
 *
 * Output per template under public/templates/<slug>/posters/:
 *   home-desktop.jpg   — gallery card poster (1280x800 logical, up to 2x)
 *   page-<path>.jpg    — detail "pages included" grid, one per page
 *
 * Captures are frozen (reduced motion + forced light + fonts settled) so the
 * same template revision reproduces the same poster. Each JPEG must fit
 * 250 KiB. Only photo-heavy pages need a lower quality or pixel density.
 * Commit the resulting JPEGs; tests/int/template-showcases.int.spec.ts fails
 * if a declared template is missing a poster.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium, type Page } from '@playwright/test'
import sharp from 'sharp'

import {
  templatePagePosterSrc,
  templatePosterSrc,
  templatePreviewHref,
  templateShowcases,
} from '../../src/lib/templates/registry'

const VIEWPORT = { height: 800, width: 1280 } as const
const DEVICE_SCALE_FACTOR = 2
const SETTLE_MS = 900
const GOTO_TIMEOUT_MS = 45_000
const POSTER_BUDGET_BYTES = 250 * 1024

const PUBLIC_DIR = path.resolve(fileURLToPath(import.meta.url), '../../../public')

/** Encode each attempt from the same lossless frame so text never picks up
 * repeated JPEG artifacts. Prefer a smaller retina image over blocky type. */
export async function encodePoster(frame: Buffer) {
  for (const [scale, quality] of [
    [2, 80],
    [2, 70],
    [1.5, 76],
    [1.25, 76],
    [1, 74],
    [1, 55],
    [1, 30],
  ]) {
    const jpeg = await sharp(frame)
      .resize(VIEWPORT.width * scale)
      .jpeg({ mozjpeg: true, quality })
      .toBuffer()
    if (jpeg.length <= POSTER_BUDGET_BYTES) return jpeg
  }
  throw new Error(`Poster exceeds ${POSTER_BUDGET_BYTES} bytes even at 1x`)
}

/** Each page gets a fresh tab. Observe Chromium's selected resources so
 * backgrounds on pseudo-elements, image-set() and responsive sources all
 * work without parsing CSS or guessing which media query won. */
export async function capturePoster(tab: Page, url: string, slug: string) {
  const imageUrls = new Set<string>()
  const failures = new Set<string>()
  const assets = new Set(['image', 'font', 'stylesheet', 'script'])
  tab.on('requestfailed', (request) => {
    if (assets.has(request.resourceType())) {
      failures.add(`${request.failure()?.errorText}: ${request.url()}`)
    }
  })
  tab.on('response', (response) => {
    const type = response.request().resourceType()
    if (assets.has(type) && response.status() >= 400) {
      failures.add(`HTTP ${response.status()}: ${response.url()}`)
    }
    if (type === 'image' && response.ok()) imageUrls.add(response.url())
  })

  const response = await tab.goto(url, { timeout: GOTO_TIMEOUT_MS, waitUntil: 'networkidle' })
  if (!response?.ok()) throw new Error(`Preview returned HTTP ${response?.status() ?? 'unknown'}`)
  if (!(await tab.locator(`[data-template-theme="${slug}"] [data-template-canvas]`).count())) {
    throw new Error(`Missing preview canvas for ${slug}`)
  }
  // The floating back-to-detail pill is preview chrome.
  await tab.addStyleTag({ content: '[data-template-preview-exit]{display:none !important}' })
  await tab.evaluate(() => document.fonts.ready)
  await tab.waitForTimeout(SETTLE_MS)
  if (failures.size) throw new Error([...failures].join('\n'))

  await tab.evaluate(
    async (urls) => {
      const remaining = new Set(urls)
      const images = Array.from(document.images).filter((image) => {
        const rect = image.getBoundingClientRect()
        return rect.width && rect.height && rect.bottom > 0 && rect.top < innerHeight
      })
      for (const image of images) remaining.delete(image.currentSrc || image.src)
      for (const src of remaining) {
        const image = new Image()
        image.src = src
        images.push(image)
      }
      await Promise.all(
        images.map(async (image) => {
          try {
            await image.decode()
          } catch {
            throw new Error(`Failed to decode ${image.currentSrc || image.src}`)
          }
        }),
      )
    },
    [...imageUrls],
  )

  const frame = await tab.screenshot({ animations: 'disabled', type: 'png' })
  if (failures.size) throw new Error([...failures].join('\n'))
  return encodePoster(frame)
}

async function main() {
  const baseUrl =
    process.argv.find((arg) => arg.startsWith('--base-url='))?.slice('--base-url='.length) ??
    'http://localhost:3000'
  const onlyArg = process.argv.find((arg) => arg.startsWith('--only='))?.slice('--only='.length)
  const only = onlyArg
    ? onlyArg
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : null

  const targets = only
    ? templateShowcases.filter((template) => only.includes(template.slug))
    : templateShowcases

  if (targets.length === 0) {
    console.error(`No templates matched --only=${onlyArg}`)
    process.exitCode = 1
    return
  }

  try {
    const response = await fetch(baseUrl, { method: 'HEAD' })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
  } catch (error) {
    console.error(`Cannot reach ${baseUrl} — start a server or pass --base-url.`, error)
    process.exitCode = 1
    return
  }

  const browser = await chromium.launch()
  const context = await browser.newContext({
    colorScheme: 'light',
    deviceScaleFactor: DEVICE_SCALE_FACTOR,
    reducedMotion: 'reduce',
    viewport: { ...VIEWPORT },
  })

  for (const template of targets) {
    for (const page of template.pages) {
      const tab = await context.newPage()
      const url = `${baseUrl}${templatePreviewHref(template.slug, page.path)}`

      try {
        const poster = await capturePoster(tab, url, template.slug)
        const outputs = [`public${templatePagePosterSrc(template.slug, page.path)}`]
        if (page.path === '') outputs.push(`public${templatePosterSrc(template.slug)}`)

        for (const relative of outputs) {
          const outPath = path.resolve(PUBLIC_DIR, '..', relative)
          await mkdir(path.dirname(outPath), { recursive: true })
          await writeFile(outPath, poster)
          console.log(`captured ${relative} (${Math.round(poster.length / 1024)} KiB)`)
        }
      } catch (error) {
        console.error(`failed ${url}:`, error)
        process.exitCode = 1
      } finally {
        await tab.close()
      }
    }
  }

  await browser.close()
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  void main()
}
