import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'
import { afterEach, describe, expect, it } from 'vitest'

import { captureCommandOutput } from '../../tools/payload-components/command-output'
import { convertCommand } from '../../tools/payload-components/commands/convert'

const temporary: string[] = []
const project = async () => {
  // Inside node_modules so the disposable project can resolve this repo's real
  // React types/runtime without being discovered by Next or the repo tsconfig.
  const cwd = await mkdtemp(path.join(process.cwd(), 'node_modules/.convert-'))
  temporary.push(cwd)
  await mkdir(path.join(cwd, 'src/sections'), { recursive: true })
  return cwd
}
afterEach(async () => {
  for (const directory of temporary.splice(0)) await rm(directory, { recursive: true, force: true })
})

const sections = {
  ProductIntro: `interface Props {
  title: string
  description?: string
  className?: string
  isNew: boolean
}
export default function ProductIntro({ title, description = 'Coming soon', isNew }: Props) {
  return <section><h2>{title}</h2>{isNew && <strong>New</strong>}<p>{description}</p></section>
}`,
  FeatureGrid: `type Weight = 'quiet' | 'bold'
interface Feature { title: string; link?: { label: string; href: string } }
export const FeatureGrid = ({ items, weight }: { items: readonly Feature[]; weight: Weight }) =>
  <ul data-weight={weight}>{items.map(({ title, link }) =>
    <li key={title}>{title}{link && <a href={link.href}>{link.label}</a>}</li>
  )}</ul>`,
  PriceCard: `import type { FC } from 'react'
type Props = { price: { amount: number }; note: string | null; benefits?: ReadonlyArray<string> }
const PriceCard: FC<Props> = ({ price: { amount }, note, benefits }) =>
  <article><b>{amount}</b>{note}<p>{benefits?.join(' · ')}</p></article>
export default PriceCard`,
}

const convert = async (cwd: string, source: string, dryRun = false) =>
  captureCommandOutput(() => convertCommand({ cwd, source, dryRun }))

