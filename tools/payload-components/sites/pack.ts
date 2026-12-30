import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { loadAllTemplateManifests } from '../templates'
import { digest, siteDir, type SiteIndex } from './archive'
import { generateSite } from './generate'
import { validateSite } from './validate'

// Ship shared block code, fonts and artwork only once across the catalog.
// File names are restored from the index, including hidden files npm ignores.
const templates = await loadAllTemplateManifests()
const written = new Set<string>()
await mkdir(path.join(siteDir, 'files'), { recursive: true })
for (const manifest of templates) {
  const files = await generateSite(manifest)
  validateSite(files)
  const index: SiteIndex = { revision: manifest.revision, files: {} }
  await Promise.all(
    [...files].map(async ([name, content]) => {
      const hash = digest(content)
      index.files[name] = hash
      if (written.has(hash)) return
      written.add(hash)
      await writeFile(path.join(siteDir, 'files', hash), content)
    }),
  )
  await writeFile(path.join(siteDir, `${manifest.slug}.json`), JSON.stringify(index))
}
console.log(`Packaged ${templates.length} complete sites (${written.size} unique files).`)
