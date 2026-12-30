import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { siteDefinitions } from './definitions'
import { templatePageKey } from '../templates'
import { templateLinks } from './blocks/destinations'
import type { SiteContext } from './types'

// Live inboxes need a way to reply. Leave "anything else" prompts optional
// when the request itself is captured by other fields on the form.
const requestFields: Record<string, string[]> = {
  'civic-council/report': ['field1', 'field2', 'email'],
  'civic-council/contact': ['field2', 'message'], // How to reach you
  'healthcare-clinic/book': ['name', 'phone'],
  'restaurant-bistro/visit': ['name', 'phone', 'field3', 'date'],
}

function contactFields(route: string, fields: unknown) {
  if (!Array.isArray(fields) || !fields.length) throw new Error(`Missing form fields in ${route}.`)
  const names = new Set(fields.map((field) => field.fieldName))
  const required = requestFields[route] ?? [names.has('email') ? 'email' : 'phone', 'message']
  if (required.some((name) => !names.has(name))) {
    throw new Error(`Check the required contact fields in ${route}.`)
  }
  return fields.map((field) => ({
    ...field,
    isRequired: field.isRequired || required.includes(field.fieldName),
  }))
}

// Use the same field definitions, drawer thumbnails, and validation as add.
// Adapt uploads at registration time so the shipped source stays untouched.
function blockRegistry(names: string[]) {
  return `import type { Block, Field } from 'payload'

${names.map((name) => `import { ${name} } from './${name}/config'`).join('\n')}

// The template supplies default artwork until an editor selects an upload.
function withArtwork(field: Field): Field {
  if (field.type === 'upload') {
    const family = field.name === 'video' ? 'video/' : 'image/'
    return { ...field, required: false, filterOptions: { mimeType: { like: family } } }
  }
  if (field.type === 'array') return { ...field, fields: field.fields.map(withArtwork) }
  return field
}

export const blocks: Block[] = [
${names.map((name) => `  ${name},`).join('\n')}
].map((block): Block => ({
  ...block,
  fields: [
    ...block.fields.map(withArtwork),
    // Anchor the design to the section, even after renaming or reordering a block.
    { name: 'templateSectionKey', type: 'text', admin: { hidden: true } },
    { name: 'templateTone', type: 'text', admin: { hidden: true } },
  ],
}))
`
}

function siteData({ template, manifest }: SiteContext, blockTypes: Map<string, string>) {
  const links = templateLinks(template)
  const pages = template.pages.map((page) => {
    const slug = templatePageKey(page)
    const curated = manifest.pages.find(({ path }) => path === page.path)?.curated
    if (!curated || curated.sections.length !== page.sections.length) {
      throw new Error(`Missing or stale layout for "${template.slug}/${slug}".`)
    }

    const layout = page.sections.map(({ componentSlug, id, tone }, index) => {
      const { component, content } = curated.sections[index]
      const blockType = blockTypes.get(component)
      if (!blockType || component !== componentSlug) {
        throw new Error(`Unexpected block "${component}" in "${template.slug}/${slug}" at "${id}".`)
      }
      const form = component === 'call-to-action-signup' || component === 'contact-routing-form'
      return {
        ...content,
        ...(form && { action: '/submit' }),
        ...(component === 'contact-routing-form' && {
          customFields: contactFields(`${template.slug}/${slug}`, content.customFields),
        }),
        blockName: id.replaceAll('-', ' '),
        blockType,
        templateSectionKey: id,
        templateTone: tone ?? 'base',
      }
    })
    return { slug, title: page.title, description: page.description, layout }
  })

  // Links also occur in nested plan arrays. Resolve every one in the seed
  // without mutating the manifest used by the existing-project installer.
  const resolveLink = (key: string, value: unknown) => {
    if (key !== 'link' || !value || typeof value !== 'object' || !('label' in value)) return value
    const label = String(value.label)
    const url = links.get(label)
    if (!url) throw new Error(`Missing destination for "${label}" in "${template.slug}".`)
    return { ...value, url }
  }
  return JSON.stringify({ pages }, resolveLink, 2) + '\n'
}

export async function addBlocks(context: SiteContext) {
  const { files, manifest, root } = context
  const definitions = await siteDefinitions(manifest.components)

  const copies = new Map<string, string>()
  for (const { name, sources } of definitions) {
    if (!sources.has(`src/blocks/${name}/config.ts`)) {
      throw new Error(`Missing block configuration for "${name}".`)
    }
    for (const { projectPath, sourcePath } of sources.values()) {
      // The public renderer is generated separately from the chosen design.
      if (projectPath.endsWith('.ts')) copies.set(projectPath, sourcePath)
    }
  }
  for (const file of ['link.ts', 'linkGroup.ts']) {
    copies.set('src/fields/' + file, path.join(root, 'payload-components/source/base/fields', file))
  }

  for (const [target, source] of copies) files.set(target, await readFile(source, 'utf8'))
  const slugs = Object.fromEntries(definitions.map(({ type, component }) => [type, component]))
  files.set(
    'src/blocks/slugs.ts',
    `export const blockSlugs: Record<string, string> = ${JSON.stringify(slugs, null, 2)}\n`,
  )
  files.set('src/blocks/index.ts', blockRegistry(definitions.map(({ name }) => name)))
  const blockTypes = new Map(definitions.map(({ component, type }) => [component, type]))
  files.set('src/site-data.json', siteData(context, blockTypes))
}
