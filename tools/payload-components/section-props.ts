import { parse } from '@babel/parser'
import type * as t from '@babel/types'

type Shape =
  | { type: 'text' | 'textarea' | 'number' | 'checkbox' }
  | { type: 'select'; options: string[] }
  | { type: 'group'; fields: SectionField[] }
  | { type: 'array'; row: SectionField[]; scalar: boolean }

export type SectionField = {
  name: string
  optional: boolean
  nullable: boolean
} & Shape

type Component = {
  name: string
  fn: t.FunctionDeclaration | t.FunctionExpression | t.ArrowFunctionExpression
  annotation?: t.TSType
}
type Declaration = t.TSInterfaceDeclaration | t.TSTypeAliasDeclaration

const annotationOf = (node: t.Node | undefined) =>
  node && 'typeAnnotation' in node && node.typeAnnotation?.type === 'TSTypeAnnotation'
    ? node.typeAnnotation.typeAnnotation
    : undefined

const componentProps = ({ name, fn, annotation }: Component) => {
  const param = fn.params[0]
  const props = annotationOf(param?.type === 'AssignmentPattern' ? param.left : param)
  if (props) return props
  if (annotation?.type === 'TSTypeReference') {
    const ref = annotation.typeName
    const fc = ref.type === 'Identifier' ? ref.name : ref.right.name
    if (fc === 'FC' || fc === 'FunctionComponent') return annotation.typeParameters?.params[0]
  }
  throw new Error(`Review ${name}: annotate the first parameter with a local props type.`)
}

// Resolve only declarations in this module. Following imports, evaluating exports
// or loading the consumer's Babel/TypeScript configuration can run project code.
const findComponent = (program: t.Program) => {
  const declarations = new Map<string, Declaration>()
  const components = new Map<string, Component>()
  const named = new Set<string>()
  let preferred: string | undefined
  for (const statement of program.body) {
    const isDefault = statement.type === 'ExportDefaultDeclaration'
    const isNamed = statement.type === 'ExportNamedDeclaration'
    const node = isDefault || isNamed ? statement.declaration : statement
    if (isDefault) {
      if (node?.type === 'Identifier') preferred = node.name
      else if (node?.type === 'FunctionDeclaration' && node.id) preferred = node.id.name
      else
        throw new Error(
          'Review the default export: use a named function or a named component variable.',
        )
    }
    if (node?.type === 'TSTypeAliasDeclaration' || node?.type === 'TSInterfaceDeclaration') {
      if (declarations.has(node.id.name)) throw new Error(`Review merged type ${node.id.name}.`)
      declarations.set(node.id.name, node)
    }
    if (node?.type === 'FunctionDeclaration' && node.id) {
      const name = node.id.name
      components.set(name, { name, fn: node })
      if (isNamed) named.add(name)
    }
    if (node?.type === 'VariableDeclaration') {
      for (const { id, init } of node.declarations) {
        if (
          id.type !== 'Identifier' ||
          (init?.type !== 'ArrowFunctionExpression' && init?.type !== 'FunctionExpression')
        )
          continue
        components.set(id.name, { name: id.name, fn: init, annotation: annotationOf(id) })
        if (isNamed) named.add(id.name)
      }
    }
  }
  const candidates = preferred ? [preferred] : [...named].filter((name) => /^[A-Z]/.test(name))
  const component = candidates.length === 1 ? components.get(candidates[0]) : undefined
  if (!component || !/^[A-Z][a-zA-Z0-9]*$/.test(component.name)) {
    throw new Error(
      'Review exports: provide one PascalCase function component or make it the default export.',
    )
  }
  const props = componentProps(component)
  if (!props) throw new Error(`Review ${component.name}: supply an explicit props type.`)
  return { name: component.name, isDefault: !!preferred, declarations, props }
}

const reserved = new Set([
  'id',
  'key',
  'ref',
  'blockName',
  'blockType',
  'constructor',
  'prototype',
  'dangerouslySetInnerHTML',
])

