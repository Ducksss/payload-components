'use client'

import { track as trackVercelEvent } from '@vercel/analytics'

import { distinctIdStorageKey, organicEntryPageStorageKey, resolveConsent } from '@/lib/consent'

type AnalyticsProperties = Record<string, string | number | boolean>
type PostHogTestEvent = {
  event: string
  properties: AnalyticsProperties
}

type Gtag = (command: 'event', eventName: string, parameters?: AnalyticsProperties) => void

declare global {
  interface Window {
    __allowGoogleTagOnTestHost?: boolean
    __disablePostHogNetwork?: boolean
    __posthogEvents?: PostHogTestEvent[]
    gtag?: Gtag
  }
}

const managedPostHogApiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? ''
const managedPostHogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com'
const installCommandPattern = /\bpayload-components\s+add\s+([a-z0-9-]+)\b/i
// Only parse the fixed grammar emitted by templateCommands. Never capture
// field contents, local paths, arbitrary options or URLs as a template action.
const templateCommandPattern =
  /^npx payload-components add-template ([a-z0-9-]+)(?: --page ([a-z0-9-]+))?(?: (--dry-run|--demo)( --curated)?)?$/
const siteCommandPattern = /^npx payload-components create-site ([a-z0-9-]+)$/
const siteHostnames = new Set(['payload-components.xyz', 'www.payload-components.xyz'])
const organicSearchReferrerHostnames = new Set([
  'baidu.com',
  'bing.com',
  'duckduckgo.com',
  'ecosia.org',
  'google.ca',
  'google.co.in',
  'google.co.uk',
  'google.com',
  'google.com.au',
  'google.de',
  'google.es',
  'google.fr',
  'google.it',
  'google.nl',
  'kagi.com',
  'search.brave.com',
  'search.yahoo.com',
  'startpage.com',
  'yandex.com',
])
let sessionDistinctId: string | null = null

function getSessionDistinctId() {
  if (sessionDistinctId) return sessionDistinctId

  try {
    const stored = window.localStorage.getItem(distinctIdStorageKey)
    if (stored) {
      sessionDistinctId = stored
      return sessionDistinctId
    }
  } catch {
    // localStorage unavailable (private mode / disabled) — fall back to an in-memory id.
  }

  sessionDistinctId = `pc_${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`

  try {
    window.localStorage.setItem(distinctIdStorageKey, sessionDistinctId)
  } catch {
    // Persisting is best-effort; the in-memory id still works for this session.
  }

  return sessionDistinctId
}

function isAnalyticsHost() {
  const { hostname } = window.location

  // Production hosts only. Local dev and preview deploys must never write into
  // the production dataset or leak unreleased route paths to a third party.
  return siteHostnames.has(hostname)
}

/* GA4 is held to the same rule. The e2e suite still has to prove the consent
 * gate mounts the tag, so on localhost it sets __allowGoogleTagOnTestHost. Only
 * tests/e2e/support/consent.ts sets it, after routing every Google origin to a local
 * stub, so a test can mount the tag but never reach the production property. */
export function isGoogleTagHost() {
  if (typeof window === 'undefined') return false

  return isAnalyticsHost() || window.__allowGoogleTagOnTestHost === true
}

/* AnalyticsShell already withholds every third-party mount until consent, so in
 * practice these helpers are unreachable without it. They are re-checked here
 * anyway: trackEvent is exported and callable from any client component, and a
 * future caller must not be able to route around the gate. resolveConsent()
 * folds in GPC/DNT, so an explicit privacy signal denies without a prompt. */
function analyticsAllowed() {
  return resolveConsent() === 'granted'
}

