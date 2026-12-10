import { readFile } from 'node:fs/promises'
import path from 'node:path'

/**
 * Reads every source file a component installs, as text, for the docs preview's "Code"
 * tab — the Payload block `config.ts` (the schema), the frontend `Component.tsx`,
 * any shared `*Fields.ts`, and the generated drawer `thumbnail.ts`. Resolved through
 * `payload-components/registry.json` (the source of truth for each component's files) so it
 * never drifts from what installs.
 *
 * Reads the target code as a string to *display* it — it never imports or executes
 * it, so the "don't run Payload target code in the site" boundary holds. Runs
 * server-side at build (component pages are statically generated).
 */
type RegistryFile = { path: string; target: string }
type RegistryItem = { files?: RegistryFile[]; name: string }
type Registry = { items: RegistryItem[] }

export type ComponentSourceFile = { code: string; lang: string; title: string }

const registryRoot = 'payload-components'
const registrySourcePrefix = `${registryRoot}/source/`

/* Block schema first, then the renderer, then shared field bases, and the
   generated Blocks Drawer picture last. */
const fileRank = (target: string) =>
  target.endsWith('config.ts')
    ? 0
    : target.endsWith('Component.tsx')
      ? 1
      : target.endsWith('/thumbnail.ts')
        ? 3
        : 2

const isPathInside = (parentPath: string, childPath: string) => {
  const relative = path.relative(path.resolve(parentPath), path.resolve(childPath))

  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative))
}

const resolveRegistrySourcePath = (repoRoot: string, filePath: string) => {
  if (path.isAbsolute(filePath) || !filePath.startsWith(registrySourcePrefix)) {
    return null
  }

  const sourceRoot = path.join(repoRoot, registryRoot, 'source')
  const sourcePath = path.resolve(repoRoot, filePath)

  if (!isPathInside(sourceRoot, sourcePath)) {
    return null
  }

  return sourcePath
}

export async function getComponentSources(slug: string): Promise<ComponentSourceFile[]> {
  const repoRoot = process.cwd()

  let registry: Registry
  try {
    registry = JSON.parse(
      await readFile(path.join(repoRoot, registryRoot, 'registry.json'), 'utf8'),
    ) as Registry
  } catch {
    return []
  }

  const files = registry.items.find((item) => item.name === slug)?.files ?? []

  const sources = await Promise.all(
    [...files]
      .sort((a, b) => fileRank(a.target) - fileRank(b.target))
      .map(async (file): Promise<ComponentSourceFile | null> => {
        try {
          const sourcePath = resolveRegistrySourcePath(repoRoot, file.path)

          if (!sourcePath) return null

          const code = (await readFile(sourcePath, 'utf8')).trimEnd()
          const title = file.target.replace(/^~\//, '')
          return { code, lang: title.endsWith('.tsx') ? 'tsx' : 'ts', title }
        } catch {
          return null
        }
      }),
  )

  return sources.filter((source): source is ComponentSourceFile => source !== null)
}
