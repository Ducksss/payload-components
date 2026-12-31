import { zipSync, type Zippable } from 'fflate'

import { validateSite } from './validate'

import type { SiteContext } from './types'

// One top-level folder per project. Zip the exact generator output before the
// CLI writes any secrets. Never walk a user directory for downloadable files.
export function siteDownload(slug: string, files: SiteContext['files']) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Invalid site slug.')
  validateSite(files)
  const entries: Zippable = {}
  for (const name of [...files.keys()].sort()) {
    const file = files.get(name)!
    // A Git checkout with core.autocrlf must produce the same release pins as CI.
    const data = typeof file === 'string' ? Buffer.from(file.replaceAll('\r\n', '\n')) : file
    const compressed = /\.(woff2|webp)$/.test(name)
    entries[slug + '/' + name] = compressed ? [data, { level: 0 }] : data
  }
  // Stable local calendar time in the ZIP header on every build machine.
  return zipSync(entries, { mtime: new Date(2000, 0, 1), level: 6 })
}
