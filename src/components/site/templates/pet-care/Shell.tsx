import localFont from 'next/font/local'
import Image from 'next/image'

import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'

import type { TemplateShellProps } from '../shells'
import { DayPlanner } from './DayPlanner'
import { SnoutNavigation } from './SnoutNavigation'

import './theme.css'

const fredoka = localFont({
  src: './fredoka-latin.woff2',
  variable: '--font-snout',
  weight: '300 700',
  preload: false,
  display: 'swap',
})

function Hound() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 85 74"
      height="65"
      width="75"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <path d="M16 31C10 4 52 -7 60 23Q85 17 81 36Q79 52 56 55C57 69 24 70 17 52Z" fill="#fffaf0" />
      <path d="M23 9Q11 7 4 34C-1 61 27 57 29 29Q32 10 23 9Z" fill="currentColor" />
      <path d="M61 55Q64 74 52 71C46 69 46 58 46 56" fill="#ff8da9" />
      <path d="M43 50Q45 61 64 52M54 58l1 5" />
      <path d="M76 20C63 20 66 35 74 35C85 32 85 19 76 20Z" fill="currentColor" />
      <path d="M38 29q3-7 7-1M51 25q2-6 5-1" />
      <path d="M59 37h.2M54 42h.2M65 41h.2" />
    </svg>
  )
}

function Stickers({ name }: { name: string }) {
  return (
    <>
      <svg
        className="snout-heart"
        aria-hidden="true"
        viewBox="0 0 105 104"
        fill="#ff90b3"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M51 95C39 78 4 55 8 26C11 7 34 3 52 35C52 2 85 -6 94 19C104 46 71 78 51 95Z" />
        <path d="M19 29q1-10 9-7" fill="none" />
      </svg>
      <svg
        aria-hidden="true"
        className="snout-noise"
        viewBox="0 0 110 102"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
      >
        <path d="M39 56 5 32M55 35 45 7M34 76 9 80" />
      </svg>
      <div aria-hidden="true" className="snout-tag">
        <svg
          viewBox="0 0 180 96"
          fill="#d9c6ff"
          stroke="currentColor"
          strokeWidth="3.3"
          strokeLinejoin="round"
        >
          <path d="M45 19C19 -14 -15 14 12 47C-12 79 18 106 46 77H134C162 106 192 79 168 47C195 14 161 -14 135 19Z" />
        </svg>
        <span>{name}</span>
      </div>
    </>
  )
}

const pages: Record<string, { name: string; photo: string; next: string; label: string }> = {
  '': { name: 'Noodle', photo: 'noodle', next: '', label: 'Plan a day' },
  daycare: { name: 'Marmalade', photo: 'marmalade', next: '', label: 'Plan a day' },
  grooming: { name: 'Teddy', photo: 'teddy', next: 'find-us', label: 'Find the studio' },
  'first-visit': { name: 'Pepper', photo: 'pepper', next: 'find-us', label: 'Find the yard' },
  'find-us': { name: 'Mustard', photo: 'mustard', next: 'first-visit', label: 'Your first visit' },
}

export function PetCareShell({ activePath, children, template }: TemplateShellProps) {
  const home = templatePreviewHref(template.slug)
  const links = template.navigation.map(({ label, path }) => ({
    label,
    href: templatePreviewHref(template.slug, path),
    active: path === activePath,
  }))
  const { name, photo, next, label } = pages[activePath]
  const portrait = template.assets.find((asset) => asset.path.endsWith('/' + photo + '.webp'))
  return (
    <div
      data-template-theme="pet-care"
      data-snout-page={activePath || 'home'}
      className={fredoka.variable}
    >
      <header className="snout-header">
        <Link className="snout-logo" href={home} aria-label="Snout! home">
          <Hound />
          Snout!
        </Link>
        <SnoutNavigation links={links} key={activePath} />
      </header>
      <main className="snout-main">
        {children}
        <div className="snout-actions">
          <Link
            className="snout-primary"
            href={next ? templatePreviewHref(template.slug, next) : home + '#day-plan'}
          >
            {label}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="22"
              height="22"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              fill="none"
            >
              <path d={activePath ? 'M3 12h18m-8-8 8 8-8 8' : 'M12 3v18m-8-8 8 8 8-8'} />
            </svg>
          </Link>
          <Link
            className="snout-secondary"
            href={templatePreviewHref(
              template.slug,
              activePath === 'first-visit' || activePath === 'find-us' ? 'daycare' : 'first-visit',
            )}
          >
            {activePath === 'first-visit' || activePath === 'find-us'
              ? 'Explore daycare'
              : 'Your first visit'}
          </Link>
        </div>
        {portrait && (
          <div className="snout-portrait">
            <Image
              unoptimized
              loading="eager"
              src={portrait.path}
              alt={portrait.alt}
              width={portrait.width}
              height={portrait.height}
            />
            <Stickers name={name} />
          </div>
        )}
        {!activePath && <DayPlanner />}
      </main>
      <footer className="snout-footer">
        <div>
          <Link className="snout-logo" href={home} aria-label="Snout! home">
            <Hound />
            Snout!
          </Link>
          <address>
            8 Pickle Lane, Bristol
            <br />
            hello@snout.example
          </address>
          <p>
            Monday to Friday
            <br />
            08.00 – 18.00
          </p>
          <nav aria-label="Snout! footer">
            {links.map(({ active, label, href }) => (
              <Link key={href} href={href} aria-current={active ? 'page' : undefined}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <p>
          Snout! is a fictional dog daycare and grooming studio. This preview uses open-source
          Payload blocks.
        </p>
      </footer>
    </div>
  )
}
