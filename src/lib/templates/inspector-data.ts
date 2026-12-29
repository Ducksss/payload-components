import { componentEdits, getComponentManifest } from '@/lib/component-manifest'

import { projectTemplatePage } from './curated'
import { templatePreviewHref, uniqueTemplateBlockSlugs } from './registry'
import type { TemplateShowcase } from './types'

/** Build-time projection. Keep the file readers and the full gallery out of
 * the interactive inspector. A missing manifest is a broken recipe, not an
 * invitation to show invented file paths or generic content. */
export async function templateInspectorData(template: TemplateShowcase) {
  const blocks = await Promise.all(
    uniqueTemplateBlockSlugs(template).map(async (slug) => {
      const manifest = await getComponentManifest(slug)
      if (!manifest) throw new Error(`Missing template block: ${slug}`)
      const { dependencies, files, sampleContent, title, version } = manifest
      return [
        slug,
        {
          dependencies: Object.keys(dependencies),
          edits: componentEdits(manifest),
          files,
          sampleContent,
          slug,
          title,
          version,
        },
      ] as const
    }),
  )

  return {
    blocks: Object.fromEntries(blocks),
    pages: template.pages.map((page) => ({
      ...projectTemplatePage(page),
      href: templatePreviewHref(template.slug, page.path),
      label: page.label,
      path: page.path,
      sections: page.sections.map(({ componentSlug, id }) => ({ componentSlug, id })),
    })),
    revision: template.revision,
    slug: template.slug,
    title: template.title,
  }
}

export type InspectorData = Awaited<ReturnType<typeof templateInspectorData>>
export type InspectorPage = InspectorData['pages'][number]
