'use client'

import { useState, useSyncExternalStore } from 'react'
import { useLocale, useTranslations } from 'next-intl'

import { ArrowUpRight, ExternalLink, Monitor, Smartphone, Tablet } from 'lucide-react'

import Link from '@/i18n/Link'
import { localizeHref, normalizeSiteLocale } from '@/i18n/config'
import { trackTemplateEvent } from '@/lib/analytics'
import { templateCommands } from '@/lib/templates/commands'
import { installSelection, type DraftContent, type InstallScope } from '@/lib/templates/inspector'
import type { InspectorData } from '@/lib/templates/inspector-data'
import type { TemplateViewportPreset } from '@/lib/templates/types'
import { cn } from '@/utilities/ui'

import { SiteChanges, TemplateChanges } from './TemplateChanges'
import { TemplateEditorFields } from './TemplateEditorFields'
import { TemplateInspectorFrame } from './TemplateInspectorFrame'
import { TemplateInstall } from './TemplateInstall'

const PRESETS = [
  { icon: Monitor, value: 'desktop', width: undefined },
  { icon: Tablet, value: 'tablet', width: 768 },
  { icon: Smartphone, value: 'mobile', width: 390 },
] as const
const PANELS = ['recipe', 'fields', 'changes'] as const
type Panel = (typeof PANELS)[number]

const toggle =
  'inline-flex min-h-9 items-center justify-center gap-1 rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-brand/10 aria-pressed:text-brand-600'

function subscribeToHistory(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}

const draftParam = () => new URLSearchParams(window.location.search).get('draft')

// Keep the static detail page cacheable. Deep links can select a known
// page but cannot inject field content, paths or installation arguments.
export function TemplateDetailPreview({ data }: { data: InspectorData }) {
  const intent = useSyncExternalStore(subscribeToHistory, draftParam, () => null)
  const initial = data.pages.find(({ path }) => (path || 'home') === intent)
  return <Inspector key={`${data.slug}/${intent}`} data={data} initial={initial} />
}

