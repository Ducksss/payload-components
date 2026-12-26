import { realpathSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { blockThumbnailRecipes, templateThumbnailRecipe } from './block-thumbnail-recipes'
import { blockThumbnailModule, renderThumbnailSvg } from './block-thumbnails'
import { deriveComponentNames } from './commands/new'
import type { ComponentManifest } from './types'
import { readJsonFile, repoRoot, writeTextFile } from './utils'

const sourceBlocksDir = path.join(repoRoot, 'payload-components', 'source', 'blocks')
const manifestsDir = path.join(repoRoot, 'payload-components', 'manifests')
const templateDir = path.join(repoRoot, 'payload-components', 'component-template')
const sitePicturesDir = path.join(repoRoot, 'public', 'block-pictures')

/* Every block's thumbnail.ts, rendered from its recipe, plus the scaffold's copy
 * in component-template/. The int suite compares this against the committed
 * files, so a recipe edit without a rebuild (or a hand edit of the generated
 * SVG) fails the gate. */
export const createBlockThumbnails = async () => {
  const blocks = await Promise.all(
    Object.entries(blockThumbnailRecipes).map(async ([slug, recipe]) => {
      const { camel, pascal } = deriveComponentNames(slug)
      const { title } = await readJsonFile<ComponentManifest>(
        path.join(manifestsDir, `${slug}.json`),
      )

      return {
        content: blockThumbnailModule({ camel, recipe, title }),
        filePath: path.join(sourceBlocksDir, pascal, 'thumbnail.ts'),
      }
    }),
  )

  return [
    ...blocks,
    {
      content: blockThumbnailModule({
        camel: 'exampleBasic',
        recipe: templateThumbnailRecipe,
        title: 'Example Basic',
      }),
      filePath: path.join(templateDir, 'thumbnail.ts'),
    },
  ]
}

/* The same pictures as files the site can serve. The landing shows editors'
 * view of the catalog with them, and the site must not import the thumbnail.ts
 * modules themselves: those are source for a consumer's Payload project. */
export const createSiteBlockPictures = () =>
  Object.entries(blockThumbnailRecipes).map(([slug, recipe]) => ({
    content: `${renderThumbnailSvg(recipe).join('\n')}\n`,
    filePath: path.join(sitePicturesDir, `${slug}.svg`),
  }))

export const buildBlockThumbnails = async () => {
  const thumbnails = await createBlockThumbnails()
  const pictures = createSiteBlockPictures()

  await Promise.all(
    [...thumbnails, ...pictures].map(({ content, filePath }) => writeTextFile(filePath, content)),
  )
  return { pictures, thumbnails }
}

const isDirectRun = (() => {
  if (!process.argv[1]) return false

  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
  } catch {
    return false
  }
})()

if (isDirectRun) {
  buildBlockThumbnails()
    .then(({ pictures, thumbnails }) => {
      process.stdout.write(
        `payload-components: wrote ${thumbnails.length} thumbnail modules and ${pictures.length} site pictures.\n`,
      )
    })
    .catch((error) => {
      process.stderr.write(
        `payload-components: ${error instanceof Error ? error.message : 'thumbnail build failed'}\n`,
      )
      process.exitCode = 1
    })
}
