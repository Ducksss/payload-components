import { useTranslations } from 'next-intl'

import { CommandCopyButton } from '@/components/site/CommandCopyButton'
import type { InstallScope } from '@/lib/templates/inspector'
import type { InspectorData, InspectorPage } from '@/lib/templates/inspector-data'

export function TemplateInstall({
  block,
  command,
  data,
  onScope,
  page,
  scope,
}: {
  block: InspectorData['blocks'][string]
  command: string
  data: InspectorData
  onScope: (scope: InstallScope) => void
  page: InspectorPage
  scope: InstallScope
}) {
  const t = useTranslations('TemplateInspector')
  const allDrafts = scope === 'drafts' || scope === 'curatedDrafts'
  const showDraft = scope === 'curated' || scope === 'page' || allDrafts
  const common = useTranslations('Common')
  const pageCount = new Set(page.sections.map((section) => section.componentSlug)).size
  const total = Object.keys(data.blocks).length
  const labels = {
    one: t('one', { block: block.title }),
    curated: t('curated', { page: page.label }),
    page: t('page', { page: page.label }),
    all: t('all', { count: total }),
    curatedDrafts: t('curatedDrafts', { count: data.pages.length }),
    drafts: t('drafts', { count: data.pages.length }),
    plan: t('plan', { page: page.label }),
  }
  const note =
    scope === 'one'
      ? t('only', { block: block.slug })
      : scope === 'all'
        ? t('allNote')
        : scope === 'plan'
          ? t('planNote', { count: pageCount })
          : t('script', { count: allDrafts ? total : pageCount })

  return (
    <div className="grid min-w-0 gap-2 border-b border-border bg-muted/30 p-3 sm:p-4">
      <label
        className="sr-only lg:not-sr-only lg:font-mono lg:text-[11px] lg:font-medium lg:uppercase lg:tracking-eyebrow lg:text-muted-foreground"
        htmlFor="template-install-scope"
      >
        {t('install')}
      </label>
      <select
        id="template-install-scope"
        className="h-10 w-full min-w-0 rounded-md border border-border bg-background px-2 text-sm font-medium text-foreground focus-visible:outline-ring"
        value={scope}
        onChange={(event) => onScope(event.target.value as InstallScope)}
      >
        {Object.entries(labels).map(([key, label]) =>
          (key === 'curated' && !page.curated) ||
          (key === 'curatedDrafts' && !data.pages.every((p) => p.curated)) ? null : (
            <option key={key} value={key}>
              {label}
            </option>
          ),
        )}
      </select>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md border border-border bg-background p-2 pl-2.5">
        <code className="min-w-0 font-mono text-xs leading-[1.15rem] text-foreground [overflow-wrap:anywhere]">
          {command.split(/(\s+)/).map((token, index) =>
            index % 2 === 0 ? (
              <span key={index} className="inline-block max-w-full align-top">
                {token}
              </span>
            ) : (
              token
            ),
          )}
        </code>
        <CommandCopyButton
          key={command}
          command={command}
          ariaLabel={
            scope === 'one'
              ? t('copyBlock', { block: block.slug })
              : t('copyScope', { scope: labels[scope] })
          }
          emphasis="solid"
          label={common('copy')}
          templateSlug={data.slug}
        />
      </div>
      <p className="text-xs leading-5 text-muted-foreground" aria-live="polite">
        {note} {scope === 'plan' ? null : t('styleNote')}
      </p>
      {scope === 'curated' && page.curated && <TemplateSetup curated={page.curated} />}
      {scope === 'curatedDrafts' && (
        <div className="max-h-36 overflow-y-auto">
          {data.pages.map(
            (item) =>
              item.curated && (
                <TemplateSetup key={item.path} label={item.label} curated={item.curated} />
              ),
          )}
        </div>
      )}
      {showDraft && page.curatedIssues && (
        <details className="max-h-28 overflow-y-auto text-xs leading-5 text-muted-foreground">
          <summary className="cursor-pointer rounded-md font-medium text-foreground focus-visible:outline-ring">
            {t('sampleOnly')}
          </summary>
          <ul className="mt-2 grid gap-1">
            {page.curatedIssues.map(({ section, reason }) => (
              <li key={section}>
                {section} · {reason}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}

function TemplateSetup({
  curated,
  label,
}: {
  label?: string
  curated: NonNullable<InspectorPage['curated']>
}) {
  const t = useTranslations('TemplateInspector')
  const { placeholderMedia, unresolvedActions, unresolvedLinks } = curated
  const count = placeholderMedia.length + unresolvedActions.length + unresolvedLinks.length
  if (!count) return null
  return (
    <details className="max-h-28 overflow-y-auto text-xs leading-5 text-muted-foreground">
      <summary className="cursor-pointer font-medium text-foreground focus-visible:outline-ring">
        {label && `${label} · `}
        {t('setup')} ({count})
      </summary>
      {unresolvedLinks.length > 0 && (
        <>
          <p className="my-2">{t('links')}</p>
          <ul className="list-disc pl-4">
            {unresolvedLinks.map(({ label, section }, index) => (
              <li key={index}>
                {section} · {label}
              </li>
            ))}
          </ul>
        </>
      )}
      {unresolvedActions.length > 0 && (
        <>
          <p className="my-2">{t('actions')}</p>
          <ul className="list-disc pl-4">
            {unresolvedActions.map(({ label, action, section }, index) => (
              <li key={index}>
                {section} · {label} · {action ?? t('disabledForm')}
              </li>
            ))}
          </ul>
        </>
      )}
      {placeholderMedia.length > 0 && (
        <p className="mt-2">
          {t('media')} {placeholderMedia.join(', ')}
        </p>
      )}
    </details>
  )
}