describe('convert a local React section', () => {
  it('previews exactly the files it writes, without evaluating the source or editing hosts', async () => {
    const cwd = await project()
    const source = 'src/sections/Hero.tsx'
    const original = `throw new Error("must never execute")\n${sections.ProductIntro}`
    await writeFile(path.join(cwd, source), original)
    const preview = await convert(cwd, source, true)
    expect(preview).toContain('title → text (required)')
    expect(preview).toContain('description → textarea (optional)')
    expect(preview).toContain('isNew → checkbox (required)')
    expect(preview).toContain('Dry run. No files written.')
    expect(await readdir(path.join(cwd, 'src'))).toEqual(['sections'])
    const output = await convert(cwd, source)
    expect(output).toContain('productIntro: ProductIntroBlock')
    expect(output).toContain('generate:types')
    expect(await readFile(path.join(cwd, source), 'utf8')).toBe(original)
    const directory = path.join(cwd, 'src/blocks/ProductIntro')
    expect((await readdir(directory)).sort()).toEqual(['Component.tsx', 'config.ts'])
    for (const file of await readdir(directory)) {
      expect(preview).toContain(await readFile(path.join(directory, file), 'utf8'))
    }
    await writeFile(path.join(directory, 'config.ts'), 'local edits')
    await expect(convert(cwd, source)).rejects.toThrow('Refusing to overwrite')
    expect(await readFile(path.join(directory, 'config.ts'), 'utf8')).toBe('local edits')
  })

  it('compiles and renders three real section shapes, including defaults, nested records and scalar lists', async () => {
    const cwd = await project()
    const files: string[] = []
    for (const [name, code] of Object.entries(sections)) {
      const source = `src/sections/${name}.tsx`
      await writeFile(path.join(cwd, source), code)
      await convert(cwd, source)
      files.push(
        path.join(cwd, source),
        path.join(cwd, 'src/blocks', name, 'Component.tsx'),
        path.join(cwd, 'src/blocks', name, 'config.ts'),
      )
    }
    // The website has no Payload dependency. Check the subset of Block used
    // here, alongside real strict React types and executable JSX.
    const contract = path.join(cwd, 'payload.d.ts')
    await writeFile(
      contract,
      `declare module 'payload' {
      type Field = { name: string; required?: boolean } & (
        | { type: 'text' | 'textarea' | 'number' | 'checkbox' }
        | { type: 'group' | 'array'; fields: Field[]; maxRows?: number }
        | { type: 'select'; options: string[] }
      )
      export type Block = { slug: string; interfaceName: string; fields: Field[]
        labels: { singular: string; plural: string }; admin: { group: string }
      }
    }`,
    )
    await writeFile(path.join(cwd, 'package.json'), '{"type":"commonjs"}')
    const program = ts.createProgram([...files, contract], {
      strict: true,
      exactOptionalPropertyTypes: true,
      skipLibCheck: true,
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
      jsx: ts.JsxEmit.ReactJSX,
      types: ['react'],
    })
    expect(
      ts
        .getPreEmitDiagnostics(program)
        .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n')),
    ).toEqual([])
    expect(program.emit().emitSkipped).toBe(false)
    const load = createRequire(path.join(cwd, 'package.json'))
    const render = (name: string, props: Record<string, unknown>) =>
      renderToStaticMarkup(
        createElement(load(`./src/blocks/${name}/Component.js`)[name + 'Block'], props),
      )
    const intro = render('ProductIntro', {
      title: 'Preview',
      isNew: false,
      description: null,
      id: 'top',
    })
    expect(intro).toContain('id="block-top"')
    expect(intro).toContain('<p>Coming soon</p>')
    expect(intro).not.toContain('<strong>')
    const grid = load('./src/blocks/FeatureGrid/config.js').FeatureGrid
    expect(grid.fields[1]).toEqual({
      name: 'weight',
      type: 'select',
      options: ['quiet', 'bold'],
      required: true,
    })
    expect(grid.fields[0].fields[1]).toMatchObject({ type: 'array', maxRows: 1 })
    expect(
      render('FeatureGrid', {
        weight: 'bold',
        items: [
          { id: 'a', title: 'Fast', link: null },
          { id: 'b', title: 'Safe', link: [{ href: '/details', label: 'Learn' }] },
        ],
      }),
    ).toContain('<li>Fast</li><li>Safe<a href="/details">Learn</a></li>')
    expect(
      render('PriceCard', {
        price: { amount: 0 },
        benefits: [{ value: 'Help' }, { value: 'Seats' }],
      }),
    ).toContain('<b>0</b><p>Help · Seats</p>')
  }, 30_000)

  it.each([
    ['{ onClick: () => void }', 'Review Sample.onClick'],
    ['{ items: { icon: React.ReactNode }[] }', 'Review Sample.items[].icon'],
    ['{ content: ImportedType }', 'Review Sample.content'],
    ['{ children: Props[] }', 'recursive or deeply nested'],
    ['{ id: string }', 'reserved'],
    ['{ title: string; className?: () => void }', 'reserved wrapper prop'],
    ['{ title: string | undefined }', 'mark a possibly undefined property optional'],
    ['{ items: number[][] }', 'non-null scalars or records'],
  ])('stops before writing when the model needs review: %s', async (type, reason) => {
    const cwd = await project()
    await writeFile(
      path.join(cwd, 'sample.tsx'),
      `type Props = ${type}; export function Sample(props: Props) { return null }`,
    )
    await expect(convert(cwd, 'sample.tsx')).rejects.toThrow(reason)
    expect(await readdir(path.join(cwd, 'src'))).toEqual(['sections'])
  })

  it('uses a flat blocks directory when the project has no src and admits only one concurrent writer', async () => {
    const cwd = await project()
    await rm(path.join(cwd, 'src'), { recursive: true })
    await mkdir(path.join(cwd, 'blocks'))
    await writeFile(path.join(cwd, 'Intro.tsx'), sections.ProductIntro)
    const results = await Promise.allSettled([convert(cwd, 'Intro.tsx'), convert(cwd, 'Intro.tsx')])
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1)
    expect((await readdir(path.join(cwd, 'blocks/ProductIntro'))).sort()).toEqual([
      'Component.tsx',
      'config.ts',
    ])
    expect(await readFile(path.join(cwd, 'blocks/ProductIntro/Component.tsx'), 'utf8')).toContain(
      'from "../../Intro"',
    )
  })

  it('refuses ambiguous exports, project escapes, symlinks and unsupported files', async () => {
    const cwd = await project()
    const source = 'src/sections/Input.tsx'
    const input = path.join(cwd, source)
    await writeFile(input, sections.FeatureGrid + '\nexport function Other() {}')
    await expect(convert(cwd, source)).rejects.toThrow('Review exports')
    await expect(convert(cwd, '../outside.tsx')).rejects.toThrow('unsafe project path')
    await expect(convert(cwd, 'input.js')).rejects.toThrow('Usage')
    await symlink(input, path.join(cwd, 'linked.tsx'))
    await expect(convert(cwd, 'linked.tsx')).rejects.toThrow('symbolic link')
    await writeFile(input, sections.FeatureGrid)
    await symlink(path.join(cwd, 'src/sections'), path.join(cwd, 'src/blocks'), 'dir')
    await expect(convert(cwd, source)).rejects.toThrow('symbolic link')
  })
})
