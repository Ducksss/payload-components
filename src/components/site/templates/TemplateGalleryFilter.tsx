'use client'

import { useCallback, useEffect, useId, useState } from 'react'
import { useTranslations } from 'next-intl'

import type { ReactNode } from 'react'

import { ChevronDown } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { cn } from '@/utilities/ui'

import './template-surface-motion.css'

/* Category filter for the /templates gallery.
 *
 * The cards are still rendered on the server — the page passes them in as
 * already-rendered elements, so every concept ships in the initial HTML for SEO
 * and the registry never reaches the client bundle. This component owns which
 * of them are mounted, mirrors the choice into the URL (?category=) via the
 * History API, and animates the difference.
 *
 * Motion is the point of the filter, not decoration: exiting cards fade and
 * scale away, survivors physically glide to their new grid slots, and arrivals
 * pop in — so the visitor sees WHAT changed rather than a snap. No analytics
 * event is emitted: the approved template vocabulary has no filter event.
 *
 * Layout-animation pitfalls handled here:
 * - stable identity — the key is the template slug, never the array index;
 * - `layout="position"` (not plain `layout`) so motion animates the card's
 *   position and never scale-distorts its text or poster;
 * - the entrance/exit transforms live on a NESTED motion element, so the
 *   layout projection on the outer wrapper is never fighting an `animate`
 *   transform on the same node;
 * - `mode="popLayout"` pulls exiting cards out of flow immediately (the grid
 *   gets `relative` so their absolute placement is measured against it),
 *   otherwise survivors would wait for the exit before reflowing.
 *
 * Accessibility / capture contract:
 * - the chips are plain buttons with aria-pressed and keep focus through the
 *   reflow (they live outside the animated grid);
 * - a role="status" line announces the new result count;
 * - the first paint is TRANSFORM-ONLY. The cards contain a filled primary CTA,
 *   and axe scans mid-animation: an opacity fade alpha-composites that button
 *   toward the page background and fails AA transiently. Fading is reserved for
 *   post-interaction enter/exit, which axe never observes.
 * - reduced motion zeroes every transition and template-surface-motion.css
 *   pins the finished frame before hydration. */

export type TemplateFilterCategory = { count: number; label: string; value: string }
export type TemplateFilterItem = { card: ReactNode; category: string; slug: string }

const ALL = 'all'
const jobs = {
  products: ['saas', 'commerce', 'fintech', 'marketplace'],
  business: ['trade', 'real-estate', 'restaurant', 'healthcare'],
  community: ['education', 'event', 'civic', 'nonprofit'],
  creative: ['agency', 'music', 'portfolio'],
}
const categoriesFor = (key: string): string[] =>
  Object.hasOwn(jobs, key) ? jobs[key as keyof typeof jobs] : [key]

/* Quick and confident — this is a catalog, not a splash screen. Six cards at
   45ms apart on a near-critically-damped spring: the last one starts at 225ms
   and the whole set is settled inside ~500ms (measured in Chromium). */
const STAGGER_STEP = 0.045
const ENTER_SPRING = { damping: 26, mass: 0.6, stiffness: 340, type: 'spring' } as const
const LAYOUT_SPRING = { damping: 30, mass: 0.9, stiffness: 280, type: 'spring' } as const
const EXIT_TWEEN = { duration: 0.16, ease: 'easeOut' } as const
const INSTANT = { duration: 0 } as const