function trackPostHogEvent(eventName: string, properties: AnalyticsProperties) {
  const host = managedPostHogHost.replace(/\/$/, '')
  const event = {
    event: eventName,
    properties,
  }

  window.__posthogEvents?.push(event)

  // Deliberately after the __posthogEvents push above: the test harness records
  // intent, these gates decide whether anything leaves the browser.
  if (
    window.__disablePostHogNetwork ||
    !managedPostHogApiKey ||
    !host ||
    !isAnalyticsHost() ||
    !analyticsAllowed()
  ) {
    return
  }

  const body = JSON.stringify({
    api_key: managedPostHogApiKey,
    distinct_id: getSessionDistinctId(),
    event: eventName,
    properties: {
      ...properties,
      $current_url: `${window.location.origin}${getSourcePath()}`,
      $pathname: window.location.pathname,
      $lib: 'payload-components-lite',
    },
  })
  const endpoint = `${host}/capture/`

  try {
    const payload = new Blob([body], { type: 'application/json' })

    if (navigator.sendBeacon?.(endpoint, payload)) return
  } catch {
    // Analytics must never block the user action.
  }

  try {
    void fetch(endpoint, {
      body,
      credentials: 'omit',
      headers: { 'content-type': 'application/json' },
      keepalive: true,
      method: 'POST',
      mode: 'cors',
    })
  } catch {
    // Analytics must never block the user action.
  }
}

function trackEvent(
  eventName: string,
  properties: AnalyticsProperties,
  { markVerificationRun = false }: { markVerificationRun?: boolean } = {},
) {
  /* Mirrors the two tiers in AnalyticsShell. Vercel is cookieless and mounted
   * for everyone, so its events need no opt-in; the event names and fields are
   * the enumerated vocabulary in content/docs/contributing.mdx, never free text.
   * GA4 and PostHog below are consent-gated, and each sends from a production
   * host only. */
  try {
    trackVercelEvent(eventName, properties)
  } catch {
    // Analytics must never block the user action.
  }

  if (!analyticsAllowed()) return

  try {
    // AnalyticsShell mounts the tag on a production host only. Re-checked for the
    // reason given above analyticsAllowed: no caller may route around the gate.
    if (isGoogleTagHost()) window.gtag?.('event', eventName, properties)
  } catch {
    // Analytics must never block the user action.
  }

  try {
    /* An operational marker for our own controlled site checks, nothing more.
     * `?verification_run=1` is caller-controlled, so any visitor can set it —
     * never treat this flag as a trustworthy demand, traffic, or fraud signal. */
    trackPostHogEvent(
      eventName,
      markVerificationRun && isVerificationRun()
        ? { ...properties, verification_run: true }
        : properties,
    )
  } catch {
    // Analytics must never block the user action.
  }
}

function getSourcePath() {
  return `${window.location.pathname}${window.location.hash}`
}

function getStableSourcePath() {
  return window.location.pathname
}

function normalizeSameSitePath(value: string) {
  if (
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('?') ||
    value.includes('#')
  ) {
    return null
  }

  try {
    const url = new URL(value, window.location.origin)

    return url.origin === window.location.origin && url.pathname === value ? url.pathname : null
  } catch {
    return null
  }
}

function getTrafficSource() {
  if (new URLSearchParams(window.location.search).get('utm_medium') === 'organic') {
    return 'organic_search'
  }

  if (!document.referrer) return 'other'

  try {
    const hostname = new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, '')

    return organicSearchReferrerHostnames.has(hostname) ? 'organic_search' : 'other'
  } catch {
    return 'other'
  }
}

function getOrganicEntryPage(trafficSource = getTrafficSource()) {
  // The entry path is part of the consented analytics stream. Do not even
  // create browser storage for visitors who decline or have not chosen yet.
  if (!analyticsAllowed()) return null

  try {
    const stored = window.sessionStorage.getItem(organicEntryPageStorageKey)
    const normalized = stored ? normalizeSameSitePath(stored) : null

    if (normalized) return normalized
    if (stored) window.sessionStorage.removeItem(organicEntryPageStorageKey)
  } catch {
    // Storage is best-effort. An action on this page can still carry its entry.
  }

  if (trafficSource !== 'organic_search') return null

  const entryPage = getStableSourcePath()

  try {
    window.sessionStorage.setItem(organicEntryPageStorageKey, entryPage)
  } catch {
    // The current action can still use the in-memory value below.
  }

  return entryPage
}

function isVerificationRun() {
  return new URLSearchParams(window.location.search).get('verification_run') === '1'
}

