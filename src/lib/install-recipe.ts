import valid from 'semver/functions/valid.js'

/* Shared by the catalog download and the CLI. Keep this module browser-safe.
 * The CLI checks the parsed pins against its own first-party registry. */
type RecipeComponent = {
  slug: string
  version: string
  localized?: boolean
}

type RecipeTheme = {
  hue?: number
  radiusRem?: number
}

export type InstallRecipe = {
  schemaVersion: 1
  components: RecipeComponent[]
  theme?: RecipeTheme
}

const record = (value: unknown, label: string, allowed: string[]) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Expected an object for ${label}.`)
  }

  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) {
      throw new Error(`Unexpected key ${JSON.stringify(key)} in ${label}.`)
    }
  }

  return value as Record<string, unknown>
}

const parseTheme = (value: unknown): RecipeTheme => {
  const { hue, radiusRem } = record(value, 'recipe theme', ['hue', 'radiusRem'])
  if (hue === undefined && radiusRem === undefined) {
    throw new Error('A recipe theme needs hue, radiusRem or both.')
  }

  const theme: RecipeTheme = {}
  if (hue !== undefined) {
    if (typeof hue !== 'number' || !Number.isFinite(hue) || hue < 0 || hue > 360) {
      throw new Error('Recipe theme hue must be a number between 0 and 360.')
    }
    theme.hue = hue
  }
  if (radiusRem !== undefined) {
    if (
      typeof radiusRem !== 'number' ||
      !Number.isFinite(radiusRem) ||
      radiusRem < 0 ||
      radiusRem > 2
    ) {
      throw new Error('Recipe theme radiusRem must be a number between 0 and 2.')
    }
    theme.radiusRem = radiusRem
  }
  return theme
}

const validateRecipe = (value: unknown): InstallRecipe => {
  const recipe = record(value, 'recipe', ['schemaVersion', 'components', 'theme'])
  if (recipe.schemaVersion !== 1) {
    throw new Error('Unsupported recipe schemaVersion. This CLI supports version 1.')
  }
  if (!Array.isArray(recipe.components) || recipe.components.length === 0) {
    throw new Error('A recipe needs at least one component.')
  }

  const seen = new Set<string>()
  const components = recipe.components.map((component, index) => {
    const { slug, version, localized } = record(component, `components[${index}]`, [
      'slug',
      'version',
      'localized',
    ])
    if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`Expected a first-party component slug at components[${index}].`)
    }
    if (seen.has(slug)) throw new Error(`Duplicate recipe component "${slug}".`)
    seen.add(slug)
    if (typeof version !== 'string' || !valid(version)) {
      throw new Error(`Recipe component "${slug}" needs an exact version.`)
    }
    if (localized !== undefined && typeof localized !== 'boolean') {
      throw new Error(`Recipe component "${slug}" needs a boolean localized flag.`)
    }
    return { slug, version, ...(localized ? { localized } : {}) }
  })

  return {
    schemaVersion: 1,
    components,
    ...(recipe.theme === undefined ? {} : { theme: parseTheme(recipe.theme) }),
  }
}

export const parseRecipe = (json: string): InstallRecipe => {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    throw new Error('Invalid recipe JSON. Check the file for syntax errors.')
  }
  return validateRecipe(parsed)
}

export const serializeRecipe = (recipe: Omit<InstallRecipe, 'schemaVersion'>) =>
  `${JSON.stringify(validateRecipe({ schemaVersion: 1, ...recipe }), null, 2)}\n`
