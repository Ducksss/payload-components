import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'

import { getTemplateShowcase } from '../../../src/lib/templates/registry'
import { selectTemplatePages, type TemplateInstallManifest } from '../templates'
import { repoRoot } from '../utils'
import { addBlocks } from './blocks'
import { addRender } from './render'
import { addSettings } from './settings'
import { addShell } from './shell'

import type { SiteContext } from './types'

const sources = path.join(repoRoot, 'tools/payload-components/sites')

// Runs in the contributor checkout and at prepack time. Nothing here, including
// the site registry or the source transformations, has to ship as CLI code.
export async function generateSite(manifest: TemplateInstallManifest) {
  const template = getTemplateShowcase(manifest.slug)
  if (
    !template ||
    template.revision !== manifest.revision ||
    template.pages.length !== manifest.pages.length ||
    template.pages.some(
      ({ path, sections }, index) =>
        path !== manifest.pages[index].path ||
        sections.length !== manifest.pages[index].components.length ||
        sections.some(
          ({ componentSlug }, i) => componentSlug !== manifest.pages[index].components[i],
        ),
    )
  ) {
    throw new Error(`Outdated site data for "${manifest.slug}". Run pnpm templates:build.`)
  }

  const files: SiteContext['files'] = new Map()
  const context: SiteContext = {
    files,
    root: repoRoot,
    template,
    manifest: selectTemplatePages(manifest, undefined, true),
  }
  const starter = path.join(sources, 'starter')
  for (const name of (await readdir(starter, { recursive: true })).sort()) {
    if (!name.endsWith('.template')) continue
    const target = name.slice(0, -'.template'.length).split(path.sep).join('/')
    const source = await readFile(path.join(starter, name), 'utf8')
    files.set(target, source)
  }
  const readme = await readFile(path.join(sources, 'site-readme.md'), 'utf8')
  files.set(
    'README.md',
    readme.replaceAll('{{slug}}', template.slug).replaceAll('{{title}}', template.title),
  )
  files.set('LICENSE', await readFile(path.join(repoRoot, 'LICENSE'), 'utf8'))
  await addBlocks(context)
  await addRender(context)
  await addShell(context)
  await addSettings(context)
  return files
}
