import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { loadAllTemplateManifests } from '../templates'
import { readJsonFile, repoRoot } from '../utils'
import { siteDir, siteIndex } from './archive'
import { siteDownload } from './download'
import { generateSite } from './generate'

const out = path.join(repoRoot, 'public/sites')
const manifests = await loadAllTemplateManifests()
const writeIndex = process.argv.includes('--index')
const { version } = await readJsonFile<{ version: string }>(path.join(repoRoot, 'package.json'))
if (writeIndex) await mkdir(siteDir, { recursive: true })
await mkdir(out, { recursive: true })
for (const manifest of manifests) {
  const zip = siteDownload(manifest.slug, await generateSite(manifest))
  await writeFile(path.join(out, manifest.slug + '.zip'), zip)
  if (writeIndex) {
    const index = siteIndex(zip, manifest.revision, version)
    await writeFile(path.join(siteDir, manifest.slug + '.json'), JSON.stringify(index))
  }
}
const names = new Set(manifests.map(({ slug }) => slug + '.zip'))
for (const name of await readdir(out)) {
  if (name.endsWith('.zip') && !names.has(name)) await unlink(path.join(out, name))
}
console.log(`Built ${manifests.length} downloadable Payload sites.`)
