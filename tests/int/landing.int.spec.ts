import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { componentCategories } from '../../src/lib/component-catalog'
import { getLandingBlocks, getLandingShelves } from '../../src/lib/landing-blocks'
import {
  componentEntries,
  heroSubheadline,
  landingCards,
  landingFaq,
  landingFits,
  landingFooter,
  landingSections,
  landingSteps,
} from '../../src/lib/site'
import { createSiteBlockPictures } from '../../tools/payload-components/build-block-thumbnails'

/* The landing shows an install as it happens: the CLI's own output, the files a
 * block adds, its fields in Payload's admin. These checks tie each of those to
 * the code that produces it, so the page cannot drift into describing a product
 * that no longer behaves that way. */

const repoRoot = process.cwd()
const read = (...segments: string[]) => readFile(path.join(repoRoot, ...segments), 'utf8')
const landing = (file: string) => read('src', 'components', 'site', 'landing', file)
const command = (file: string) => read('tools', 'payload-components', 'commands', file)

type Manifest = {
  files: string[]
  postInstall: string[]
  recovery: { patchedFiles: string[] }
  title: string
  version: string
}
const manifestOf = async (slug: string) =>
  JSON.parse(await read('payload-components', 'manifests', `${slug}.json`)) as Manifest

/* Source text with JSX entities resolved and whitespace collapsed. */
const plain = (source: string) =>
  source
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/\s+/g, ' ')

