import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { readJsonFile, repoRoot } from '../utils'

import type { TemplateInstallManifest } from '../templates'
import type { SiteContext } from './types'

export const siteDir = path.join(repoRoot, 'dist', 'sites')
export const digest = (content: string | Uint8Array) =>
  createHash('sha256').update(content).digest('hex')

export type SiteIndex = { revision: number; files: Record<string, string> }

// Only the selected site's files are read. Verify all of them before reserving
// the destination, so a broken or partial package leaves no half-written app.
export async function unpackSite({
  slug,
  revision,
}: TemplateInstallManifest): Promise<SiteContext['files']> {
  const index = await readJsonFile<SiteIndex>(path.join(siteDir, `${slug}.json`))
  if (index.revision !== revision) throw new Error(`Mismatched site revision for "${slug}".`)
  const entries = await Promise.all(
    Object.entries(index.files).map(async ([name, hash]) => {
      if (!/^[a-f0-9]{64}$/.test(hash)) throw new Error(`Invalid digest for "${name}".`)
      const content = await readFile(path.join(siteDir, 'files', hash))
      if (digest(content) !== hash)
        throw new Error(`Damaged site file "${name}". Reinstall the CLI.`)
      return [name, content] as const
    }),
  )
  return new Map(entries)
}
