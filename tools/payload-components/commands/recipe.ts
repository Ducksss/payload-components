import { stat, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { parseRecipe, serializeRecipe } from '../../../src/lib/install-recipe'
import { writeCommandOutput } from '../command-output'
import { loadManifest } from '../manifest'
import {
  ensureSafeProjectDirectory,
  readSafeProjectFile,
  resolveSafeProjectPath,
  safeProjectFileExists,
} from '../safe-path'
import { loadState } from '../state'
import { prepareTheme, readInstalledTheme, themeCommand } from '../theme'
import { addBatchCommand } from './add-batch'

import type { InstallRecipe } from '../../../src/lib/install-recipe'

type RecipeOptions = {
  args: string[]
  cwd: string
  dryRun?: boolean
  hue?: number
  radiusRem?: number
}

const recipePath = async (cwd: string, file: string) => {
  const resolved = await resolveSafeProjectPath({ cwd, targetPath: path.resolve(cwd, file) })
  const parts = resolved.relativePath.toLowerCase().split(path.sep)
  if (
    path.extname(resolved.path).toLowerCase() !== '.json' ||
    parts.some((part) => ['.git', '.payload-components', 'node_modules'].includes(part))
  ) {
    throw new Error(
      'Choose a .json recipe file inside the project, outside CLI and package metadata.',
    )
  }
  return resolved
}

const selectComponents = async (cwd: string, names: string[]) => {
  const state = await loadState(cwd)
  // Preserve recorded installation order across an apply → export round trip.
  const selected = names.length ? names : Object.keys(state.components)
  if (!selected.length) {
    throw new Error(
      'No components installed. Include component names after the recipe file to select from the registry.',
    )
  }
  const components: InstallRecipe['components'] = []
  for (const slug of selected) {
    const { version } = await loadManifest(slug)
    const installed = state.components[slug]
    if (installed?.status === 'partial') {
      throw new Error(
        `Finish installing "${slug}" before exporting it. Run "payload-components add ${slug}".`,
      )
    }
    if (installed && installed.manifestVersion !== version) {
      throw new Error(
        `"${slug}" is installed at ${installed.manifestVersion}, but this CLI ships ${version}. Review "payload-components diff ${slug}" before updating or use a matching CLI.`,
      )
    }
    if (installed?.localized && installed.localizationPolicy !== 'semantic-v1') {
      throw new Error(`Migrate the legacy localization policy for "${slug}" before exporting it.`)
    }
    components.push({ slug, version, ...(installed?.localized ? { localized: true } : {}) })
  }
  return components
}

const checkPins = async (recipe: InstallRecipe) => {
  for (const { slug, version } of recipe.components) {
    const entry = await loadManifest(slug)
    if (entry.version !== version) {
      throw new Error(
        `Recipe requires "${slug}" at ${version}, but this CLI ships ${entry.version}. Use a matching CLI or review the changes and export a new recipe.`,
      )
    }
  }
}

export const recipeCommand = async ({
  args: [action, file, ...names],
  cwd,
  dryRun = false,
  hue,
  radiusRem,
}: RecipeOptions) => {
  if (
    !file ||
    (action !== 'export' && action !== 'apply') ||
    (action === 'apply' && names.length)
  ) {
    throw new Error(
      'Use "payload-components recipe export <file.json> [components...]" or "payload-components recipe apply <file.json>".',
    )
  }
  const { path: filePath, relativePath } = await recipePath(cwd, file)
  const hasThemeOptions = hue !== undefined || radiusRem !== undefined

  if (action === 'export') {
    if (await safeProjectFileExists({ cwd, filePath })) {
      throw new Error(`Recipe file "${relativePath}" already exists. Choose a new filename.`)
    }

    const components = await selectComponents(cwd, names)
    const theme = hasThemeOptions ? { hue, radiusRem } : await readInstalledTheme(cwd)
    const json = serializeRecipe({ components, theme })
    if (dryRun) {
      writeCommandOutput(`Would create ${relativePath}\n${json}`)
      return
    }
    await ensureSafeProjectDirectory({ cwd, directoryPath: path.dirname(filePath) })
    // Exclusive creation also protects an unrelated file created after the preview check.
    await writeFile(filePath, json, { flag: 'wx' })
    writeCommandOutput(
      `Exported ${components.length} component${components.length === 1 ? '' : 's'} to ${relativePath}.\n`,
    )
    return
  }

  if (hasThemeOptions) {
    throw new Error(
      'Use --hue or --radius with "recipe export". Applying reads the theme from the recipe.',
    )
  }
  if (!(await safeProjectFileExists({ cwd, filePath }))) {
    throw new Error(
      `Recipe "${relativePath}" was not found. Copy the JSON file into the project first.`,
    )
  }
  if ((await stat(filePath)).size > 256 * 1024) {
    throw new Error('Recipe files must be at most 256 KiB.')
  }
  const recipe = parseRecipe(await readSafeProjectFile({ cwd, filePath }))
  await checkPins(recipe)
  if (recipe.theme) await prepareTheme({ cwd, ...recipe.theme })

  const pins = recipe.components.map(({ slug, version }) => `${slug}@${version}`)
  writeCommandOutput(`${dryRun ? 'Previewing' : 'Applying'} ${relativePath} (${pins.join(', ')})\n`)
  if (recipe.theme) writeCommandOutput(`Recipe theme: ${JSON.stringify(recipe.theme)}\n`)
  await addBatchCommand({
    cwd,
    componentNames: recipe.components.map(({ slug }) => slug),
    deferThemeNotice: recipe.theme !== undefined,
    localizedComponents: recipe.components
      .filter(({ localized }) => localized)
      .map(({ slug }) => slug),
    dryRun,
  })
  if (recipe.theme) await themeCommand({ cwd, dryRun, ...recipe.theme })
}
