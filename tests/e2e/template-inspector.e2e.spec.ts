import { expect, test } from '@playwright/test'

import { templateCommands } from '../../src/lib/templates/commands'
import { getCuratedPage } from '../../src/lib/templates/curated'
import {
  templateDetailHref,
  templatePreviewHref,
  templateShowcases,
} from '../../src/lib/templates/registry'
import { grantConsent } from './support/consent'
import { expectNoHorizontalOverflow } from './support/horizontal-overflow'

const base = `http://localhost:${process.env.E2E_PORT ?? '3100'}`
const restaurant = `${base}${templateDetailHref('restaurant-bistro')}`

test.beforeEach(async ({ context }) => {
  await grantConsent(context)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
})

for (const template of templateShowcases) {
  test(`${template.slug} exposes the matching commands and draft content for the selected page`, async ({
    page,
  }) => {
    await page.goto(`${base}${templateDetailHref(template.slug)}`)
    const inspector = page.locator('#inspector')
    const scope = inspector.getByLabel('Install scope')
    const action = inspector.locator('[data-cta-level="primary"]')
    const frame = page.frameLocator('iframe')
    await expect(frame.locator('[data-template-embedded]')).toHaveCount(1)
    await expect(frame.locator('[data-template-preview-exit]')).toBeHidden()
    const example =
      template.pages.find((item) => getCuratedPage(template, item)) ?? template.pages[1]
    const curated = getCuratedPage(template, example)
    await inspector.getByRole('button', { name: example.label, exact: true }).click()
    const select = inspector.getByLabel('Selected block')
    const row = inspector.getByRole('button', { name: /^02 / })
    await row.focus()
    await row.press('Enter')
    await expect(select).toHaveValue('1')
    const block = example.sections[1].componentSlug
    await expect(inspector.getByRole('link', { name: /docs in a new tab/i })).toHaveAttribute(
      'href',
      `/docs/components/${block}`,
    )
    const commands = templateCommands(template.slug, example.path, block)
    await expect(action).toHaveAttribute('href', `/sites/${template.slug}.zip`)
    await inspector.getByRole('button', { name: 'Existing project', exact: true }).click()
    await expect(scope.locator('option[value="curated"]')).toHaveCount(curated ? 1 : 0)
    for (const key of [
      'one',
      'all',
      'plan',
      'drafts',
      'curatedDrafts',
      'page',
      'curated',
    ] as const) {
      if (key === 'curated' && !curated) continue
      await scope.selectOption(key)
      await expect(action).toHaveAttribute('data-copy-command', commands[key])
      await expect(inspector.locator('aside code').first()).toHaveText(commands[key])
      await action.click()
      await expect
        .poll(() => page.evaluate(() => navigator.clipboard.readText()))
        .toBe(commands[key])
    }
    await expect(frame.locator('[data-draft-section]')).toHaveCount(example.sections.length)
    await expect(frame.locator('[data-draft-selected]')).toHaveAttribute(
      'data-draft-section',
      example.sections[1].id,
    )
    await expect(frame.locator('[data-template-theme]')).toBeHidden()
  })
}

test('expanded setup instructions leave the recipe usable on a short laptop screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1140, height: 720 })
  await page.goto(restaurant)
  const panel = page.locator('#inspector aside')
  await panel.getByText('Run the site locally', { exact: true }).click()
  await panel.getByText('Create with the CLI instead', { exact: true }).click()
  await panel.getByRole('button', { name: /Copy the command to create/ }).click({ trial: true })
  const second = panel.getByRole('button', { name: /^02 / })
  await second.click()
  await expect(second).toHaveAttribute('aria-pressed', 'true')
  await expect(second).toBeInViewport({ ratio: 1 })
  expect(await panel.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1)
})

