'use client'

import Image from 'next/image'
import { useState } from 'react'

import type { TemplateAsset } from '@/lib/templates/types'

/* The gallery belongs to the concept shell. Its buttons never sit inside the
   inert demo canvas or create controls in the editor's draft. */
export function GarmentViews({ views }: { views: TemplateAsset[] }) {
  const [index, setIndex] = useState(0)
  const { alt, path, height, width } = views[index]
  return (
    <figure className="orsenne-views" aria-label="Trench coat photographs">
      <Image alt={alt} height={height} loading="eager" src={path} unoptimized width={width} />
      <figcaption>
        <button
          type="button"
          aria-label="Previous photograph"
          onClick={() => setIndex((index + views.length - 1) % views.length)}
        >
          ←
        </button>
        <span aria-live="polite" aria-atomic="true">
          {index + 1} / {views.length} · {['Profile', 'Back', 'Open'][index]}
        </span>
        <button
          type="button"
          aria-label="Next photograph"
          onClick={() => setIndex((index + 1) % views.length)}
        >
          →
        </button>
      </figcaption>
    </figure>
  )
}
