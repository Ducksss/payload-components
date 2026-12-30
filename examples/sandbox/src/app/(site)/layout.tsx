import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Relay · A Payload Components sandbox',
  description:
    'Edit a private copy of Relay in Payload CMS. Try blocks, preview changes and publish pages for 30 minutes.',
  robots: { index: false, follow: false },
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable + ' ' + GeistMono.variable}>
      <body>{children}</body>
    </html>
  )
}
