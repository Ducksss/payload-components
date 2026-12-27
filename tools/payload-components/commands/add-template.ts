import { buildInventory } from '../inventory'
import { checkDependencyRequirements } from '../dependencies'
import { resolveInstallPlan } from '../install-plan'
import { loadManifest } from '../manifest'
import { assertManifestSupport, detectProject } from '../project'
import { TEMPLATE_DEMO_RECOVERY_URL } from '../seed/seed-script'
import { templateRunnerPath, writeTemplateSeedScripts } from '../seed/template-seed'
import { loadTemplateManifest, type TemplateInstallManifest } from '../templates'
import { printHeader } from '../utils'

import { addCommand, warnWhenNoLocalesDeclared } from './add'
import { getPayloadRunCommand } from './seed'

const formatPlan = ({
  cwd,
  demo,
  dryRun,
  installedNames,
  localized,
  template,
}: {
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
    demo ? 'Draft layout plan (sample content):' : 'Pages to assemble in /admin:',
    ...template.pages.flatMap((page) => [
      `  /${page.path} — ${page.label}`,
      `    ${page.components.join(' → ')}`,
    ]),
    ...(localized
      ? [
          '',
          'Localization:',
          `  every block's editorial text fields marked localized: true (${template.components.length} configs)`,
        ]
      : []),
  ]

  if (dryRun) {
    lines.push('', 'No files were changed and no commands ran.')
  }

  return lines.join('\n')
}

/* With --demo the CLI only writes scripts. The operator reviews and runs
 * the template seed inside the target project. */
export const addTemplateCommand = async ({
  cwd,
  demo = false,
  dryRun = false,
  localized = false,
  templateSlug,
}: {
  cwd: string
  demo?: boolean
  dryRun?: boolean
  localized?: boolean
  templateSlug: string
}) => {
  const template = await loadTemplateManifest(templateSlug)

  /* Fail on an unsupported repo shape before installing anything, rather than
     part-way through a 20-block template. */
  const project = await detectProject(cwd)

  /* Resolve every manifest, registry dependency, target constraint, and peer
   * dependency before the first block mutates the project. The install remains
   * resumable component-by-component, but a bad twentieth block can no longer
   * be discovered only after nineteen successful installs. */
  await Promise.all(
    template.components.map(async (componentName) => {
      const manifest = await loadManifest(componentName)

      assertManifestSupport(project, manifest)
      const plan = await resolveInstallPlan({ cwd, manifest })

      await checkDependencyRequirements({
        allowMissing: false,
        cwd,
        dependencies: plan.peerDependencies,
        label: 'peerDependencies',
      })
    }),
  )

  const inventory = await buildInventory({ cwd })
  const installedNames = inventory.entries
    .filter((entry) => entry.installed?.status === 'installed')
    .map(({ name }) => name)

  printHeader(formatPlan({ cwd, demo, dryRun, installedNames, localized, template }))

  if (dryRun) {
    return
  }

  for (const componentName of template.components) {
    /* One notice for the template, not one per block: a 20-block template would
       otherwise repeat the same locale warning 20 times. */
    await addCommand({ componentName, cwd, deferLocaleNotice: true, localized })
  }

  if (localized) {
    await warnWhenNoLocalesDeclared({ cwd, project })
  }

  const installed = `payload-components: installed ${template.components.length} blocks for "${template.slug}".`
  const preview = `  Preview the concept: https://www.payload-components.xyz/templates/${template.slug}`

  if (!demo) {
    printHeader(
      [
        installed,
        `  Next: create the ${template.pages.length} pages above in /admin and add each page's blocks in order.`,
        preview,
      ].join('\n'),
    )
    return
  }

  const plans = await writeTemplateSeedScripts({ cwd, project, template })
  const runner = getPayloadRunCommand(project.packageManager, templateRunnerPath(template.slug))

  printHeader(
    [
      installed,
      preview,
      '',
      `Review the generated script, then run it to create ${plans.length} draft Pages:`,
      `  ${runner}`,
      '',
      ...plans.map((plan) => `  /${plan.slug} — ${plan.label}`),
      '',
      'The CLI has not opened your database. The script creates unpublished drafts with',
      'block samples. Edit them in /admin. Reruns skip verified existing Pages.',
      'Keep at least one original block on each Page so the runner can verify its ID and marker.',
      'To finish after a conflict, run individual scripts only for Pages that were never created.',
      'Running a page script again resets its verified draft to samples.',
      `For a deleted Page, check the database and Trash first. See ${TEMPLATE_DEMO_RECOVERY_URL}`,
    ].join('\n'),
  )
}
