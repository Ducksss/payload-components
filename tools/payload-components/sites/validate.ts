import type { SiteContext } from './types'

// Paths are portable, package-relative names, never user-provided destinations.
// Reject drive letters, alternate streams, backslashes, dot segments and aliases.
export function validateSite(files: SiteContext['files']) {
  const seen = new Set<string>()
  for (const name of files.keys()) {
    const key = name.toLowerCase()
    if (
      key === '.env' ||
      seen.has(key) ||
      name.includes('\u0000') ||
      /[\\:]/.test(name) ||
      name.split('/').some((part) => !part || /[. ]$/.test(part) || part.toLowerCase() === '.git')
    ) {
      throw new Error(`Invalid site file name "${name}".`)
    }
    seen.add(key)
  }
  for (const file of [
    'package.json',
    '.gitignore',
    'src/payload.config.ts',
    'src/site-data.json',
    'src/blocks/index.ts',
    'src/site/SitePage.tsx',
    'src/site/Sections.tsx',
    'src/seed.ts',
  ]) {
    if (!files.has(file)) throw new Error(`Missing required site file "${file}".`)
  }
}
