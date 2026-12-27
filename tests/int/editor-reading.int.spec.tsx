// @vitest-environment jsdom

import { act, type ComponentType, type ReactNode, StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Consumer-only modules import the starter's generated Payload types.
const loadBlock = async (name: string) => {
  const blocks = await vi.importActual<Record<string, ComponentType<Record<string, unknown>>>>(
    `../../payload-components/source/blocks/${name}/Component`,
  )
  return blocks[`${name}Block`]
}

type Field = {
  name: string
  fields?: Field[]
  validate?: (value: unknown, context: { siblingData: unknown }) => true | string
}

const loadFields = async (name: string) => {
  const config = await vi.importActual<Record<string, { fields: Field[] }>>(
    `../../payload-components/source/blocks/${name}/config`,
  )
  return config[name].fields
}

it('rejects conflicting note keys, non-HTTPS sources and out-of-range series positions', async () => {
  const notes = (await loadFields('Footnotes')).find((field) => field.name === 'notes')
  const key = notes?.fields?.find((field) => field.name === 'key')
  const url = notes?.fields?.find((field) => field.name === 'url')
  const context = { siblingData: {} }
  expect(notes?.validate?.([{ key: 'study' }, { key: 'study' }], context)).toMatch(/different key/)
  expect(notes?.validate?.([{ key: 'study' }, { key: 'data' }], context)).toBe(true)
  expect(key?.validate?.('#fn-study', context)).not.toBe(true)
  expect(key?.validate?.('sample-2', context)).toBe(true)
  expect(url?.validate?.('https://example.org/', context)).toBe(true)
  expect(url?.validate?.('//example.org/', context)).toMatch(/HTTPS/)
  const part = (await loadFields('ArticleSeries')).find((field) => field.name === 'currentPart')
  const series = { siblingData: { posts: [1, 2] } }
  expect(part?.validate?.(2, series)).toBe(true)
  for (const invalid of [0, 1.5, 3]) {
    expect(part?.validate?.(invalid, series)).toMatch(/whole part number/)
  }
})

describe('Reading blocks in Posts.content', () => {
  let root: Root
  let host: HTMLElement

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  })

  const render = async (content: ReactNode) => {
    await act(async () => root.render(content))
  }

  describe('shared table of contents links', () => {
    const scroll = vi.fn(function (this: HTMLElement) {
      return this.closest('article')?.querySelector('nav a')?.getAttribute('href')
    })

    beforeEach(() => {
      const href = window.location.href
      const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollIntoView')
      // jsdom does not implement scrolling. Record the target and the committed outline.
      Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
        configurable: true,
        value: scroll.mockClear(),
      })
      return () => {
        window.history.replaceState(null, '', href)
        if (original) Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', original)
        else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView')
      }
    })

    it('scrolls to the generated Unicode target once after the outline renders in Strict Mode', async () => {
      const Contents = await loadBlock('TableOfContents')
      const hash = '#' + encodeURIComponent('見出し-2')
      window.history.replaceState(null, '', hash)
      const post = (revision: number) => (
        <StrictMode>
          <div id="見出し" />
          <article>
            <Contents includeSubheadings={revision === 0} />
            <h2 key={revision}>見出し</h2>
            <p>{revision}</p>
          </article>
        </StrictMode>
      )
      await render(post(0))
      expect(scroll.mock.contexts).toEqual([host.querySelector('h2')])
      expect(scroll).toHaveReturnedWith(hash)
      await render(post(1))
      await render(post(2))
      expect(host.querySelector('h2')?.id).toBe('見出し-2')
      expect(scroll).toHaveBeenCalledOnce()
      expect(window.location.hash).toBe(hash)
    })

    it('does not override a restored position or reader scrolling before a late heading', async () => {
      const Contents = await loadBlock('TableOfContents')
      const post = (show: boolean) => (
        <article>
          <Contents />
          {show && <h2>Details</h2>}
        </article>
      )
      window.history.replaceState(null, '', '#details')
      vi.stubGlobal('scrollY', 480)
      await render(post(true))
      expect(host.querySelector('#details')).not.toBeNull()
      expect(scroll).not.toHaveBeenCalled()
      await render(null)
      vi.stubGlobal('scrollY', 0)
      await render(post(false))
      vi.stubGlobal('scrollY', 240)
      await render(post(true))
      expect(scroll).not.toHaveBeenCalled()
    })

    it('waits for late headings but does not follow subsequent hash changes', async () => {
      const Contents = await loadBlock('TableOfContents')
      const post = (title: string) => (
        <article>
          <Contents />
          {title && <h2 key={title}>{title}</h2>}
        </article>
      )
      window.history.replaceState(null, '', '#late-section')
      await render(post('Introduction'))
      expect(scroll).not.toHaveBeenCalled()
      await render(post('Late section'))
      expect(scroll.mock.contexts).toEqual([host.querySelector('h2')])
      window.history.replaceState(null, '', '#next')
      await render(post('Next'))
      expect(scroll).toHaveBeenCalledOnce()
    })

    it('drops a pending jump if the reader has navigated elsewhere', async () => {
      const Contents = await loadBlock('TableOfContents')
      const post = (show: boolean) => (
        <article>
          <Contents />
          <h2 id="intro">Introduction</h2>
          {show && <h2>Details</h2>}
        </article>
      )
      window.history.replaceState(null, '', '#details')
      await render(post(false))
      window.history.replaceState(null, '', '#intro')
      await render(post(true))
      expect(host.querySelector('#details')).not.toBeNull()
      expect(scroll).not.toHaveBeenCalled()
    })

    it.each(['#saved', '#named', '#%E0%A4%A', '#missing'])(
      'leaves native, malformed and unmatched fragments alone: %s',
      async (hash) => {
        const Contents = await loadBlock('TableOfContents')
        window.history.replaceState(null, '', hash)
        await render(
          <article>
            <Contents />
            <h2 id="saved">Saved</h2>
            <a ref={(anchor) => anchor?.setAttribute('name', 'named')} />
            <h2>Named</h2>
          </article>,
        )
        expect(host.querySelectorAll('nav a')).toHaveLength(2)
        expect(host.querySelector('h2:last-child')?.id).toBe('named-2')
        expect(scroll).not.toHaveBeenCalled()
      },
    )
  })

  it('links only local article headings, resolving collisions without altering other articles', async () => {
    const Contents = await loadBlock('TableOfContents')
    const post = (show: boolean, includeSubheadings = true) => (
      <>
        <article>
          <h2 id="overview">Elsewhere</h2>
        </article>
        <article>
          <h2>Outside the rich text</h2>
          <div className="payload-richtext">
            <div>
              {show && <Contents title="Sections" includeSubheadings={includeSubheadings} />}
            </div>
            <h2>Overview</h2>
            <h2>Overview</h2>
            <h3 id="saved">
              A <em>nested</em> heading
            </h3>
            <h4 id="saved">More</h4>
            <h2>見出し</h2>
            <h2> </h2>
            <aside>
              <h2>Related</h2>
            </aside>
            <article>
              <h2>Nested post</h2>
            </article>
          </div>
        </article>
      </>
    )
    await render(post(true))
    const links = Array.from(host.querySelectorAll<HTMLAnchorElement>('nav a'))
    expect(links.map((link) => link.textContent?.trim())).toEqual([
      'Overview',
      'Overview',
      'A nested heading',
      'More',
      '見出し',
    ])
    const targets = links.map((link) =>
      document.getElementById(decodeURIComponent(link.hash.slice(1))),
    )
    expect(targets).toEqual(
      Array.from(host.querySelectorAll('.payload-richtext > :is(h2,h3,h4)')).slice(0, 5),
    )
    expect(new Set(links.map((link) => link.hash)).size).toBe(5)
    expect(host.querySelector('h3')?.id).toBe('saved')
    expect(host.querySelector('article > h2')?.id).toBe('overview')
    await render(post(true, false))
    expect(host.querySelectorAll('nav a')).toHaveLength(3)
    await render(post(false))
    expect(host.querySelector('.payload-richtext > h2')?.hasAttribute('id')).toBe(false)
    expect(host.querySelector('h4')?.id).toBe('saved')
  })

  it('shows no empty navigation and updates for live article edits', async () => {
    const Contents = await loadBlock('TableOfContents')
    const post = (heading?: string) => (
      <article>
        <Contents title="Outline" />
        {heading && <h2>{heading}</h2>}
      </article>
    )
    await render(post())
    expect(host.querySelector('nav')).toBeNull()
    await render(post('Late section'))
    expect(host.querySelector('nav a')?.textContent).toBe('Late section')
    await render(post('Edited section'))
    expect(host.querySelector('nav a')?.textContent).toBe('Edited section')
  })

  it('pairs repeated Lexical links with separate backlinks, leaving prose and unrelated links alone', async () => {
    const Footnotes = await loadBlock('Footnotes')
    const notes = [{ key: 'study', citation: 'Study', url: 'https://example.org/paper' }]
    const post = (show: boolean, repeated = true) => (
      <>
        <article>
          <a href="#fn-study">Outside</a>
        </article>
        <article className="payload-richtext">
          <p>
            See{' '}
            <a href="#fn-study" id="first">
              [1]
            </a>{' '}
            and <a href={repeated ? '#fn-study' : '#elsewhere'}>[1]</a>.
            <a href="#fn-other">Unmatched</a>
          </p>
          {show && <Footnotes title="Notes" notes={notes} />}
        </article>
      </>
    )
    await render(post(true))
    expect(host.querySelector('p')?.textContent).toBe('See [1] and [1].Unmatched')
    expect(host.querySelector('#fn-study')?.textContent).toContain('Study')
    const refs = host.querySelectorAll('p a')
    const back = host.querySelectorAll<HTMLAnchorElement>('[role="doc-backlink"]')
    expect(back).toHaveLength(2)
    expect(back[1].textContent).toContain('2')
    back.forEach((link, i) => expect(document.getElementById(link.hash.slice(1))).toBe(refs[i]))
    expect(host.querySelector('article > a')?.hasAttribute('id')).toBe(false)
    expect(refs[2].hasAttribute('id')).toBe(false)
    await render(post(true, false))
    expect(refs[1].hasAttribute('id')).toBe(false)
    expect(host.querySelectorAll('[role="doc-backlink"]')).toHaveLength(1)
    expect(host.querySelector('[role="doc-backlink"]')?.textContent).not.toContain('1')
    await render(post(true))
    expect(refs[1].id).toBeTruthy()
    await render(post(false))
    expect(refs[0].id).toBe('first')
    expect(refs[1].hasAttribute('id')).toBe(false)
  })

  it('renders citation targets on the server, omits unsafe links and rejects ambiguous keys', async () => {
    const Footnotes = await loadBlock('Footnotes')
    const html = renderToStaticMarkup(
      <Footnotes
        notes={[
          { key: 'source', citation: 'Good', url: 'https://example.org/paper' },
          { key: 'other', citation: 'Print edition', url: 'javascript:alert(1)' },
          { key: 'source', citation: 'Duplicate' },
          { key: 'bad key', citation: 'Invalid' },
        ]}
      />,
    )
    expect(html).toContain('id="fn-source"')
    expect(html).toContain('href="https://example.org/paper"')
    expect(html).toContain('Print edition')
    expect(html).not.toMatch(/javascript:|Duplicate|Invalid|doc-backlink/)
  })

  it('uses editorial order, marks the current post and never skips over an unpopulated neighbor', async () => {
    const Series = await loadBlock('ArticleSeries')
    const posts = [
      { title: 'Start', slug: 'one' },
      { title: 'Here', slug: 'two' },
      { title: 'Finish', slug: 'three' },
    ]
    const html = renderToStaticMarkup(<Series title="Series" currentPart={2} posts={posts} />)
    expect(html).toContain('Part 2 of 3')
    expect(html).toContain('aria-current="page"')
    expect(html).toContain('rel="prev"')
    expect(html).toContain('rel="next"')
    expect(html.indexOf('/posts/one')).toBeLessThan(html.indexOf('/posts/three'))
    expect(html).not.toContain('/posts/two')
    const first = renderToStaticMarkup(
      <Series title="Series" currentPart={1} posts={[posts[0], 23, posts[2]]} />,
    )
    expect(first).toContain('Part 1 of 3')
    expect(first).not.toMatch(/rel="(prev|next)"|undefined/)
    expect(renderToStaticMarkup(<Series title="Series" currentPart={4} posts={posts} />)).toBe('')
    expect(renderToStaticMarkup(<Series title="Series" currentPart={1} posts={[1, '2']} />)).toBe(
      '',
    )
    const last = renderToStaticMarkup(
      <Series
        title="Series"
        currentPart={3}
        posts={[posts[0], posts[1], 9]}
        positionLabel="{current}/{total}"
        previousLabel="Anterior"
      />,
    )
    expect(last.match(/3\/3/g)).toHaveLength(1)
    expect(last).toContain('Anterior')
    expect(last).not.toContain('rel="next"')
  })

  it('renders ordered, escaped instructions and a native disclosure, including before hydration', async () => {
    const Steps = await loadBlock('Steps')
    const Toggle = await loadBlock('Toggle')
    const list = renderToStaticMarkup(
      <Steps
        id="intro"
        className="intro"
        steps={[
          { title: 'Save', body: 'Type <name>' },
          { title: 'Check', body: 'Preview' },
        ]}
      />,
    )
    expect(list).toContain('id="block-intro"')
    expect(list).toContain('<ol')
    expect(list.match(/<li\b/g)).toHaveLength(2)
    expect(list.indexOf('Save')).toBeLessThan(list.indexOf('Check'))
    expect(list).toContain('Type &lt;name&gt;')
    expect(renderToStaticMarkup(<Steps steps={[]} />)).toBe('')
    const disclosure = <Toggle summary="Details" body="More" initiallyOpen />
    expect(renderToStaticMarkup(disclosure)).toContain('open=""')
    await render(disclosure)
    host.querySelector('summary')?.click()
    expect(host.querySelector('details')?.open).toBe(false)
    expect(renderToStaticMarkup(<Toggle summary="Only a title" />)).toBe('')
  })
})
