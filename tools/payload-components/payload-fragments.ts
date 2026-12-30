/* Payload fragment wiring: register an installed block in the consumer's
 * RenderBlocks map and in the Pages layout field's blocks list, remove that
 * wiring again, and verify it is in place.
 *
 * Patching is text-anchored with a dedup check before every insert, so a re-run
 * is a no-op. When an anchor is missing the file is left unchanged and the error
 * names the exact edits to make by hand. Callers pass the host files that
 * detectProject resolved; the canonical starter paths are the default. */

import { parse, parseExpression } from '@babel/parser'
import { isReferenced, traverse } from '@babel/types'
import type { Node, ObjectExpression } from '@babel/types'

import type {
  ComponentManifest,
  DetectedProject,
  PayloadFragment,
  ResolvedHostFiles,
} from './types'
import type { DelimiterRange } from './source-scanner'

import { CANONICAL_HOST_FILES, getAbsolutePath, normalizeFileList } from './project-paths'
import { readSafeProjectFile } from './safe-path'
import {
  findDirectProperty,
  findDirectShorthand,
  findNamedImportRange,
  findTopLevelObject,
  hasNamedImport,
  insertLineBeforeAnchor,
  isDirectValueTerminated,
  maskIgnoredSource,
} from './source-scanner'
import { commitFileChanges } from './utils'
import { editorHosts } from './constants'
import { planEditorFragment } from './editor-fragments'
export { formatPayloadFragmentDiff } from './wiring-diff'

const renderBlocksAnchor = 'const blockComponents = {'
const pagesAnchor = 'export const Pages: CollectionConfig'

