import { readdir } from 'node:fs/promises'
import path from 'node:path'

import { isPathInside, readJsonFile, repoRoot } from './utils'

import type { CuratedIssue, CuratedPage } from '../../src/lib/templates/curated'

const templatesDir = path.join(repoRoot, 'payload-components', 'templates')
const templateSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export type TemplateInstallPage = {
  components: string[]
  curated?: CuratedPage
  curatedIssues?: CuratedIssue[]
  label: string
  path: string
  title: string
}

export type TemplateInstallManifest = {
  category: string
  components: string[]
  description: string
  pages: TemplateInstallPage[]
  revision: number
  slug: string
  summary: string
  title: string
  version: 1
}

/* The route '/' has no path segment. Its stable draft identity is 'home'. */
export const templatePageKey = (page: Pick<TemplateInstallPage, 'path'>) =>
  page.path === '' ? 'home' : page.path

export const selectTemplatePages = (
  template: TemplateInstallManifest,
  pageKey?: string,
  curated = false,
): TemplateInstallManifest => {
  const pages =
    pageKey === undefined
      ? template.pages
      : template.pages.filter((page) => templatePageKey(page) === pageKey)

  if (!pages.length) {
    throw new Error(
      `Unknown page "${pageKey}" for "${template.slug}". Choose --page ${template.pages.map(templatePageKey).join(', ')}.`,
    )
  }

  if (curated) {
    const unavailable = pages.filter((page) => !page.curated)
    const covered = template.pages.filter((page) => page.curated).map(templatePageKey)
    if (unavailable.length) {
      throw new Error(
        [
          `Curated copy is unavailable for "${template.slug}" on ${unavailable.map(templatePageKey).join(', ')}.`,
          ...unavailable.flatMap(
            (page) =>
              page.curatedIssues?.map(({ component, reason }) => `${component} — ${reason}`) ?? [],
          ),
          ...(covered.length ? [`Choose --page ${covered.join(', ')} for curated copy.`] : []),
          'Omit --curated to use editable block samples instead.',
        ].join(' '),
      )
    }
  }

  if (pageKey === undefined) return template
  // Only the installer union drops duplicates. Drafts keep all placements,
  // including two instances of the same block with distinct field values.
  return { ...template, pages, components: [...new Set(pages[0].components)] }
}

const unknownTemplateError = (slug: string) =>
  new Error(
    `Unknown template "${slug}". Run "payload-components templates" to see the available templates.`,
  )

export const listTemplateSlugs = async () => {
  const files = await readdir(templatesDir).catch(() => [] as string[])

  return files
    .filter((file) => file.endsWith('.json'))
    .map((file) => file.replace(/\.json$/, ''))
    .sort()
}

export const assertTemplatePages = (manifest: TemplateInstallManifest) => {
  const { slug } = manifest
  if (!manifest.pages.length || !Number.isSafeInteger(manifest.revision) || manifest.revision < 1) {
    throw new Error(`Template "${slug}" requires at least one page and a positive revision.`)
  }
  const pageKeys = new Set<string>()
  for (const page of manifest.pages) {
    const key = templatePageKey(page)
    if (!templateSlugPattern.test(key) || pageKeys.has(key)) {
      throw new Error(`Template "${slug}" has an invalid or duplicate demo page key "${key}".`)
    }
    pageKeys.add(key)
    if (
      !page.components.length ||
      page.components.some((name) => !manifest.components.includes(name))
    ) {
      throw new Error(`Template "${slug}" has an invalid block list for "${key}".`)
    }
    if (
      page.curated &&
      (page.curated.sections.length !== page.components.length ||
        page.curated.sections.some(
          ({ component, content }, index) =>
            component !== page.components[index] ||
            !content ||
            typeof content !== 'object' ||
            Array.isArray(content) ||
            'blockName' in content ||
            'blockType' in content ||
            'id' in content,
        ))
    ) {
      throw new Error(`Template "${slug}" has invalid curated content for "${key}".`)
    }
  }
}

export const loadTemplateManifest = async (slug: string): Promise<TemplateInstallManifest> => {
  if (!templateSlugPattern.test(slug)) {
    throw unknownTemplateError(slug)
  }

  const manifestPath = path.resolve(templatesDir, `${slug}.json`)

  if (!isPathInside(templatesDir, manifestPath)) {
    throw unknownTemplateError(slug)
  }

  const manifest = await readJsonFile<TemplateInstallManifest>(manifestPath).catch(() => {
    throw unknownTemplateError(slug)
  })

  if (manifest.version !== 1) {
    throw new Error(
      `Template "${slug}" declares unsupported manifest version "${String(manifest.version)}".`,
    )
  }

  if (manifest.slug !== slug) {
    throw new Error(`Template "${slug}" declares mismatched slug "${manifest.slug}".`)
  }

  if (manifest.components.length === 0) {
    throw new Error(`Template "${slug}" lists no components.`)
  }

  assertTemplatePages(manifest)
  return manifest
}

export const loadAllTemplateManifests = async () => {
  const slugs = await listTemplateSlugs()

  return await Promise.all(slugs.map((slug) => loadTemplateManifest(slug)))
}
