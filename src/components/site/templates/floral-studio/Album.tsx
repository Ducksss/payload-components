'use client'

import Image from 'next/image'
import type { veloursSeasons } from '@/lib/templates/floral-studio'
import { usePreviewRadioGroup } from '../shared/usePreviewControls'

type Plate = (typeof veloursSeasons)[number]
type Season = Plate['season']
const seasons: Season[] = ['Spring', 'Summer', 'Autumn', 'Winter']

export function Album({ plates }: { plates: (Plate & { alt: string })[] }) {
  const [season, choose, sync] = usePreviewRadioGroup(seasons, 'Summer')
  const current = plates.find((plate) => plate.season === season)!
  return (
    <section
      className="velours-album"
      aria-label="Seasonal flower album"
      data-flower={current.image}
    >
      <div className="velours-picture">
        <Image
          src={'/templates/floral-studio/' + current.image + '.webp'}
          fill
          alt={current.alt}
          unoptimized
          loading="eager"
        />
      </div>
      <div className="velours-choice">
        <fieldset ref={sync}>
          <legend>Choose a season</legend>
          <div>
            {plates.map(({ season: name, image }) => (
              <label key={name}>
                <input
                  type="radio"
                  name="velours-season"
                  value={name}
                  checked={season === name}
                  onChange={() => choose(name)}
                />
                <span>
                  <span
                    className="velours-mini"
                    aria-hidden="true"
                    style={{ backgroundImage: 'url(/templates/floral-studio/' + image + '.webp)' }}
                  />
                  {name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <output aria-live="polite" aria-atomic="true">
          <span className="sr-only">{season}. </span>
          <span className="velours-colours" aria-hidden="true">
            {current.colours.map((colour) => (
              <span key={colour} style={{ backgroundColor: colour }} />
            ))}
          </span>
          <span className="velours-flower">
            {current.flower}
            <span className="sr-only">. </span>
          </span>
          <span>{current.stems}</span>
        </output>
      </div>
    </section>
  )
}
