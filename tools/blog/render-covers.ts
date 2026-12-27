import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

import sharp from 'sharp'
import { blogVisualCatalog, getBlogVisualEntry } from './visual-system/catalog'
import { renderCoverSvg, type CoverArt } from './visual-system/cover-template'
import type { BlogVisualEntry, BlogVisualSeries } from './visual-system/types'

const repoRoot = path.resolve(import.meta.dirname, '../..')
const defaultBaseUrl = 'http://127.0.0.1:3100'
const coverWidth = 1200
const coverHeight = 630
const maxCoverBytes = 250 * 1024
const knownSeries: ReadonlySet<string> = new Set(blogVisualCatalog.map((entry) => entry.series))

const isBlogVisualSeries = (value: string): value is BlogVisualSeries => knownSeries.has(value)

type RenderEnvironment = Readonly<Record<string, string | undefined>>

export type CoverRenderOptions = {
  baseUrl: string
  entries: readonly BlogVisualEntry[]
  outputRoot: string
}

const argumentValue = (argv: readonly string[], index: number, option: string) => {
  const value = argv[index + 1]

  if (!value || value.startsWith('--')) {
    throw new Error(`${option} requires a value.`)
  }

  return value
}

const localCaptureOrigin = (candidate: string) => {
  let url: URL

  try {
    url = new URL(candidate)
  } catch {
    throw new Error(`BLOG_CAPTURE_BASE_URL must be a valid localhost URL: "${candidate}".`)
  }

  const localHosts = new Set(['127.0.0.1', 'localhost', '[::1]'])
  if (
    url.protocol !== 'http:' ||
    !localHosts.has(url.hostname) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (url.pathname !== '/' && url.pathname !== '')
  ) {
    throw new Error(
      `BLOG_CAPTURE_BASE_URL must be an HTTP localhost origin without credentials or a path: "${candidate}".`,
    )
  }

  return url.origin
}

export const parseCoverRenderArgs = (
  argv: readonly string[],
  environment: RenderEnvironment = process.env,
): CoverRenderOptions => {
  const requestedSlugs = new Set<string>()
  const requestedSeries = new Set<BlogVisualSeries>()

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index]

    if (argument === '--slug') {
      const slug = argumentValue(argv, index, '--slug')
      getBlogVisualEntry(slug)
      requestedSlugs.add(slug)
      index += 1
      continue
    }

    if (argument === '--series') {
      const series = argumentValue(argv, index, '--series')
      if (!isBlogVisualSeries(series)) {
        throw new Error(`Unknown blog visual series "${series}".`)
      }
      requestedSeries.add(series)
      index += 1
      continue
    }

    throw new Error(`Unknown cover-render argument "${argument}".`)
  }

  const entries = blogVisualCatalog.filter(
    (entry) =>
      (requestedSlugs.size === 0 || requestedSlugs.has(entry.slug)) &&
      (requestedSeries.size === 0 || requestedSeries.has(entry.series)),
  )

  if (entries.length === 0) {
    throw new Error('No blog covers matched the requested filters.')
  }

  return {
    baseUrl: localCaptureOrigin(environment.BLOG_CAPTURE_BASE_URL ?? defaultBaseUrl),
    entries,
    outputRoot: path.resolve(environment.BLOG_VISUAL_OUTPUT_ROOT ?? repoRoot),
  }
}

// Use a seeded, monochrome grain for the printed texture. Apply the same offset
// to all three color channels so the noise cannot introduce new hues.
export const renderCover = async (art: CoverArt) => {
  const pixels = await sharp(Buffer.from(renderCoverSvg(art)), { density: 144 })
    .resize(coverWidth, coverHeight)
    .removeAlpha()
    .raw()
    .toBuffer()

  let seed = 42
  for (let i = 0; i < pixels.length; i += 3) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const grain = (seed >>> 28) - 8
    for (let channel = i; channel < i + 3; channel++) {
      pixels[channel] = Math.max(0, Math.min(255, pixels[channel] + grain))
    }
  }
  const { data, info } = await sharp(pixels, {
    raw: { width: coverWidth, height: coverHeight, channels: 3 },
  })
    .webp({ effort: 5, quality: 82, smartSubsample: true })
    .toBuffer({ resolveWithObject: true })
  if (info.size > maxCoverBytes) {
    throw new Error(
      `Cover for ${art.motif} is ${info.size} bytes; limit is ${maxCoverBytes} bytes.`,
    )
  }
  return data
}

export const renderCovers = async ({ entries, outputRoot }: CoverRenderOptions) => {
  for (const entry of entries) {
    const data = await renderCover(entry.cover)
    const relativeOutput = path.join('public', 'blog', entry.slug, 'cover.webp')
    const outputPath = path.join(outputRoot, relativeOutput)
    await mkdir(path.dirname(outputPath), { recursive: true })
    await writeFile(outputPath, data)
    console.log(
      `Rendered cover ${entry.slug}: ${coverWidth}×${coverHeight}, ${data.length} bytes → ${relativeOutput}`,
    )
  }
}

const directInvocation =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (directInvocation) {
  void renderCovers(parseCoverRenderArgs(process.argv.slice(2))).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  })
}
