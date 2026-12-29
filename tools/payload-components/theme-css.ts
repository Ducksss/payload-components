/* This module also runs in the catalog. Keep it independent of Node and the CLI. */
export type ThemeOptions = {
  hue?: number | string
  radiusRem?: number | string
}

const decimal = (value: number | string | undefined, name: string, limit: number) => {
  if (value === undefined) return undefined
  const number =
    typeof value === 'string' && /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value) ? Number(value) : value
  if (typeof number !== 'number' || !Number.isFinite(number) || number < 0 || number > limit) {
    throw new Error(`--${name} must be a decimal from 0 to ${limit}.`)
  }
  return number
}

export const normalizeTheme = ({ hue, radiusRem }: ThemeOptions) => ({
  hue: decimal(hue, 'hue', 360),
  radiusRem: decimal(radiusRem, 'radius', 2),
})

const brand = (hue: number) => ({
  brand: `oklch(50.8% 0.118 ${hue}deg)`,
  'brand-foreground': 'oklch(98.5% 0 0deg)',
  'brand-50': `oklch(97.6% 0.018 ${hue}deg)`,
  'brand-100': `oklch(94.6% 0.044 ${hue}deg)`,
  'brand-200': `oklch(89% 0.072 ${hue}deg)`,
  'brand-600': `oklch(44% 0.112 ${hue}deg)`,
})

const colors = { ...brand(165.6), success: 'oklch(79.2% 0.157 162.5deg)' }
const radii = { inset: 1.6, card: 2, panel: 2.4, frame: 3.2 }
const tracking = {
  display: '-0.06em',
  title: '-0.04em',
  snug: '-0.03em',
  heading: '-0.02em',
  micro: '-0.01em',
  eyebrow: '0.18em',
}

export const themeTokens = [
  ...Object.keys(radii).map((key) => `--radius-${key}`),
  ...Object.keys(tracking).map((key) => `--tracking-${key}`),
  ...Object.keys(colors).map((key) => `--color-${key}`),
]

const colorDeclarations = (palette: Record<string, string>, indent: string) =>
  Object.entries(palette).map(([key, value]) => `${indent}--${key}: ${value};`)

/* Tailwind's "default" leaves authored @theme tokens in charge. Raw properties
 * are also needed for gradients using var(--brand) directly. Keep them in the
 * lowest layer, with zero specificity, so host :root and .dark rules win. */
export const themeCSS = (options: ThemeOptions = {}) => {
  const { hue, radiusRem } = normalizeTheme(options)
  const scope = [
    ...(hue === undefined ? [] : colorDeclarations(brand(hue), '  ')),
    ...(radiusRem === undefined
      ? []
      : [
          `  --radius: ${radiusRem}rem;`,
          '  --radius-2xl: calc(var(--radius) * 1.6);',
          '  --radius-3xl: calc(var(--radius) * 2.4);',
        ]),
  ]

  return [
    `/* payload-components theme v1 ${JSON.stringify({ hue, radiusRem })} */`,
    '@layer theme {',
    '  :where(:root) {',
    ...colorDeclarations(colors, '    '),
    '  }',
    '}',
    '',
    '@theme inline default {',
    ...Object.keys(colors).map((key) => `  --color-${key}: var(--${key});`),
    ...Object.entries(radii).map(
      ([key, scale]) => `  --radius-${key}: calc(var(--radius, 0.625rem) * ${scale});`,
    ),
    '}',
    '',
    '@theme default {',
    ...Object.entries(tracking).map(([key, value]) => `  --tracking-${key}: ${value};`),
    '}',
    ...(scope.length ? ['', '[data-payload-theme] {', ...scope, '}'] : []),
    '',
  ].join('\n')
}
