import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { loadAllTemplateManifests } from '../templates'
import { repoRoot } from '../utils'
import { siteDownload } from './download'
import { generateSite } from './generate'

const out = path.join(repoRoot, 'public/sites')
const manifests = await loadAllTemplateManifests()
await mkdir(out, { recursive: true })
for (const manifest of manifests) {
  const zip = siteDownload(manifest.slug, await generateSite(manifest))
  await writeFile(path.join(out, manifest.slug + '.zip'), zip)
}
const names = new Set(manifests.map(({ slug }) => slug + '.zip'))
for (const name of await readdir(out)) {
  if (name.endsWith('.zip') && !names.has(name)) await unlink(path.join(out, name))
}
console.log(`Built ${manifests.length} downloadable Payload sites.`)
