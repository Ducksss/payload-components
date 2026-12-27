import { parse, parseExpression } from '@babel/parser'
import { isNodesEquivalent, isReferenced, traverse } from '@babel/types'
import type { Node, ObjectExpression, Program, TSType } from '@babel/types'
import { editorHosts } from './constants'
import type { EditorFragment } from './types'

// Parse only the three starter hosts. Keep edits local to AST ranges so comments,
// unrelated rich text fields and the consumer's formatting survive round trips.
type Edit = { start: number; end: number; text: string }
const one = <T>(items: T[], label: string): T => {
  if (items.length !== 1) throw new Error(`expected one ${label}, found ${items.length}`)
  return items[0]!
}
const keyIs = (node: Node, name: string) =>
  node.type === 'ObjectProperty' &&
  !node.computed &&
  ((node.key.type === 'Identifier' && node.key.name === name) ||
    (node.key.type === 'StringLiteral' && node.key.value === name))

const prop = (object: Node | undefined, name: string) => {
  if (object?.type !== 'ObjectExpression') return
  const fields = object.properties.filter((p) => keyIs(p, name))
  if (!fields.length) return
  const field = one(fields, name)
  return field.type === 'ObjectProperty' ? field.value : undefined
}

const call = (node: Node | undefined, name: string) =>
  node?.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === name
    ? node.arguments[0]
    : undefined
const variable = (program: Program, name: string) => {
  const declarations = program.body.flatMap((s) => {
    const decl = s.type === 'ExportNamedDeclaration' ? s.declaration : s
    return decl?.type === 'VariableDeclaration' ? decl.declarations : []
  })
  return (
    one(
      declarations.filter((d) => d.id.type === 'Identifier' && d.id.name === name),
      name,
    ).init ?? undefined
  )
}
const literal = (node: Node | undefined, value: string) =>
  node?.type === 'StringLiteral' && node.value === value
const contentFields = (obj: Node | undefined): ObjectExpression[] => {
  const fields = prop(obj, 'fields')
  if (fields?.type !== 'ArrayExpression') return []
  return fields.elements.flatMap((field) => {
    if (field?.type !== 'ObjectExpression') return []
    if (literal(prop(field, 'name'), 'content') && literal(prop(field, 'type'), 'richText'))
      return [field]
    const tabs = prop(field, 'tabs')
    return literal(prop(field, 'type'), 'tabs') && tabs?.type === 'ArrayExpression'
      ? tabs.elements.flatMap((tab) => (tab ? contentFields(tab) : []))
      : []
  })
}

const blockList = (program: Program) => {
  const content = one(contentFields(variable(program, 'Posts')), 'Posts.content richText field')
  const features = prop(call(prop(content, 'editor'), 'lexicalEditor'), 'features')
  const body = features?.type === 'ArrowFunctionExpression' ? features.body : undefined
  const result =
    body?.type === 'BlockStatement'
      ? one(
          body.body.filter((s) => s.type === 'ReturnStatement'),
          'features return',
        ).argument
      : body
  if (result?.type !== 'ArrayExpression')
    throw new Error('expected lexicalEditor features returning an array')
  const config = one(
    result.elements.flatMap((el) => {
      const arg = call(el ?? undefined, 'BlocksFeature')
      return arg ? [arg] : []
    }),
    'BlocksFeature({ blocks: [...] })',
  )
  return prop(config, 'blocks')
}

const converters = (program: Program) => {
  const fn = variable(program, 'jsxConverters')
  const blocks = prop(fn?.type === 'ArrowFunctionExpression' ? fn.body : undefined, 'blocks')
  if (
    blocks?.type !== 'ObjectExpression' ||
    blocks.properties.some((p) => p.type !== 'ObjectProperty' || p.computed)
  ) {
    throw new Error('expected a literal blocks object in jsxConverters')
  }
  const alias = one(
    program.body.filter((n) => n.type === 'TSTypeAliasDeclaration' && n.id.name === 'NodeTypes'),
    'type NodeTypes',
  )
  if (alias.type !== 'TSTypeAliasDeclaration') throw new Error('missing NodeTypes')
  let union: TSType | undefined = alias.typeAnnotation
  if (
    union.type === 'TSTypeReference' &&
    union.typeName.type === 'Identifier' &&
    union.typeName.name === 'WithDefaultNodes'
  ) {
    union = union.typeParameters?.params[0]
  }
  if (
    union?.type !== 'TSUnionType' ||
    !union.types.some(
      (t) =>
        t.type === 'TSTypeReference' &&
        t.typeName.type === 'Identifier' &&
        t.typeName.name === 'SerializedBlockNode',
    )
  ) {
    throw new Error('expected a NodeTypes union containing SerializedBlockNode')
  }
  return { blocks, union }
}

