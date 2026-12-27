import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

// The generated Payload interfaces exist only in the consuming project's TS program.
const renderer = async (name: string) => {
  const block = await import(`../../payload-components/source/blocks/${name}/Component.tsx`)
  return block[`${name}Block`] as React.ComponentType<Record<string, unknown>>
}
const Gallery = await renderer('ImageGallery')
const Comparison = await renderer('BeforeAfter')
const Download = await renderer('FileDownload')
const Audio = await renderer('AudioPlayer')

const photo = { mimeType: 'image/jpeg', url: '/media/press.jpg', alt: 'Printing press' }
const paper = { ...photo, url: '/media/paper.jpg', alt: 'First proof' }
const file = {
  filename: 'proof.pdf',
  filesize: 1536,
  mimeType: 'application/pdf',
  url: '/files/42',
}
const audio = { mimeType: 'audio/mpeg', url: '/media/interview.mp3' }

describe('article media', () => {
  it('asks for just the selected audio source and validates direct URLs in the editor', async () => {
    const configPath = '../../payload-components/source/blocks/AudioPlayer/config.ts'
    const { AudioPlayer } = await import(configPath)
    const fields = Object.fromEntries(
      AudioPlayer.fields.map((field: { name: string }) => [field.name, field]),
    )
    expect(fields.source.defaultValue).toBe('upload')
    for (const source of ['upload', 'url']) {
      expect(fields.audio.admin.condition({}, { source })).toBe(source === 'upload')
      expect(fields.url.admin.condition({}, { source })).toBe(source === 'url')
    }
    expect(fields.audio.filterOptions).toEqual({ mimeType: { contains: 'audio/' } })
    expect(fields.url.validate('/interview.mp3')).toBe(true)
    expect(fields.url.validate('https://audio.example.org/file')).toBe(true)
    expect(fields.url.validate('http://localhost:3000/interview.mp3')).toMatch(/HTTPS/)
    expect(fields.url.validate('javascript:alert(1)')).toEqual(expect.any(String))
    expect(fields.url.validate('')).toEqual(expect.any(String))
  })

  it.each(['localhost:3000', '127.0.0.1:3100', '[::1]:3000'])(
    'accepts Payload uploads from http://%s without allowing authored HTTP URLs',
    (host) => {
      const base = `http://${host}/api/media/file`
      const url = `${base}/interview.mp3?sig=abc%2B123%3D`
      const image = { ...photo, url: `${base}/press.jpg` }
      expect(renderToStaticMarkup(<Audio source="upload" audio={{ ...audio, url }} />)).toContain(
        `src="${url}"`,
      )
      expect(renderToStaticMarkup(<Audio source="url" url={url} audio={audio} />)).toBe('')
      expect(
        renderToStaticMarkup(<Download file={{ ...file, url: `${base}/proof.pdf` }} />),
      ).toContain(`href="${base}/proof.pdf"`)
      expect(renderToStaticMarkup(<Gallery images={[{ image }]} />)).toContain(`src="${image.url}"`)
      expect(renderToStaticMarkup(<Comparison before={image} after={paper} />)).toContain(
        `src="${image.url}"`,
      )
    },
  )

  it('keeps captions and button names with their populated images, skipping invalid rows', () => {
    const html = renderToStaticMarkup(
      <Gallery
        id="gallery"
        className="col-start-2"
        title="The print run"
        images={[
          { image: photo, caption: 'Before dawn' },
          { image: 42, caption: 'Unresolved' },
          { image: audio, caption: 'Wrong type' },
          { image: paper, caption: 'Ink & paper' },
        ]}
      />,
    )
    expect(html).toContain('id="block-gallery"')
    expect(html).toContain('col-start-2')
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(2)
    expect(html).toContain('aria-label="Open image 2 of 2: First proof"')
    expect(html).toContain('alt="Printing press"')
    expect(html).toContain('Before dawn')
    expect(html).toContain('Ink &amp; paper')
    expect(html).not.toMatch(/Unresolved|Wrong type/)
    expect(html).toContain('<dialog')
  })

  it('exposes a labeled native range at the midpoint with both image descriptions', () => {
    const html = renderToStaticMarkup(
      <Comparison
        before={photo}
        after={paper}
        beforeLabel="Plate"
        afterLabel="Proof"
        caption="Day one"
      />,
    )
    expect(html).toContain('type="range"')
    expect(html).toContain('value="50"')
    expect(html).toContain('aria-valuetext="50% Plate, 50% Proof"')
    expect(html).toContain('alt="Plate: Printing press"')
    expect(html).toContain('alt="Proof: First proof"')
    expect(html).toContain('Day one')
  })

  it('uses the real upload metadata even when the URL is opaque', () => {
    const html = renderToStaticMarkup(<Download file={file} title="Review copy" />)
    expect(html).toContain('href="/files/42"')
    expect(html).toContain('download="proof.pdf"')
    expect(html).toContain('>proof.pdf<')
    expect(html).toContain('1.5 KiB')
    expect(html).toContain('1536 bytes')
    expect(html).toContain('Review copy')
    expect(renderToStaticMarkup(<Download file={{ ...file, filesize: 0 }} />)).toContain('0 B')
    expect(renderToStaticMarkup(<Download file={{ ...file, filesize: null }} />)).not.toMatch(
      /bytes|NaN|0 B/,
    )
  })

  it('plays only the selected source, with a text transcript and no autoplay', () => {
    const html = renderToStaticMarkup(
      <Audio
        source="upload"
        audio={audio}
        url="/stale.mp3"
        title="Interview"
        transcript={'<Mira>\nHello'}
      />,
    )
    expect(html).toContain('<audio')
    expect(html).toContain('controls=""')
    expect(html).toContain('src="/media/interview.mp3"')
    expect(html).toContain('aria-label="Interview"')
    expect(html).toContain('<details')
    expect(html).toContain('&lt;Mira&gt;\nHello')
    expect(html).not.toMatch(/autoplay|stale/i)
    for (const url of ['/local.mp3', 'https://cdn.example.org/episode.mp3?sig=abc']) {
      const direct = renderToStaticMarkup(<Audio source="url" audio={audio} url={url} />)
      expect(direct).toContain(`src="${url}"`)
      expect(direct).not.toMatch(/interview|<details/)
    }
  })

  it('omits unresolved media, incomplete comparisons, and mismatched MIME types', () => {
    for (const media of [null, 9, 'media-id', {}]) {
      expect(renderToStaticMarkup(<Gallery images={[{ image: media }]} />)).toBe('')
      expect(renderToStaticMarkup(<Comparison before={photo} after={media} />)).toBe('')
      expect(renderToStaticMarkup(<Download file={media} />)).toBe('')
      expect(renderToStaticMarkup(<Audio source="upload" audio={media} url="/stale.mp3" />)).toBe(
        '',
      )
    }
    expect(renderToStaticMarkup(<Audio source="upload" audio={photo} />)).toBe('')
    expect(renderToStaticMarkup(<Comparison before={file} after={paper} />)).toBe('')
  })

  it.each([
    'javascript:alert(1)',
    'data:text/html,example',
    'http://example.org/file',
    'http://localhost.example.org:3000/file',
    'http://127.0.0.1.example.org/file',
    'http://192.168.1.2:3000/file',
    'http://[::2]:3000/file',
    'http://localhost:3000@example.org/file',
    'http://user:password@localhost:3000/file',
    'http://@127.0.0.1/file',
    'http://local\thost:3000/file',
    'http://localhost:3000/file\n',
    'http://localhost:3000\\example.org/file',
    '//localhost:3000/file',
    'https://user:password@example.org/file',
    '//example.org/file',
    '/\\example.org/file',
    '/\n/example.org/file',
    '/x/..//example.org/file',
    'not a URL',
  ])('does not expose unsafe media URLs: %j', (url) => {
    expect(renderToStaticMarkup(<Audio source="url" url={url} />)).toBe('')
    expect(renderToStaticMarkup(<Audio source="upload" audio={{ ...audio, url }} />)).toBe('')
    expect(renderToStaticMarkup(<Download file={{ ...file, url }} />)).toBe('')
    expect(renderToStaticMarkup(<Gallery images={[{ image: { ...photo, url } }]} />)).toBe('')
    expect(renderToStaticMarkup(<Comparison before={{ ...photo, url }} after={paper} />)).toBe('')
  })

  it.each(['\nhttps://example.org/file', '/file\r', 'https://@example.org/file'])(
    'rejects invalid uploads before URL normalization: %j',
    (url) => {
      expect(renderToStaticMarkup(<Download file={{ ...file, url }} />)).toBe('')
    },
  )
})
