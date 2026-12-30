import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import { defineConfig } from 'tsup'

// The shadcn CLI version is single-sourced from the `shadcn` devDependency so a
// version bump only has to land in one place. The published bundle cannot read
// the repo's package.json at runtime, so inline the value at build time.
const { devDependencies } = JSON.parse(readFileSync('package.json', 'utf8')) as {
  devDependencies: Record<string, string>
}

// The licenses of the libraries copied into the bundle ask for their text to
// travel with it. esbuild marks each copied file with its path, so the list
// cannot fall behind what was really bundled.
const writeBundledLicenses = () => {
  const bundle = readFileSync('dist/cli.js', 'utf8')
  const folders = new Set(
    [...bundle.matchAll(/^\s*\/\/ (\S*node_modules\/(?:@[^/\s]+\/)?[^/\s]+)\/\S+$/gm)].map(
      ([, folder]) => folder,
    ),
  )

  if (!folders.size) {
    throw new Error('Found no bundled libraries in dist/cli.js, so their licenses would be lost.')
  }

  const sections = [...folders].sort().map((folder) => {
    const { name, version } = JSON.parse(
      readFileSync(path.join(folder, 'package.json'), 'utf8'),
    ) as { name: string; version: string }
    const file = readdirSync(folder).find((entry) => /^licen[cs]e/i.test(entry))

    if (!file) {
      throw new Error(`${name} is bundled into the CLI but has no license file to include.`)
    }

    return `${name} ${version}\n\n${readFileSync(path.join(folder, file), 'utf8').trim()}\n`
  })

  writeFileSync('dist/THIRD-PARTY-LICENSES.txt', sections.join(`\n${'-'.repeat(72)}\n\n`))
}

// Bundles the CLI to a single plain-ESM file so the published package boots
// under Node without tsx and with only `ajv` + `semver` as runtime deps.
// cross-spawn is CommonJS and calls require() for Node's own modules, which an
// ESM file does not have, so the banner supplies one.
export default defineConfig({
  banner: {
    js: [
      '#!/usr/bin/env node',
      "import { createRequire as __createRequire } from 'node:module'",
      'const require = __createRequire(import.meta.url)',
    ].join('\n'),
  },
  bundle: true,
  clean: true,
  define: {
    __PACKED_SITES__: 'true',
    __SHADCN_CLI_VERSION__: JSON.stringify(devDependencies.shadcn),
  },
  entry: { cli: 'tools/payload-components/cli.ts' },
  external: ['ajv', 'semver'],
  format: ['esm'],
  onSuccess: async () => writeBundledLicenses(),
  outDir: 'dist',
  platform: 'node',
  target: 'node20',
})
