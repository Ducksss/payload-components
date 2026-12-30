import { useTranslations } from 'next-intl'
import { ArrowUpRight } from 'lucide-react'

import Link from '@/i18n/Link'
import { CommandCopyButton } from '@/components/site/CommandCopyButton'
import { templateSiteCommands } from '@/lib/templates/commands'
import { serializeRecipe } from '@/lib/install-recipe'
import type { InspectorData } from '@/lib/templates/inspector-data'

export function SiteChanges({ slug }: { slug: string }) {
  const t = useTranslations('TemplateInspector')
  return (
    <div className="grid min-w-0 justify-items-start gap-3 text-xs leading-5 text-muted-foreground [overflow-wrap:anywhere]">
      <p>{t('sitePlan', { slug })}</p>
      <p>{t('siteCliCheck')}</p>
      <CommandCopyButton
        command={templateSiteCommands(slug).plan}
        ariaLabel={t('copyPlan')}
        label={t('previewPlan')}
        trackInstall={false}
      />
      <p>{t('siteSeed')}</p>
      <Link
        href="/docs/cli#create-a-site-from-a-template"
        className="font-medium text-brand-600 hover:underline"
      >
        {t('siteGuide')} <ArrowUpRight className="inline size-3.5" aria-hidden="true" />
      </Link>
    </div>
  )
}

export function TemplateChanges({
  blocks,
  plan,
}: {
  blocks: InspectorData['blocks'][string][]
  plan: string
}) {
  const t = useTranslations('TemplateInspector')
  const files = [...new Set(blocks.flatMap((block) => block.files))]
  const edits = [
    ...new Map(
      blocks.flatMap((block) => block.edits.map((edit) => [edit.file, edit] as const)),
    ).values(),
  ]
  const packages = [...new Set(blocks.flatMap((block) => block.dependencies))]
  const recipe = serializeRecipe({
    components: blocks.map(({ slug, version }) => ({ slug, version })),
  })

  return (
    <div className="grid min-w-0 gap-4 text-xs leading-5 text-muted-foreground [overflow-wrap:anywhere]">
      <div>
        <p className="mb-2">{t('localPlan')}</p>
        <CommandCopyButton
          command={plan}
          ariaLabel={t('copyPlan')}
          label={t('previewPlan')}
          trackInstall={false}
        />
      </div>
      <details>
        <summary className="cursor-pointer rounded-md py-1 text-sm font-medium text-foreground focus-visible:outline-ring">
          {t('files', { count: files.length })}
        </summary>
        <ul className="mt-2 grid gap-1 font-mono">
          {files.map((file) => (
            <li key={file}>{file}</li>
          ))}
        </ul>
      </details>
      {(['registration', 'generated'] as const).map((group) => (
        <section key={group}>
          <h3 className="text-sm font-medium text-foreground">{t(group)}</h3>
          <ul className="mt-2 grid gap-2">
            {edits
              .filter((edit) => !!edit.generated === (group === 'generated'))
              .map(({ file, action }) => (
                <li key={file}>
                  <code className="text-foreground">{file}</code>
                  <p>{action}</p>
                </li>
              ))}
          </ul>
        </section>
      ))}
      {packages.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-foreground">{t('extras')}</h3>
          <p className="font-mono">{packages.join(', ')}</p>
        </section>
      )}
      <div className="grid justify-items-start gap-2 border-t border-border pt-3">
        <Link href="/docs/recipes" className="font-medium text-brand-600 hover:underline">
          {t('recipeGuide')} <ArrowUpRight className="inline size-3.5" aria-hidden="true" />
        </Link>
        <p>{t('recipeHelp')}</p>
        <CommandCopyButton command={recipe} label={t('copyRecipe')} trackInstall={false} />
      </div>
    </div>
  )
}
