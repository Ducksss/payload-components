import { expect, it } from 'vitest'
import { needsConsumerChecks } from '../../tools/ci/classify-changes.mjs'

it('skips consumer jobs only for known site-only changes', () => {
  expect(
    needsConsumerChecks([
      'src/app/page.tsx',
      'content/docs/index.mdx',
      'public/favicon.svg',
      'public/templates/gelato-shop/posters/home.jpg',
    ]),
  ).toBe(false)
  for (const file of [
    'tools/payload-components/project.ts',
    'src/lib/install-recipe.ts',
    'src/lib/demo-content.ts',
    'src/app/globals.css',
    'src/components/site/templates/gelato-shop/Shell.tsx',
    'src/components/site/demos/HeroProductTiltDemo.tsx',
    'src/components/ui/badge.tsx',
    'src/utilities/ui.ts',
    'public/templates/gelato-shop/cones.webp',
    'src/lib/demo-logo-names.ts',
    'src/lib/templates/commands.ts',
    'src/lib/templates/curated.ts',
    'src/lib/templates/restaurant-bistro.ts',
    'payload-components/source/base/collections/Pages/index.ts',
    'pnpm-lock.yaml',
    '.github/workflows/registry-verification.yml',
    'future-package/index.ts',
  ]) {
    expect(needsConsumerChecks(['README.md', file]), file).toBe(true)
  }
})

it('treats root project docs and RFCs as site-only', () => {
  for (const file of [
    'ROADMAP.md',
    'DESIGN.md',
    'SECURITY.md',
    'CODE_OF_CONDUCT.md',
    'rfcs/0001-installable-templates.md',
  ]) {
    expect(needsConsumerChecks([file]), file).toBe(false)
    expect(needsConsumerChecks([file, 'tools/payload-components/project.ts']), file).toBe(true)
    // These paths only count at the repository root; nested copies stay consumer-affecting.
    const nested = `payload-components/${file}`
    expect(needsConsumerChecks([nested]), nested).toBe(true)
  }
})
