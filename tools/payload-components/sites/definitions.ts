import { resolveCanonicalFiles } from '../component-files'
import { loadManifest } from '../manifest'

async function readDefinition(component: string) {
  const block = await loadManifest(component)
  const config = block.payloadFragments.find((fragment) => fragment.kind === 'pagesLayout')
  const renderer = block.payloadFragments.find((fragment) => fragment.kind === 'renderBlocks')
  if (!config || !renderer) throw new Error(`Expected a page block for "${component}".`)
  const sources = await resolveCanonicalFiles(block.registryItemName)
  return { component, name: config.importName, type: renderer.blockSlug, renderer, sources }
}

// Schemas and renderers are derived from the same manifest. During prepack
// many sites share each block, so read and validate it once per build.
const definitions = new Map<string, ReturnType<typeof readDefinition>>()
export function siteDefinitions(components: string[]) {
  return Promise.all(
    components.map((slug) => {
      const definition = definitions.get(slug) ?? readDefinition(slug)
      definitions.set(slug, definition)
      return definition
    }),
  )
}
