'use client'

import { useId } from 'react'
import { ArrowUpRight } from 'lucide-react'
import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'
import { usePreviewRadioGroup } from '../shared/usePreviewControls'

const levels = ['First time', 'I can stand up', 'I surf independently'] as const
const classes = {
  'First time': { path: 'lessons', title: 'First wave', detail: 'Tue–Fri · 9–11 am' },
  'I can stand up': { path: 'coaching', title: 'Next set', detail: 'Wed & Fri · 7–9 am' },
  'I surf independently': { path: 'weekends', title: 'Dawn club', detail: 'Sat & Sun · 7–10 am' },
}

export function LessonFinder({ slug }: { slug: string }) {
  const id = useId()
  const [level, setLevel, sync] = usePreviewRadioGroup(levels, levels[0])
  const recommendation = classes[level]
  return (
    <section className="sf-finder" id="lesson-finder" aria-label="Lesson finder" tabIndex={-1}>
      <fieldset ref={sync}>
        <legend>How’s your surfing?</legend>
        <div>
          {levels.map((choice) => (
            <label key={choice}>
              <input
                type="radio"
                name={id}
                value={choice}
                checked={choice === level}
                onChange={() => setLevel(choice)}
              />
              <span>{choice}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div role="status" aria-atomic="true">
        <div>
          <span>Your match</span>
          <p>{recommendation.detail}</p>
        </div>
        <Link href={templatePreviewHref(slug, recommendation.path)}>
          {recommendation.title}
          <ArrowUpRight aria-hidden size={22} />
        </Link>
      </div>
    </section>
  )
}
