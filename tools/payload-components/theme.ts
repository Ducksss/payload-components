import path from 'node:path'

import { writeCommandOutput } from './command-output'
import { readSafeProjectFile, safeProjectFileExists } from './safe-path'
import { normalizeTheme, themeCSS, themeTokens, type ThemeOptions } from './theme-css'
import { commitFileChanges, type FileChange } from './utils'

const fileName = 'payload-components.css'
const conventionalEntries = [
  'src/app/(frontend)/globals.css',
  'src/app/(frontend)/styles.css',
  'src/app/globals.css',
  'app/globals.css',
]

const readIfPresent = async (cwd: string, filePath: string) =>
  (await safeProjectFileExists({ cwd, filePath }))
    ? readSafeProjectFile({ cwd, filePath })
    : undefined

const findEntry = async (cwd: string) => {
  const config = await readIfPresent(cwd, path.join(cwd, 'components.json'))
  const { tailwind } = (config ? JSON.parse(config) : {}) as {
    tailwind?: { css?: unknown; prefix?: unknown }
  }
  if (tailwind?.prefix) {
    throw new Error('The block classes require Tailwind without a prefix.')
  }
  if (tailwind?.css !== undefined) {
    const entry = tailwind.css
    if (
      typeof entry !== 'string' ||
      !entry.endsWith('.css') ||
      path.isAbsolute(entry) ||
      entry
        .toLowerCase()
        .split(/[\\/]/)
        .some((part) => ['.git', '.payload-components', 'node_modules'].includes(part))
    ) {
      throw new Error(
        'Set tailwind.css in components.json to a relative .css file in this project.',
      )
    }
    const filePath = path.resolve(cwd, entry)
    if (!(await safeProjectFileExists({ cwd, filePath }))) {
      throw new Error(`Cannot find ${entry}. Check tailwind.css in components.json.`)
    }
    return filePath
  }

  const entries = []
  for (const name of conventionalEntries) {
    const filePath = path.join(cwd, name)
    if (await safeProjectFileExists({ cwd, filePath })) entries.push(filePath)
  }
  return entries.length === 1 ? entries[0] : undefined
}

// Preserve offsets into the original, including CRLF and non-ASCII comments.
const maskComments = (text: string) =>
  text.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\r\n]/g, ' '))

