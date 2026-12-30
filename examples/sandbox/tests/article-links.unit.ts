import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import type { ArticleData } from '../src/articles'
import { Article } from '../src/components/Article'

function link(label: string, doc: unknown) {
  return {
    type: 'link',
    version: 3,
    fields: { linkType: 'internal', doc, newTab: false },
    children: [{ type: 'text', version: 1, text: label, format: 0 }],
  }
}

function renderArticle(draft: boolean, links: ReturnType<typeof link>[]) {
  const post: ArticleData = {
    title: 'Link examples',
    slug: 'link-examples',
    publishedAt: '2026-09-24T00:00:00.000Z',
    content: {
      root: {
        type: 'root',
        version: 1,
        format: '',
        direction: 'ltr',
        indent: 0,
        children: [{ type: 'paragraph', version: 1, children: links }],
      },
    },
  }
  return renderToStaticMarkup(createElement(Article, { draft, post }))
}

for (const draft of [true, false]) {
  test((draft ? 'draft' : 'published') + ' articles link to the document’s sandbox route', () => {
    const html = renderArticle(draft, [
      link('Homepage', { relationTo: 'pages', value: { id: 1, slug: 'home' } }),
      link('Pricing', { relationTo: 'pages', value: { id: 2, slug: 'pricing' } }),
      link('Story', { relationTo: 'posts', value: { id: 3, slug: 'editable-hero' } }),
      link('Topic', { relationTo: 'categories', value: { id: 4 } }),
      link('Sample', { relationTo: 'media', value: { id: 5, url: '/samples/guide-hero.svg' } }),
      link('Upload', { relationTo: 'media', value: { id: 6, url: '/api/media/file/a-b.webp' } }),
    ])
    assert.ok(html.includes('href="/">Homepage</a>'))
    assert.ok(html.includes('href="/pricing">Pricing</a>'))
    assert.ok(html.includes('href="/posts/editable-hero">Story</a>'))
    assert.ok(html.includes('href="/posts?collection-posts-category=4#collection-posts">Topic</a>'))
    assert.ok(html.includes('href="/samples/guide-hero.svg">Sample</a>'))
    assert.ok(html.includes('href="/api/media/file/a-b.webp">Upload</a>'))
  })
}

test('unresolved, unsupported and malformed relationships safely return to the archive', () => {
  const docs = [
    null,
    { relationTo: 'pages', value: 12 },
    { relationTo: 'posts', value: null },
    { relationTo: 'users', value: { slug: 'home' } },
    { relationTo: 'pages', value: { slug: '/example.org' } },
    { relationTo: 'pages', value: { slug: 'admin' } },
    { relationTo: 'posts', value: { slug: '../admin' } },
    { relationTo: 'categories', value: { id: '1&extra=2' } },
    { relationTo: 'media', value: { url: 'javascript:alert(1)' } },
    { relationTo: 'media', value: { url: '//example.org' } },
    { relationTo: 'media', value: { url: '/samples/../admin' } },
  ]
  const html = renderArticle(
    true,
    docs.map((doc, i) => link('Fallback ' + i, doc)),
  )
  for (const i of docs.keys()) assert.ok(html.includes('href="/posts">Fallback ' + i + '</a>'))
})
