import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import type { ReactElement, ReactNode } from 'react'

import { ImageResponse } from 'next/og'

/* ImageResponse rasterizes raw image elements server-side; next/image is a
   browser component and cannot participate in Satori's render tree. */
/* eslint-disable @next/next/no-img-element */

/* The look every share picture has in common: the landing's closing panel
 * (landing.css), white type on --lp-deep. The site-wide picture is
 * src/app/opengraph-image.tsx; docs, blog and template pages use the two
 * layouts below.
 *
 * Fonts, mark and block pictures are read from disk, never fetched, so a card
 * draws the same way in every build. Every character a card sets must exist in
 * the vendored Host Grotesk (src/app/_fonts/README.md).
 *
 * Each read spells out its folder. The build ships whatever a path could match
 * with every route that draws a card, so a shared helper taking any path would
 * ship the whole repository. */
const svgDataUri = (svg: Buffer) => `data:image/svg+xml;base64,${svg.toString('base64')}`

const DEEP = '#00573a' // --lp-deep
const WHITE = '#ffffff'
const PALE = '#bfe0d1' // .lp-close-text

const EDGE = 64

export const shareCardSize = { height: 630, width: 1200 }

const fonts = [
  {
    data: readFileSync(join(process.cwd(), 'src/app/_fonts/HostGrotesk-Medium.ttf')),
    name: 'Host Grotesk',
    style: 'normal' as const,
    weight: 500 as const,
  },
  {
    data: readFileSync(join(process.cwd(), 'src/app/_fonts/HostGrotesk-SemiBold.ttf')),
    name: 'Host Grotesk',
    style: 'normal' as const,
    weight: 600 as const,
  },
]

const mark = svgDataUri(readFileSync(join(process.cwd(), 'public/favicon.svg')))

/** A block's picture from Payload's Blocks Drawer. */
export const blockPicture = (slug: string) =>
  svgDataUri(readFileSync(join(process.cwd(), 'public/block-pictures', `${slug}.svg`)))

export const shareCardResponse = (card: ReactElement) =>
  new ImageResponse(card, { ...shareCardSize, fonts })

export function ShareCard({
  align = 'stretch',
  children,
}: {
  align?: 'center' | 'stretch'
  children: ReactNode
}) {
  return (
    <div
      style={{
        alignItems: align,
        backgroundColor: DEEP,
        color: WHITE,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Host Grotesk',
        fontWeight: 600,
        height: '100%',
        overflow: 'hidden',
        padding: `52px ${EDGE}px 0`,
        position: 'relative',
        width: '100%',
      }}
    >
      {children}
    </div>
  )
}

export function ShareBrand() {
  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: 14 }}>
      <img alt="" height={48} src={mark} width={48} />
      <div style={{ display: 'flex', fontSize: 32, letterSpacing: -0.4 }}>Payload Components</div>
    </div>
  )
}

/* Titles run from "CLI reference" to 66-character post names. Stepping the size
   keeps the longest to three lines. Nothing here clamps lines: Satori cuts
   balanced text at the wrong width, dropping words that would have fit. */
const titleSize = (title: string) =>
  title.length <= 18 ? 112 : title.length <= 44 && !hasCommand(title) ? 92 : 76

/* "Meet `payload-components doctor`": set small enough, and unbalanced, so the
   command does not break at its hyphen. */
const hasCommand = (title: string) => title.includes('`')

const titleStyle = (size: number) => ({
  display: 'flex',
  fontSize: size,
  letterSpacing: size * -0.036,
  lineHeight: 1.05,
  textWrap: 'balance' as const,
})

/** A page known by its words: a title and one short description. */
export function TextShareCard({
  description,
  label,
  title,
}: {
  description?: string
  label: string
  title: string
}) {
  return (
    <ShareCard>
      <div style={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
        <ShareBrand />
        <div style={{ color: PALE, display: 'flex', fontSize: 28, fontWeight: 500 }}>{label}</div>
      </div>
      <div
        style={{
          bottom: 58,
          display: 'flex',
          flexDirection: 'column',
          left: EDGE,
          position: 'absolute',
          width: shareCardSize.width - EDGE * 2,
        }}
      >
        <div
          style={{
            ...titleStyle(titleSize(title)),
            textWrap: hasCommand(title) ? 'wrap' : 'balance',
          }}
        >
          {title.replaceAll('`', '')}
        </div>
        {description ? (
          <div
            style={{
              color: PALE,
              display: 'flex',
              fontSize: 30,
              fontWeight: 500,
              lineHeight: 1.4,
              marginTop: 26,
              maxWidth: 940,
              textWrap: 'balance',
            }}
          >
            {description}
          </div>
        ) : null}
      </div>
    </ShareCard>
  )
}

/** A block: its name beside its picture, which runs off the right edge by
 * no more than its own empty margin. */
export function BlockShareCard({
  label = 'Payload CMS block',
  slug,
  title,
}: {
  label?: string
  slug: string
  title: string
}) {
  return (
    <ShareCard>
      <ShareBrand />
      <img
        alt=""
        height={432}
        src={blockPicture(slug)}
        style={{ borderRadius: 18, left: 578, position: 'absolute', top: 140 }}
        width={648}
      />
      <div
        style={{
          bottom: 58,
          display: 'flex',
          flexDirection: 'column',
          left: EDGE,
          position: 'absolute',
          width: 480,
        }}
      >
        <div style={titleStyle(84)}>{title}</div>
        <div style={{ color: PALE, display: 'flex', fontSize: 30, fontWeight: 500, marginTop: 22 }}>
          {label}
        </div>
      </div>
    </ShareCard>
  )
}
