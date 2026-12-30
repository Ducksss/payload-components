'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'

import type { ReactNode } from 'react'

import { ChevronDown, Search } from 'lucide-react'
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
 * - only fade on subsequent filter changes to keep first-paint contrast stable;
 * - reduced motion zeroes every transition and template-surface-motion.css
 *   pins the finished frame before hydration. */

export type TemplateFilterCategory = { count: number; label: string; value: string }
export type TemplateFilterItem = {
  card: ReactNode
  category: string
  keywords?: string
  slug: string
}

// Brand names can contain accents that a visitor may omit on a phone keyboard.
const searchText = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const ALL = 'all'
const jobs = {
  products: ['saas', 'commerce', 'fintech', 'marketplace', 'fashion'],
  business: ['trade', 'real-estate', 'restaurant', 'healthcare', 'hotel'],
  community: ['education', 'event', 'civic', 'nonprofit', 'fitness'],
  creative: ['agency', 'music', 'portfolio', 'architecture', 'editorial'],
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
  const searchInput = useRef<HTMLInputElement>(null)
  const reduceMotion = useReducedMotion() ?? false
  const [search, setSearch] = useState('')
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

  // Keep free-text searches local. Only the selected category has a public permalink.
  const terms = searchText(search.trim()).split(/\s+/).filter(Boolean)
  const allowed = categoriesFor(active)
  const visible = items.filter((item) => {
    if (active !== ALL && !allowed.includes(item.category)) return false
    const text = searchText([item.slug, item.keywords].join(' '))
    return terms.every((term) => text.includes(term))
  })

  return (
    <>
      <div className="flex items-center justify-between gap-2.5 lg:gap-6 lg:border-b lg:border-border">
        <div className="relative w-[59%] max-w-46 lg:hidden">
          <label className="sr-only" htmlFor={selectId}>
            {t('filter')}
          </label>
          <select
            id={selectId}
            value={active}
            onChange={(event) => select(event.target.value)}
            className="h-11 w-full appearance-none rounded-lg border border-border bg-background ps-2.5 pe-7 text-[13px] sm:text-sm font-medium text-foreground transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
            className="pointer-events-none absolute end-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>

        <div
          role="group"
          aria-label={t('filter')}
          className="hidden lg:flex lg:flex-wrap lg:items-center lg:gap-x-6"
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
                  'inline-flex min-h-12 items-center gap-1.5 border-b-2 text-sm font-medium transition-colors focus-visible:outline-ring',
                  selected
                    ? 'border-foreground text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {option.label}
                {showCount ? (
                  <span className="text-xs tabular-nums text-muted-foreground">{option.count}</span>
                ) : null}
              </button>
            )
          })}
        </div>

        <label className="flex h-11 min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-border px-2 sm:gap-2 sm:px-3 focus-within:ring-2 focus-within:ring-ring lg:mb-2 lg:h-10 lg:max-w-64">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={searchInput}
            type="search"
            aria-label={t('search')}
            placeholder={t('searchHint')}
            value={search}
            onChange={(event) => {
              setInteracted(true)
              setSearch(event.target.value)
            }}
            className="h-full w-full min-w-0 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none lg:text-sm"
          />
        </label>
      </div>

      <p role="status" className="sr-only">
        {t('showing', { total: items.length, visible: visible.length })}
      </p>
      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-sm">
          <p>{t('noMatches')}</p>
          <button
            type="button"
            className="min-h-10 font-medium text-brand underline underline-offset-4 focus-visible:outline-ring"
            onClick={() => {
              setSearch('')
              select(ALL)
              searchInput.current?.focus()
            }}
          >
            {t('resetFilters')}
          </button>
        </div>
      ) : null}
      <div
        className={cn(
          'relative mt-5 grid gap-x-6 gap-y-7 lg:mt-7 lg:gap-y-9',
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
