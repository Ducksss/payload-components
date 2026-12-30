'use client'

import { useId, useRef } from 'react'
import { useLocale } from 'next-intl'

import { localizeHref, normalizeSiteLocale } from '@/i18n/config'
import { danceClasses, danceDays, danceLevels } from '@/lib/templates/dance-studio'

import { usePreviewRadioGroup } from '../shared/usePreviewControls'

export function ClassFinder({ guideHref }: { guideHref: string }) {
  const [day, setDay, readDay] = usePreviewRadioGroup(danceDays, 'All days')
  const [level, setLevel, readLevel] = usePreviewRadioGroup(danceLevels, 'All levels')
  // Native fragment navigation activates the class guide’s CSS :target even before hydration.
  const guide = localizeHref(guideHref, normalizeSiteLocale(useLocale()))
  const group = useId()
  const firstDay = useRef<HTMLInputElement>(null)
  const classes = danceClasses.filter(
    (c) => (day === 'All days' || c.day === day) && (level === 'All levels' || c.level === level),
  )

  return (
    <section id="finder" className="fs-finder" aria-label="Class finder">
      <div className="fs-pair">
        <h2>Weekly timetable</h2>
        <output aria-live="polite" aria-atomic="true">
          {classes.length} {classes.length === 1 ? 'class' : 'classes'}
          <span className="sr-only">
            {' '}
            for {day}, {level}
          </span>
        </output>
      </div>
      <div className="fs-options">
        <fieldset ref={readDay}>
          <legend>Day</legend>
          {danceDays.map((value, index) => (
            <label key={value}>
              <input
                ref={index === 0 ? firstDay : undefined}
                type="radio"
                name={group + '-day'}
                value={value}
                checked={day === value}
                onChange={() => setDay(value)}
              />
              <span>{value}</span>
            </label>
          ))}
        </fieldset>
        <fieldset ref={readLevel}>
          <legend>Level</legend>
          {danceLevels.map((value) => (
            <label key={value}>
              <input
                type="radio"
                name={group + '-level'}
                value={value}
                checked={level === value}
                onChange={() => setLevel(value)}
              />
              <span>{value}</span>
            </label>
          ))}
        </fieldset>
      </div>
      {classes.length ? (
        <ul className="fs-list">
          {classes.map((c) => (
            <li key={c.id}>
              <span className="fs-time">
                {c.day} <time dateTime={c.time.slice(0, 5)}>{c.time}</time>
              </span>
              <a href={guide + '#' + c.id} aria-label={c.name + ' class details'}>
                {c.name}
                <span aria-hidden="true">↗</span>
              </a>
              <span>{c.level}</span>
              <span>
                {c.teacher} · Room {c.room}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="fs-empty">
          <p>
            No {level.toLowerCase()} classes on {day}.
          </p>
          <button
            type="button"
            onClick={() => {
              setDay('All days')
              setLevel('All levels')
              firstDay.current?.focus()
            }}
          >
            Show all classes
          </button>
        </div>
      )}
    </section>
  )
}