const readContext = async (cwd: string) => {
  const filePath = await findEntry(cwd)
  if (!filePath) return
  const themePath = path.join(path.dirname(filePath), fileName)
  if (themePath === filePath) throw new Error(`${fileName} cannot be the Tailwind entry.`)

  const css = await readSafeProjectFile({ cwd, filePath })
  const text = maskComments(css)
  const imports = [
    ...text.matchAll(
      /@import\s+(['"])tailwindcss\1(?:\s+source\((?:none|'[^']*'|"[^"]*")\))?\s*;/g,
    ),
  ]
  const isTopLevel = (index: number) => {
    const prefix = text.slice(0, index).trimEnd()
    return !/[{}]/.test(prefix) && (!prefix || prefix.endsWith(';'))
  }
  if (imports.length !== 1 || !isTopLevel(imports[0].index)) {
    throw new Error(
      `Expected one top-level @import "tailwindcss"; in ${path.relative(cwd, filePath)} (Tailwind v4).`,
    )
  }
  const linked = [...text.matchAll(/@import\s+(['"])(?:\.\/)?payload-components\.css\1\s*;/g)]
  if (
    linked.length > 1 ||
    (linked.length && !isTopLevel(linked[0].index)) ||
    linked.length !== [...text.matchAll(/@import\s+[^;]*payload-components\.css/g)].length
  ) {
    throw new Error(`Use one @import "./${fileName}"; in ${path.relative(cwd, filePath)}.`)
  }
  const current = await readIfPresent(cwd, themePath)
  return {
    css,
    current,
    filePath,
    linked: linked.length === 1,
    themePath,
    insertAt: imports[0].index + imports[0][0].length,
  }
}

const declaredTokens = (styles: string) => {
  const declarations = [...maskComments(styles).matchAll(/@theme\b[^{}]*\{([^{}]*)/g)]
    .map((m) => m[1])
    .join('\n')
  return new Set([...declarations.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]))
}

export const getThemeWarning = async (cwd: string): Promise<string | undefined> => {
  try {
    const context = await readContext(cwd)
    if (!context) return
    const { filePath, css, linked, current } = context
    const styles = maskComments(css + '\n' + (linked ? (current ?? '') : ''))
    const declared = declaredTokens(styles)
    const missing = themeTokens.filter((token) => !declared.has(token))
    // Gradients in installed source use these directly, outside Tailwind utilities.
    for (const raw of ['--brand', '--brand-100', '--brand-200']) {
      if (!new RegExp(`(?:^|[\\s;{])${raw}\\s*:`).test(styles)) missing.push(raw)
    }
    if (missing.length || (linked && current === undefined)) {
      const example =
        missing.length > 3
          ? `${missing.length} Tailwind tokens including ${missing.slice(0, 3).join(', ')}`
          : missing.join(', ')
      const reason =
        linked && current === undefined
          ? `cannot find imported ${fileName}`
          : `could not verify ${example}`
      return `theme: ${path.relative(cwd, filePath)} — ${reason}. Run "payload-components theme --dry-run" or check your custom imports.`
    }
  } catch (error) {
    return `theme: ${error instanceof Error ? error.message : 'Cannot inspect the Tailwind stylesheet.'}`
  }
}

/* Reconstruct the entire earlier output. A marker alone never grants permission
 * to replace a user's file, even if only the whitespace has changed. */
const previousTheme = (current: string) => {
  const header = current.match(/^\/\* payload-components theme v1 (\{[^\n]*\}) \*\//)
  if (header) {
    try {
      const options = JSON.parse(header[1]) as ThemeOptions
      if (themeCSS(options) === current) return normalizeTheme(options)
    } catch {
      // A damaged or unrecognizable header is a local edit too.
    }
  }
  throw new Error(
    `Refusing to overwrite ${fileName}. Move it aside or merge the exported CSS manually.`,
  )
}

// Recipes should never claim to reproduce an edited or unlinked stylesheet.
export const readInstalledTheme = async (cwd: string) => {
  try {
    const context = await readContext(cwd)
    if (!context?.linked || !context.current) return
    const theme = previousTheme(context.current)
    return theme.hue === undefined && theme.radiusRem === undefined ? undefined : theme
  } catch {
    return undefined
  }
}

export const prepareTheme = async ({ cwd, ...options }: ThemeOptions & { cwd: string }) => {
  const { hue, radiusRem } = normalizeTheme(options)
  const context = await readContext(cwd)
  if (!context)
    throw new Error('Set tailwind.css in components.json to your Tailwind v4 stylesheet.')
  const { css, current, filePath, insertAt, linked, themePath } = context
  const previous = current === undefined ? normalizeTheme({}) : previousTheme(current)
  const selected = { hue: hue ?? previous.hue, radiusRem: radiusRem ?? previous.radiusRem }
  const content = themeCSS(selected)
  const changes: FileChange[] = []
  if (current !== content) changes.push({ content, filePath: themePath })
  if (!linked) {
    const newline = css.includes('\r\n') ? '\r\n' : '\n'
    changes.push({
      content: `${css.slice(0, insertAt)}${newline}@import './${fileName}';${css.slice(insertAt)}`,
      filePath,
    })
  }
  const hostTokens = declaredTokens(css)
  const preserved = themeTokens.filter((token) => hostTokens.has(token))
  return { changes, filePath, themePath, selected, preserved, existing: current !== undefined }
}

export const themeCommand = async ({
  cwd,
  dryRun = false,
  ...options
}: ThemeOptions & { cwd: string; dryRun?: boolean }) => {
  const { changes, themePath, selected, preserved, existing } = await prepareTheme({
    cwd,
    ...options,
  })
  if (!dryRun) await commitFileChanges(changes, { cwd })
  if (!changes.length) writeCommandOutput('Payload Components styles are already current.\n')
  for (const change of changes) {
    const destination = path.relative(cwd, change.filePath)
    if (change.filePath === themePath) {
      const [plan, complete] = existing ? ['Would update', 'Updated'] : ['Would create', 'Created']
      writeCommandOutput(`${dryRun ? plan : complete} ${destination}\n`)
    } else {
      writeCommandOutput(
        `${dryRun ? 'Would add' : 'Added'} @import './${fileName}'; to ${destination}\n`,
      )
    }
  }
  if (preserved.length && dryRun) {
    writeCommandOutput(`Keeping existing Tailwind declarations for ${preserved.join(', ')}.\n`)
  }
  if (selected.hue !== undefined || selected.radiusRem !== undefined) {
    writeCommandOutput(`Scoped theme ${JSON.stringify(selected)}\n`)
    writeCommandOutput(
      'Wrap the installed blocks in <div data-payload-theme> to apply the selected theme.\n',
    )
  }
}
