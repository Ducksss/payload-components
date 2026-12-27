import { readFile } from 'node:fs/promises'

import { describe, expect, it } from 'vitest'

import sidebar from '../../content/docs/components/meta.json' with { type: 'json' }
import {
  componentEntries,
  componentLabels,
  upcomingComponents,
} from '../../src/lib/component-catalog'
import { getComponentManifest } from '../../src/lib/component-manifest'
import { familyOfSlug, regroupComponentTree } from '../../src/lib/component-page-tree'
import { componentSoftwareApplicationNode } from '../../src/lib/structured-data'

import {
  createSiteCatalog,
  siteCatalogPath,
} from '../../tools/payload-components/build-site-catalog'

describe('generated site component catalog', () => {
  it('separates installed article surfaces from the remaining public roadmap', () => {
    const articles = componentEntries.filter((component) => component.installMode === 'file-only')
    expect(articles.every(({ family }) => family === 'posts')).toBe(true)
    expect(articles.map((component) => component.slug)).toEqual([
      'post-hero',
      'author-card',
      'newsletter-callout',
      'related-posts',
    ])
    expect(componentEntries.filter((component) => component.family === 'pages')).toHaveLength(79)
    // Every proposed post component ships; nothing installable may also be listed as upcoming.
    expect(upcomingComponents).toEqual([])
    expect(componentEntries.find((component) => component.slug === 'related-posts')?.category).toBe(
      'related',
    )
    expect(
      componentEntries.find((component) => component.slug === 'collection-query')?.category,
    ).toBe('query')
    expect(
      componentEntries.find((component) => component.slug === 'contact-form-basic')?.category,
    ).toBe('contact')
  })

  it('keeps the Post editor category in registry order across the catalog and docs', async () => {
    const slugs = [
      'smart-embed',
      'link-preview',
      'image-gallery',
      'table-of-contents',
      'file-download',
      'before-after',
      'code-tabs',
      'steps',
      'toggle',
      'audio-player',
      'footnotes',
      'article-series',
      'data-table',
      'charts',
      'poll',
      'math',
    ]
    const blocks = componentEntries.filter(({ category }) => category === 'editor')
    expect(blocks.map(({ slug }) => slug)).toEqual(slugs)
    expect(componentEntries.slice(-slugs.length)).toEqual(blocks)
    expect(sidebar.pages.slice(-slugs.length)).toEqual(slugs)
    for (const block of blocks) {
      const { slug } = block
      expect(block).toMatchObject({
        family: 'posts',
        installMode: 'editor-block',
        command: `npx payload-components add ${slug}`,
        href: `/docs/components/${slug}`,
      })
      expect(familyOfSlug(slug).label).toBe('Post editor')
      expect(componentLabels[block.installMode].kind).toBe('Post editor block')
      expect(componentSoftwareApplicationNode(block)).toMatchObject({
        name: `${block.title} — Payload CMS Lexical editor block`,
        softwareRequirements: expect.stringContaining('payload-website-starter'),
      })
    }

    const pages = componentEntries.map(({ title, href }) => ({
      name: title,
      type: 'page' as const,
      url: href,
    }))
    const tree = regroupComponentTree({
      name: 'Docs',
      children: [{ type: 'folder', name: 'Components', children: pages }],
    })
    expect(tree.children.map(({ name }) => name)).toEqual([
      'Page blocks',
      'Post components',
      'Post editor blocks',
    ])
    expect(tree.children[2]).toMatchObject({ children: pages.slice(-slugs.length) })

    for (const { installMode, slug } of componentEntries) {
      const manifest = await getComponentManifest(slug)
      expect(manifest, slug).not.toBeNull()
      expect(installMode, slug).toBe(manifest?.installMode ?? 'page-block')
    }
  })

  it('is the current client-safe projection of registry manifests', async () => {
    const committed = JSON.parse(await readFile(siteCatalogPath, 'utf8'))

    expect(committed).toEqual(await createSiteCatalog())
  })
})
