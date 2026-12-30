'use client'

import { useId, useRef, useState } from 'react'

import { kestrelDays, kestrelFilms } from '@/lib/templates/cinema-program'

import { usePreviewRadioGroup } from '../shared/usePreviewControls'

type Film = (typeof kestrelFilms)[number]

const specialScreenings: Record<string, string> = {
  'Fri 8 20:50': 'Stay in your seat for a conversation about the soundtrack after the film.',
  'Sat 9 10:30': 'Relaxed screening with gentle lighting, lower volume and room to move.',
  'Sun 10 11:00': 'English captions include dialogue and sound cues. Tea follows in the foyer.',
  'Tue 12 19:05': 'Film club meets in the foyer at 20:50. Visitors are welcome.',
}

export function Showtimes() {
  const [day, setDay, syncInitialDate] = usePreviewRadioGroup(kestrelDays, kestrelDays[0])
  const [choice, setChoice] = useState<{ film: Film; time: string }>()
  const dialog = useRef<HTMLDialogElement>(null)
  const group = useId()

  function view(film: Film, time: string) {
    setChoice({ film, time })
    dialog.current?.showModal()
  }
  const special = choice && specialScreenings[day + ' ' + choice.time]

  return (
    <section className="kc-wrap kc-board" aria-label="Weekly programme">
      <div className="kc-switch">
        <h2>
          Now <em>showing</em>
        </h2>
        <fieldset ref={syncInitialDate}>
          <legend>October 2027</legend>
          <div className="kc-days">
            {kestrelDays.map((date) => (
              <label key={date}>
                <input
                  type="radio"
                  name={group}
                  value={date}
                  checked={day === date}
                  onChange={() => setDay(date)}
                />
                <span>
                  {date.split(' ')[0]} <b>{date.split(' ')[1]}</b>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <p className="sr-only" role="status">
        Showing screenings for {day} October 2027
      </p>
      <div className="kc-films">
        {kestrelFilms.map((film) => (
          <article key={film.id}>
            <button
              type="button"
              className="kc-poster"
              data-film={film.id}
              aria-label={'View ' + film.title + ' at ' + film.times[day][0]}
              aria-haspopup="dialog"
              onClick={() => view(film, film.times[day][0])}
            >
              <span className="kc-title">{film.title}</span>
              <span className="kc-credit">
                <span>A film </span>by {film.director}
              </span>
            </button>
            <h3>{film.title}</h3>
            <p>
              {film.genre} · {film.runtime} min
            </p>
            <div className="kc-times">
              {film.times[day].map((time) => (
                <button
                  type="button"
                  key={time}
                  aria-haspopup="dialog"
                  aria-label={film.title + ' at ' + time}
                  onClick={() => view(film, time)}
                >
                  {time}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
      <dialog ref={dialog} className="kc-detail" aria-label="Screening details">
        <button type="button" onClick={() => dialog.current?.close()}>
          Close <span aria-hidden="true">×</span>
        </button>
        {choice && (
          <>
            <p className="kc-date">
              {day} Oct 2027 · {choice.time}
            </p>
            <h3>{choice.film.title}</h3>
            <p>
              Screen {choice.film.screen} · {choice.film.runtime} min · {choice.film.language}
            </p>
            <p>{choice.film.synopsis}</p>
            {special && <p className="kc-special">{special}</p>}
            <p>Tickets are issued in person at 14 Chapel Lane. This preview cannot book seats.</p>
          </>
        )}
      </dialog>
    </section>
  )
}
