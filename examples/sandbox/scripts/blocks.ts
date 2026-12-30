// Build a fresh consumer from the checkout. Use the CLI's offline update path
// for source delivery, so no remote shadcn registry or npm install runs here.
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { saasLaunchTemplate } from '../../../src/lib/templates/saas-launch'
import { prepareCanonicalComponentFiles } from '../../../tools/payload-components/component-files'
import { loadAllManifests } from '../../../tools/payload-components/manifest'
import { applyPayloadFragments } from '../../../tools/payload-components/payload-fragments'
import { assertManifestSupport, detectProject } from '../../../tools/payload-components/project'
import { CANONICAL_HOST_FILES } from '../../../tools/payload-components/project-paths'
import { readSafeProjectFile } from '../../../tools/payload-components/safe-path'
import { recordInstalledState } from '../../../tools/payload-components/state'
import { loadTemplateManifest } from '../../../tools/payload-components/templates'
import { commitFileChanges, repoRoot } from '../../../tools/payload-components/utils'
import { artwork, sampleBlock } from './samples'

const cwd = fileURLToPath(new URL('..', import.meta.url))
const template = await loadTemplateManifest(saasLaunchTemplate.slug)
const manifests = (await loadAllManifests()).filter(
  (manifest) => (manifest.installMode ?? 'page-block') === 'page-block',
)
const samples = new Map(manifests.map((manifest) => [manifest.name, manifest.sampleContent]))
const pages = template.pages.map(({ path, label, components }) => {
  const recipe = saasLaunchTemplate.pages.find((page) => page.path === path)
  if (!recipe || recipe.sections.length !== components.length) {
    throw new Error(
      'SaaS Launch changed. Regenerate the template manifests with pnpm templates:build.',
    )
  }
  const layout = components.map((slug, index) => {
    const sample = samples.get(slug)
    const section = recipe.sections[index]
    if (!sample || slug !== section.componentSlug)
      throw new Error(`Unexpected section ${slug} on /${path}`)
    const fields: Record<string, unknown> = sampleBlock(section, sample, path)
    const label = [fields.title, fields.heading, fields.eyebrow, fields.author].find(
      (value) => typeof value === 'string' && value.trim(),
    )
    return { ...fields, blockName: label || slug.split('-').join(' ') }
  })
  return { title: label, slug: path || 'home', layout }
})

// Only these ignored paths are generated. In particular the sandbox owns
// access controls, session hooks, and the Media collection independently.
const files = new Map<string, string>()
for (const file of [
  'blocks/RenderBlocks.tsx',
  'fields/link.ts',
  'fields/linkGroup.ts',
  'utilities/ui.ts',
]) {
  files.set(
    `src/${file}`,
    await readFile(path.join(repoRoot, 'payload-components/source/base', file), 'utf8'),
  )
}
files.set(
  'src/collections/Pages/index.ts',
  `import type { CollectionConfig } from 'payload'
import { pageOptions } from '../pageOptions'

export const Pages: CollectionConfig = {
  ...pageOptions,
  fields: [
    ...pageOptions.fields,
    {
      name: 'layout',
      type: 'blocks',
      blocks: [],
      admin: { initCollapsed: true },
      maxRows: 20,
    },
  ],
}
`,
)

for (const manifest of manifests) {
  for (const { filePath, content } of await prepareCanonicalComponentFiles({ cwd, manifest })) {
    const relative = path.relative(cwd, filePath).split(path.sep).join('/')
    if (
      !content ||
      !/^src\/(blocks\/|components\/ui\/(infinite-slider|progressive-blur)\.tsx$)/.test(relative)
    ) {
      throw new Error(`Unexpected sandbox target: ${relative}`)
    }
    files.set(relative, content)
  }
}

files.set('src/samples.json', JSON.stringify(pages, null, 2))
files.set(
  'src/assets.json',
  JSON.stringify(
    artwork.map(({ svg, ...asset }) => {
      files.set(`public/samples/${asset.filename}`, svg)
      return asset
    }),
    null,
    2,
  ),
)
// Build both registrations outside the watched source tree. Publishing the
// empty hosts even briefly can leave Payload's dev process with an empty schema.
async function wireHosts() {
  const temp = await mkdtemp(path.join(tmpdir(), 'pc-sandbox-hosts-'))
  try {
    await commitFileChanges(
      Object.values(CANONICAL_HOST_FILES).map((file) => ({
        filePath: path.join(temp, file),
        content: files.get(file)!,
      })),
      { cwd: temp },
    )
    const patched = await applyPayloadFragments(
      temp,
      manifests.flatMap((m) => m.payloadFragments),
    )
    for (const file of patched) files.set(file, await readFile(path.join(temp, file), 'utf8'))
    return patched
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
}

const patchedFiles = await wireHosts()
const changes = []
for (const [file, content] of files) {
  const filePath = path.join(cwd, file)
  const existing = await readSafeProjectFile({ cwd, filePath }).catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error
    },
  )
  if (content !== existing) changes.push({ filePath, content })
}
await commitFileChanges(changes, { cwd })
const project = await detectProject(cwd)
for (const manifest of manifests) assertManifestSupport(project, manifest)
for (const manifest of manifests) {
  await recordInstalledState({
    cwd,
    manifest,
    patchedFiles,
    rewrittenFiles: manifest.files,
    targetId: project.target.id,
  })
}

console.log(`Installed ${manifests.length} blocks for ${pages.length} ${template.title} pages.`)
