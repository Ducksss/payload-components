import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

import type { ReactElement } from 'react'

import sharp from 'sharp'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import OpenGraphImage from '../../src/app/opengraph-image'
import {
  blockPicture,
  BlockShareCard,
  shareCardResponse,
  shareCardSize,
  TextShareCard,
} from '../../src/lib/share-card'
import { componentEntries, siteShareImage } from '../../src/lib/site'
import { templateShowcases } from '../../src/lib/templates/registry'

/* The pictures a link to this site shows in a feed or a chat. They are drawn by
 * Satori, which reports nothing when a title runs out of room and quietly
 * downloads a font for a character it lacks, so both are checked here. */

const repoRoot = process.cwd()
const DEEP = [0x00, 0x57, 0x3a]

/* Title and description of every page a text picture is drawn for. */
async function pageCopy() {
  const pages = (
    await Promise.all(
      ['content/docs', 'content/blog'].map(async (folder) =>
        (await readdir(path.join(repoRoot, folder)))
          .filter((file) => file.endsWith('.mdx'))
          .map((file) => path.join(folder, file)),
      ),
    )
  ).flat()
  const posts = componentEntries
    .filter(({ installMode }) => installMode === 'file-only')
    .map(({ slug }) => `content/docs/components/${slug}.mdx`)

  const copy = await Promise.all(
    [...pages, ...posts].map(async (file) => {
      const frontmatter = (await readFile(path.join(repoRoot, file), 'utf8')).split('\n---')[0]
      const field = (name: string) =>
        new RegExp(`^${name}: *(.+)$`, 'm').exec(frontmatter)?.[1].replace(/^(["'])(.*)\1$/, '$2')
      return { description: field('description'), file, title: field('title') ?? '' }
    }),
  )
  return [
    ...copy,
    ...templateShowcases.map(({ slug, summary, title }) => ({
      description: summary,
      file: `template ${slug}`,
      title: `${title} template`,
    })),
  ]
}

const draw = async (card: ReactElement) =>
  sharp(Buffer.from(await shareCardResponse(card).arrayBuffer()))

/* Drawing all of them takes far longer than the rest of the suite, and only the
 * longest can run out of room. */
const longest = <Item,>(items: Item[], measure: (item: Item) => number, count = 6) =>
  [...items].sort((a, b) => measure(b) - measure(a)).slice(0, count)
const longestWord = (title: string) => Math.max(...title.split(' ').map((word) => word.length))
const drawTimeout = 30_000

/* True when nothing is drawn over the background inside the box. */
async function isClear(
  picture: ReturnType<typeof sharp>,
  box: { height: number; left: number; top: number; width: number },
) {
  const { data, info } = await picture
    .clone()
    .extract(box)
    .raw()
    .toBuffer({ resolveWithObject: true })
  for (let index = 0; index < data.length; index += info.channels) {
    if (DEEP.some((value, channel) => data[index + channel] !== value)) return false
  }
  return true
}

describe('share pictures', () => {
  let remote: string[]

  beforeEach(() => {
    const realFetch = globalThis.fetch
    remote = []
    vi.stubGlobal('fetch', (input: Request | string | URL, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : String(input)
      if (!/^https?:/.test(url)) return realFetch(input, init)
      remote.push(url)
      return Promise.reject(new Error(`share picture fetched ${url}`))
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('draws the site picture in the landing green at its declared size', async () => {
    const picture = sharp(Buffer.from(await OpenGraphImage().arrayBuffer()))
    const { format, height, width } = await picture.metadata()

    expect(remote).toEqual([])
    expect({ height, type: `image/${format}`, width }).toEqual({
      height: siteShareImage.height,
      type: siteShareImage.type,
      width: siteShareImage.width,
    })
    expect(shareCardSize).toEqual({ height, width })
    /* DEEP is --lp-deep as sRGB. */
    const landingStyles = await readFile(
      path.join(repoRoot, 'src/components/site/landing/landing.css'),
      'utf8',
    )
    expect(landingStyles).toContain('--lp-deep: oklch(40.4% 0.088 162.3deg);')
    expect(await isClear(picture, { height: 40, left: 0, top: 0, width: 1200 })).toBe(true)
  })

  it('has every character the pages use, so no build fetches a font', async () => {
    const characters = new Set(
      (await pageCopy()).flatMap(({ description, title }) => [...title, ...(description ?? '')]),
    )
    const missing: string[] = []

    for (const character of characters) {
      if (character.charCodeAt(0) < 127) continue
      await draw(<TextShareCard description={character} label="" title={character} />)
      if (remote.length > 0) missing.push(character)
      remote.length = 0
    }

    expect(missing).toEqual([])
  })

  it(
    'fits the longest titles and descriptions below the logo',
    async () => {
      const pages = await pageCopy()
      for (const { file, title } of pages) expect(title, file).not.toBe('')

      /* One group per title size in share-card.tsx, plus the longest words and
         descriptions at any size. */
      const candidates = new Set([
        ...longest(
          pages.filter(({ title }) => title.length <= 18),
          ({ title }) => title.length,
        ),
        ...longest(
          pages.filter(({ title }) => title.length > 18 && title.length <= 44),
          ({ title }) => title.length,
        ),
        ...longest(pages, ({ title }) => title.length),
        ...longest(pages, ({ title }) => longestWord(title), 3),
        ...longest(pages, ({ description }) => description?.length ?? 0),
      ])
      const crowded: string[] = []

      for (const { description, file, title } of candidates) {
        const picture = await draw(
          <TextShareCard description={description} label="Docs" title={title} />,
        )
        const below = { height: 24, left: 0, top: 104, width: 1200 }
        const beside = { height: 500, left: 1150, top: 104, width: 50 }
        if (!(await isClear(picture, below)) || !(await isClear(picture, beside)))
          crowded.push(file)
      }

      expect(crowded).toEqual([])
    },
    drawTimeout,
  )

  it('has a picture for every page and editor block, and none for file-only components', () => {
    for (const { installMode, slug } of componentEntries) {
      if (installMode !== 'file-only') expect(blockPicture(slug), slug).toMatch(/^data:image\/svg/)
      else expect(() => blockPicture(slug), slug).toThrow(/ENOENT/)
    }
  })

  it(
    'keeps the longest block names clear of the picture beside them',
    async () => {
      const blocks = componentEntries.filter(({ installMode }) => installMode !== 'file-only')
      const candidates = new Set([
        ...longest(blocks, ({ title }) => title.length),
        ...longest(blocks, ({ title }) => longestWord(title)),
      ])
      const crowded: string[] = []

      for (const { installMode, slug, title } of candidates) {
        const picture = await draw(
          <BlockShareCard
            label={installMode === 'editor-block' ? 'Post editor block' : undefined}
            slug={slug}
            title={title}
          />,
        )
        const gutter = { height: 490, left: 552, top: 140, width: 24 }
        const below = { height: 24, left: 0, top: 104, width: 570 }
        if (!(await isClear(picture, gutter)) || !(await isClear(picture, below)))
          crowded.push(slug)
      }

      expect(crowded).toEqual([])
    },
    drawTimeout,
  )

  it('is on every page that has no picture of its own', async () => {
    const pagesRoot = path.join(repoRoot, 'src', 'app', '[locale]')
    const files = await readdir(pagesRoot, { recursive: true })
    const missing: string[] = []

    for (const page of files.filter((file) => path.basename(file) === 'page.tsx')) {
      const source = await readFile(path.join(pagesRoot, page), 'utf8')
      const card = /openGraph: \{([\s\S]*?)\n {4}\}/.exec(source)?.[1]
      const beside = files.includes(path.join(path.dirname(page), 'opengraph-image.tsx'))
      if (card === undefined) continue

      /* Naming an image switches off the opengraph-image.tsx beside the page. */
      if (beside) expect(card, page).not.toContain('images:')
      else if (!card.includes('images:')) missing.push(page)
    }

    expect(missing).toEqual([])
  })
})
