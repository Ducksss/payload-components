import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { format } from 'prettier'
import ts from 'typescript'

import type { SiteContext } from './types'

import { siteDefinitions } from './definitions'

// Keep the transformed sources readable in the new project. This is build-time
// only, and each shared block needs to be formatted once per catalog build.
const formatted = new Map<string, Promise<string>>()
function formatCode(code: string) {
  const result =
    formatted.get(code) ??
    format(code, {
      parser: 'typescript',
      singleQuote: true,
      semi: false,
      printWidth: 100,
    })
  formatted.set(code, result)
  return result
}

// Static art uses the same sized wells as the template preview. Once an upload
// is selected Media paints the real image inside that same responsive crop.
const artwork: Record<string, string> = {
  'content-feature-split': 'aspect-[4/3]',
  'content-image-frame': 'aspect-[16/9]',
  'content-image-lead': 'aspect-[16/7]',
  'content-quote': 'aspect-[4/3]',
  'content-rows': 'aspect-[4/3]',
  'content-showcase': 'aspect-[16/7]',
}

const formBlocks = new Set(['call-to-action-signup', 'contact-routing-form'])

// The gallery draws its own small dashboard where a product upload would go.
// Reuse only that static JSX. Pages still render the live Payload component.
function withIllustration(source: string, twin: string, slug: string) {
  const tree = ts.createSourceFile('illustration.tsx', twin, ts.ScriptTarget.Latest)
  function find(node: ts.Node): ts.JsxElement | undefined {
    if (
      ts.isJsxElement(node) &&
      node.openingElement.getText(tree).includes('className="aspect-video ')
    ) {
      return node.children.find(ts.isJsxElement)
    }
    return ts.forEachChild(node, find)
  }
  const art = find(tree)?.getText(tree)
  if (!art || art.includes('{')) throw new Error(`Missing static artwork for ${slug}.`)
  const adapted = source.replace(
    /(\{(?:item\.image|productImage) \? \(\s*<Media [^>]+\/>\s*\) : )null\}/,
    (_, prefix: string) => prefix + '(\n' + art + '\n)}',
  )
  if (source === adapted) throw new Error(`Cannot locate the product image for ${slug}.`)
  return adapted
}

