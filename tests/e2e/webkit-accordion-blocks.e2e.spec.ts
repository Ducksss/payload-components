import path from 'node:path'

import { expect, test, type Page } from '@playwright/test'
import { build } from 'esbuild'

/* The FAQ blocks and Feature Accordion open and close through the browser's own
 * <details>. This runs their real source, with only the consumer's link and image
 * components stubbed, to hold the behavior people had with shadcn's accordion. */
let script: string

const stubs: Record<string, string> = {
  '@/components/Link': 'export const CMSLink = ({ label }) => <a href="#">{label}</a>',
  '@/components/Media': 'export const Media = ({ resource }) => <img alt={resource} />',
}

test.beforeAll(async () => {
  const source = path.join(process.cwd(), 'payload-components/source/blocks')
  const compiled = await build({
    bundle: true,
    define: { 'process.env.NODE_ENV': '"production"' },
    format: 'iife',
    jsx: 'automatic',
    platform: 'browser',
    plugins: [
      {
        name: 'consumer-project',
        setup(builder) {
          builder.onResolve({ filter: /^@\/components\/(Link|Media)$/ }, ({ path: id }) => ({
            namespace: 'stub',
            path: id,
          }))
          builder.onLoad({ filter: /.*/, namespace: 'stub' }, ({ path: id }) => ({
            contents: stubs[id],
            loader: 'tsx',
            resolveDir: process.cwd(),
          }))
          builder.onResolve({ filter: /^@\/blocks\// }, ({ path: id, ...rest }) =>
            builder.resolve(`./${id.slice('@/blocks/'.length)}`, {
              kind: rest.kind,
              resolveDir: source,
            }),
          )
          builder.onResolve({ filter: /^@\/(components|utilities)\// }, ({ path: id, ...rest }) =>
            builder.resolve(`./${id.slice(2)}`, {
              kind: rest.kind,
              resolveDir: path.join(process.cwd(), 'src'),
            }),
          )
        },
      },
    ],
    stdin: {
      contents: `
        import { createRoot } from 'react-dom/client'
        import { FaqAccordionBlock } from './FaqAccordion/Component'
        import { FaqGroupedBlock } from './FaqGrouped/Component'
        import { FeatureAccordionBlock } from './FeatureAccordion/Component'

        const items = ['One', 'Two'].map((n) => ({ question: 'Question ' + n, answer: 'Answer ' + n }))
        const features = ['One', 'Two', 'Three'].map((n) => ({
          title: 'Feature ' + n, description: 'About ' + n, image: 'Picture ' + n,
        }))

        createRoot(document.getElementById('root')).render(<>
          <FaqAccordionBlock id="first" title="First" items={items} />
          <FaqAccordionBlock id="second" title="Second" items={items} />
          <FaqGroupedBlock id="grouped" title="Grouped" groups={[
            { title: 'Billing', items }, { title: 'Setup', items },
          ]} />
          <FeatureAccordionBlock id="features" title="Features" items={features} />
        </>)
      `,
      loader: 'tsx',
      resolveDir: source,
    },
    write: false,
  })

  script = compiled.outputFiles[0].text
})

test.beforeEach(async ({ page }) => {
  await page.route('https://accordion.test/**', async (route) =>
    route.fulfill({ body: '<div id="root"></div>', contentType: 'text/html' }),
  )
  await page.goto('https://accordion.test/')
  await page.addScriptTag({ content: script })
  await expect(page.locator('#block-first summary')).toHaveCount(2)
})

const answers = (page: Page, block: string, text: string) =>
  page.locator(`#block-${block}`).getByText(text, { exact: true })

const openRows = (page: Page, block: string) =>
  page
    .locator(`#block-${block} details[open] > summary`)
    .evaluateAll((rows) => rows.map((row) => row.textContent))

test('opens one question at a time, and closes it again', async ({ page }) => {
  const question = (name: string) =>
    page.locator('#block-first').getByRole('heading', { level: 3, name })

  await expect(answers(page, 'first', 'Answer One')).toBeHidden()

  await question('Question One').click()
  await expect(answers(page, 'first', 'Answer One')).toBeVisible()

  await question('Question Two').click()
  await expect(answers(page, 'first', 'Answer Two')).toBeVisible()
  await expect(answers(page, 'first', 'Answer One')).toBeHidden()

  await question('Question Two').click()
  await expect(answers(page, 'first', 'Answer Two')).toBeHidden()
})

test('works from the keyboard', async ({ page }) => {
  await page.keyboard.press('Tab')
  await expect(page.locator('#block-first summary').first()).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(answers(page, 'first', 'Answer One')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.locator('#block-first summary').last()).toBeFocused()
  await page.keyboard.press('Space')
  await expect(answers(page, 'first', 'Answer Two')).toBeVisible()
  await expect(answers(page, 'first', 'Answer One')).toBeHidden()
})

test('keeps blocks and question groups independent of each other', async ({ page }) => {
  const click = (block: string, index: number) =>
    page.locator(`#block-${block} summary`).nth(index).click()

  await expect(page.locator('#block-grouped summary > h4')).toHaveCount(4)
  await click('first', 0)
  await click('second', 1)
  await click('grouped', 0)
  await click('grouped', 3)

  expect(await openRows(page, 'first')).toEqual(['Question One'])
  expect(await openRows(page, 'second')).toEqual(['Question Two'])
  expect(await openRows(page, 'grouped')).toEqual(['Question One', 'Question Two'])
})

test('always shows one feature, with its own picture', async ({ page }) => {
  const features = page.locator('#block-features')

  await expect.poll(() => openRows(page, 'features')).toEqual(['Feature One'])
  await expect(features.getByAltText('Picture One')).toBeVisible()

  await features.getByText('Feature Three').click()
  await expect(features.getByAltText('Picture Three')).toBeVisible()
  await expect.poll(() => openRows(page, 'features')).toEqual(['Feature Three'])

  // Clicking the open row leaves it open.
  await features.getByText('Feature Three').click()
  await expect(features.getByAltText('Picture Three')).toBeVisible()
  await expect.poll(() => openRows(page, 'features')).toEqual(['Feature Three'])

  await features.getByText('Feature One').click()
  await expect(features.getByAltText('Picture One')).toBeVisible()
  await expect.poll(() => openRows(page, 'features')).toEqual(['Feature One'])
})