export function trackPageView() {
  /* GA4 (gtag config) and Vercel (<Analytics />) already auto-track page views;
     the SDK-less PostHog integration does not, so send only there — using the
     native $pageview event so PostHog's web-analytics and paths views populate.
     Routing this through trackEvent would double-count GA4 (auto + manual). */
  const trafficSource = getTrafficSource()
  getOrganicEntryPage(trafficSource)

  trackPostHogEvent('$pageview', {
    page_path: window.location.pathname,
    source_path: getSourcePath(),
    traffic_source: trafficSource,
    verification_run: isVerificationRun(),
  })
}

export function getComponentSlugFromCommand(command: string) {
  return command.match(installCommandPattern)?.[1] ?? null
}

function templateCopyScope([, , page, mode, curated]: RegExpMatchArray) {
  if (mode === '--dry-run') return 'preview'
  if (curated) return page ? 'curated-page' : 'curated-template'
  if (page) return 'page'
  return mode === '--demo' ? 'drafts' : 'blocks'
}

export function trackInstallCommandCopy(command: string, templateSlug?: string) {
  const component = getComponentSlugFromCommand(command)
  const template = command.match(templateCommandPattern)
  const site = command.match(siteCommandPattern)
  if (command.includes('add-template') && !template) return
  if (command.includes('create-site') && !site) return
  const slug =
    site?.[1] ??
    template?.[1] ??
    (component && templateSlug && /^[a-z0-9-]+$/.test(templateSlug) ? templateSlug : undefined)
  const scope = site ? 'site' : template ? templateCopyScope(template) : 'block'
  const entryPage = getOrganicEntryPage()

  trackEvent(
    'copy_install_command',
    {
      command,
      component: component ?? (site || template ? 'template' : 'unknown'),
      ...(slug ? { template: slug } : {}),
      ...(slug ? { scope: scope } : {}),
      source_path: getSourcePath(),
      ...(entryPage ? { entry_page: entryPage } : {}),
    },
    { markVerificationRun: true },
  )
}

function normalizeDestination(url: URL) {
  if (url.hostname === 'github.com' && url.pathname.startsWith('/Ducksss/payload-components')) {
    return {
      destination: 'github',
      href: `https://github.com${url.pathname}`,
    }
  }

  if (url.origin === window.location.origin || siteHostnames.has(url.hostname)) {
    if (url.pathname.startsWith('/docs')) {
      return {
        destination: 'docs',
        href: url.pathname,
      }
    }

    if (url.pathname.startsWith('/components')) {
      return {
        destination: 'components',
        href: url.pathname,
      }
    }
  }

  return null
}

/* Template showcase events — the approved anonymous vocabulary from the
 * templates PRD. Properties never include page content, free text, or PII:
 * only template slug/revision, page slug, source surface, and viewport preset. */
export type TemplateAnalyticsEvent =
  | 'template_contribution_click'
  | 'template_detail_view'
  | 'template_gallery_view'
  | 'template_preview_open'
  | 'template_preview_page_change'
  | 'template_preview_scroll_milestone'
  | 'template_preview_viewport_change'
  | 'template_recipe_click'

export type TemplateAnalyticsProperties = {
  milestone?: 25 | 50 | 75 | 90
  page?: string
  revision?: number
  source?: 'detail' | 'gallery' | 'preview'
  template?: string
  viewport?: 'desktop' | 'mobile' | 'tablet'
}

export function trackTemplateEvent(
  eventName: TemplateAnalyticsEvent,
  properties: TemplateAnalyticsProperties,
) {
  const clean = Object.fromEntries(
    Object.entries(properties).filter(([, value]) => value !== undefined),
  ) as AnalyticsProperties

  trackEvent(eventName, clean)
}

export function trackPrimaryLinkClick(link: HTMLAnchorElement) {
  const href = link.getAttribute('href')
  if (!href) return

  let url: URL

  try {
    url = new URL(href, window.location.href)
  } catch {
    // Hrefs like "//" or "http://" are unparseable; analytics must never block the user action.
    return
  }

  const normalized = normalizeDestination(url)
  if (!normalized) return
  const entryPage = getOrganicEntryPage()

  trackEvent(
    'primary_link_click',
    {
      destination: normalized.destination,
      href: normalized.href,
      source_path: getStableSourcePath(),
      ...(entryPage ? { entry_page: entryPage } : {}),
    },
    { markVerificationRun: true },
  )
}
