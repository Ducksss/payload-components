'use client'

import { useId } from 'react'
import Image from 'next/image'

import Link from '@/i18n/Link'
import { usePreviewRadioGroup } from '../shared/usePreviewControls'

type Stop = {
  path: string
  href: string
  name: string
  kanji: string
  code: string
  time: string
  short: string
  photo: { path: string; alt: string; width: number; height: number }
}

export function Stations({ stops, paths }: { stops: Stop[]; paths: string[] }) {
  const [path, select, sync] = usePreviewRadioGroup(paths, paths[0])
  const group = useId()
  const stop = stops[paths.indexOf(path)]
  return (
    <section className="nr-explorer" aria-label="Station explorer">
      <div className="nr-map">
        <fieldset ref={sync}>
          <legend>Choose a station</legend>
          <div className="nr-line">
            {stops.map((item) => (
              <label key={item.path}>
                <input
                  type="radio"
                  name={group}
                  value={item.path}
                  aria-label={item.name}
                  checked={path === item.path}
                  onChange={() => select(item.path)}
                />
                <span lang="ja">{item.kanji}</span>
                <span className="nr-node" aria-hidden="true">
                  {item.code}
                </span>
                <span>{item.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="nr-note">Fictional route and diary times</p>
      </div>
      <div className="nr-ticket" data-stop={path}>
        <Image
          src={stop.photo.path}
          alt={stop.photo.alt}
          width={stop.photo.width}
          height={stop.photo.height}
          unoptimized
        />
        <div className="nr-info">
          <div aria-live="polite" aria-atomic="true">
            <p className="nr-time">
              {stop.code} / Diary · {stop.time}
            </p>
            <h2>{stop.name}</h2>
            <p>{stop.short}</p>
          </div>
          <Link href={stop.href}>
            Explore {stop.name}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
