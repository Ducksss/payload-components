import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { PreviewBlocks } from '../src/components/PreviewBlocks'
import samples from '../src/samples.json'

test('the whole template renders with newly inserted, empty rows', () => {
  const blockTypes = new Set<string>()
  for (const page of samples) {
    const blocks = page.layout.map((block) => {
      blockTypes.add(block.blockType)
      const fields = Object.entries(block).filter(([, value]) => Array.isArray(value))
      return {
        blockType: block.blockType,
        ...Object.fromEntries(fields.map(([name]) => [name, [{}]])),
      }
    })
    const html = renderToStaticMarkup(createElement(PreviewBlocks, { blocks }))
    assert.equal(html.match(/<section\b/g)?.length, blocks.length, page.slug)
  }
  assert.equal(blockTypes.size, 28)
})

test('unfinished rows leave completed links and metrics intact', () => {
  const blocks = [
    {
      blockType: 'heroAurora',
      metrics: [{ label: 'Incomplete' }, { value: '84', label: 'Active teams' }],
      links: [{}, { link: { type: 'custom', url: '/product', label: 'Explore' } }],
    },
    { blockType: 'comparatorTable', plans: [{ name: 'Team', links: [{}] }] },
  ]
  const original = structuredClone(blocks)
  const html = renderToStaticMarkup(createElement(PreviewBlocks, { blocks }))
  assert.match(html, /href="\/product"/)
  assert.match(html, /Active teams/)
  assert.doesNotMatch(html, /Incomplete/)
  assert.deepEqual(blocks, original)
})

test('every browser-rendered block tolerates being added before the first field is filled', async () => {
  const { Pages } = await import('../src/collections/Pages')
  const layout = Pages.fields.find((field) => 'name' in field && field.name === 'layout')
  assert.ok(layout?.type === 'blocks')
  assert.ok(layout.blocks.length >= 79)
  const failed: string[] = []
  for (const { slug, fields } of layout.blocks) {
    // Collection Query is an async Server Component covered by the browser suite.
    if (slug === 'collectionQuery') continue
    try {
      const arrays = fields.flatMap((field) => (field.type === 'array' ? [[field.name, [{}]]] : []))
      for (const data of [{}, Object.fromEntries(arrays)]) {
        renderToStaticMarkup(
          createElement(PreviewBlocks, { blocks: [{ blockType: slug, ...data }] }),
        )
      }
    } catch (error) {
      failed.push(slug + ' ' + String(error))
    }
  }
  assert.deepEqual(failed, [])
})
