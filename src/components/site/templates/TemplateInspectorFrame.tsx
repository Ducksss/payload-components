'use client'

import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocale, useTranslations } from 'next-intl'

import { localizeHref, normalizeSiteLocale } from '@/i18n/config'
import type { DraftContent } from '@/lib/templates/inspector'
import type { InspectorData, InspectorPage } from '@/lib/templates/inspector-data'

const DraftCanvas = lazy(() => import('./TemplateDraftCanvas'))

export function TemplateInspectorFrame({
  content,
  data,
  draft,
  onPage,
  page,
  selected,
  src,
}: {
  content: DraftContent[]
  data: InspectorData
  draft: boolean
  onPage: (path: string, hash: string) => void
  page: InspectorPage
  selected: number
  src: string
}) {
  const locale = normalizeSiteLocale(useLocale())
  const t = useTranslations('TemplateInspector')
  const templates = useTranslations('Templates')
  const frame = useRef<HTMLIFrameElement>(null)
  const openingFragment = useRef(src.includes('#'))
  const [container, setContainer] = useState<HTMLElement | null>(null)

  const connect = useCallback(() => {
    const slot = frame.current?.contentDocument?.querySelector<HTMLElement>(
      '[data-template-embedded]',
    )
    if (slot?.dataset.templateDraft !== page.path) return
    setContainer(slot)
  }, [page.path])

  // A prerendered frame may have loaded before the detail page hydrated.
  useEffect(() => {
    const element = frame.current
    element?.addEventListener('template:ready', connect)
    connect()
    return () => element?.removeEventListener('template:ready', connect)
  }, [connect])

  useEffect(() => {
    if (!container) return
    const doc = container.ownerDocument
    // Use the same route switch for the fictional site's own navigation.
    // Preserve native modified clicks and never follow an arbitrary URL.
    function navigate(event: MouseEvent) {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]')
      if (!link || link.target === '_blank' || link.origin !== window.location.origin) return
      const next = data.pages.find((item) => localizeHref(item.href, locale) === link.pathname)
      if (!next) return
      event.stopPropagation()
      // Let the browser handle anchors within the current document. A page
      // switch mounts a new frame and needs the fragment in its initial URL.
      if (link.hash && next.path === page.path) return
      event.preventDefault()
      onPage(next.path, link.hash)
    }
    doc.addEventListener('click', navigate, true)
    return () => doc.removeEventListener('click', navigate, true)
  }, [container, data.pages, locale, onPage, page.path])

  useLayoutEffect(() => {
    if (!container) return
    // Preserve the browser's initial anchor scroll. Later block selections
    // (including a return to the first block) still control the frame.
    const atAnchor = openingFragment.current
    openingFragment.current = false
    if (draft || (atAnchor && selected === 0)) return
    const doc = container.ownerDocument
    const block = doc.querySelectorAll<HTMLElement>('[data-template-section]')[selected]
    const view = doc.defaultView
    if (view && block) {
      view.scrollTo(0, selected === 0 ? 0 : view.scrollY + block.getBoundingClientRect().top - 56)
    }
  }, [container, draft, selected])

  const title = { page: page.label, title: data.title }
  return (
    <>
      <iframe
        ref={frame}
        src={src}
        title={draft ? t('draftFrameTitle', title) : templates('previewFrameTitle', title)}
        data-template-inspector
        className="block h-full w-full bg-background"
      />
      {draft && container
        ? createPortal(
            <Suspense fallback={<p className="p-6 text-sm">{t('loading')}</p>}>
              <DraftCanvas
                container={container}
                content={content}
                page={page}
                selected={selected}
                summary={t('draftSummary', { page: page.label, count: page.sections.length })}
              />
            </Suspense>,
            container,
          )
        : null}
    </>
  )
}
