import { Download } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { CommandCopyButton } from '@/components/site/CommandCopyButton'
import { templateSiteArchiveHref, templateSiteCommands } from '@/lib/templates/commands'
import type { InstallScope } from '@/lib/templates/inspector'
import type { InspectorData, InspectorPage } from '@/lib/templates/inspector-data'

type InstallerProps = {
  block: InspectorData['blocks'][string]
  command: string
  data: InspectorData
  onScope: (scope: InstallScope) => void
  page: InspectorPage
  scope: InstallScope
}

export function TemplateInstall({
  newSite,
  onNewSite,
  ...props
}: InstallerProps & {
  newSite: boolean
  onNewSite: (newSite: boolean) => void
}) {
  const t = useTranslations('TemplateInspector')
  return (
    <div className="grid min-w-0 gap-2 border-b border-border bg-muted/30 p-3 sm:p-4 lg:max-h-[60%] lg:overflow-y-auto">
      <div
        role="group"
        aria-label={t('destination')}
        className="grid grid-cols-2 rounded-lg border border-border bg-background p-0.5"
      >
        {(['newSite', 'existing'] as const).map((target) => (
          <button
            key={target}
            type="button"
            aria-pressed={newSite === (target === 'newSite')}
            onClick={() => onNewSite(target === 'newSite')}
            className="min-h-9 rounded-md px-1 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-brand/10 aria-pressed:text-brand-600"
          >
            {t(target)}
          </button>
        ))}
      </div>
      {newSite ? <NewSite data={props.data} /> : <ExistingProject {...props} />}
    </div>
  )
}

function NewSite({ data }: Pick<InstallerProps, 'data'>) {
  const t = useTranslations('TemplateInspector')
  const site = templateSiteCommands(data.slug)
  return (
    <>
      <a
        href={templateSiteArchiveHref(data.slug)}
        download
        data-cta-level="primary"
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Download className="size-4" aria-hidden="true" />
        {t('siteZip')}
      </a>
      <p className="text-xs leading-5 text-muted-foreground">
        {t('siteNote', { count: data.pages.length })}
      </p>
      <details className="text-xs leading-5 text-muted-foreground">
        <summary className="cursor-pointer rounded-md py-1 font-medium text-foreground focus-visible:outline-ring">
          {t('siteStart')}
        </summary>
        <div className="mt-1 grid gap-2">
          <p>{t('siteFolder', { slug: data.slug })}</p>
          <CommandRow command={site.start} label={t('copyStart')} />
          <p>{t('siteAdmin')}</p>
        </div>
      </details>
      <details className="text-xs leading-5 text-muted-foreground">
        <summary className="cursor-pointer rounded-md py-1 font-medium text-foreground focus-visible:outline-ring">
          {t('siteCli')}
        </summary>
        <p className="mb-2">{t('siteCliCheck')}</p>
        <CommandRow
          command={site.create}
          label={t('copySite', { title: data.title })}
          templateSlug={data.slug}
          secondary
        />
      </details>
    </>
  )
}

function ExistingProject({ block, command, data, onScope, page, scope }: InstallerProps) {
  const t = useTranslations('TemplateInspector')
  const allDrafts = scope === 'drafts' || scope === 'curatedDrafts'
  const showDraft = scope === 'curated' || scope === 'page' || allDrafts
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
    <>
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
      {scope !== 'one' && (
        <p className="text-xs leading-5 text-muted-foreground">{t('templateCliCheck')}</p>
      )}
      <CommandRow
        command={command}
        label={
          scope === 'one'
            ? t('copyBlock', { block: block.slug })
            : t('copyScope', { scope: labels[scope] })
        }
        templateSlug={data.slug}
      />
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
    </>
  )
}

function CommandRow({
  command,
  label,
  templateSlug,
  secondary = false,
}: {
  command: string
  label: string
  templateSlug?: string
  secondary?: boolean
}) {
  const common = useTranslations('Common')
  return (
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
        ariaLabel={label}
        emphasis={templateSlug && !secondary ? 'solid' : 'default'}
        label={common('copy')}
        trackInstall={Boolean(templateSlug)}
        templateSlug={templateSlug}
      />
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
