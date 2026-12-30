import { buildInventory } from '../inventory'
import { writeCommandOutput } from '../command-output'
import { loadAllTemplateManifests, templatePageKey } from '../templates'

export const templatesCommand = async ({ cwd, json = false }: { cwd: string; json?: boolean }) => {
  const templates = await loadAllTemplateManifests()

  if (json) {
    writeCommandOutput(`${JSON.stringify({ templates }, null, 2)}\n`)
    return
  }

  const inventory = await buildInventory({ cwd })
  const installedNames = new Set(
    inventory.entries
      .filter((entry) => entry.installed?.status === 'installed')
      .map(({ name }) => name),
  )
  const lines = [
    `payload-components: ${templates.length} template${templates.length === 1 ? '' : 's'}`,
    '',
  ]

  for (const template of templates) {
    const installed = template.components.filter((name) => installedNames.has(name)).length

    lines.push(
      `  ${template.slug}`,
      `    ${template.summary}`,
      `    ${template.components.length} blocks (${installed} already installed), ${template.pages.length} pages`,
      `    --page ${template.pages.map((page) => templatePageKey(page) + (page.curated ? '*' : '')).join(', ')}`,
    )
  }

  lines.push(
    '',
    'Create a new site with "payload-components create-site <template>".',
    'Install blocks in an existing project with "payload-components add-template <template>".',
    'Select a page with --page <key>. Add --demo for editable sample drafts.',
    '* Use --demo --curated for authored copy. Omit --page to prepare every page in a template.',
  )

  writeCommandOutput(`${lines.join('\n')}\n`)
}
