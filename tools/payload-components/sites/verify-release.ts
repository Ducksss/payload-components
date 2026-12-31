import { loadAllTemplateManifests } from '../templates'
import { unpackSite } from './archive'
import { validateSite } from './validate'

// Before npm publish, check the public assets with the same pins and reader
// as create-site. Do not use a GitHub token or fall back to the local build.
const templates = await loadAllTemplateManifests()
if (!templates.length) throw new Error('The template catalog is empty.')
for (const template of templates) {
  validateSite(await unpackSite(template, { retry: true }))
  console.log('Verified release ZIP:', template.slug)
}