function Inspector({
  data,
  initial,
}: {
  data: InspectorData
  initial?: InspectorData['pages'][number]
}) {
  const [target, setTarget] = useState({ path: initial?.path ?? '', hash: '' })
  const [preset, setPreset] = useState<TemplateViewportPreset>('desktop')
  const [selected, setSelected] = useState(0)
  const [panel, setPanel] = useState<Panel>(initial ? 'fields' : 'recipe')
  const [newSite, setNewSite] = useState(!initial)
  const [draft, setDraft] = useState(!!initial)
  const [requestedScope, setScope] = useState<InstallScope>(
    initial ? (initial.curated ? 'curated' : 'page') : 'one',
  )
  const [edits, setEdits] = useState<Record<string, DraftContent>>({})
  const locale = normalizeSiteLocale(useLocale())
  const t = useTranslations('TemplateInspector')
  const templates = useTranslations('Templates')

  const page = data.pages.find((item) => item.path === target.path) ?? data.pages[0]
  const scope = requestedScope === 'curated' && !page.curated ? 'page' : requestedScope
  const src = localizeHref(page.href, locale)
  const frameSrc = src + target.hash
  const section = page.sections[selected]
  const block = data.blocks[section.componentSlug]
  const commands = templateCommands(data.slug, page.path, block.slug)
  const installing = installSelection(data, page, selected, scope)
  const plan =
    scope === 'one'
      ? `${commands.one} --dry-run`
      : scope === 'all' || scope === 'drafts' || scope === 'curatedDrafts'
        ? `${commands.all} --dry-run`
        : commands.plan
  const curated =
    newSite || scope === 'curated' || scope === 'curatedDrafts' ? page.curated : undefined
  const properties = {
    page: page.path,
    revision: data.revision,
    source: 'detail',
    template: data.slug,
  } as const

  // Keep edits separate for repeated placements of the same block and for
  // each source. They never enter the install command, analytics or storage.
  const keyFor = (id: string) => `${page.path}/${id}/${curated ? 'curated' : 'sample'}`
  const editKey = keyFor(section.id)
  const content = page.sections.map(({ id, componentSlug }, index) => {
    const sample = data.blocks[componentSlug].sampleContent
    const authored = curated?.sections[index].content
    return edits[keyFor(id)] ?? (authored ? { blockType: sample.blockType, ...authored } : sample)
  })

  function selectPage(path: string, hash = '') {
    const next = data.pages.find((item) => item.path === path)
    if (!next) return
    setTarget({ path, hash })
    setSelected(0)
    trackTemplateEvent('template_preview_page_change', { ...properties, page: path })
  }

  function editDraft() {
    setDraft(true)
    setPanel('fields')
    const inspector = document.getElementById('inspector')
    if (inspector && inspector.getBoundingClientRect().top > 64) {
      inspector.scrollIntoView({ block: 'start' })
    }
    if (!['page', 'drafts', 'curated', 'curatedDrafts'].includes(scope))
      setScope(page.curated ? 'curated' : 'page')
  }

  function selectScope(value: InstallScope) {
    setScope(value)
    const showDraft = ['page', 'drafts', 'curated', 'curatedDrafts'].includes(value)
    setDraft(showDraft)
    if (value === 'plan') setPanel('changes')
    else if (showDraft) setPanel('fields')
    else if (panel === 'fields') setPanel('recipe')
  }

  return (
    <div className="overflow-clip rounded-frame border border-border bg-card shadow-card">
      <div className="flex flex-wrap items-center gap-2 border-b border-border p-2 sm:px-3">
        <div
          role="group"
          aria-label={templates('previewPageLabel', { title: data.title })}
          className="flex flex-wrap items-center gap-0.5 max-sm:w-full max-sm:justify-between"
        >
          {data.pages.map((item) => (
            <button
              key={item.path}
              type="button"
              aria-pressed={item.path === page.path}
              onClick={() => selectPage(item.path)}
              className={cn(toggle, 'max-sm:px-1.5 max-sm:text-xs')}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-1 sm:gap-2">
          <div
            role="group"
            aria-label={t('view')}
            className="flex items-center rounded-md border border-border p-0.5"
          >
            <button
              type="button"
              aria-pressed={!draft}
              className={cn(toggle, 'text-xs')}
              onClick={() => {
                setDraft(false)
                if (panel === 'fields') setPanel('recipe')
              }}
            >
              {t('concept')}
            </button>
            <button
              type="button"
              aria-pressed={draft}
              className={cn(toggle, 'text-xs')}
              onClick={editDraft}
            >
              {t('draft')}
            </button>
          </div>
          <div role="group" aria-label={templates('previewViewport')} className="flex items-center">
            {PRESETS.map(({ icon: Icon, value }) => (
              <button
                key={value}
                type="button"
                aria-label={templates(value)}
                aria-pressed={preset === value}
                title={templates(value)}
                onClick={() => {
                  setPreset(value)
                  trackTemplateEvent('template_preview_viewport_change', {
                    ...properties,
                    viewport: value,
                  })
                }}
                className={cn(toggle, 'size-9 px-0')}
              >
                <Icon className="size-4" aria-hidden="true" />
              </button>
            ))}
          </div>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              trackTemplateEvent('template_preview_open', { ...properties, viewport: preset })
            }
            title={templates('openPreview')}
            className={cn(toggle, 'px-2 text-xs')}
          >
            <ExternalLink className="size-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{templates('openPreview')}</span>
          </a>
        </div>
      </div>

      <div className="grid min-w-0 lg:grid-cols-[minmax(0,1fr)_21rem] lg:h-[clamp(42rem,78svh,56rem)]">
        <div
          className={cn(
            'flex h-[34svh] min-h-60 min-w-0 justify-center bg-dots bg-background sm:h-[60svh] lg:h-full lg:min-h-0',
            draft && 'max-sm:sticky max-sm:top-14 max-sm:z-10 max-sm:min-h-44 max-sm:h-[30svh]',
          )}
        >
          <div
            className="h-full w-full motion-safe:transition-[max-width] motion-safe:duration-200"
            style={{ maxWidth: PRESETS.find((item) => item.value === preset)?.width }}
          >
            <TemplateInspectorFrame
              key={frameSrc}
              content={content}
              data={data}
              draft={draft}
              onPage={selectPage}
              page={page}
              selected={selected}
              src={frameSrc}
            />
          </div>
        </div>

        <aside
          aria-label={t('inspect', { page: page.label })}
          className="flex min-h-0 min-w-0 flex-col border-t border-border lg:border-l lg:border-t-0"
        >
          <TemplateInstall
            block={block}
            command={commands[scope]}
            data={data}
            newSite={newSite}
            onNewSite={setNewSite}
            onScope={selectScope}
            page={page}
            scope={scope}
          />
          <div>
            <div className="flex min-w-0 items-center gap-2 px-4 pt-4">
              <select
                value={selected}
                aria-label={t('section')}
                onChange={(event) => setSelected(Number(event.target.value))}
                className="h-10 min-w-0 flex-1 rounded-md border border-border bg-background px-2 text-sm font-medium text-foreground focus-visible:outline-ring"
              >
                {page.sections.map(({ id, componentSlug }, index) => (
                  <option key={id} value={index}>
                    {String(index + 1).padStart(2, '0')} · {data.blocks[componentSlug].title}
                  </option>
                ))}
              </select>
              <Link
                href={`/docs/components/${block.slug}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackTemplateEvent('template_recipe_click', properties)}
                aria-label={t('docs', { block: block.title })}
                className="inline-flex min-h-10 items-center gap-1 rounded-md px-1 text-sm font-medium text-brand-600 hover:underline focus-visible:outline-ring"
              >
                {t('openDocs')} <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div
              role="group"
              aria-label={t('inspect', { page: page.label })}
              className="flex items-center justify-between gap-1 border-b border-border p-3"
            >
              {PANELS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={panel === value}
                  className={cn(toggle, 'flex-1 whitespace-nowrap px-2 text-xs')}
                  onClick={() => (value === 'fields' ? editDraft() : setPanel(value))}
                >
                  {t(value)}
                </button>
              ))}
            </div>
          </div>
          <div
            key={`${page.path}/${panel}/${panel === 'fields' ? editKey : ''}`}
            className="min-h-0 min-w-0 overflow-y-auto p-4 lg:flex-1"
          >
            {panel === 'recipe' && (
              <ol className="grid gap-1">
                {page.sections.map(({ id, componentSlug }, index) => (
                  <li key={id}>
                    <button
                      type="button"
                      aria-pressed={selected === index}
                      className={cn(toggle, 'w-full justify-start gap-3 py-1 text-left')}
                      onClick={() => setSelected(index)}
                    >
                      <span className="font-mono text-xs">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {data.blocks[componentSlug].title}
                    </button>
                  </li>
                ))}
              </ol>
            )}
            {panel === 'fields' && (
              <TemplateEditorFields
                key={editKey}
                content={content[selected]}
                dirty={!!edits[editKey]}
                onChange={(value) => setEdits((current) => ({ ...current, [editKey]: value }))}
                onReset={() =>
                  setEdits((current) => {
                    const next = { ...current }
                    delete next[editKey]
                    return next
                  })
                }
              />
            )}
            {panel === 'changes' &&
              (newSite ? (
                <SiteChanges slug={data.slug} />
              ) : (
                <TemplateChanges blocks={installing} plan={plan} />
              ))}
            {draft && (
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                <span className="font-medium text-foreground">
                  {t('draftSource')} · {curated ? t('authored') : t('sample')}
                </span>
                <br />
                {t(newSite ? 'siteDraftStyle' : 'draftStyle')}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