const findRenderBlocksObject = (source: string) =>
  findTopLevelObject(source, /\bconst\s+blockComponents\s*=\s*\{/g)

/* An aliased or type-only specifier cannot supply the runtime binding the
   mapping uses. Report drift in doctor and refuse to patch those imports. */
const pageImportState = (source: string, { importName, importPath }: PayloadFragment) => {
  const specifier = findNamedImportRange({ source, importName, importPath })
  if (!specifier) return 'absent'
  return maskIgnoredSource(source)
    .slice(specifier.braceStart + 1, specifier.braceEnd)
    .split(',')
    .some((name) => name.trim() === importName)
    ? 'present'
    : 'unsupported'
}

const assertPageImportShape = (source: string, fragment: PayloadFragment, projectPath: string) => {
  if (fragment.kind !== 'renderBlocks' && fragment.kind !== 'pagesLayout') return
  if (pageImportState(source, fragment) === 'unsupported') {
    throw new Error(
      `Unable to wire ${projectPath}: expected an unaliased value import of ${fragment.importName} from ${fragment.importPath}. Review the existing import before retrying.`,
    )
  }
}

const directObjectEntry = ({
  importName,
  key,
  range,
  source,
}: {
  importName: string
  key: string
  range: DelimiterRange
  source: string
}) => {
  const maskedSource = maskIgnoredSource(source)
  const property = findDirectProperty({ object: range, propertyName: key, source })
  if (!property || !maskedSource.startsWith(importName, property.valueStart)) return
  return isDirectValueTerminated({
    containerEnd: range.end,
    maskedSource,
    valueEnd: property.valueStart + importName.length - 1,
  })
    ? { start: property.start, end: property.valueStart + importName.length }
    : undefined
}

type Member = ObjectExpression['properties'][number]
const keyIs = (member: Member, key: string) =>
  member.type !== 'SpreadElement' &&
  !member.computed &&
  ((member.key.type === 'Identifier' && member.key.name === key) ||
    (member.key.type === 'StringLiteral' && member.key.value === key))

// Ignore TypeScript's literal assertion, never a runtime computation.
const literalValue = (value: Node) =>
  value.type === 'TSAsExpression' &&
  value.typeAnnotation.type === 'TSTypeReference' &&
  value.typeAnnotation.typeName.type === 'Identifier' &&
  value.typeAnnotation.typeName.name === 'const'
    ? value.expression
    : value

const property = (object: ObjectExpression, key: string) => {
  const members = object.properties.filter((member) => keyIs(member, key))
  const [member] = members
  if (members.length !== 1 || member.type !== 'ObjectProperty') return
  if (
    object.properties.some(
      (other) => (other.type === 'SpreadElement' || other.computed) && other.start! > member.start!,
    )
  )
    return
  return literalValue(member.value)
}

const literalString = (object: ObjectExpression, key: string) => {
  const value = property(object, key)
  return value?.type === 'StringLiteral' ? value.value : undefined
}

const objects = (object: ObjectExpression, key: string): ObjectExpression[] => {
  const value = property(object, key)
  if (value?.type !== 'ArrayExpression') return []
  return value.elements.flatMap((entry) => {
    const element = entry && literalValue(entry)
    return element?.type === 'ObjectExpression' ? [element] : []
  })
}

/* Only descend through literal Payload field containers. Named tabs and groups
   change the storage path. Earlier installers could register a block there, so
   keep that exact registration maintainable without adding another one. */
const inspectPagesLayout = (
  source: string,
  blockName?: string,
  hasImport = false,
): { range?: DelimiterRange; entry?: DelimiterRange; issue?: string } => {
  const pages = findTopLevelObject(
    source,
    /\bexport\s+const\s+Pages\s*:\s*CollectionConfig(?:\s*<[^>]+>)?\s*=\s*\{/g,
  )
  if (!pages) return {}
  const config = parseExpression(source.slice(pages.start, pages.end + 1), {
    plugins: ['typescript'],
    sourceType: 'module',
    startIndex: pages.start,
  })
  if (config.type !== 'ObjectExpression') return {}

  const layouts: { field: ObjectExpression; nested: boolean }[] = []
  const collectFields = (container: ObjectExpression, nested: boolean) => {
    for (const field of objects(container, 'fields')) {
      // Count a layout even if a later property would shadow it. Otherwise a
      // second candidate could be mistaken for an unambiguous field.
      if (
        field.properties.some((member) => {
          if (member.type !== 'ObjectProperty' || !keyIs(member, 'name')) return false
          const name = literalValue(member.value)
          return name.type === 'StringLiteral' && name.value === 'layout'
        })
      )
        layouts.push({ field, nested })
      const type = literalString(field, 'type')
      if (type === 'tabs') {
        for (const tab of objects(field, 'tabs')) {
          const named = tab.properties.some(
            (entry) => entry.type === 'SpreadElement' || entry.computed || keyIs(entry, 'name'),
          )
          collectFields(tab, nested || named)
        }
      } else if (type === 'group' || type === 'row' || type === 'collapsible') {
        collectFields(field, nested || type === 'group')
      }
    }
  }
  collectFields(config, false)

  const [layout] = layouts
  if (!layout) return {}
  const { field, nested } = layout
  if (layouts.length !== 1) {
    return { issue: 'expected exactly one Pages.layout field of type "blocks"' }
  }
  if (field.properties.some((member) => keyIs(member, 'blockReferences'))) {
    return {
      issue:
        'Pages.layout uses blockReferences. Keep global block registration and wire this block manually, or migrate the field to an inline blocks array before retrying. Do not mix both modes',
    }
  }
  const blocks = property(field, 'blocks')
  const matches =
    blocks?.type === 'ArrayExpression'
      ? blocks.elements.filter(
          (element) =>
            element?.type === 'Identifier' &&
            element.name === blockName &&
            !element.extra?.parenthesized,
        )
      : []
  if (matches.length > 1)
    return { issue: `Pages.layout contains duplicate registrations for ${blockName}` }
  const [entry] = matches
  // A leading spread cannot override the explicit name, type and blocks. It
  // could still contribute blockReferences, so never extend or seed this list.
  const explicit =
    literalString(field, 'name') === 'layout' && literalString(field, 'type') === 'blocks'
  const existing = explicit && entry && hasImport
  if (
    field.properties.some((member) =>
      member.type === 'SpreadElement' ? !existing : member.computed,
    )
  ) {
    return {
      issue:
        'Pages.layout uses computed or spread properties that may override blocks or provide blockReferences. Make the field options explicit before retrying',
    }
  }
  if (!explicit) return { issue: 'expected exactly one Pages.layout field of type "blocks"' }
  if (nested && !existing) {
    return {
      issue:
        'The layout is inside a named tab or group. New registrations and demo scripts require a top-level Pages.layout field',
    }
  }
  if (blocks?.type !== 'ArrayExpression') {
    return {
      issue:
        'Pages.layout needs an inline blocks: [...] array. For a shared list such as blocks: layoutBlocks, use blocks: [...layoutBlocks] before retrying',
    }
  }
  return {
    range: { start: blocks.start!, end: blocks.end! - 1 },
    entry: entry ? { start: entry.start!, end: entry.end! } : undefined,
  }
}

// Demo scripts always write page.layout. Reject maintenance-only hosts before
// an add (including a dry run) changes any files, and again for standalone seed.
export const assertSeedLayout = async ({ cwd, hostFiles }: DetectedProject) => {
  const source = await readSafeProjectFile({
    cwd,
    filePath: getAbsolutePath(cwd, hostFiles.pagesLayout),
  })
  const { range, issue } = inspectPagesLayout(source)
  if (!range)
    throw new Error(
      `Cannot seed ${hostFiles.pagesLayout}. ${issue ?? 'Cannot locate a top-level Pages.layout blocks field'}. No demo script was written.`,
    )
}

/* Grow a span to swallow the line it sits on, but only when the span is alone
   on that line — never take a neighbour's code with it. */
const expandToOwnLine = ({
  end,
  maskedSource,
  source,
  start,
}: {
  end: number
  maskedSource: string
  source: string
  start: number
}) => {
  const lineStart = source.lastIndexOf('\n', start - 1) + 1
  const expandedStart = source.slice(lineStart, start).trim() === '' ? lineStart : start
  let cursor = end

  while (maskedSource[cursor] === ' ' || maskedSource[cursor] === '\t') {
    cursor += 1
  }

  if (maskedSource[cursor] === '\r') {
    cursor += 1
  }

  if (maskedSource[cursor] === '\n') {
    return { end: cursor + 1, start: expandedStart }
  }

  return { end, start }
}

const removeNamedImport = ({
  importName,
  importPath,
  source,
}: {
  importName: string
  importPath: string
  source: string
}) => {
  const range = findNamedImportRange({ importName, importPath, source })

  if (!range) {
    return source
  }

  const remainingSpecifiers = source
    .slice(range.braceStart + 1, range.braceEnd)
    .split(',')
    .map((specifier) => specifier.trim())
    .filter(Boolean)
    .filter((specifier) => specifier !== importName && !specifier.startsWith(`${importName} as `))

  if (remainingSpecifiers.length > 0) {
    return `${source.slice(0, range.braceStart + 1)} ${remainingSpecifiers.join(', ')} ${source.slice(range.braceEnd)}`
  }

  const { end, start } = expandToOwnLine({
    end: range.statementEnd,
    maskedSource: maskIgnoredSource(source),
    source,
    start: range.statementStart,
  })

  return `${source.slice(0, start)}${source.slice(end)}`
}

const removeRenderBlocksFragment = (
  source: string,
  fragment: Extract<PayloadFragment, { kind: 'renderBlocks' }>,
) => {
  const objectRange = findRenderBlocksObject(source)
  let sourceWithoutEntry = source

  if (objectRange) {
    const entry = directObjectEntry({
      range: objectRange,
      source,
      importName: fragment.importName,
      key: fragment.blockSlug,
    })
    if (entry) {
      const maskedSource = maskIgnoredSource(source)
      let entryEnd = entry.end
      while (maskedSource[entryEnd] === ' ' || maskedSource[entryEnd] === '\t') entryEnd += 1
      if (maskedSource[entryEnd] === ',') entryEnd += 1
      const { end, start } = expandToOwnLine({
        end: entryEnd,
        maskedSource,
        source,
        start: entry.start,
      })
      sourceWithoutEntry = source.slice(0, start) + source.slice(end)
    }
  }

  return removeNamedImport({
    importName: fragment.importName,
    importPath: fragment.importPath,
    source: sourceWithoutEntry,
  })
}

const removePagesLayoutFragment = (
  source: string,
  fragment: Extract<PayloadFragment, { kind: 'pagesLayout' }>,
) => {
  const hasImport = pageImportState(source, fragment) === 'present'
  const {
    range: blocksRange,
    issue,
    entry,
  } = inspectPagesLayout(source, fragment.blockName, hasImport)
  if (entry && !hasImport) {
    throw new Error(
      `Unable to remove ${fragment.blockName} safely. Its layout entry has no matching import from ${fragment.importPath}. Check which block the entry uses before retrying.`,
    )
  }
  if (!blocksRange && hasImport) {
    throw new Error(
      `Unable to remove ${fragment.blockName} safely. ${issue ?? 'Cannot locate Pages.layout'}. Check its registration before removing the import.`,
    )
  }
  let sourceWithoutEntry = source

  if (blocksRange && entry) {
    let { start, end } = entry
    const after = source.slice(end, blocksRange.end).match(/^[ \t]*,[ \t]*/)?.[0]
    if (after) {
      end += after.length
    } else {
      start -= source.slice(blocksRange.start + 1, start).match(/,[ \t]*$/)?.[0].length ?? 0
    }
    const span = expandToOwnLine({ start, end, maskedSource: source, source })
    sourceWithoutEntry = source.slice(0, span.start) + source.slice(span.end)
  }

  const updated = removeNamedImport({
    importName: fragment.importName,
    importPath: fragment.importPath,
    source: sourceWithoutEntry,
  })
  if (hasImport) {
    const { program } = parse(updated, { plugins: ['typescript'], sourceType: 'module' })
    traverse(program, (node, ancestors) => {
      const parent = ancestors.at(-1)?.node
      if (
        node.type === 'Identifier' &&
        node.name === fragment.importName &&
        parent &&
        isReferenced(node, parent, ancestors.at(-2)?.node)
      ) {
        throw new Error(
          `Unable to remove ${fragment.blockName} safely. Its import is still referenced outside the layout registration.`,
        )
      }
    })
  }
  return updated
}

/* Anchor failures are the likeliest way a real consumer project stalls: the file
   is present, the CLI refuses to guess at a shape it does not recognize, and the
   user is left holding an install that stopped halfway. Naming only the anchor
   makes that a research task. Name the file, what was missing, and the exact
   lines the install would have written, so the fallback is a paste. */
const describeFragmentFailure = ({
  edits,
  filePath,
  missing,
}: {
  edits: string[]
  filePath: string
  missing: string
}) =>
  [
    `Unable to wire ${filePath}: ${missing}. The file was left unchanged.`,
    'Restore the expected structure before retrying, or wire the component manually after copying its source:',
    ...edits.map((edit) => `  ${edit}`),
  ].join('\n')

/* Do not split consumer expressions on commas. Keep comments, nested calls,
   spreads and spacing untouched. Put any required comma before a line comment. */
const appendEntry = (source: string, range: DelimiterRange, item: string, multiline: boolean) => {
  const body = source.slice(range.start + 1, range.end)
  const code = maskIgnoredSource(body).trimEnd()
  const separator = code && !code.endsWith(',') ? ',' : ''
  const separated = body.slice(0, code.length) + separator + body.slice(code.length)
  const newline = source.includes('\r\n') ? '\r\n' : '\n'
  const lastLine = separated.slice(separated.lastIndexOf('\n') + 1)
  const line = multiline ? item : `  ${item},`
  let replacement: string
  if (separated.includes('\n') && !lastLine.trim()) {
    replacement = separated + line + newline + lastLine
  } else if (multiline) {
    replacement = separated.trimEnd() + newline + line + newline
  } else {
    const gap = separated && !/\s$/.test(separated) ? ' ' : ''
    replacement = separated + gap + item + (code.endsWith(',') ? ',' : '')
  }
  return source.slice(0, range.start + 1) + replacement + source.slice(range.end)
}

const applyRenderBlocksFragment = (
  source: string,
  fragment: Extract<PayloadFragment, { kind: 'renderBlocks' }>,
  filePath: string,
) => {
  const importLine = `import { ${fragment.importName} } from '${fragment.importPath}'`
  const propertyLine = `  ${fragment.blockSlug}: ${fragment.importName},`
  /* Against the original source, never the in-memory patched copy: nothing is
     written when a fragment fails, so an import this run would have added is
     still absent on disk. Listing one the file already has would have the user
     paste a duplicate. */
  const hasImportOnDisk = hasNamedImport(source, fragment.importName, fragment.importPath)
  const describeFailure = (missing: string) =>
    describeFragmentFailure({
      edits: [
        ...(hasImportOnDisk ? [] : [importLine]),
        `${propertyLine.trim()}  <- inside the blockComponents object`,
      ],
      filePath,
      missing,
    })
  const sourceWithImport = insertLineBeforeAnchor({
    anchor: renderBlocksAnchor,
    describeMissingAnchor: () =>
      describeFailure(`the insertion anchor "${renderBlocksAnchor}" is missing`),
    isPresent: (current) => hasNamedImport(current, fragment.importName, fragment.importPath),
    line: source.includes('\r\n') ? importLine + '\r' : importLine,
    source,
  })
  const objectRange = findRenderBlocksObject(sourceWithImport)

  if (!objectRange) {
    throw new Error(describeFailure('the blockComponents object could not be read'))
  }

  if (
    directObjectEntry({
      importName: fragment.importName,
      key: fragment.blockSlug,
      range: objectRange,
      source: sourceWithImport,
    })
  ) {
    return sourceWithImport
  }

  const key = { object: objectRange, propertyName: fragment.blockSlug, source: sourceWithImport }
  if (findDirectProperty(key) || findDirectShorthand(key)) {
    throw new Error(
      `Unable to wire ${filePath}: blockComponents already maps "${fragment.blockSlug}" to another renderer. Resolve the conflict before retrying.`,
    )
  }
  return appendEntry(sourceWithImport, objectRange, propertyLine, true)
}

const applyPagesLayoutFragment = (
  source: string,
  fragment: Extract<PayloadFragment, { kind: 'pagesLayout' }>,
  filePath: string,
) => {
  const importLine = `import { ${fragment.importName} } from '${fragment.importPath}'`
  const hasImportOnDisk = hasNamedImport(source, fragment.importName, fragment.importPath)
  const describeFailure = (missing: string) =>
    describeFragmentFailure({
      edits: [
        ...(hasImportOnDisk ? [] : [importLine]),
        `${fragment.blockName}  <- added to the "layout" field's blocks: [] list`,
      ],
      filePath,
      missing,
    })
  const sourceWithImport = insertLineBeforeAnchor({
    anchor: pagesAnchor,
    describeMissingAnchor: () =>
      describeFailure(`the insertion anchor "${pagesAnchor}" is missing`),
    isPresent: (current) => hasNamedImport(current, fragment.importName, fragment.importPath),
    line: source.includes('\r\n') ? importLine + '\r' : importLine,
    source,
  })
  const {
    range: blocksRange,
    issue,
    entry,
  } = inspectPagesLayout(sourceWithImport, fragment.blockName, hasImportOnDisk)
  if (issue) throw new Error(`Unable to wire ${filePath}: ${issue}. The file was left unchanged.`)

  if (!blocksRange) {
    throw new Error(describeFailure('the "layout" field\'s blocks: [] list could not be read'))
  }

  if (entry) return sourceWithImport

  return appendEntry(sourceWithImport, blocksRange, fragment.blockName, false)
}

export const preparePayloadFragments = async (
  cwd: string,
  fragments: PayloadFragment[],
  hostFiles: ResolvedHostFiles = CANONICAL_HOST_FILES,
) => {
  const touchedFiles = new Set<string>()
  const originalSources = new Map<string, string>()
  const sources = new Map<string, string>()

  for (const fragment of fragments) {
    const projectPath = { ...hostFiles, ...editorHosts }[fragment.kind]
    const filePath = getAbsolutePath(cwd, projectPath)
    const existing = sources.get(projectPath) ?? (await readSafeProjectFile({ cwd, filePath }))
    originalSources.set(projectPath, originalSources.get(projectPath) ?? existing)
    assertPageImportShape(existing, fragment, projectPath)
    const updated =
      fragment.kind === 'renderBlocks'
        ? applyRenderBlocksFragment(existing, fragment, hostFiles.renderBlocks)
        : fragment.kind === 'pagesLayout'
          ? applyPagesLayoutFragment(existing, fragment, hostFiles.pagesLayout)
          : planEditorFragment(existing, fragment).updated

    sources.set(projectPath, updated)
    touchedFiles.add(projectPath)
  }

  const changes = [...sources].flatMap(([projectPath, content]) => {
    const original = originalSources.get(projectPath)!
    if (original === content) return []
    // Keep text-anchored patches, but reject invalid output (e.g. duplicate
    // import bindings) before touching the registry or any project file.
    try {
      parse(content, {
        sourceType: 'module',
        plugins: projectPath.endsWith('.tsx') ? ['typescript', 'jsx'] : ['typescript'],
      })
    } catch (error) {
      throw new Error(
        `Unable to wire ${projectPath}: proposed edits do not parse. ${error instanceof Error ? error.message : error}`,
      )
    }
    return [{ content, filePath: getAbsolutePath(cwd, projectPath), original, projectPath }]
  })
  return { changes, touchedFiles: normalizeFileList([...touchedFiles]) }
}

export const applyPreparedPayloadFragments = async (
  cwd: string,
  prepared: Awaited<ReturnType<typeof preparePayloadFragments>>,
) => {
  // Registry/dependency installs run between preflight and this commit. Never
  // replace a changed host with a stale copy planned before they ran.
  for (const { filePath, original, projectPath } of prepared.changes) {
    if ((await readSafeProjectFile({ cwd, filePath })) !== original) {
      throw new Error(
        `${projectPath} changed after preflight. Review the new wiring and retry. No planned host edits were applied.`,
      )
    }
  }
  await commitFileChanges(prepared.changes, { cwd })
  return prepared.touchedFiles
}

export const applyPayloadFragments = async (
  cwd: string,
  fragments: PayloadFragment[],
  hostFiles: ResolvedHostFiles = CANONICAL_HOST_FILES,
) => applyPreparedPayloadFragments(cwd, await preparePayloadFragments(cwd, fragments, hostFiles))

/* Exact inverse of applyPayloadFragments: unregister the block and drop the
   import it added. Missing wiring is not an error — removal has to be as
   idempotent as install, so a half-removed repo can be finished off safely. */
export const preparePayloadFragmentRemoval = async (
  cwd: string,
  fragments: PayloadFragment[],
  hostFiles: ResolvedHostFiles = CANONICAL_HOST_FILES,
  force = false,
) => {
  const touchedFiles = new Set<string>()
  const originalSources = new Map<string, string>()
  const sources = new Map<string, string>()

  for (const fragment of fragments) {
    const projectPath = { ...hostFiles, ...editorHosts }[fragment.kind]
    const filePath = getAbsolutePath(cwd, projectPath)
    const existing = sources.get(projectPath) ?? (await readSafeProjectFile({ cwd, filePath }))
    originalSources.set(projectPath, originalSources.get(projectPath) ?? existing)
    assertPageImportShape(existing, fragment, projectPath)
    const updated =
      fragment.kind === 'renderBlocks'
        ? removeRenderBlocksFragment(existing, fragment)
        : fragment.kind === 'pagesLayout'
          ? removePagesLayoutFragment(existing, fragment)
          : planEditorFragment(existing, fragment, true, force).updated

    if (updated !== existing) {
      sources.set(projectPath, updated)
      touchedFiles.add(projectPath)
    }
  }

  const changes = [...sources.entries()]
    .filter(([projectPath, content]) => content !== originalSources.get(projectPath))
    .map(([projectPath, content]) => ({
      content,
      filePath: getAbsolutePath(cwd, projectPath),
    }))

  return { changes, touchedFiles: normalizeFileList([...touchedFiles]) }
}

export const removePayloadFragments = async (
  cwd: string,
  fragments: PayloadFragment[],
  hostFiles: ResolvedHostFiles = CANONICAL_HOST_FILES,
) => {
  const prepared = await preparePayloadFragmentRemoval(cwd, fragments, hostFiles)

  await commitFileChanges(prepared.changes, { cwd })

  return prepared.touchedFiles
}

export const verifyInstalledPayloadFragments = async ({
  cwd,
  hostFiles = CANONICAL_HOST_FILES,
  manifest,
}: {
  cwd: string
  hostFiles?: ResolvedHostFiles
  manifest: Pick<ComponentManifest, 'payloadFragments'>
}) => {
  const missingFragments: string[] = []

  for (const fragment of manifest.payloadFragments) {
    if (fragment.kind !== 'pagesLayout' && fragment.kind !== 'renderBlocks') {
      const source = await readSafeProjectFile({
        cwd,
        filePath: getAbsolutePath(cwd, editorHosts[fragment.kind]),
      })
      missingFragments.push(...planEditorFragment(source, fragment).missing)
    }
    if (fragment.kind === 'renderBlocks') {
      const renderBlocksSource = await readSafeProjectFile({
        cwd,
        filePath: getAbsolutePath(cwd, hostFiles.renderBlocks),
      })

      if (pageImportState(renderBlocksSource, fragment) !== 'present') {
        missingFragments.push(`renderBlocks.import:${fragment.importName}`)
      }

      const blockComponents = findRenderBlocksObject(renderBlocksSource)

      if (
        !blockComponents ||
        !directObjectEntry({
          importName: fragment.importName,
          key: fragment.blockSlug,
          range: blockComponents,
          source: renderBlocksSource,
        })
      ) {
        missingFragments.push(`renderBlocks.block:${fragment.blockSlug}`)
      }
    }

    if (fragment.kind === 'pagesLayout') {
      const pagesSource = await readSafeProjectFile({
        cwd,
        filePath: getAbsolutePath(cwd, hostFiles.pagesLayout),
      })

      const hasImport = pageImportState(pagesSource, fragment) === 'present'
      if (!hasImport) {
        missingFragments.push(`pagesLayout.import:${fragment.importName}`)
      }

      const { entry, issue } = inspectPagesLayout(pagesSource, fragment.blockName, hasImport)
      if (issue) missingFragments.push(`pagesLayout.unsupported: ${issue}`)

      if (!entry) {
        missingFragments.push(`pagesLayout.block:${fragment.blockName}`)
      }
    }
  }

  return {
    isValid: missingFragments.length === 0,
    missingFragments,
  }
}
