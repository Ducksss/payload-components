import { assertSeedLayout, detectProject } from '../project'
import { TEMPLATE_DEMO_RECOVERY_URL } from '../seed/seed-script'
import { selectedTemplateRunnerPath, writeTemplateSeedScripts } from '../seed/template-seed'
import { loadState } from '../state'
import { loadTemplateManifest, selectTemplatePages, templatePageKey } from '../templates'
import { printHeader } from '../utils'

import { warnWhenNoLocalesDeclared } from './add'
import { addBatchCommand } from './add-batch'
import { getPayloadRunCommand } from './seed'

import type { TemplateInstallManifest, TemplateInstallPage } from '../templates'

const editorialWork = (page: TemplateInstallPage) => {
  if (!page.curated) return []
  const { placeholderMedia, unresolvedActions, unresolvedLinks } = page.curated
  return [
    ...unresolvedLinks.map(({ label, section }) => `    Replace # for "${label}" in ${section}.`),
    ...unresolvedActions.map(
      ({ action, label, section }) =>
        action
          ? `    Configure a handler for "${label}" in ${section} (${action}) before using this form.`
          : `    "${label}" in ${section} is disabled. Set a same-origin action and verify the form fields before publishing.`,
    ),
    ...(placeholderMedia.length
      ? [`    Replace the generated placeholder media in ${placeholderMedia.join(', ')}.`]
      : []),
  ]
}

const formatPlan = ({
  curated,
  cwd,
  demo,
  dryRun,
  installedNames,
  localized,
  template,
}: {
  curated: boolean
  cwd: string
  demo: boolean
  dryRun: boolean
  installedNames: string[]
  localized: boolean
  template: TemplateInstallManifest
}) => {
  const pending = template.components.filter((name) => !installedNames.includes(name))
  const lines = [
    dryRun
      ? `payload-components: dry run for template "${template.slug}" in ${cwd}`
      : `payload-components: installing template "${template.slug}" into ${cwd}`,
    `  ${template.title} — ${template.summary}`,
    '',
    `Blocks (${template.components.length}, ${pending.length} not yet installed):`,
    ...template.components.map(
      (name) => `  ${name}${installedNames.includes(name) ? ' (already installed)' : ''}`,
    ),
    '',
    demo
      ? `Draft layout plan (${curated ? 'curated copy' : 'sample content'}):`
      : 'Pages to assemble in /admin:',
    ...template.pages.flatMap((page) => [
      `  /${page.path} — ${page.label}`,
      `    ${page.components.join(' → ')}`,
      ...(curated
        ? editorialWork(page)
        : [
            page.curated
              ? `    Preview copy available with --page ${templatePageKey(page)} --demo --curated.`
              : '    Editable samples only.',
            ...(dryRun ? editorialWork(page) : []),
            ...(page.curatedIssues?.map(({ section, reason }) => `    ${section} — ${reason}`) ??
              []),
          ]),
    ]),
    ...(localized
      ? [
          '',
          'Localization:',
          `  every block's editorial text fields marked localized: true (${template.components.length} configs)`,
        ]
      : []),
  ]

  return lines.join('\n')
}

/* With --demo the CLI only writes scripts. The operator reviews and runs
 * the template seed inside the target project. */
export const addTemplateCommand = async ({
  curated = false,
  cwd,
  demo = false,
  dryRun = false,
  localized = false,
  page,
  templateSlug,
  verbose,
}: {
  curated?: boolean
  cwd: string
  demo?: boolean
  dryRun?: boolean
  localized?: boolean
  page?: string
  templateSlug: string
  verbose?: boolean
}) => {
  if (curated && !demo) throw new Error('--curated requires --demo.')
  const template = selectTemplatePages(await loadTemplateManifest(templateSlug), page, curated)
  const project = await detectProject(cwd)
  if (demo) await assertSeedLayout(project)
  const state = await loadState(cwd)
  const installedNames = template.components.filter(
    (name) => state.components[name]?.status === 'installed',
  )

  printHeader(formatPlan({ curated, cwd, demo, dryRun, installedNames, localized, template }))

  // The shared batch preflights the full union, previews the combined diff
  // and runs each generator once. Template seeds always run separately.
  await addBatchCommand({
    componentNames: template.components,
    cwd,
    deferLocaleNotice: true,
    ...(verbose ? { verbose } : {}),
    dryRun,
    localized,
    project,
  })

  if (dryRun) {
    printHeader('No files were changed and no commands ran.')
    return
  }

  if (localized) await warnWhenNoLocalesDeclared({ cwd, project })

  const installed = `payload-components: installed ${template.components.length} blocks for "${template.slug}".`
  const preview = `  Preview the concept: https://www.payload-components.xyz/templates/${template.slug}${page ? '/preview' + (page === 'home' ? '' : '/' + page) : ''}`

  if (!demo) {
    printHeader(
      [
        installed,
        `  Next: create ${template.pages.length === 1 ? 'the page' : `the ${template.pages.length} pages`} above in /admin and add the blocks in order.`,
        preview,
      ].join('\n'),
    )
    return
  }

  const plans = await writeTemplateSeedScripts({ curated, cwd, project, template })
  const runner = getPayloadRunCommand(
    project.packageManager,
    selectedTemplateRunnerPath(template, curated),
  )

  printHeader(
    [
      installed,
      preview,
      '',
      `Review the generated script, then run it to create ${plans.length} draft Page${plans.length === 1 ? '' : 's'}:`,
      `  ${runner}`,
      '',
      ...plans.map((plan) => `  /${plan.slug} — ${plan.label}`),
      '',
      'The CLI has not opened your database. The script creates unpublished drafts with',
      `${curated ? 'curated copy' : 'block samples'}. Edit them in /admin. Reruns skip verified existing Pages, even when switching content modes.`,
      ...(curated
        ? [
            'Review links, forms and media before publishing. Preview themes and site navigation stay separate.',
          ]
        : []),
      'Keep at least one original block on each Page so the runner can verify its ID and marker.',
      'To finish after a conflict, run individual scripts only for Pages that were never created.',
      `Running a page script again resets its verified draft to ${curated ? 'curated copy' : 'samples'} and discards edits.`,
      'An explicit reset requires the original slug, a generated title and the original first block. Back up your draft first.',
      `For a deleted Page, check the database and Trash first. See ${TEMPLATE_DEMO_RECOVERY_URL}`,
    ].join('\n'),
  )
}