function withArtwork(source: string, slug: string) {
  if (slug === 'hero-video') {
    return source.replace(
      '{poster ? (',
      `{!poster && !videoUrl && (
            <>
              <div className="absolute inset-0 bg-gradient-to-br from-muted via-accent/30 to-muted" />
              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-foreground/60 to-transparent" />
            </>
          )}
          {poster ? (`,
    )
  }
  if (artwork[slug]) {
    // Preserve the canonical frame even when no file has been uploaded.
    const framed = source
      .replace(
        /\{(?:row\.)?image \? \(\s*(<div className="[^"]+">\s*<Media resource=\{(?:row\.)?image\} [^>]*\/>\s*<\/div>)\s*\) : null\}/,
        '$1',
      )
      .replace(/\{image \? (<Media resource=\{image\} [^>]*\/>) : null\}/, '$1')
      .replace(
        /<Media resource=\{((?:row\.)?image)\}/,
        `<Media frame="${artwork[slug]} w-full bg-muted" resource={$1}`,
      )
    if (!framed.includes('<Media frame=') || /\{(?:row\.)?image \?/.test(framed)) {
      throw new Error(`Cannot locate the artwork slot for ${slug}.`)
    }
    return framed
  }
  if (slug.startsWith('team-') || slug === 'content-community') {
    return source.replace(
      /<Media(\s+resource=\{(?:member|item)\.avatar\})/,
      '<Media frame="h-full w-full bg-muted"$1',
    )
  }
  if (slug.startsWith('testimonials-')) {
    const author =
      slug === 'testimonials-wall' || slug === 'testimonials-rating' ? 'item.author' : 'author'
    return source
      .replace(
        /\{(?:item\.)?avatar \? \(\s*(<div className="[^"]+">\s*<Media [^>]*\/>\s*<\/div>)\s*\) : null\}/,
        '$1',
      )
      .replace(
        '<Media resource=',
        `<Media fallback={<span aria-hidden="true" className="text-xs font-medium text-muted-foreground">{${author}.charAt(0)}</span>} resource=`,
      )
  }
  if (slug.startsWith('logo-cloud-') || slug.startsWith('integration-')) {
    const icon =
      slug === 'integration-grid'
        ? ' iconSize="size-6"'
        : slug === 'integration-cluster'
          ? ' iconSize="size-8"'
          : ''
    // A cluster splits the same list around a featured logo. Keep the
    // original position in both halves so the second half uses distinct marks.
    const position = slug === 'integration-cluster' ? 'items.indexOf(item)' : 'index'
    return source
      .replace('import { Media }', "import { Wordmark } from '@/site/Wordmark'\nimport { Media }")
      .replaceAll(
        '<Media resource={item.logo}',
        `<Media fallback={<Wordmark name={item.name} index={${position}}${icon} />} resource={item.logo}`,
      )
      .replace(
        /\{featuredLogo \? \(\s*(<div className="[^"]+">\s*<Media [^>]*\/>\s*<\/div>)\s*\) : null\}/,
        '$1',
      )
      .replace(
        '<Media resource={featuredLogo}',
        '<Media fallback={<Wordmark index={-1} iconSize="size-9" />} resource={featuredLogo}',
      )
  }
  return source
}

function withInbox(source: string, slug: string) {
  const fields = slug === 'contact-routing-form' ? ', Input, Textarea' : ''
  const result = source
    .replace(
      "import { Button } from '@/components/ui/button'",
      `import { Button, Form${fields} } from '@/site/Form'`,
    )
    .replace(/import \{ (?:Textarea|Input) \} from '@\/components\/ui\/(?:textarea|input)'\n/g, '')
    .replace(
      '  disableInnerContainer?: boolean',
      '  disableInnerContainer?: boolean\n  pageSlug: string',
    )
    .replace('  action,', '  action,\n  pageSlug,')
    .replace(
      '<form action={formAction}',
      '<Form action={formAction} pageSlug={pageSlug} blockId={id}',
    )
    .replace(' method="post">', '>')
    .replace('</form>', '</Form>')
    .replace('<fieldset ', '<fieldset data-site-frame ')
    .replace('<label ', '<label data-site-frame ')
    .replace(/\{label\}(?=\s*<\/label>)/, "{label}{isRequired && ' (required)'}")
    .replace('<input\n', '<input data-site-frame maxLength={320}\n')
    .replace('<Button type="submit">', '<Button type="submit" className="h-9">')
  if (!result.includes('<Form ') || !result.includes('pageSlug: string')) {
    throw new Error(`Cannot connect the inbox for ${slug}.`)
  }
  return result
}

/** Use the installable React component, retaining native headings, links,
 * disclosures, uploads and motion. Add the template's styling hooks where its
 * catalog illustration uses non-interactive elements. */
function siteComponent(source: string, slug: string) {
  let result = source
    .replace(
      "<section className={cn('container', className)}",
      '<section data-site-block data-site-frame className={className}',
    )
    .replace(/<(h[23]) /g, '<$1 data-site-heading ')
  if (slug === 'hero-product-tilt') {
    result = result.replace(/<(figure|figcaption) /g, '<$1 data-site-frame ')
  }
  if (slug.startsWith('faq-')) {
    result = result.replace('<AccordionItem\n', '<AccordionItem open={index === 0}\n')
  }
  if (!result.includes('<section data-site-block')) {
    throw new Error(`Cannot find the root element of ${slug}.`)
  }
  if (result.includes('.href}')) {
    result = result
      .replace('import { cn }', "import { safeHref } from '@/components/Link'\nimport { cn }")
      .replace(/(item|member)\.href/g, 'safeHref($1.href)')
  }
  if (formBlocks.has(slug)) result = withInbox(result, slug)
  return withArtwork(result, slug)
}

export async function addRender({ files, manifest, root }: SiteContext) {
  const source = (file: string) => readFile(path.join(root, file), 'utf8')
  const helper = (name: string) =>
    source(`tools/payload-components/sites/render/${name}.tsx.template`)
  const imports: string[] = []
  const cases: string[] = []
  const components = await siteDefinitions(manifest.components)

  for (const { component: slug, renderer, sources } of components) {
    const { blockSlug, importName, importPath } = renderer
    imports.push(`import { ${importName} } from '${importPath}'`)
    const form = formBlocks.has(slug) ? ' pageSlug={pageSlug}' : ''
    cases.push(
      `case '${blockSlug}': return <${importName} {...block} id={block.id ?? undefined}${form} />`,
    )
    for (const { projectPath, sourcePath } of sources.values()) {
      if (!projectPath.endsWith('.tsx') || files.has(projectPath)) continue
      const content = (await readFile(sourcePath, 'utf8')).replaceAll('\r\n', '\n')
      if (!projectPath.endsWith('/Component.tsx')) {
        files.set(projectPath, content.replace(/<(summary|details)\n/g, '<$1 data-site-frame\n'))
        continue
      }
      let component = siteComponent(content, slug)
      if (slug === 'hero-product-tilt' || slug === 'feature-cards-media') {
        const name = slug === 'hero-product-tilt' ? 'HeroProductTilt' : 'FeatureCardsMedia'
        const twin = await source(`src/components/site/demos/${name}Demo.tsx`)
        component = withIllustration(component, twin, slug)
      }
      files.set(projectPath, await formatCode(component))
    }
  }

  files.set(
    'src/site/Sections.tsx',
    await formatCode(
      (await helper('Sections'))
        .replace('/* BLOCK_IMPORTS */', imports.join('\n'))
        .replace('/* BLOCK_CASES */', cases.join('\n    ')),
    ),
  )
  files.set('src/components/Link.tsx', await helper('Link'))
  files.set('src/components/Media.tsx', await helper('Media'))
  if (manifest.components.some((slug) => formBlocks.has(slug))) {
    files.set('src/site/Form.tsx', await helper('Form'))
  }
  if (manifest.components.some((slug) => /^(logo-cloud|integration)-/.test(slug))) {
    files.set('src/site/Wordmark.tsx', await helper('Wordmark'))
  }

  for (const name of ['badge', 'card']) {
    const file = `src/components/ui/${name}.tsx`
    files.set(file, await source(file))
  }
  // Shell helpers use the template's content types. Omit all the sample data.
  const declarations = ts.createSourceFile(
    'demo-content.ts',
    await source('src/lib/demo-content.ts'),
    ts.ScriptTarget.Latest,
  )
  const types = declarations.statements
    .filter(ts.isTypeAliasDeclaration)
    .map((declaration) => declaration.getText(declarations))
  if (!types.length) throw new Error('Template content types are missing.')
  files.set('src/lib/demo-content.ts', types.join('\n\n') + '\n')
}
