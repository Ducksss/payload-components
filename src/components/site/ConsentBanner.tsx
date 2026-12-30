'use client'

import { ChevronUp } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import { useLayoutEffect, useRef, useState } from 'react'

import Link from '@/i18n/Link'
import { isChromeFreePreviewPath, localizeHref, normalizeSiteLocale } from '@/i18n/config'
import { setConsent } from '@/lib/consent'

import { useConsent } from './useConsent'

export function ConsentBanner() {
  const pathname = usePathname()
  const consent = useConsent()

  // Preview frames never carry site chrome. Waiting for an explicit null
  // also keeps server markup, GPC/DNT and previously saved choices prompt-free.
  if (isChromeFreePreviewPath(pathname) || consent !== null) return null
  return <ConsentChoices />
}

const choiceStyle =
  'inline-flex min-h-10 items-center justify-center rounded-md border border-border bg-background px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring sm:px-4'

function ConsentChoices() {
  const locale = normalizeSiteLocale(useLocale())
  const t = useTranslations('Consent')
  const [expanded, setExpanded] = useState(false)
  const banner = useRef<HTMLDivElement>(null)

  // The last sticky child reserves its own space after the footer, without
  // moving the hero. Share the actual height with other docked controls and
  // focus scrolling, including after wrapping, zoom or a disclosure change.
  useLayoutEffect(() => {
    const panel = banner.current!
    const root = document.documentElement
    const measure = () => root.style.setProperty('--consent-height', `${panel.offsetHeight}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(panel)
    return () => {
      observer.disconnect()
      root.style.removeProperty('--consent-height')
    }
  }, [])

  return (
    <div
      ref={banner}
      aria-label={t('title')}
      aria-describedby="consent-description"
      className="sticky bottom-0 z-50 shrink-0 border-t border-border bg-background pb-[env(safe-area-inset-bottom)]"
      data-consent-banner=""
      role="region"
    >
      <div className="container flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 md:gap-x-6">
        <p
          className={`order-first max-h-[30dvh] w-full overflow-y-auto pb-1 text-sm leading-5 text-muted-foreground md:hidden ${expanded ? '' : 'hidden'}`}
          id="consent-mobile-description"
        >
          {t('description')}
        </p>
        <div className="min-w-0 flex-1 basis-28 text-sm leading-5 text-muted-foreground md:basis-80">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls="consent-mobile-description"
            className="flex min-h-6 items-center gap-1 text-start font-medium text-foreground md:hidden"
            onClick={() => setExpanded(!expanded)}
          >
            {t('title')}
            <ChevronUp
              aria-hidden="true"
              className={`size-3.5 shrink-0 ${expanded ? 'rotate-180' : ''}`}
            />
          </button>
          <span className="hidden md:inline">
            <strong className="font-medium text-foreground">{t('title')}</strong>{' '}
            <span id="consent-description">{t('description')}</span>{' '}
          </span>
          <Link
            className="inline-flex min-h-6 items-center font-medium text-brand underline underline-offset-2 hover:text-foreground md:inline"
            href={localizeHref('/privacy', locale)}
          >
            {t('privacy')}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button className={choiceStyle} onClick={() => setConsent('denied')} type="button">
            {t('decline')}
          </button>
          <button className={choiceStyle} onClick={() => setConsent('granted')} type="button">
            {t('accept')}
          </button>
        </div>
      </div>
    </div>
  )
}
