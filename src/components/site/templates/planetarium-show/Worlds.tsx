'use client'

import { ArrowRight } from 'lucide-react'
import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'
import { usePreviewRadioGroup } from '../shared/usePreviewControls'

const worlds = ['Mars', 'Moon', 'Saturn'] as const
export function Worlds({ slug }: { slug: string }) {
  const [world, choose, sync] = usePreviewRadioGroup(worlds, 'Mars')
  return (
    <div className="vp-selector">
      <fieldset ref={sync}>
        <legend className="sr-only">Choose a world</legend>
        <div>
          {worlds.map((name) => (
            <label key={name}>
              <input
                type="radio"
                name="vesper-world"
                value={name}
                checked={world === name}
                onChange={() => choose(name)}
              />
              <span>
                <i aria-hidden="true" />
                {name}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" aria-atomic="true">
        <Link href={templatePreviewHref(slug, world.toLowerCase())}>
          Explore {world === 'Moon' ? 'the Moon' : world}{' '}
          <ArrowRight aria-hidden="true" size={21} />
        </Link>
      </div>
    </div>
  )
}