test('new site setup and dry run stay separate from existing projects on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.goto(restaurant)
  const inspector = page.locator('#inspector')
  const site = inspector.getByRole('button', { name: 'New site', exact: true })
  const action = inspector.locator('[data-cta-level="primary"]')
  const command = 'npx payload-components create-site restaurant-bistro'
  await expect(site).toHaveAttribute('aria-pressed', 'true')
  await expect(action).toHaveAttribute('href', '/sites/restaurant-bistro.zip')
  const cli = inspector.locator(`button[data-copy-command="${command}"]`)
  await expect(cli).toBeHidden()
  await inspector.getByText('Create with the CLI instead', { exact: true }).click()
  await expect(inspector.getByText(/If create-site is missing/)).toBeVisible()
  await expect(cli).toBeVisible()
  await expect(inspector.getByLabel('Install scope')).toHaveCount(0)
  await expect(inspector.getByRole('link', { name: 'Download project ZIP' })).toHaveAttribute(
    'href',
    '/sites/restaurant-bistro.zip',
  )
  await inspector.getByText('Run the site locally', { exact: true }).click()
  await expect(inspector.getByText(/If you chose the ZIP/)).toContainText('restaurant-bistro/')
  const setup = inspector.getByRole('button', { name: 'Copy the local setup command' })
  await expect(setup).not.toHaveAttribute('data-track-install')
  await setup.click()
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe('cd restaurant-bistro && pnpm install && pnpm seed && pnpm dev')
  await expect(inspector.getByText(/Open \/admin/)).toBeVisible()
  await inspector.getByRole('button', { name: 'Changes', exact: true }).click()
  const dryRun = inspector.getByRole('button', { name: 'Copy the dry run for this scope' })
  await expect(dryRun).toHaveAttribute('data-copy-command', `${command} --dry-run`)
  await expect(inspector.getByRole('link', { name: 'Read the setup guide' })).toHaveAttribute(
    'href',
    '/docs/cli#create-a-site-from-a-template',
  )
  const { offenders, message } = await expectNoHorizontalOverflow(page, 'site setup at 360px')
  expect(offenders, message).toEqual([])
  await inspector.getByRole('button', { name: 'Existing project', exact: true }).click()
  await expect(inspector).toContainText('Your project supplies the theme, media and navigation.')
  await expect(dryRun).toHaveAttribute('data-copy-command', / add .+ --dry-run$/)
  await inspector.getByLabel('Install scope').selectOption('all')
  await expect(inspector.getByText(/CLI 3.2.0 and earlier/)).toBeVisible()
  await expect(action).toHaveAttribute(
    'data-copy-command',
    'npx payload-components add-template restaurant-bistro',
  )
  await site.click()
  await expect(action).toHaveAttribute('href', '/sites/restaurant-bistro.zip')
  await expect(cli).toBeHidden()
  await expect(inspector).not.toContainText(
    'Your project supplies the theme, media and navigation.',
  )
  await inspector.getByRole('button', { name: 'Existing project', exact: true }).click()
  await expect(inspector.getByLabel('Install scope')).toHaveValue('all')
})

test('curated drafts keep nested edits local, surface unresolved links and reset per block', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && /hydrat/i.test(message.text())) errors.push(message.text())
  })
  await page.goto(`${restaurant}?draft=home#inspector`)
  const inspector = page.locator('#inspector')
  const scope = inspector.getByLabel('Install scope')
  await expect(scope).toHaveValue('curated')
  const frame = page.frameLocator('iframe')
  const hero = frame.locator('[data-draft-section="welcome"]')
  await expect(hero).toContainText('A dining room by the harbour wall.')
  await inspector.getByText('Before publishing (6)').click()
  await expect(inspector.getByText(/welcome · Book a table/)).toBeVisible()
  await inspector.getByText('Before publishing (6)').click()
  const title = inspector.getByRole('textbox', { name: 'title', exact: true })
  const original = await title.inputValue()
  await title.fill('A quiet night by the harbour')
  await expect(hero).toContainText('A quiet night by the harbour')
  await inspector.locator('summary').filter({ hasText: 'proofItems' }).click()
  const proof = inspector.getByRole('textbox', { name: 'proofItems[0].label', exact: true })
  const originalProof = await proof.inputValue()
  expect(originalProof.trim()).not.toBe('')
  await proof.fill('Dinner from seven')
  await expect(hero).toContainText('Dinner from seven')
  await expect(hero).not.toContainText(originalProof)
  await inspector.getByLabel('Selected block').selectOption('5')
  await inspector
    .locator('summary')
    .filter({ hasText: /^items/ })
    .click()
  await inspector
    .getByRole('textbox', { name: 'items[0].answer', exact: true })
    .fill('Please call by six')
  await expect(frame.locator('[data-draft-selected]')).toContainText('Please call by six')
  await inspector.getByLabel('Selected block').selectOption('0')
  await expect(title).toHaveValue('A quiet night by the harbour')
  await inspector.getByRole('button', { name: 'Reset block' }).click()
  await expect(title).toHaveValue(original)
  await expect(hero).toContainText(originalProof)
  await expect(hero).not.toContainText('Dinner from seven')
  await expect(frame.locator('[data-template-draft]')).toContainText('Please call by six')
  await inspector.getByRole('button', { name: 'Changes', exact: true }).click()
  await expect(inspector).toContainText('src/blocks/RenderBlocks.tsx')
  await expect(inspector).toContainText('src/payload-types.ts')
  await expect(
    inspector.getByRole('button', { name: 'Copy the dry run for this scope' }),
  ).toHaveAttribute(
    'data-copy-command',
    templateCommands('restaurant-bistro', '', 'hero-basic').plan,
  )
  await inspector.getByRole('button', { name: 'Copy block recipe' }).click()
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain('schemaVersion')
  const recipe = await page.evaluate(() => navigator.clipboard.readText())
  expect(JSON.parse(recipe).components).toHaveLength(7)
  expect(recipe).not.toContain('Please call by six')
  await inspector.getByRole('button', { name: 'Concept', exact: true }).click()
  await expect(frame.locator('[data-template-theme]')).toBeVisible()
  await expect(frame.locator('[data-template-theme]')).not.toContainText('Please call by six')
  expect(errors).toEqual([])
})

