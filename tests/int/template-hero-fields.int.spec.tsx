import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

// Exercise shipped code in the test target only. CMSLink and Media are
// provided by a website starter and have no implementation on the docs site.
vi.mock('@/components/Link', () => ({ CMSLink: () => <span>Call to action</span> }))
vi.mock('@/components/Media', () => ({
  Media: ({ resource }: { resource: { url: string } }) => <span data-poster={resource.url} />,
}))

async function loadHero(name: string) {
  const { [name]: config } = await import(
    `../../payload-components/source/blocks/${name}/config.ts`
  )
  const { [name + 'Block']: Block } = await import(
    `../../payload-components/source/blocks/${name}/Component.tsx`
  )
  return {
    field: (name: string) =>
      config.fields.find((candidate: { name: string }) => candidate.name === name),
    render: (data: Record<string, unknown>) =>
      renderToStaticMarkup(<Block title="Introduction" description="A short story" {...data} />),
  }
}

describe('hero content in page drafts', () => {
  it('allows an introduction without inventing a link, keeping required CTAs on other variants', async () => {
    for (const name of ['HeroBasic', 'HeroVideo']) {
      const { field, render } = await loadHero(name)
      expect(field('links')).toMatchObject({ minRows: 0, maxRows: 2 })
      expect(render({ links: [] })).not.toContain('Call to action')
      expect(render({ links: [{ link: {} }] })).toContain('Call to action')
    }
    const { field } = await loadHero('HeroAurora')
    expect(field('links')).toMatchObject({ minRows: 1, maxRows: 2 })
  })

  it('renders a poster until an actual video is supplied', async () => {
    const { field, render } = await loadHero('HeroVideo')
    expect(field('poster').required).toBe(true)
    expect(field('video').required).toBeFalsy()
    const poster = { url: '/cover.jpg', mimeType: 'image/jpeg' }
    for (const video of [undefined, null, 1, poster]) {
      const markup = render({ poster, video })
      expect(markup).toContain('data-poster="/cover.jpg"')
      expect(markup).not.toContain('<video')
    }
    const markup = render({ poster, video: { url: '/clip.mp4', mimeType: 'video/mp4' } })
    expect(markup).toContain('<video')
    expect(markup).toContain('src="/clip.mp4"')
    expect(markup).toContain('poster="/cover.jpg"')
  })

  it('renders all four metrics and all twelve labels in the accessible marquee list', async () => {
    const aurora = await loadHero('HeroAurora')
    const kinetic = await loadHero('HeroKinetic')
    expect(aurora.field('metrics').maxRows).toBe(4)
    expect(kinetic.field('marqueeItems').maxRows).toBe(12)
    const metrics = Array.from({ length: 4 }, (_, i) => ({
      value: String(i),
      label: 'Metric ' + i,
    }))
    const marqueeItems = Array.from({ length: 12 }, (_, i) => ({ label: 'Tour stop ' + i }))
    const ticker = aurora.render({ metrics })
    expect(ticker.match(/<dt\b/g)).toHaveLength(4)
    const marquee = kinetic.render({ marqueeItems })
    expect(marquee.match(/<li\b/g)).toHaveLength(12)
    expect(marquee).toContain('Tour stop 11</li>')
  })
})
