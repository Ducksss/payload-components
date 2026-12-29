import { cp, mkdir, readFile, symlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

import tailwind from '@tailwindcss/postcss'
import postcss from 'postcss'

// The disposable host provides only shadcn's color contract. Limit automatic
// scanning to the actual delivered files so the docs and these tests cannot
// accidentally supply an otherwise missing class.
export const tailwindEntry = `@import 'tailwindcss' source(none);
@source '../../';
`
const shadcnColors = [
  'background',
  'foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'destructive',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'border',
  'input',
  'ring',
]
const hostTheme = `@theme inline {
${shadcnColors.map((name) => `  --color-${name}: var(--${name});`).join('\n')}
}
:root { --background: white; --foreground: black; --card: white; --border: silver; --muted-foreground: dimgray; }
.dark { --background: black; --foreground: white; --card: black; --brand: #ffbe00; }
`

export const createStyleConsumer = async (cwd: string, extra = '') => {
  const css = 'src/app/(frontend)/globals.css'
  const filePath = path.join(cwd, css)
  await cp('payload-components/source', path.join(cwd, 'src'), { recursive: true })
  await mkdir(path.dirname(filePath), { recursive: true })
  await symlink(path.resolve('node_modules'), path.join(cwd, 'node_modules'), 'junction')
  await writeFile(path.join(cwd, 'components.json'), JSON.stringify({ tailwind: { css } }))
  await writeFile(filePath, tailwindEntry + hostTheme + extra)
  return {
    filePath,
    compile: async (name: string, input?: string) => {
      const result = await postcss([tailwind({ base: cwd, optimize: false })]).process(
        input ?? (await readFile(filePath, 'utf8')),
        { from: path.join(path.dirname(filePath), name + '.css') },
      )
      return result.root
    },
  }
}