// A formatter can wrap the JSX in parentheses or quote the slug. Only the
// rendered component and the binding that forwards its fields are contractual.
const converterMatch = (property: Node, importName: string) => {
  if (property.type !== 'ObjectProperty') return
  const fn = property.value
  if (fn.type !== 'ArrowFunctionExpression' || fn.body.type !== 'JSXElement') return
  const opening = fn.body.openingElement
  const expected = parseExpression(`({ node }) => <${importName} {...node.fields} />`, {
    plugins: ['jsx'],
  })
  if (expected.type !== 'ArrowFunctionExpression' || expected.body.type !== 'JSXElement') return
  const spread = expected.body.openingElement.attributes[0]
  if (!opening.attributes.some((attr) => isNodesEquivalent(attr, spread))) return
  const normalized = {
    ...fn,
    body: { ...fn.body, openingElement: { ...opening, attributes: [spread] } },
  }
  if (!isNodesEquivalent(normalized, expected)) return
  return opening.attributes.length === 1 ? 'generated' : 'custom'
}

// Check the proposed result, not the original host: by then the CLI-owned
// registration, import and type have been removed, but other fields remain.
const assertUnused = (program: Program, name: string, path: string) => {
  traverse(program, (node, ancestors) => {
    const parent = ancestors.at(-1)?.node
    if (
      ((node.type === 'ImportDeclaration' ||
        node.type === 'ExportNamedDeclaration' ||
        node.type === 'ExportAllDeclaration') &&
        node.source?.value === path) ||
      ((node.type === 'Identifier' || node.type === 'JSXIdentifier') &&
        node.name === name &&
        parent &&
        isReferenced(node, parent, ancestors.at(-2)?.node))
    ) {
      throw new Error(
        `${name} is still referenced outside its managed registration at line ${node.loc?.start.line}. Remove that use before uninstalling.`,
      )
    }
  })
}

// In the old wiring a bare Math was the block, but Math.ceil and friends
// were intended to call the global. Do not orphan an additional block use.
const assertLegacyMathNotReused = (program: Program) => {
  traverse(program, (node, ancestors) => {
    if (node.type !== 'Identifier' || node.name !== 'Math') return
    const parent = ancestors.at(-1)?.node
    if (!parent || !isReferenced(node, parent, ancestors.at(-2)?.node)) return
    if (
      (parent.type === 'MemberExpression' || parent.type === 'OptionalMemberExpression') &&
      parent.object === node &&
      !parent.computed &&
      parent.property.type === 'Identifier' &&
      Object.hasOwn(Math, parent.property.name)
    )
      return
    throw new Error(
      'Math is still referenced outside its managed registration. Remove any additional block uses before upgrading or uninstalling.',
    )
  })
}

const parseHost = (source: string) =>
  parse(source, { sourceType: 'module', plugins: ['typescript', 'jsx'] }).program

