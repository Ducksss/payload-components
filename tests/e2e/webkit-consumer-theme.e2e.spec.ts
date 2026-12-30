import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { expect, test } from '@playwright/test'
import { build } from 'esbuild'

import { captureCommandOutput } from '../../tools/payload-components/command-output'
import { themeCommand } from '../../tools/payload-components/theme'
import { createStyleConsumer } from '../support/consumer-theme'

let script: string
let before: string
let defaults: string
let selected: string

test.beforeAll(async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'payload-components-browser-'))
  try {
    const { compile } = await createStyleConsumer(
      cwd,
      '@theme { --radius-panel: 9px; --tracking-title: 0.25em; }',
    )
    before = (await compile('before')).toString()
    await captureCommandOutput(() => themeCommand({ cwd }))
    defaults = (await compile('defaults')).toString()
    await captureCommandOutput(() => themeCommand({ cwd, hue: 0, radiusRem: 0 }))
    selected = (await compile('selected')).toString()

    // Use the installed renderers and cn, with only host-specific dependencies
    // stubbed out. An omitted upload or link must not render a placeholder.
    const primitives = path.join(cwd, 'host.tsx')
    await writeFile(
      primitives,
      `
      export const CMSLink = () => <a href="#" />
      export const Media = () => <img alt="Empty placeholder" />
      export const Badge = ({className,children}) => <span className={className}>{children}</span>
    `,
    )
    const compiled = await build({
      alias: {
        '@/components/ui/badge': primitives,
        '@/components/Link': primitives,
        '@/components/Media': primitives,
        '@/utilities/ui': path.join(cwd, 'src/base/utilities/ui.ts'),
      },
      bundle: true,
      define: { 'process.env.NODE_ENV': '"production"' },
      format: 'iife',
      jsx: 'automatic',
      platform: 'browser',
      write: false,
      stdin: {
        loader: 'tsx',
        resolveDir: cwd,
        contents: `
          import { createRoot } from 'react-dom/client'
          import { HeroBasicBlock } from './src/blocks/HeroBasic/Component'
          import { ContentImageLeadBlock } from './src/blocks/ContentImageLead/Component'
          createRoot(document.getElementById('root')).render(<>
            <HeroBasicBlock title="A long headline about a little dining room by the harbour wall, open for dinner every evening" eyebrow="Our kitchen" id="hero" />
            <ContentImageLeadBlock id="story" title="From the morning market" image={null} paragraphs={[{text:'We write the menu each morning.'}]} />
            <div className="dark">
              <div id="host" className="bg-brand rounded-panel tracking-title">Host controls</div>
              <div data-payload-theme>
                <div id="accent" className="bg-brand rounded-frame">Scoped controls</div>
              </div>
            </div>
          </>)
        `,
      },
    })
    script = compiled.outputFiles[0].text
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

for (const width of [390, 1280]) {
  test(`computed styles survive the consumer build at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.setContent('<div id="root"></div>')
    await page.addScriptTag({ content: script })
    const style = await page.addStyleTag({ content: before })
    const hero = page.locator('#block-hero .rounded-frame')
    const title = page.locator('#block-hero h2')
    await expect(hero).toHaveCSS('border-top-left-radius', '0px')
    await expect(title).toHaveCSS('letter-spacing', 'normal')
    await style.evaluate((node, css) => {
      node.textContent = css
    }, defaults)
    await expect(hero).toHaveCSS('border-top-left-radius', '32px')
    const tracking = await title.evaluate((node) =>
      parseFloat(getComputedStyle(node).letterSpacing),
    )
    expect(tracking).toBeCloseTo(width === 390 ? -2.16 : -2.88, 2)
    await expect(page.locator('#block-story .rounded-frame')).toHaveCSS(
      'border-top-left-radius',
      '32px',
    )
    await expect(page.locator('img, a')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    expect(
      await page
        .locator('section')
        .evaluateAll(
          ([hero, story]) =>
            hero.getBoundingClientRect().bottom <= story.getBoundingClientRect().top,
        ),
    ).toBe(true)
    await page.evaluate(() => document.documentElement.style.setProperty('--radius', '1rem'))
    expect(
      await hero.evaluate((node) => parseFloat(getComputedStyle(node).borderTopLeftRadius)),
    ).toBeCloseTo(51.2, 2)

    // The host has explicit Tailwind overrides and a dark-only brand swatch.
    const host = page.locator('#host')
    const accent = page.locator('#accent')
    await expect(accent).toHaveCSS('background-color', 'rgb(255, 190, 0)')
    await style.evaluate((node, css) => {
      node.textContent = css
    }, selected)
    await expect(host).toHaveCSS('border-top-left-radius', '9px')
    await expect(host).toHaveCSS('letter-spacing', '4px')
    await expect(host).toHaveCSS('background-color', 'rgb(255, 190, 0)')
    await expect(accent).toHaveCSS('border-top-left-radius', '0px')
    await expect(accent).not.toHaveCSS('background-color', 'rgb(255, 190, 0)')
    expect(
      await accent.evaluate((node) => getComputedStyle(node).getPropertyValue('--brand')),
    ).toContain('0deg')
    expect(
      await hero.evaluate((node) => parseFloat(getComputedStyle(node).borderTopLeftRadius)),
    ).toBeCloseTo(51.2, 2)
  })
}
