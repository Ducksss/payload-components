import path from 'node:path'

import { assertSeedableInstall, getPayloadConfigFile } from '../commands/seed'
import { writeSeedBatch, type SeedTarget } from './seed-script'

import type { ComponentManifest, DetectedProject } from '../types'
import type { TemplateInstallManifest, TemplateInstallPage } from '../templates'

/* A template shares a single runner, but every page needs its own private
 * record. Several pages can start with the same block, which is normally the
 * ownership key for a single-component seed. */

export const templateRunnerPath = (slug: string) =>
  path.join('payload-components', `seed-template-${slug}.ts`)

export type TemplateSeedPlan = {
  componentNames: string[]
  label: string
  scriptRelPath: string
  slug: string
}

/* A page path of '' is the template's home page — a slug has to be non-empty or
 * the generated find-clause matches nothing. */
export const templatePageKey = (page: Pick<TemplateInstallPage, 'path'>) =>
  page.path === '' ? 'home' : page.path

export const buildTemplateSeedTarget = ({
  configFileRelPath,
  page,
  template,
}: {
  configFileRelPath: string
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
    scriptRelPath: path.join('payload-components', `seed-template-${identity}.ts`),
    slug: `payload-components-demo-${identity}`,
    title: `${template.title} — ${page.label}`,
  }
}

/* Writes a template runner and one script per page. Every block runs the
 * same install gate a standalone `seed` runs, so a half-installed template fails
 * before anything is written. */
export const writeTemplateSeedScripts = async ({
  cwd,
  project,
  template,
}: {
  cwd: string
  project: DetectedProject
  template: TemplateInstallManifest
}): Promise<TemplateSeedPlan[]> => {
  const configFileRelPath = await getPayloadConfigFile(project)
  const manifests = new Map<string, ComponentManifest>()

  for (const componentName of template.components) {
    manifests.set(componentName, await assertSeedableInstall({ componentName, cwd, project }))
  }

  const pageKeys = new Set<string>()
  const pages = template.pages.map((page) => {
    const key = templatePageKey(page)
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) || pageKeys.has(key)) {
      throw new Error(
        `Template "${template.slug}" has an invalid or duplicate demo page key "${key}".`,
      )
    }
    pageKeys.add(key)
    const target = buildTemplateSeedTarget({ configFileRelPath, page, template })
    const pageManifests = page.components.map((componentName) => {
      const manifest = manifests.get(componentName)

      if (!manifest) {
        throw new Error(
          `Template "${template.slug}" page "${page.label}" references "${componentName}", which is not in the template's component list.`,
        )
      }

      return manifest
    })

    return { manifests: pageManifests, page, target }
  })

  await writeSeedBatch(cwd, templateRunnerPath(template.slug), pages)

  return pages.map(({ page, target }) => ({
    componentNames: page.components,
    label: page.label,
    scriptRelPath: target.scriptRelPath,
    slug: target.slug,
  }))
}