export function TemplateGalleryFilter({
  categories,
  items,
}: {
  categories: readonly TemplateFilterCategory[]
  items: readonly TemplateFilterItem[]
}) {
  const t = useTranslations('Templates')
  const selectId = useId()
  const reduceMotion = useReducedMotion() ?? false
  const [active, setActive] = useState<string>(ALL)
  /* Before the first filter change the gallery is arriving, not changing —
     that entrance is a rise. Afterwards, cards genuinely appear and disappear,
     so they fade. */
  const [interacted, setInteracted] = useState(false)

  const total = categories.reduce((sum, category) => sum + category.count, 0)
  /* Omit repetitive "1" badges while every category holds a single concept;
     per-category counts return automatically once any category has 2+. */
  const showCategoryCounts = categories.some((category) => category.count > 1)
  const options: TemplateFilterCategory[] = [
    { count: total, label: t('allConcepts'), value: ALL },
    ...categories,
  ]
  // Keep individual industry permalinks and offer broader jobs for browsing.
  const jobOptions = Object.keys(jobs)
    .map((job) => ({
      value: job,
      label: t(`jobs.${job}`),
      count: items.filter((item) => categoriesFor(job).includes(item.category)).length,
    }))
    .filter((job) => job.count)
  const filters = [options[0], ...jobOptions]
  if (active !== ALL && !jobOptions.some((job) => job.value === active)) {
    const linked = options.find((option) => option.value === active)
    if (linked) filters.push(linked)
  }

  const isKnown = useCallback(
    (value: string | null): value is string =>
      value === ALL ||
      (value !== null && Object.hasOwn(jobs, value)) ||
      categories.some((category) => category.value === value),
    [categories],
  )

  /* Hydrate the active chip from the URL, then keep it in sync with
     back/forward navigation. Server + first client render both start at ALL
     (every card mounted), so there is no hydration mismatch — a deep link's
     filter applies in this effect and animates, which reads as the filter
     being applied for you. */
  useEffect(() => {
    const readFromUrl = () => {
      const param = new URLSearchParams(window.location.search).get('category')
      setActive(isKnown(param) ? (param as string) : ALL)
    }
    readFromUrl()
    window.addEventListener('popstate', readFromUrl)
    return () => window.removeEventListener('popstate', readFromUrl)
  }, [isKnown])

  const select = useCallback((value: string) => {
    setInteracted(true)
    setActive(value)
    const params = new URLSearchParams(window.location.search)
    if (value === ALL) params.delete('category')
    else params.set('category', value)
    const query = params.toString()
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname)
  }, [])

  const visible =
    active === ALL ? items : items.filter((item) => categoriesFor(active).includes(item.category))

  return (
    <>
      <div className="flex flex-col gap-1.5 md:flex-row md:items-start md:justify-between md:gap-4">
        <div className="relative md:hidden">
          <label className="sr-only" htmlFor={selectId}>
            {t('filter')}
          </label>
          <select
            id={selectId}
            value={active}
            onChange={(event) => select(event.target.value)}
            className="h-11 w-full appearance-none rounded-lg border border-border bg-background ps-3 pe-10 text-sm font-medium text-foreground transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {[options[0], ...jobOptions, ...categories].map((option) => {
              const showCount = option.value === ALL || showCategoryCounts
              return (
                <option key={option.value} value={option.value}>
                  {showCount ? `${option.label} (${option.count})` : option.label}
                </option>
              )
            })}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>

        <div
          role="group"
          aria-label={t('filter')}
          className="hidden md:flex md:flex-wrap md:items-center md:gap-1.5"
        >
          {filters.map((option) => {
            const selected = active === option.value
            const showCount = option.value === ALL || showCategoryCounts
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => select(option.value)}
                className={cn(
                  'inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                  selected
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground',
                )}
              >
                {option.label}
                {showCount ? (
                  <span
                    className={cn(
                      'font-mono text-[11px] tabular-nums',
                      selected ? 'text-background/70' : 'text-muted-foreground/70',
                    )}
                  >
                    {option.count}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        {/* Announces the reflow for anyone who cannot see it happen. */}
        <p
          role="status"
          className="text-end font-mono text-xs tabular-nums text-muted-foreground md:shrink-0 md:pt-1.5"
        >
          {t('showing', { total: items.length, visible: visible.length })}
        </p>
      </div>

      <div
        className={cn(
          'relative mt-3.5 grid gap-5 md:mt-5',
          visible.length === 1
            ? 'grid-cols-1 md:max-w-2xl'
            : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
        )}
      >
        <AnimatePresence mode="popLayout">
          {visible.map((item, index) => (
            <motion.div
              key={item.slug}
              data-template-category={item.category}
              data-template-motion
              layout="position"
              exit={
                reduceMotion
                  ? { opacity: 0, transition: INSTANT }
                  : { opacity: 0, scale: 0.94, transition: EXIT_TWEEN }
              }
              transition={reduceMotion ? INSTANT : LAYOUT_SPRING}
            >
              <motion.div
                className="h-full"
                data-template-motion
                initial={interacted ? { opacity: 0, scale: 0.96 } : { y: 26 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={
                  reduceMotion
                    ? INSTANT
                    : { ...ENTER_SPRING, delay: interacted ? 0 : index * STAGGER_STEP }
                }
              >
                {item.card}
              </motion.div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}
