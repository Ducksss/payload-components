import { heroHeadlineAccent, heroHeadlinePrimary, siteShareImage } from '@/lib/site'
import { blockPicture, ShareBrand, ShareCard, shareCardResponse } from '@/lib/share-card'

/* ImageResponse rasterizes raw image elements server-side; next/image is a
   browser component and cannot participate in Satori's render tree. */
/* eslint-disable @next/next/no-img-element */

export const alt = siteShareImage.alt
export const contentType = siteShareImage.type
export const size = { height: siteShareImage.height, width: siteShareImage.width }

/* The pictures editors see in Payload's Blocks Drawer. The outer two run off the
   sides, so the three most recognizable blocks sit in the middle. */
const PICTURES = ['faq-accordion', 'hero-split', 'pricing-split', 'contact-form-basic', 'team-grid']

/* The site-wide picture, static at build time: the landing's closing panel at
   share size, with the headline set large enough for a feed thumbnail. */
export default function OpenGraphImage() {
  return shareCardResponse(
    <ShareCard align="center">
      <ShareBrand />

      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          flexDirection: 'column',
          fontSize: 112,
          letterSpacing: -4,
          lineHeight: 1.03,
          marginTop: 36,
        }}
      >
        <div style={{ display: 'flex' }}>{heroHeadlinePrimary}</div>
        <div style={{ display: 'flex' }}>{heroHeadlineAccent}</div>
      </div>

      <div style={{ display: 'flex', gap: 22, marginTop: 58 }}>
        {PICTURES.map((slug, index) => (
          <img
            alt=""
            height={224}
            key={slug}
            src={blockPicture(slug)}
            style={{ borderRadius: 14, flexShrink: 0, marginTop: index % 2 === 0 ? 44 : 0 }}
            width={336}
          />
        ))}
      </div>
    </ShareCard>,
  )
}
