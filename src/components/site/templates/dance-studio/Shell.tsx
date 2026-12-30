import Link from '@/i18n/Link'
import { danceClasses } from '@/lib/templates/dance-studio'
import { templatePreviewHref } from '@/lib/templates/registry'

import type { TemplateShellProps } from '../shells'
import { anton } from '../shared/anton'
import { ClassFinder } from './ClassFinder'

import './theme.css'

function Mark() {
  return (
    <svg viewBox="0 0 68 48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4">
      {[0, 12, 24].map((offset) => (
        <ellipse
          key={offset}
          cx={22 + offset}
          cy="24"
          rx="12"
          ry="25"
          transform={'rotate(37 ' + (22 + offset) + ' 24)'}
        />
      ))}
    </svg>
  )
}

function Poster() {
  return (
    <section className="fs-poster" aria-label="Floor Shift dance studio">
      <div
        className="fs-print"
        role="img"
        aria-label="A dancer curls into a leap in front of a rising sun"
      >
        <div className="fs-sun" />
        <div className="fs-flight" />
      </div>
      <div className="fs-caption">
        <p>
          Contemporary dance <br />
          for adults in Eastbank
        </p>
        <h2>
          Floor
          <br />
          Shift
        </h2>
        <a href="#finder">
          Find a class <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  )
}

/** A class URL is shareable, works without scripts and keeps the programme
 * and the selected class on the same set of records. */
function ClassGuide({ visitHref }: { visitHref: string }) {
  return (
    <section className="fs-guide" aria-label="Class guide">
      <h2>Class guide</h2>
      <nav aria-label="Jump to class">
        {danceClasses.map((c) => (
          <a key={c.id} href={'#' + c.id}>
            {c.name}
            <span aria-hidden="true"> ↘</span>
          </a>
        ))}
      </nav>
      {danceClasses.map((c) => (
        <article key={c.id} id={c.id} tabIndex={-1} aria-label={c.name}>
          <div>
            <p>
              {c.day} · {c.time} · {c.level}
            </p>
            <h3>{c.name}</h3>
            <p>
              {c.teacher} · Room {c.room}
            </p>
          </div>
          <div>
            <p>{c.description}</p>
            <p>{c.bring}</p>
            <Link href={visitHref}>
              Plan a visit <span aria-hidden="true">→</span>
            </Link>
          </div>
        </article>
      ))}
    </section>
  )
}

export function DanceStudioShell({ activePath, children, template }: TemplateShellProps) {
  const href = (path: string) => templatePreviewHref(template.slug, path)
  const nav = template.navigation.map(({ label, path }) => (
    <Link key={path} href={href(path)} aria-current={activePath === path ? 'page' : undefined}>
      {label}
    </Link>
  ))
  return (
    <div className={anton.variable} data-template-theme="dance-studio">
      <header className="fs-header">
        <Link className="fs-brand" href={href('')} aria-label="Floor Shift home">
          <Mark />
          Floor Shift
        </Link>
        <nav aria-label="Floor Shift">{nav}</nav>
      </header>
      <main>
        {activePath === '' && <Poster />}
        {(activePath === '' || activePath === 'timetable') && (
          <ClassFinder guideHref={href('classes')} />
        )}
        {activePath === 'classes' && <ClassGuide visitHref={href('visit')} />}
        {children}
      </main>
      <footer className="fs-footer">
        <div className="fs-pair">
          <div className="fs-brand">
            <Mark />
            Floor Shift
          </div>
          <nav aria-label="Studio pages">{nav}</nav>
        </div>
        <div className="fs-pair">
          <address>
            6 Foundry Yard, Eastbank
            <br />
            desk@floorshift.example
          </address>
          <p>
            Floor Shift is a fictional dance studio. Classes are illustrative and cannot be booked
            here.
          </p>
        </div>
      </footer>
    </div>
  )
}
