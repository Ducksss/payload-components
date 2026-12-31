import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'

import { siteStyles, siteTheme } from './shell/styles'
import { widgetData } from './shell/widgets'

import type { SiteContext } from './types'

const shells = 'src/components/site/templates'

const shellProps = `import type { ReactNode } from 'react'
import type { TemplateShowcase } from '@/lib/templates/types'

export type TemplateShellProps = {
  activePath: string
  children: ReactNode
  template: TemplateShowcase
}
`

const fonts = `import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import '@fontsource-variable/archivo/standard.css'
import '@fontsource/instrument-serif/400-italic.css'

export const siteFonts = [GeistSans.variable, GeistMono.variable].join(' ')
`

// Previews use decorative twins and provide a separate reading edition.
// Installed blocks have their own accessible markup. Keep the descriptions
// of the editorial photo story's CSS plates, but don't read its copy twice.
function accessibleShell(slug: string, source: string) {
  if (slug === 'editorial-magazine')
    return source
      .replace(/\/\* The shared demo twins[^]*?\*\/\n/, '')
      .replace(
        /<section key=\{id\}>[^]*?<\/section>/,
        `plate && <span key={id} role="img" aria-label={plate.alt} />`,
      )
      .replace(/ +\{\/\* Real links share[^]*?\*\/\}\n/, '')
  if (slug === 'surf-school')
    return source
      .replace(/import type \{ TemplatePage \}[^\n]*\n/, '')
      .replace(/\/\/ The block demos[^]*?(?=export function SurfSchoolShell)/, '')
      .replace('slug, navigation, pages', 'slug, navigation')
      .replace(/  const page = pages.find[^\n]*\n/, '')
      .replace(/ +\{page && <ClassNotes page=\{page\} \/>\}\n/, '')
  if (slug === 'recipe-journal')
    return source
      .replace(/  const method = page\?\.sections.find[^\n]*\n/, '')
      .replace(/ +\{method\?\.componentSlug[^]*?<\/section>\n +\)\}\n/, '')
  return source
}

function asSiteSource(source: string) {
  return source
    .replaceAll("'@/i18n/Link'", "'next/link'")
    .replaceAll('templatePreviewHref', 'pageHref')
    .replace(/import \{ useLocale \} from 'next-intl'\n/, '')
    .replace(/import \{ localizeHref, normalizeSiteLocale \} from '@\/i18n\/config'\n/, '')
    .replace('localizeHref(guideHref, normalizeSiteLocale(useLocale()))', 'guideHref')
    .replace('<span className="hidden sm:inline"> · Concept preview</span>', '')
    .replace(/,?\s+(?:(?:invented|created)\s+)?for this\s+concept(?:\s+preview)?/g, '')
    .replaceAll(' built as a concept preview', '')
    .replaceAll('This concept preview', 'This site')
    .replaceAll('This preview', 'This site')
    .replaceAll('in this preview', 'in this issue')
}

export async function addShell({ files, root, template }: SiteContext) {
  const { slug } = template
  const source = async (name: string) =>
    (await readFile(path.join(root, name), 'utf8')).replaceAll('\r\n', '\n')
  const binary = async (name: string) => {
    files.set(name, await readFile(path.join(root, name)))
  }

  // Only the selected design, its typefaces, licensing and original assets.
  // Posters are gallery captures, never used to render the site itself.
  const art = 'public/templates/' + slug
  const design = shells + '/' + slug
  for (const folder of [art, design]) {
    const entries = await readdir(path.join(root, folder), { withFileTypes: true })
    for (const file of entries) {
      if (!file.isFile() || !/\.(?:tsx?|css|woff2|txt|md|svg|webp)$/.test(file.name)) continue
      const name = folder + '/' + file.name
      if (name === design + '/theme.css') files.set(name, siteTheme(await source(name)))
      else if (folder === design && /\.tsx?$/.test(name)) {
        const text = asSiteSource(await source(name))
        files.set(name, file.name === 'Shell.tsx' ? accessibleShell(slug, text) : text)
      } else if (/\.(?:webp|woff2)$/.test(name)) await binary(name)
      else files.set(name, await source(name))
    }
  }

  const shell = files.get(design + '/Shell.tsx')
  const symbol = typeof shell === 'string' && shell.match(/export function (\w+Shell)\(/)?.[1]
  if (!symbol || !files.has(design + '/theme.css')) throw new Error('Missing shell for ' + slug)
  for (const { path: url } of template.assets)
    if (!files.has('public' + url)) throw new Error('Missing template asset ' + url)

  const shared = shells + '/shared/'
  if (shell.includes('../shared/anton')) {
    files.set(shared + 'anton.ts', await source(shared + 'anton.ts'))
    await binary(shared + 'anton-latin.woff2')
    files.set(shared + 'Anton-OFL.txt', await source(shared + 'Anton-OFL.txt'))
  }
  if (
    [...files].some(
      ([key, value]) =>
        key.startsWith(design + '/') &&
        typeof value === 'string' &&
        value.includes('../shared/usePreviewControls'),
    )
  ) {
    files.set(shared + 'usePreviewControls.ts', await source(shared + 'usePreviewControls.ts'))
  }

  files.set(shells + '/shells.ts', shellProps)
  files.set(
    shells + '/TemplateSectionReveal.tsx',
    (await source(shells + '/TemplateSectionReveal.tsx'))
      .replaceAll('data-template-section={id}', 'id={`section-${id}`} data-template-section={id}')
      .replaceAll('[aria-hidden]', '[data-site-block]'),
  )
  files.set(
    shells + '/template-motion.css',
    (await source(shells + '/template-motion.css')).replace(
      '@media (prefers-reduced-motion: reduce)',
      '@media (prefers-reduced-motion: reduce), (scripting: none)',
    ),
  )

  files.set('src/utilities/ui.ts', await source('src/utilities/ui.ts'))
  files.set(
    'src/lib/templates/registry.ts',
    `export function pageHref(_template: string, path = '') {
  return '/' + path
}
`,
  )
  const types = await source('src/lib/templates/types.ts')
  files.set(
    'src/lib/templates/types.ts',
    types
      .split('export const TEMPLATE_CONCEPT_')[0]
      .replace(/\/\*[^]*?\*\/\s*/g, '')
      .replace(
        'export type TemplateAsset = {',
        'export type TemplateAsset = {\n  originalPath?: string',
      )
      .trim() + '\n',
  )
  const data = widgetData(slug)
  if (data) files.set('src/lib/templates/' + slug + '.ts', data)

  files.set('src/site/globals.css', siteStyles(await source('src/app/globals.css')))
  files.set('src/site/fonts.ts', fonts)
  files.set(
    'src/site/template.json',
    JSON.stringify(
      { ...template, pages: template.pages.map((page) => ({ ...page, sections: [] })) },
      null,
      2,
    ) + '\n',
  )
  files.set(
    'src/site/SitePage.tsx',
    (await source('tools/payload-components/sites/shell/SitePage.tsx.template'))
      .replace('__SHELL__', symbol)
      .replace('__SLUG__', slug),
  )
}