test('mobile navigation keeps the embedded recipe in sync and standalone retains its exit', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(restaurant)
  const inspector = page.locator('#inspector')
  const frame = page.frameLocator('iframe')
  await expect(frame.locator('[data-template-embedded]')).toHaveCount(1)
  await expect(inspector.locator('[data-cta-level="primary"]')).toBeInViewport()
  await frame.getByRole('button', { name: 'Open menu' }).click()
  await frame.getByRole('link', { name: 'Menu', exact: true }).first().click()
  await expect(inspector.getByRole('button', { name: 'Menu', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    templatePreviewHref('restaurant-bistro', 'menu'),
  )
  await inspector.getByRole('button', { name: 'Editable draft' }).click()
  await expect(frame.locator('[data-draft-selected]')).toBeVisible()
  const { offenders, message } = await expectNoHorizontalOverflow(page, 'Editable draft at 390px')
  expect(offenders, message).toEqual([])
  await page.goto(`${restaurant}/preview`)
  await expect(page.locator('[data-template-preview-exit]')).toBeVisible()
})

test('embedded class links open the selected class and allow jumps within the guide', async ({
  page,
}) => {
  await page.goto(base + templateDetailHref('dance-studio'))
  const inspector = page.locator('#inspector')
  const frame = page.frameLocator('iframe')
  await expect(frame.locator('[data-template-embedded]')).toHaveCount(1)
  await frame.getByRole('link', { name: 'Find a class' }).click()
  await expect(frame.locator('#finder')).toBeInViewport()
  await frame.getByRole('link', { name: 'First Steps class details' }).click()
  await expect(inspector.getByRole('button', { name: 'Classes', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(frame.locator('#first-steps:target')).toBeInViewport()
  await frame.getByRole('link', { name: 'Phrase Lab', exact: true }).click()
  await expect(frame.locator('#phrase-lab:target')).toBeInViewport()
  await expect(frame.locator('#first-steps')).toBeHidden()
  await inspector.getByRole('button', { name: 'Timetable', exact: true }).click()
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    templatePreviewHref('dance-studio', 'timetable'),
  )
})

test('the gelato preview can return to the mixer from the flavours page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + templateDetailHref('gelato-shop'))
  const inspector = page.locator('#inspector')
  const frame = page.frameLocator('iframe')
  await inspector.getByRole('button', { name: 'Flavours', exact: true }).click()
  await expect(
    frame.locator('[data-template-embedded][data-template-draft="flavours"]'),
  ).toHaveCount(1)
  await frame.getByRole('link', { name: 'Build a cone' }).click()
  await expect(inspector.getByRole('button', { name: 'Home', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(frame.locator('[data-template-embedded][data-template-draft=""]')).toHaveCount(1)
  await expect(frame.locator('#scoop-mixer:target')).toBeInViewport()
  const blocks = inspector.getByLabel('Selected block')
  await blocks.selectOption('1')
  await expect(frame.locator('[data-template-section]').nth(1)).toBeInViewport()
  await blocks.selectOption('0')
  await expect
    .poll(() => frame.locator('body').evaluate((body) => body.ownerDocument.defaultView?.scrollY))
    .toBe(0)
})

test('switching to Find us keeps the curated command and editable reservation fields', async ({
  page,
}) => {
  await page.goto(`${restaurant}?draft=home#inspector`)
  const inspector = page.locator('#inspector')
  const scope = inspector.getByLabel('Install scope')
  await expect(scope).toHaveValue('curated')
  await inspector.getByRole('button', { name: 'Find us', exact: true }).click()
  await expect(scope).toHaveValue('curated')
  await expect(inspector.locator('[data-cta-level="primary"]')).toHaveAttribute(
    'data-copy-command',
    templateCommands('restaurant-bistro', 'visit', 'hero-basic').curated,
  )
  await inspector.getByText(/^Before publishing/).click()
  await expect(inspector.getByText(/Ask for a table · Disabled/)).toBeVisible()
  await inspector.getByText(/^Before publishing/).click()
  const form = page.frameLocator('iframe').locator('[data-draft-section="book"]')
  await expect(form).toContainText('Anything we should know')
  await expect(form.locator('form')).toHaveCount(0)
  const visit = templateShowcases
    .find((t) => t.slug === 'restaurant-bistro')!
    .pages.find((p) => p.path === 'visit')!
  const index = visit.sections.findIndex((s) => s.componentSlug === 'contact-routing-form')
  await inspector.getByLabel('Selected block').selectOption(String(index))
  await inspector.locator('summary').filter({ hasText: 'customFields' }).click()
  await inspector
    .getByRole('textbox', { name: 'customFields[2].label', exact: true })
    .fill('Party size')
  await expect(form).toContainText('Party size')
  await scope.selectOption('curatedDrafts')
  await expect(inspector.locator('[data-cta-level="primary"]')).toHaveAttribute(
    'data-copy-command',
    'npx payload-components add-template restaurant-bistro --demo --curated',
  )
  await expect(inspector.getByText(/^Find us · Before publishing/)).toBeVisible()
  await inspector.getByRole('button', { name: 'Home', exact: true }).click()
  await expect(scope).toHaveValue('curatedDrafts')
  await expect(page.frameLocator('iframe').locator('[data-template-draft]')).toContainText(
    'A dining room by the harbour wall.',
  )
})
