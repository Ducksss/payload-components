'use client'

import { useState } from 'react'

import Link from '@/i18n/Link'
import type { LandingShelf } from '@/lib/landing-blocks'

import { BlockPicture } from './BlockPicture'

/* Two rows on a desktop. A longer shelf says how many it has and links on. */
const shelfLimit = 12

export function BlockShelf({
  body,
  heading,
  shelves,
}: {
  body: string
  heading: string
  shelves: LandingShelf[]
}) {
  const [label, setLabel] = useState(shelves[0].label)
  const shelf = shelves.find((candidate) => candidate.label === label) ?? shelves[0]

  return (
    <article className="lp-card" data-span="full">
      <div aria-label="Show one type of block" className="lp-chips" role="group">
        {shelves.map((option) => (
          <button
            aria-pressed={option.label === shelf.label}
            className="lp-chip"
            key={option.label}
            onClick={() => setLabel(option.label)}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>
      <ul className="lp-shelf">
        {shelf.blocks.slice(0, shelfLimit).map(({ slug, title }) => (
          <li key={slug}>
            <Link className="lp-shelf-item" href={`/docs/components/${slug}`}>
              <BlockPicture slug={slug} />
              <span className="lp-shelf-name">{title}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="lp-card-text lp-shelf-foot">
        <div>
          <h3 className="lp-h3">{heading}</h3>
          <p className="lp-card-body">{body}</p>
        </div>
        <Link className="lp-link" href={shelf.href}>
          {shelf.more}
        </Link>
      </div>
    </article>
  )
}
