import { useLayoutEffect } from 'react'
import type { ComponentType } from 'react'

import { demosBySlug } from '@/components/site/demos/registry'
import { twinContent, type DraftContent } from '@/lib/templates/inspector'
import type { InspectorPage } from '@/lib/templates/inspector-data'

/** Loaded on demand and portalled into the same-origin frame, outside the
 * concept theme. Actual viewport breakpoints apply to both modes. */
export default function TemplateDraftCanvas({
  container,
  content,
  page,
  selected,
  summary,
}: {
  container: HTMLElement
  content: DraftContent[]
  page: InspectorPage
  selected: number
  summary: string
}) {
  useLayoutEffect(() => {
    const active = container.querySelector<HTMLElement>('[data-draft-selected]')
    if (active) container.ownerDocument.defaultView?.scrollTo(0, active.offsetTop - 16)
  }, [container, selected])

  return (
    <main className="grid min-w-0 gap-6 p-4 [overflow-wrap:anywhere]">
      <p className="sr-only">{summary}</p>
      {page.sections.map(({ componentSlug, id }, index) => {
        const Twin = demosBySlug[componentSlug] as ComponentType<{ content: unknown }>
        return (
          <div
            key={id}
            data-draft-section={id}
            data-draft-selected={index === selected || undefined}
            className="min-w-0 rounded-frame data-draft-selected:ring-2 data-draft-selected:ring-brand-600 data-draft-selected:ring-offset-4"
          >
            <Twin content={twinContent(componentSlug, content[index])} />
          </div>
        )
      })}
    </main>
  )
}
