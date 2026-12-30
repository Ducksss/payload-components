import { lstat, mkdir } from 'node:fs/promises'
import path from 'node:path'

import {
  ensureSafeProjectDirectory,
  readSafeProjectFile,
  removeSafeProjectDirectoryIfEmpty,
  resolveSafeProjectPath,
} from '../safe-path'
import { inspectSection, type SectionField } from '../section-props'
import { commitFileChanges, printHeader } from '../utils'

const existing = async (filePath: string) =>
  lstat(filePath).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return undefined
    throw error
  })

const required = (field: SectionField) => !field.optional && !field.nullable

// A Payload group inherits requiredness from any required child. Give
// optional objects a zero-or-one row so editors can leave them completely out.
const singleRow = (field: SectionField) => field.type === 'group' && !required(field)

const configFields = (fields: SectionField[]): object[] =>
  fields.map((field) => ({
    name: field.name,
    type: singleRow(field) ? 'array' : field.type,
    ...(singleRow(field) && { maxRows: 1 }),
    ...(required(field) && { required: true }),
    ...(field.type === 'select' && { options: field.options }),
    ...(field.type === 'group' && { fields: configFields(field.fields) }),
    ...(field.type === 'array' && { fields: configFields(field.row) }),
  }))

const objectType = (fields: SectionField[], space: string): string =>
  '{\n' +
  fields
    .map((field) => {
      const nested = space + '  '
      let type: string
      switch (field.type) {
        case 'group':
          type = objectType(field.fields, nested) + (singleRow(field) ? '[]' : '')
          break
        case 'array':
          type = objectType(field.row, nested) + '[]'
          break
        case 'select':
          type = field.options.map((value) => JSON.stringify(value)).join(' | ')
          break
        case 'number':
          type = 'number'
          break
        case 'checkbox':
          type = 'boolean'
          break
        default:
          type = 'string'
      }
      return `${nested}${field.name}${required(field) ? ': ' : '?: '}${type}${required(field) ? '' : ' | null'}`
    })
    .join('\n') +
  '\n' +
  space +
  '}'

// Never spread a whole block or array row into the source section. Payload
// adds its own id / blockType and returns null for unset optional fields.
const propsObject = (fields: SectionField[], variable: string, indent: string): string => {
  const space = indent + '  '
  const lines = fields.map((field) => {
    const ref = `${variable}.${field.name}${singleRow(field) ? '?.[0]' : ''}`
    let value = ref
    if (field.type === 'group') value = propsObject(field.fields, ref, space)
    if (field.type === 'array') {
      const row = field.scalar ? 'row.value' : '(' + propsObject(field.row, 'row', space) + ')'
      value = `${ref}.map((row) => ${row})`
    }
    if (field.optional) return `${space}...(${ref} == null ? {} : { ${field.name}: ${value} }),`
    return `${space}${field.name}: ${field.nullable ? ref + ' == null ? null : ' : ''}${value},`
  })
  return '{\n' + lines.join('\n') + '\n' + indent + '}'
}

const reviewFields = (fields: SectionField[], prefix = ''): string[] =>
  fields.flatMap((field) => {
    const key = prefix + field.name
    const type = singleRow(field) ? 'array, maxRows 1' : field.type
    const hint = /(href|url|src|image|video|html)$/i.test(field.name)
      ? ' — review allowed values and media handling'
      : ''
    const label = `  ${key} → ${type} (${required(field) ? 'required' : 'optional'})${hint}`
    if (field.type === 'group')
      return [label, ...reviewFields(field.fields, key + (singleRow(field) ? '[].' : '.'))]
    if (field.type === 'array') return [label, ...reviewFields(field.row, key + '[].')]
    return [label]
  })

export const convertCommand = async ({
  cwd,
  source,
  dryRun = false,
}: {
  cwd: string
  source: string
  dryRun?: boolean
}) => {
  if (!source || !source.endsWith('.tsx')) {
    throw new Error('Usage: payload-components convert <section.tsx> [--cwd <project>] [--dry-run]')
  }
  const input = await resolveSafeProjectPath({ cwd, targetPath: path.resolve(cwd, source) })
  if (/[?#\\\x00-\x1f]/.test(input.relativePath.split(path.sep).join('/'))) {
    throw new Error('Use a TSX path without control, query or fragment characters.')
  }
  const { name, fields, isDefault } = inspectSection(
    await readSafeProjectFile({ cwd, filePath: input.path }),
  )
  const slug = name[0].toLowerCase() + name.slice(1)
  const label = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
  const src = await resolveSafeProjectPath({ cwd, targetPath: path.resolve(cwd, 'src') })
  const folder = await resolveSafeProjectPath({
    cwd,
    targetPath: path.join(
      (await existing(src.path)) ? src.path : src.canonicalRoot,
      'blocks',
      name,
    ),
  })
  if (await existing(folder.path)) {
    throw new Error(
      `Refusing to overwrite ${folder.relativePath}. Choose a different component name or review the existing files.`,
    )
  }
  const relative = path.relative(folder.path, input.path).slice(0, -4).split(path.sep).join('/')
  const specifier = JSON.stringify(relative.startsWith('../') ? relative : './' + relative)
  const config = {
    slug,
    interfaceName: name + 'Block',
    labels: { singular: label, plural: label + ' Blocks' },
    admin: { group: 'Local sections' },
    fields: configFields(fields),
  }
  const files = [
    {
      filePath: path.join(folder.path, 'config.ts'),
      content: `import type { Block } from 'payload'

export const ${name}: Block = ${JSON.stringify(config, null, 2)}
`,
    },
    {
      filePath: path.join(folder.path, 'Component.tsx'),
      content: `import ${isDefault ? 'Section' : '{ ' + name + ' as Section }'} from ${specifier}

type Props = ${objectType(fields, '')} & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

export function ${name}Block(data: Props) {
  const props = ${propsObject(fields, 'data', '  ')}
  return (
    <div className={data.className} id={data.id ? \`block-\${data.id}\` : undefined}>
      <Section {...props} />
    </div>
  )
}
`,
    },
  ]

  if (!dryRun) {
    await ensureSafeProjectDirectory({ cwd, directoryPath: path.dirname(folder.path) })
    // Exclusively reserve this new directory. A concurrent conversion cannot
    // clobber a previously reviewed scaffold, even if it passed preflight.
    await mkdir(folder.path)
    try {
      await commitFileChanges(files, { cwd })
    } catch (error) {
      await removeSafeProjectDirectoryIfEmpty({ cwd, directoryPath: folder.path })
      throw error
    }
  }
  printHeader(
    `${dryRun ? 'Preview' : 'Created'} ${folder.relativePath} from ${input.relativePath}\n${reviewFields(fields).join('\n')}`,
  )
  for (const file of files) {
    printHeader(
      path.relative(input.canonicalRoot, file.filePath) + (dryRun ? '\n' + file.content : ''),
    )
  }
  printHeader(`Review before wiring. Check required fields, URL validation, media, defaults and unique slugs.
1. Import ${name} from the generated config.ts and add it to Pages layout.blocks.
2. Import ${name}Block from Component.tsx and add ${slug}: ${name}Block to RenderBlocks blockComponents.
3. Run generate:types and generate:importmap, type-check, then preview a saved page.
${dryRun ? 'Dry run. No files written.' : 'Only the two scaffold files were created. The original section and host wiring are unchanged.'}`)
}