export const inspectSection = (source: string) => {
  const { program } = parse(source, { sourceType: 'module', plugins: ['typescript', 'jsx'] })
  const { name, isDefault, props, declarations } = findComponent(program)
  let count = 0
  const review = (path: string, reason: string): never => {
    throw new Error(
      `Review ${path}: ${reason}. Expose serializable props in a local wrapper, then retry.`,
    )
  }

  const readFields = (members: t.TSTypeElement[], path: string, depth: number): SectionField[] => {
    const fields: SectionField[] = []
    for (const member of members) {
      if (
        member.type !== 'TSPropertySignature' ||
        member.computed ||
        member.key.type !== 'Identifier'
      ) {
        return review(path, 'use plain named properties')
      }
      const key = member.key.name
      const fieldPath = `${path}.${key}`
      const type = member.typeAnnotation?.typeAnnotation
      if (!type) return review(fieldPath, 'add an explicit type')
      if (path === name && ['className', 'disableInnerContainer', 'id'].includes(key)) {
        const expected = key === 'disableInnerContainer' ? 'TSBooleanKeyword' : 'TSStringKeyword'
        if (!member.optional || type.type !== expected)
          return review(fieldPath, 'rename this reserved wrapper prop')
        continue
      }
      if (
        !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key) ||
        reserved.has(key) ||
        fields.some((field) => field.name === key)
      ) {
        return review(fieldPath, 'rename this reserved, duplicate or invalid field')
      }
      if (++count > 100) return review(fieldPath, 'limit the block to 100 fields')
      fields.push(read(type, key, fieldPath, depth + 1, !!member.optional))
    }
    if (!fields.length) return review(path, 'no editable properties found')
    return fields
  }

  const read = (
    node: t.TSType,
    key: string,
    path: string,
    depth: number,
    optional = false,
    nullable = false,
  ): SectionField => {
    if (depth > 16) return review(path, 'recursive or deeply nested props')
    const field = { name: key, optional, nullable }
    const repeat = (element: t.TSType) => {
      const item = read(element, 'value', `${path}[]`, depth + 1)
      if (item.type === 'array' || item.optional || item.nullable) {
        return review(path, 'use a list of non-null scalars or records')
      }
      return {
        ...field,
        type: 'array' as const,
        row: item.type === 'group' ? item.fields : [item],
        scalar: item.type !== 'group',
      }
    }
    switch (node.type) {
      case 'TSStringKeyword':
        return {
          ...field,
          type: /(body|description|summary|paragraph|bio|message|quote)$/i.test(key)
            ? 'textarea'
            : 'text',
        }
      case 'TSBooleanKeyword':
        return { ...field, type: 'checkbox' }
      case 'TSNumberKeyword':
        return { ...field, type: 'number' }
      case 'TSTypeLiteral':
        return { ...field, type: 'group', fields: readFields(node.members, path, depth) }
      case 'TSArrayType':
        return repeat(node.elementType)
      case 'TSParenthesizedType':
        return read(node.typeAnnotation, key, path, depth + 1, optional, nullable)
      case 'TSTypeOperator':
        if (node.operator === 'readonly')
          return read(node.typeAnnotation, key, path, depth + 1, optional, nullable)
        break
      case 'TSUnionType': {
        const choices = node.types.filter(
          (type) => type.type !== 'TSNullKeyword' && type.type !== 'TSUndefinedKeyword',
        )
        nullable ||= node.types.some((type) => type.type === 'TSNullKeyword')
        if (!optional && node.types.some((type) => type.type === 'TSUndefinedKeyword')) {
          return review(path, 'mark a possibly undefined property optional with ?')
        }
        if (choices.length === 1) return read(choices[0], key, path, depth + 1, optional, nullable)
        const values = choices.map((type) =>
          type.type === 'TSLiteralType' && type.literal.type === 'StringLiteral'
            ? type.literal.value
            : '',
        )
        if (values.length && values.every((value) => value.trim())) {
          return { name: key, optional, nullable, type: 'select', options: [...new Set(values)] }
        }
        break
      }
      case 'TSTypeReference': {
        if (node.typeName.type !== 'Identifier') break
        const ref = node.typeName.name
        const args = node.typeParameters?.params
        if ((ref === 'Array' || ref === 'ReadonlyArray') && args?.length === 1)
          return repeat(args[0])
        const decl = declarations.get(ref)
        if (!decl || args || decl.typeParameters)
          return review(path, `inline the local, non-generic type for ${ref}`)
        if (decl.type === 'TSTypeAliasDeclaration')
          return read(decl.typeAnnotation, key, path, depth + 1, optional, nullable)
        if (decl.extends?.length) return review(path, 'flatten inherited properties')
        return { ...field, type: 'group', fields: readFields(decl.body.body, path, depth) }
      }
    }
    return review(
      path,
      `unsupported ${node.type} (callbacks, JSX and dynamic types need a manual mapping)`,
    )
  }

  const root = read(props, name, name, 0)
  if (root.type !== 'group' || root.optional || root.nullable)
    return review(name, 'use an object of named props')
  return { name, isDefault, fields: root.fields }
}
