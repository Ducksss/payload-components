import { ArrowDownRight } from 'lucide-react'
import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'
import type { TemplatePage } from '@/lib/templates/types'
import type { TemplateShellProps } from '../shells'
import { anton } from '../shared/anton'
import { LessonFinder } from './LessonFinder'
import './theme.css'

function Sunfish() {
  return (
    <svg
      aria-hidden="true"
      className="sf-logo"
      viewBox="0 0 179 66"
      fill="none"
      stroke="currentColor"
      strokeWidth="5.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="rotate(-5 90 32)">
        <path d="M37 20C46 2 10 9 13 21C15 29 39 26 33 39C27 52 -3 43 9 33M46 25C39 49 47 47 58 25C50 49 61 44 70 24L65 42C73 25 84 15 80 30C73 54 88 33 94 24C109 3 99 1 94 20L89 46C83 66 74 48 89 42L112 25C99 54 120 40 126 23M86 26L108 22M132 22C125 20 118 25 126 31C139 40 119 48 119 39M139 41L147 14C153 -2 159 12 144 27L139 41C146 24 159 15 154 31C148 46 158 46 170 30" />
        <path d="M113 15L115 13M19 57Q54 46 75 51M97 50Q140 45 164 53" strokeWidth="4.5" />
      </g>
    </svg>
  )
}

function Sunshine() {
  return (
    <svg
      aria-hidden="true"
      className="sf-sun"
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="4"
    >
      <path
        fill="var(--sf-sun)"
        stroke="var(--sf-sun)"
        strokeLinejoin="round"
        d="M80 2 90 28 109 9 110 37 136 23 126 51 154 50 132 70 158 80 131 90 151 111 123 110 134 137 108 123 107 153 89 132 77 158 69 131 47 150 49 122 24 135 35 109 6 108 28 90 2 77 29 69 9 47 37 50 26 22 51 37 54 8 70 28Z"
      />
      <g transform="rotate(12 80 80)">
        <path d="M60 59q-3 5 -2 12M90 58q-3 3 -2 12M73 66q-14 24 1 20M51 90q16 32 52 -5M98 81l10 8M48 95l6 -8" />
      </g>
    </svg>
  )
}

// The block demos are decorative. Keep the editable copy available to readers.
function ClassNotes({ page }: { page: TemplatePage }) {
  return (
    <article className="sr-only">
      {page.sections.map(
        ({ id, content }) =>
          'paragraphs' in content && (
            <section key={id}>
              <h2>{content.title}</h2>
              <p>{content.eyebrow}</p>
              {content.paragraphs.map(({ text }) => (
                <p key={text}>{text}</p>
              ))}
              {content.rows?.map(({ title, description }) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              ))}
              {content.quote && (
                <blockquote>
                  {content.quote} <cite>{content.citation}</cite>
                </blockquote>
              )}
            </section>
          ),
      )}
    </article>
  )
}

export function SurfSchoolShell({ activePath, children, template }: TemplateShellProps) {
  const { slug, navigation, pages } = template
  const page = pages.find(({ path }) => path === activePath)
  const links = navigation.map(({ path, label }) => (
    <Link
      key={path}
      href={templatePreviewHref(slug, path)}
      aria-current={path === activePath ? 'page' : undefined}
    >
      {label}
    </Link>
  ))
  return (
    <div
      className={anton.variable}
      data-template-theme="surf-school"
      data-surf-page={activePath || 'home'}
    >
      <header>
        <Link href={templatePreviewHref(slug)} aria-label="Sunfish home">
          <Sunfish />
        </Link>
        <nav aria-label="Sunfish pages">{links}</nav>
        <a href="#lesson-finder" className="sf-action">
          Find my lesson
          <ArrowDownRight size={21} aria-hidden />
        </a>
      </header>
      <main>
        {children}
        {page && <ClassNotes page={page} />}
        <Sunshine />
        <LessonFinder slug={slug} />
      </main>
      <footer>
        <Link href={templatePreviewHref(slug)} aria-label="Sunfish home">
          <Sunfish />
        </Link>
        <nav aria-label="Sunfish directory">{links}</nav>
        <small>
          Sunfish Surf School is fictional. The class planner shows sample sessions only.
        </small>
      </footer>
    </div>
  )
}
