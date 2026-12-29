import path from 'node:path'

import { assertSeedableInstall, getPayloadConfigFile } from '../commands/seed'
import { assertTemplatePages, templatePageKey } from '../templates'
import { writeSeedBatch, type SeedTarget } from './seed-script'

import type { ComponentManifest, DetectedProject } from '../types'
import type { TemplateInstallManifest, TemplateInstallPage } from '../templates'

/* A template shares a single runner, but every page needs its own private
 * record. Several pages can start with the same block, which is normally the
 * ownership key for a single-component seed. */

// A page runner must never shadow the whole-template runner or an
// individual reset script. Page and template keys cannot contain "--".
export const templateRunnerPath = (slug: string, pageKey?: string, curated = false) =>
  path.join(
    'payload-components',
    `seed-template-${slug}${pageKey ? `--page-${pageKey}` : ''}${curated ? '--curated' : ''}.ts`,
  )

export const selectedTemplateRunnerPath = (template: TemplateInstallManifest, curated = false) =>
  templateRunnerPath(
    template.slug,
    template.pages.length === 1 ? templatePageKey(template.pages[0]) : undefined,
    curated,
  )

export type TemplateSeedPlan = {
  componentNames: string[]
  label: string
  scriptRelPath: string
  slug: string
}

export { templatePageKey }

export const buildTemplateSeedTarget = ({
  configFileRelPath,
  curated = false,
  page,
  template,
}: {
  configFileRelPath: string
  curated?: boolean
  page: TemplateInstallPage
  template: TemplateInstallManifest
}): SeedTarget => {
  const pageKey = templatePageKey(page)
  const identity = `${template.slug}-${pageKey}`

  return {
    configFileRelPath,
    marker: `payload-components:demo:template:${identity}`,
    ownership: {
      id: `template:${template.slug}:${pageKey}`,
      /* The template revision changes exactly when its composition does, so a
         stale record is refused rather than silently reused against new blocks. */
      version: `${template.revision}.0.0`,
    },
    ownershipStateRelPath: path.join(
      '.payload-components',
      'demo-state',
      `template-${identity}.json`,
    ),
    // Both modes share the same draft and ownership record. Switching
    // modes skips a saved draft and preserves both explicit reset scripts.
    scriptRelPath: path.join(
      'payload-components',
      `seed-template-${identity}${curated ? '--curated' : ''}.ts`,
    ),
    slug: `payload-components-demo-${identity}`,
    title: curated ? page.title : `${template.title} — ${page.label}`,
  }
}

export const prepareTemplateSeedPages = ({
  configFileRelPath,
  curated = false,
  manifests,
  template,
}: {
  configFileRelPath: string
  curated?: boolean
  manifests: Map<string, ComponentManifest>
  template: TemplateInstallManifest
}) => {
  assertTemplatePages(template)
  return template.pages.map((page) => {
    const key = templatePageKey(page)
    const target = buildTemplateSeedTarget({ configFileRelPath, curated, page, template })
    const pageManifests = page.components.map((componentName, index) => {
      const manifest = manifests.get(componentName)

      if (!manifest) {
        throw new Error(
          `Template "${template.slug}" page "${page.label}" references "${componentName}", which is not in the template's component list.`,
        )
      }

      if (!curated) return manifest
      const section = page.curated?.sections[index]
      if (!section || section.component !== componentName) {
        throw new Error(
          `Missing curated fields for "${template.slug}" page "${key}", section ${index + 1}.`,
        )
      }

      // Give each collapsed row a useful name in Admin, even when a block
      // appears twice. Ownership stays on the private ID, independent of names.
      const label = [
        section.content.title,
        section.content.heading,
        section.content.eyebrow,
        section.content.quote,
      ].find((value): value is string => typeof value === 'string' && value.trim().length > 0)
      const blockName = label ? Array.from(label.trim()).slice(0, 80).join('') : manifest.title
      return {
        ...manifest,
        sampleContent: {
          ...section.content,
          blockName,
          blockType: manifest.sampleContent.blockType,
        },
      }
    })

    return { manifests: pageManifests, page, target }
  })
}

/* Writes a template runner and one script per page. Every block runs the
 * same install gate a standalone `seed` runs, so a half-installed template fails
 * before anything is written. */
export const writeTemplateSeedScripts = async ({
  curated = false,
  cwd,
  project,
  template,
}: {
  curated?: boolean
  cwd: string
  project: DetectedProject
  template: TemplateInstallManifest
}): Promise<TemplateSeedPlan[]> => {
  const configFileRelPath = await getPayloadConfigFile(project)
  const manifests = new Map<string, ComponentManifest>()

  for (const componentName of template.components) {
    manifests.set(componentName, await assertSeedableInstall({ componentName, cwd, project }))
  }

  const pages = prepareTemplateSeedPages({ configFileRelPath, curated, manifests, template })
  await writeSeedBatch(cwd, selectedTemplateRunnerPath(template, curated), pages)

  return pages.map(({ page, target }) => ({
    componentNames: page.components,
    label: page.label,
    scriptRelPath: target.scriptRelPath,
    slug: target.slug,
  }))
}