export const planEditorFragment = (
  source: string,
  fragment: EditorFragment,
  remove = false,
  force = false,
) => {
  const { importName, importPath, kind } = fragment
  const importText = `import { ${importName} } from '${importPath}'`
  const key = kind === 'richText' ? fragment.blockSlug : fragment.blockName
  const entry =
    kind === 'richText' ? `${key}: ({ node }) => <${importName} {...node.fields} />` : key
  const member = `SerializedBlockNode<import('@/payload-types').${importName}>`
  try {
    const program = parseHost(source)
    const edits: Edit[] = []
    const missing: string[] = []
    const insert = (at: number, text: string) => edits.push({ start: at, end: at, text })
    const insertEntry = (list: Node) => {
      const at = list.start! + 1
      const gap = source.slice(at).match(/^[ \t]*(?:\r?\n[ \t]*)?/)![0]
      insert(at + gap.length, entry + ',' + (gap.includes('\n') ? gap : ' '))
    }
    const comma = /^\s*,(?:[ \t]*\r?\n[ \t]*|[ \t]?)/
    const drop = (node: Node, separator: RegExp) => {
      const start = node.start!
      const end = node.end!
      // Babel also attaches comments AFTER a trailing comma to the last
      // element. Skip only comments separated from this node by whitespace.
      let after = end
      for (const comment of node.trailingComments ?? []) {
        if (source.slice(after, comment.start!).trim()) break
        after = comment.end!
      }
      edits.push({ start, end, text: '' })
      const tail = source.slice(after).match(separator)?.[0]
      if (tail) {
        const punctuation = after === end ? 0 : tail.search(/[,|]/)
        if (punctuation >= 0)
          edits.push({ start: after + punctuation, end: after + tail.length, text: '' })
      }
    }
    const imports = program.body.filter((n) => n.type === 'ImportDeclaration')
    // Upgrade the initial Math wiring in place. Do not rename user calls to Math.ceil etc.
    const legacyMath =
      kind === 'postsContent' &&
      importName === 'MathEquation' &&
      imports.some(
        (n) =>
          n.source.value === importPath &&
          n.specifiers.some(
            (s) =>
              s.type === 'ImportSpecifier' &&
              s.local.name === 'Math' &&
              s.imported.type === 'Identifier' &&
              s.imported.name === 'Math',
          ),
      )
    const local = legacyMath ? 'Math' : importName
    const matching = imports.find((n) => n.specifiers.some((s) => s.local.name === local))
    if (matching) {
      const specifier = one(
        matching.specifiers.filter((s) => s.local.name === local),
        importName,
      )
      if (
        matching.source.value !== importPath ||
        matching.importKind === 'type' ||
        specifier.type !== 'ImportSpecifier' ||
        specifier.importKind === 'type' ||
        specifier.imported.type !== 'Identifier' ||
        specifier.imported.name !== local
      ) {
        throw new Error(`conflicting import for ${importName}`)
      }
      if (remove) {
        if (matching.specifiers.length === 1) drop(matching, /^\r?\n/)
        else drop(specifier, /^\s*,[ \t]*/)
      } else if (legacyMath) {
        missing.push(`${kind}.import:${importName}`)
        edits.push({ start: specifier.start!, end: specifier.end!, text: importName })
      }
    } else {
      missing.push(`${kind}.import:${importName}`)
      if (!remove)
        insert(program.body[0]?.start ?? 0, importText + (source.includes('\r\n') ? '\r\n' : '\n'))
    }

    let needsRegistration = false
    if (kind === 'richText') {
      const { blocks, union } = converters(program)
      const entries = blocks.properties.filter((p) => keyIs(p, key))
      if (entries.length) {
        const found = one(entries, key)
        const match = converterMatch(found, importName)
        if (!match) throw new Error(`conflicting converter for ${key}`)
        if (remove && match === 'custom' && !force)
          throw new Error(
            `The ${key} converter has custom props. Back them up, then use --force to discard this converter.`,
          )
        if (remove) drop(found, comma)
      } else {
        needsRegistration = true
        if (!remove) insertEntry(blocks)
      }
      const expectedType = parseHost(`type Block = ${member}`).body[0]
      const members = union.types.filter(
        (t) =>
          expectedType.type === 'TSTypeAliasDeclaration' &&
          isNodesEquivalent(t, expectedType.typeAnnotation),
      )
      if (members.length) {
        const found = one(members, member)
        if (remove) {
          if (found === union.types.at(-1)) {
            const before = source.slice(0, found.start!).match(/\s*\|\s*$/)
            if (!before) throw new Error('cannot safely remove the last union member')
            edits.push({ start: found.start! - before[0].length, end: found.end!, text: '' })
          } else drop(found, /^\s*\|\s*/)
        }
      } else {
        needsRegistration = true
        if (!remove) {
          const at = union.types[0]!.start!
          const separator = source.slice(0, at).match(/\r?\n[ \t]*\|[ \t]*$/)?.[0] ?? ' | '
          insert(at, member + separator)
        }
      }
    } else {
      const list =
        kind === 'postsContent'
          ? blockList(program)
          : prop(
              call(
                one(
                  program.body.filter((s) => s.type === 'ExportDefaultDeclaration'),
                  'export default buildConfig',
                ).declaration,
                'buildConfig',
              ),
              'collections',
            )
      if (
        list?.type !== 'ArrayExpression' ||
        list.elements.some((el) => el?.type !== 'Identifier')
      ) {
        throw new Error('expected a literal array of identifiers')
      }
      const existing = list.elements.filter(
        (el) => el?.type === 'Identifier' && el.name === (legacyMath ? local : key),
      )
      if (existing.length) {
        const found = one(existing, key)!
        if (remove) drop(found, comma)
        else if (legacyMath) {
          needsRegistration = true
          edits.push({ start: found.start!, end: found.end!, text: key })
        }
      } else {
        needsRegistration = true
        if (!remove) insertEntry(list)
      }
    }
    if (needsRegistration) missing.push(`${kind}.block:${key}`)
    let updated = source
    for (const edit of edits.sort((a, b) => b.start - a.start)) {
      updated = updated.slice(0, edit.start) + edit.text + updated.slice(edit.end)
    }
    const result = updated === source ? program : parseHost(updated)
    if (legacyMath) assertLegacyMathNotReused(result)
    if (remove) assertUnused(result, importName, importPath)
    return { updated, missing }
  } catch (error) {
    const location =
      kind === 'richText'
        ? `jsxConverters.blocks; add ${member} to NodeTypes`
        : kind === 'postsContent'
          ? 'Posts.content BlocksFeature.blocks'
          : 'buildConfig.collections'
    throw new Error(
      `Unable to ${remove ? 'unwire' : 'wire'} ${editorHosts[kind]}: ${error instanceof Error ? error.message : error}. Review these entries in ${location}:\n  ${importText}\n  ${entry}`,
    )
  }
}
