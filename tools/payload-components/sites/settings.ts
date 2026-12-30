import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { artworkKey } from './settings/keys'

import type { SiteContext } from './types'

// Keep the bundled files in place. A replacement is resolved once per request
// by the server and inherited by the theme's backgrounds and pseudo-elements.
export async function addSettings({ files, template, root }: SiteContext) {
  const settings = path.join(root, 'tools/payload-components/sites/settings')
  files.set(
    'src/SiteSettings.ts',
    await readFile(path.join(settings, 'SiteSettings.ts.template'), 'utf8'),
  )
  files.set('src/site/keys.ts', await readFile(path.join(settings, 'keys.ts'), 'utf8'))
  files.set(
    'src/site/settings.ts',
    await readFile(path.join(settings, 'settings.ts.template'), 'utf8'),
  )

  const folder = 'src/components/site/templates/' + template.slug + '/'
  function edit(name: string, transform: (contents: string) => string) {
    const contents = files.get(folder + name)
    if (typeof contents !== 'string') throw new Error('Missing design source: ' + folder + name)
    files.set(folder + name, transform(contents))
  }
  const artwork = new Map(template.assets.map(({ path }) => [path, artworkKey(path)]))
  if (new Set(artwork.values()).size !== template.assets.length)
    throw new Error('Duplicate artwork field in ' + template.slug)
  edit('theme.css', (css) =>
    css.replace(/url\(\s*(['"]?)(\/templates\/[^)"'\s]+)\1\s*\)/g, (url, _quote, file) => {
      const field = artwork.get(file)
      if (!field) throw new Error('Unknown artwork: ' + file)
      return 'var(--' + field + ', ' + url + ')'
    }),
  )

  // Galleries select a photo by its original name, then use its current
  // path and alt text. Preserve that lookup after an editor replaces it.
  edit('Shell.tsx', (shell) =>
    shell
      .replace(/\b(\w+)\.path\.endsWith\(/g, '($1.originalPath ?? $1.path).endsWith(')
      .replace(
        /assets\.find\(\(\{ path \}\) =>\s+path\.endsWith\(/g,
        'assets.find(({ path, originalPath }) => (originalPath ?? path).endsWith(',
      ),
  )

  // Two bespoke galleries also construct URLs directly from a filename.
  // Use the same resolved asset for their thumbnails and main images.
  function wire(name: string, replacements: [string, string][]) {
    edit(name, (source) => {
      for (const [original, updated] of replacements) {
        if (!source.includes(original))
          throw new Error('Missing artwork anchor in ' + folder + name + ': ' + original)
        source = source.replace(original, updated)
      }
      return source
    })
  }
  if (template.slug === 'classic-garage') {
    wire('Shell.tsx', [
      [
        "thumbnail: '/templates/classic-garage/' + ['alloy', 'spokes', 'bonnet'][i] + '.webp',",
        "thumbnail: template.assets.find((a) => (a.originalPath ?? a.path).endsWith('/' + ['alloy', 'spokes', 'bonnet'][i] + '.webp'))!.path,",
      ],
    ])
  }
  if (template.slug === 'floral-studio') {
    wire('Shell.tsx', [
      ['alt: template.assets.find((asset) =>', 'photo: template.assets.find((asset) =>'],
      [')!.alt,', ')!,'],
    ])
    wire('Album.tsx', [
      ['Plate & { alt: string }', 'Plate & { photo: { path: string; alt: string } }'],
      ["'/templates/floral-studio/' + current.image + '.webp'", 'current.photo.path'],
      ['alt={current.alt}', 'alt={current.photo.alt}'],
      ['season: name, image', 'season: name, photo'],
      ["'url(/templates/floral-studio/' + image + '.webp)'", "'url(\"' + photo.path + '\")'"],
    ])
  }
}
