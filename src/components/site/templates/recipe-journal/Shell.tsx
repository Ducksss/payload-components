import localFont from 'next/font/local'
import Image from 'next/image'

import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'

import type { TemplateShellProps } from '../shells'
import { ShoppingList } from './ShoppingList'
import './theme.css'

const dmSerifDisplay = localFont({
  src: [
    { path: './dm-serif-normal.woff2', weight: '400', style: 'normal' },
    { path: './dm-serif-italic.woff2', weight: '400', style: 'italic' },
  ],
  display: 'swap',
  preload: false,
  variable: '--font-saucy',
})

function Tomato() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 114 102"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="3.5"
      fill="none"
    >
      <path d="M53 29C28 6 2 30 5 59C8 89 30 94 48 91C76 110 111 84 108 52C105 25 82 8 53 29Z" />
      <path d="M34 22C8 39 11 85 41 90M50 32C32 46 29 88 58 95M65 32C89 45 83 86 68 95M81 26C112 47 95 85 83 88" />
      <path
        d="M55 26Q42 12 26 12L45 26Q31 28 24 39L51 32L48 51L62 33L86 40L69 28L89 16Q68 16 61 23L66 4L58 5Z"
        fill="currentColor"
      />
      <path d="m10 56 1 5m12 6 4 9m14 1 4 6m28-29 1 7m15 3 2-11m10 3v3" strokeWidth="2.4" />
    </svg>
  )
}

function Stamp() {
  return (
    <div className="saucy-stamp" aria-hidden="true">
      <svg viewBox="0 0 160 160" fill="currentColor">
        <defs>
          <path id="saucy-label" d="M24 80a56 56 0 1 1 112 0a56 56 0 1 1-112 0" />
        </defs>
        <text>
          <textPath href="#saucy-label" textLength="351">
            RIPE &amp; READY ✳ RIPE &amp; READY ✳{' '}
          </textPath>
        </text>
      </svg>
      <Tomato />
    </div>
  )
}

const stories = [
  { path: 'pasta', image: 'fork', title: 'Burst tomato spaghetti', time: '25 min' },
  { path: 'salad', image: 'bowl', title: 'Salted tomato salad', time: '15 min' },
  { path: 'toast', image: 'sourdough', title: 'Tomato toast', time: '12 min' },
]
const covers: Record<string, string> = {
  '': 'cover',
  pasta: 'spaghetti',
  salad: 'salad',
  toast: 'toast',
  notes: 'market',
}

export function RecipeJournalShell({ activePath, children, template }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const page = template.pages.find((p) => p.path === activePath)
  const stats = page?.sections.find((s) => s.componentSlug === 'content-stats')
  const items = stats?.componentSlug === 'content-stats' ? stats.content.stats : undefined
  const method = page?.sections.find((s) => s.componentSlug === 'feature-steps')
  const links = template.navigation.map(({ label, path }) => (
    <Link key={path} href={href(path)} aria-current={path === activePath ? 'page' : undefined}>
      {label}
    </Link>
  ))
  const image = (name: string, eager = false) => {
    const asset = template.assets.find((img) => img.path.endsWith('/' + name + '.webp'))
    return asset ? (
      <Image
        unoptimized
        loading={eager ? 'eager' : 'lazy'}
        src={asset.path}
        alt={asset.alt}
        width={asset.width}
        height={asset.height}
      />
    ) : null
  }
  return (
    <div
      data-template-theme="recipe-journal"
      data-saucy-page={activePath || 'home'}
      className={dmSerifDisplay.variable}
    >
      <header className="saucy-header">
        <Link href={href('')} aria-label="Saucy home" className="saucy-brand">
          <Tomato />
          Saucy
        </Link>
        <span>
          A seasonal
          <br />
          recipe journal
        </span>
        <nav aria-label="Saucy">{links}</nav>
      </header>
      <main className="saucy-main">
        {children}
        <div className="saucy-photo">
          {image(covers[activePath], true)}
          {!activePath && <Stamp />}
        </div>
        <div className="saucy-actions">
          {items ? (
            <a href="#shopping-list">
              Get cooking <span aria-hidden="true">↓</span>
            </a>
          ) : (
            <Link href={href('pasta')}>
              {activePath ? 'Make the spaghetti' : 'Cook the cover'}{' '}
              <span aria-hidden="true">↗</span>
            </Link>
          )}
          {!activePath && <a href="#recipes">All recipes</a>}
        </div>
        {!activePath && (
          <section className="saucy-index" id="recipes" aria-labelledby="saucy-index-title">
            <h2 id="saucy-index-title">In this issue</h2>
            <ol>
              {stories.map(({ image: name, path, title, time }, index) => (
                <li key={path}>
                  <Link href={href(path)}>
                    {image(name)}
                    <small>
                      0{index + 1} &nbsp; / &nbsp; {time}
                    </small>
                    <h3>
                      {title} <span aria-hidden="true">↗</span>
                    </h3>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}
        {items && <ShoppingList key={activePath} items={items} />}
        {method?.componentSlug === 'feature-steps' && (
          <section className="sr-only">
            <h2>{method.content.title}</h2>
            <ol>
              {method.content.items.map(({ title, description }) => (
                <li key={title}>
                  {title}. {description}
                </li>
              ))}
            </ol>
          </section>
        )}
      </main>
      <footer className="saucy-footer">
        <Link href={href('')} className="saucy-brand" aria-label="Saucy home">
          <Tomato />
          Saucy
        </Link>
        <nav aria-label="Saucy footer">{links}</nav>
        <p>Saucy is a fictional food journal. This preview uses open-source Payload blocks.</p>
      </footer>
    </div>
  )
}