describe('landing worked example', () => {
  it('lists the files and fields each block really has', async () => {
    const blocks = await getLandingBlocks()
    expect(blocks.map(({ slug }) => slug)).toEqual([
      'pricing-split',
      'contact-form-basic',
      'faq-split',
      'feature-split',
      'hero-basic',
    ])

    for (const { fields, files, name, slug, title, type } of blocks) {
      const manifest = await manifestOf(slug)
      expect(files, slug).toEqual([...manifest.files].sort())
      expect(title, slug).toBe(manifest.title)
      expect([...manifest.recovery.patchedFiles].sort(), slug).toEqual([
        'src/blocks/RenderBlocks.tsx',
        'src/collections/Pages/index.ts',
      ])
      expect(manifest.postInstall, slug).toEqual(['generate:types', 'generate:importmap'])

      const config = await read('payload-components', 'source', 'blocks', name, 'config.ts')
      expect(config, slug).toContain(`slug: '${type}'`)

      /* Field names come from the config or the family fields it spreads. */
      const shared = await readdir(
        path.join(repoRoot, 'payload-components', 'source', 'blocks', 'shared'),
      )
      const imported = shared.filter((file) =>
        config.includes(`shared/${file.replace(/\.tsx?$/, '')}'`),
      )
      const sources = [
        config,
        ...(await Promise.all(
          imported.map((file) => read('payload-components', 'source', 'blocks', 'shared', file)),
        )),
      ].join('\n')
      for (const { label } of fields) {
        const field = label.toLowerCase()
        expect(
          sources.includes(`name: '${field}'`) ||
            (field === 'links' && /linkGroup\(/.test(sources)),
          `${slug} has no "${field}" field`,
        ).toBe(true)
      }
    }
  })

  it('prints what the CLI prints', async () => {
    const [scene, page, add, doctor, update] = await Promise.all([
      landing('HowItWorks.tsx').then(plain),
      landing('LandingPage.tsx'),
      command('add.ts'),
      command('doctor.ts'),
      command('update.ts'),
    ])

    for (const [shown, printed] of [
      [
        'payload-components: installed "{slug}" successfully.',
        'payload-components: installed "${manifest.name}" successfully.',
      ],
      [
        'payload-components: next — use "{slug}" in your Payload admin',
        'payload-components: next — use "${manifest.name}" in your Payload admin',
      ],
      [
        '1. Start your project and open /admin, then edit (or create) a Page.',
        '1. Start your project and open /admin, then edit (or create) a Page.',
      ],
      [
        '2. Add the "{name}" block to its layout, fill the fields, and publish.',
        '2. Add the "${blockName}" block to its layout, fill the fields, and publish.',
      ],
    ]) {
      expect(scene).toContain(shown)
      expect(add).toContain(printed)
    }

    for (const [shown, printed] of [
      ['scripts: generate:types', '`scripts: ${script}`'],
      ['${slug}: files', '`${componentName}: files`'],
      ['${slug}: Payload fragments', '`${componentName}: Payload fragments`'],
    ]) {
      expect(scene).toContain(shown)
      expect(doctor).toContain(printed)
    }

    expect(page).toContain('hero-basic: skipped — 1 locally modified file')
    expect(page).toContain('src/blocks/HeroBasic/Component.tsx (modified)')
    expect(update).toContain('skipped — ${plan.blockedFiles.length} locally modified file')
    expect(update).toContain('`  ${filePath} (modified)`')
  })

  it('has the agent name real tools and count the real files', async () => {
    const [page, server, { files, recovery }] = await Promise.all([
      landing('LandingPage.tsx').then(plain),
      read('tools', 'payload-components', 'mcp', 'server.ts'),
      manifestOf('pricing-split'),
    ])

    for (const tool of ['search_components', 'plan_install']) {
      expect(page).toContain(tool)
      expect(server).toContain(`name: '${tool}'`)
    }
    expect(page).toContain('It adds four files and edits two.')
    expect([files.length, recovery.patchedFiles.length]).toEqual([4, 2])
  })

  it('states the versions the support matrix allows', async () => {
    const { targets } = JSON.parse(await read('payload-components', 'support-matrix.json')) as {
      targets: {
        payloadMajorSupport: Record<
          string,
          { minimumVersions: { payload?: string }; nextMajors: number[] }
        >
      }[]
    }
    const [payload, next] = landingFits
    const requirements = landingFaq.find(({ question }) => question.includes('project need'))

    for (const { payloadMajorSupport } of targets) {
      const { minimumVersions, nextMajors } = payloadMajorSupport['3']
      const floor = minimumVersions.payload?.replace(/\.0$/, '')
      expect(payload.detail).toBe(`${floor} and up`)
      expect(next.detail).toBe(nextMajors.join(' and '))
      expect(requirements?.answer).toContain(
        `Payload ${floor} or newer with Next.js ${nextMajors.join(' or ')}`,
      )
    }
  })
})

describe('landing block pictures', () => {
  it('commits exactly the pictures the thumbnail recipes draw', async () => {
    const pictures = createSiteBlockPictures()
    const directory = path.join(repoRoot, 'public', 'block-pictures')

    expect((await readdir(directory)).sort()).toEqual(
      pictures.map(({ filePath }) => path.basename(filePath)).sort(),
    )
    for (const { content, filePath } of pictures) {
      expect(
        await readFile(filePath, 'utf8'),
        `${path.basename(filePath)} is stale: run pnpm thumbnails:build`,
      ).toBe(content)
    }
  })

  it('puts every page block on a shelf, with a picture for each', async () => {
    const [mix, ...types] = await getLandingShelves()
    const drawn = new Set(
      createSiteBlockPictures().map(({ filePath }) => path.basename(filePath, '.svg')),
    )
    const shelved = new Set(types.flatMap(({ blocks }) => blocks.map(({ slug }) => slug)))

    expect(mix.blocks).toHaveLength(12)
    /* A type of one would be a shelf of one, so these two are catalog-only. */
    expect(
      componentEntries
        .filter(({ category }) => componentCategories[category].family === 'pages')
        .filter(({ slug }) => !shelved.has(slug))
        .map(({ slug }) => slug),
    ).toEqual(['embed-basic', 'collection-query'])
    for (const { blocks } of [mix, ...types]) {
      expect(blocks.filter(({ slug }) => !drawn.has(slug))).toEqual([])
    }
  })
})

describe('landing styles', () => {
  it('leaves sideways overflow visible to the e2e check', async () => {
    /* html and body already clip it. A clip on .lp as well would hide every
       overflowing element from expectNoHorizontalOverflow, which stops there. */
    const wrapper = /^\.lp \{([^}]*)\}/m.exec(await landing('landing.css'))?.[1]
    expect(wrapper).toContain('--lp-ink')
    expect(wrapper).not.toContain('overflow')
  })
})

describe('landing copy', () => {
  it('links the block walkthrough to one editable page', async () => {
    const files = await readdir(path.join(repoRoot, 'src', 'components', 'site', 'landing'))
    const sources = await Promise.all(files.map(landing))
    const copy = JSON.stringify([
      heroSubheadline,
      landingCards,
      landingFaq,
      landingFooter,
      landingSections,
      landingSteps,
    ])

    expect(sources.join('\n')).toContain('/templates/restaurant-bistro?draft=home#inspector')
    expect(copy).not.toMatch(/template/i)
  })
})
