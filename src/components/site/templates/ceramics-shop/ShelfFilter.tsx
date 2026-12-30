'use client'

import type { FeatureCardsMediaDemoContent } from '@/lib/demo-content'

import { usePreviewRadioGroup } from '../shared/usePreviewControls'

const forms = ['All pieces', 'Cups', 'Plates', 'Jugs'] as const

/** The twin always keeps the complete firing. The shell filters its visual
 * shelf and supplies equivalent, readable descriptions outside aria-hidden. */
export function ShelfFilter({ items }: { items: FeatureCardsMediaDemoContent['items'] }) {
  const [form, setForm, syncForm] = usePreviewRadioGroup(forms, 'All pieces')
  const visible = items.filter(
    (_, index) => form === 'All pieces' || forms[1 + (index % 3)] === form,
  )
  return (
    <div className="pipkin-filter" data-shelf={form}>
      <fieldset ref={syncForm}>
        <legend className="sr-only">Filter by object type</legend>
        {forms.map((name) => (
          <label key={name}>
            <input
              type="radio"
              name="pipkin-form"
              value={name}
              checked={form === name}
              onChange={() => setForm(name)}
            />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>
      <output aria-live="polite" aria-atomic="true">
        {visible.length} pieces
        <span className="sr-only"> — {visible.map((piece) => piece.title).join(', ')}</span>
      </output>
      <ul className="sr-only">
        {visible.map(({ title, description }) => (
          <li key={title}>
            {title}. {description}
          </li>
        ))}
      </ul>
    </div>
  )
}
