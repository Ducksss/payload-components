import { expect, type Page, test } from '@playwright/test'

import { grantConsent, mountGoogleTagOffline } from './support/consent'

import {
  templateDetailHref,
  templatePreviewHref,
  templateShowcases,
  templateStarterBlockSlug,
  templateStarterInstallCommand,
} from '../../src/lib/templates/registry'
import {
  TEMPLATE_CONCEPT_DISCLOSURE,
  TEMPLATE_CONCEPT_STATUS_LABEL,
} from '../../src/lib/templates/types'
import {
  catalogTemplatesLinkLabel,
  templatesContribution,
  templatesDescription,
  templatesMetadataDescription,
  templatesMetadataTitle,
  templatesTitle,
} from '../../src/lib/site'

import { expectNoHorizontalOverflow } from './support/horizontal-overflow'

/* Full-site template showcases — /templates gallery, /templates/<slug> detail,
 * and the raw /templates/<slug>/preview/<page> routes (website-only "Concept
 * preview" phase).
 *
 * Everything is data-driven from src/lib/templates/registry so the suite can
 * never drift from the frozen showcase contract: indexable gallery/detail with
 * a site command and a separate block installer, noindexed
 * chrome-free previews rendered by each template's own shell, real-width
 * viewport presets on the detail iframe, and the general analytics stream kept
 * off the preview routes (AnalyticsShell returns null there). House patterns
 * follow frontend.e2e.spec.ts / a11y.e2e.spec.ts. */

const baseURL = `http://localhost:${process.env.E2E_PORT ?? '3100'}`
const googleTagId = 'G-EMGRZ0H9R9'

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

async function hasHorizontalOverflow(page: Page, context = 'the page') {
  const { offenders } = await expectNoHorizontalOverflow(page, context)

  return offenders.length > 0
}

/* Page-switcher buttons carry aria-pressed; the label alone could collide with
 * site chrome, the pressed-state contract cannot. */
function switcherButton(page: Page, label: string) {
  return page.getByRole('button', { name: label, exact: true }).and(page.locator('[aria-pressed]'))
}

/* Analytics consent granted for the whole file: these specs interact with the
   page, and the undecided-state banner is fixed to the bottom of the viewport
   where it could intercept clicks. The banner has its own spec, and the axe
   suites deliberately run without consent so it is still held to the a11y bar. */
test.beforeEach(async ({ context }) => grantConsent(context))

test.describe('Template interactions', () => {
  test('the planetarium opens the selected world with the keyboard', async ({ page }) => {
    const href = (path = '') => templatePreviewHref('planetarium-show', path)
    await page.goto(baseURL + href())
    const picker = page.getByRole('group', { name: 'Choose a world' })
    await expect(page.getByRole('link', { name: 'Explore Mars' })).toHaveAttribute(
      'href',
      href('mars'),
    )
    await picker.getByRole('radio', { name: 'Mars' }).press('ArrowRight')
    await expect(page.getByRole('link', { name: 'Explore the Moon' })).toHaveAttribute(
      'href',
      href('moon'),
    )
    await picker.getByRole('radio', { name: 'Moon' }).press('ArrowRight')
    await expect(picker.getByRole('radio', { name: 'Saturn' })).toBeChecked()
    await page.getByRole('link', { name: 'Explore Saturn' }).click()
    await expect(page).toHaveURL(baseURL + href('saturn'))
    await expect(page.locator('h1')).toContainText('Saturn')
  })

  test('the gelato mixer keeps both scoops in sync through swaps and resets', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(baseURL + templatePreviewHref('gelato-shop'))
    const mixer = page.getByRole('region', { name: 'Build a cone' })
    const top = mixer.getByRole('group', { name: 'Top scoop' })
    const bottom = mixer.getByRole('group', { name: 'Bottom scoop' })
    const result = mixer.getByRole('status')
    await expect(result).toHaveText('Strawberry on Pistachio')
    await top.getByRole('radio', { name: 'Lemon' }).check()
    await bottom.getByRole('radio', { name: 'Chocolate' }).check()
    await expect(result).toHaveText('Lemon on Chocolate')
    await mixer.getByRole('button', { name: 'Swap scoops' }).click()
    await expect(mixer.getByRole('img')).toHaveAccessibleName(/Chocolate gelato above Lemon/)
    await expect(top.getByRole('radio', { name: 'Chocolate' })).toBeChecked()
    await expect(bottom.getByRole('radio', { name: 'Lemon' })).toBeChecked()
    await mixer.getByRole('button', { name: 'Reset cone' }).click()
    await expect(result).toHaveText('Strawberry on Pistachio')
  })

  test('the watch atelier pairs independent dial and strap choices', async ({ page }) => {
    await page.goto(baseURL + templatePreviewHref('watch-atelier'))
    const model = page.getByRole('region', { name: 'Courbe 38 configurator' })
    const result = model.getByRole('status')
    await expect(result).toHaveText('Petrol dial · Cognac strap')
    await model.getByRole('radio', { name: 'Petrol' }).press('ArrowRight')
    await expect(result).toHaveText('Silver dial · Cognac strap')
    await model.getByRole('radio', { name: 'Cognac' }).press('ArrowRight')
    await expect(result).toHaveText('Silver dial · Onyx strap')
    const watch = model.getByRole('img', { name: 'Courbe 38 with Silver dial and Onyx strap' })
    await expect(watch).toHaveAttribute('data-dial', 'Silver')
    await expect(watch).toHaveAttribute('data-strap', 'Onyx')
  })

  test('the dance timetable recovers from an empty filter and opens class details', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const href = (path: string) => templatePreviewHref('dance-studio', path)
    await page.goto(baseURL + href('timetable'))
    const option = (name: string) => page.getByRole('radio', { name, exact: true })
    const details = page.getByRole('link', { name: 'First Steps class details' })
    await option('Thursday').check()
    await option('Intermediate').check()
    await expect(details).toHaveCount(0)
    await page.getByRole('button', { name: 'Show all classes' }).click()
    await expect(option('All days')).toBeChecked()
    await expect(option('All levels')).toBeChecked()
    await option('Thursday').check()
    await option('Beginner').check()
    await expect(details).toHaveCount(1)
    await details.click()
    await expect(page).toHaveURL(baseURL + href('classes') + '#first-steps')
    await expect(page.locator('#first-steps')).toBeVisible()
  })

  test('the seaside railway follows the selected station along the line', async ({ page }) => {
    const href = (path = '') => templatePreviewHref('rail-journey', path)
    await page.goto(baseURL + href())
    const map = page.getByRole('region', { name: 'Station explorer' })
    await expect(map.getByRole('link', { name: 'Explore Minato' })).toHaveAttribute(
      'href',
      href('minato'),
    )
    await map.getByRole('radio', { name: 'Minato' }).press('ArrowRight')
    await expect(map.getByRole('heading', { name: 'Sakamichi' })).toBeVisible()
    await expect(map.getByRole('link', { name: 'Explore Sakamichi' })).toHaveAttribute(
      'href',
      href('sakamichi'),
    )
    await map.getByRole('radio', { name: 'Sakamichi' }).press('ArrowRight')
    await map.getByRole('link', { name: 'Explore Shiosaki' }).click()
    await expect(page).toHaveURL(baseURL + href('shiosaki'))
    await expect(page.locator('h1')).toContainText('Shiosaki')
  })

  test('the garage opens the file for the selected car', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(baseURL + templatePreviewHref('classic-garage'))
    const ferrari = page.getByRole('radio', { name: 'Ferrari F40' })
    await expect(ferrari).toBeChecked()
    const porsche = page.getByRole('radio', { name: 'Porsche 356' })
    await porsche.check()
    await expect(page.getByRole('link', { name: 'Open Porsche 356 file' })).toHaveAttribute(
      'href',
      templatePreviewHref('classic-garage', '356'),
    )
    await porsche.press('ArrowLeft')
    await expect(page.getByRole('radio', { name: 'Jaguar E-Type' })).toBeChecked()
    await expect(page.getByText('Straight-six', { exact: true })).toBeVisible()
    const file = page.getByRole('link', { name: 'Open Jaguar E-Type file' })
    const href = templatePreviewHref('classic-garage', 'e-type')
    await expect(file).toHaveAttribute('href', href)
    await file.click()
    await expect(page).toHaveURL(baseURL + href)
    await expect(page.locator('h1')).toContainText('E-Type')
  })

  test('the flower album changes the featured stems and photograph together', async ({ page }) => {
    await page.goto(baseURL + templatePreviewHref('floral-studio'))
    const album = page.getByRole('region', { name: 'Seasonal flower album' })
    const caption = album.getByRole('status')
    await expect(caption).toContainText('Garden rose')
    await album.getByRole('radio', { name: 'Summer' }).press('ArrowRight')
    await expect(album.getByRole('radio', { name: 'Autumn' })).toBeChecked()
    await expect(caption).toContainText('Apricot dahlia')
    await expect(caption).toContainText('Copper beech and rose hips')
    await expect(album.getByRole('img')).toHaveAttribute(
      'src',
      '/templates/floral-studio/autumn.webp',
    )
  })

  test('type specimens respond to text, size and weight and reset together', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 })
    await page.goto(baseURL + templatePreviewHref('type-foundry'))
    const input = page.getByRole('textbox', { name: 'Sample text' })
    const size = page.getByRole('slider', { name: 'Size' })
    const weight = page.getByRole('slider', { name: 'Weight' })
    const sample = page.locator('[data-type-sample]')
    const line = 'Waterproof & windproof'
    await input.fill(line)
    await expect(sample).toHaveText(line)
    const initial = await sample.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
    await size.press('End')
    await expect(size).toHaveValue('160')
    await expect
      .poll(() => sample.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)))
      .toBeGreaterThan(initial)
    await weight.press('Home')
    await expect(sample).toHaveCSS('font-weight', '200')
    await expectNoHorizontalOverflow(page, 'type tester at maximum size')
    await page.getByRole('button', { name: 'Reset' }).click()
    await expect(input).toHaveValue('Ag&?')
    await expect(size).toHaveValue('100')
    await expect(weight).toHaveValue('800')
    await expect(sample).toHaveText('Ag&?')
    await expect(sample).toHaveCSS('font-weight', '800')
  })

  test('recipe quantities scale while checked ingredients stay checked', async ({ page }) => {
    await page.goto(baseURL + templatePreviewHref('recipe-journal', 'pasta'))
    await page.getByRole('link', { name: 'Get cooking' }).click()
    await expect(page.getByRole('region', { name: 'Ingredients' })).toBeInViewport()
    const ingredient = page.getByRole('checkbox', { name: /spaghetti/i })
    const less = page.getByRole('button', { name: 'Decrease servings' })
    const more = page.getByRole('button', { name: 'Increase servings' })
    await expect(ingredient).toHaveAccessibleName(/spaghetti.*180\s*g/i)
    await ingredient.press('Space')
    await more.click()
    await expect(ingredient).toHaveAccessibleName(/spaghetti.*270\s*g/i)
    await expect(ingredient).toBeChecked()
    await less.click()
    await less.click()
    await expect(less).toBeDisabled()
    await expect(ingredient).toHaveAccessibleName(/spaghetti.*90\s*g/i)
  })

  test('surf experience leads to the corresponding lesson', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const href = (path = '') => templatePreviewHref('surf-school', path)
    await page.goto(baseURL + href())
    const finder = page.getByRole('region', { name: 'Lesson finder' })
    await page.getByRole('link', { name: 'Find my lesson' }).click()
    await expect(finder).toBeInViewport()
    const match = finder.getByRole('link')
    await expect(match).toHaveAttribute('href', href('lessons'))
    await finder.getByRole('radio', { name: 'First time' }).press('ArrowRight')
    await expect(match).toHaveText('Next set')
    await expect(match).toHaveAttribute('href', href('coaching'))
    await finder.getByRole('radio', { name: 'I can stand up' }).press('ArrowRight')
    await expect(match).toHaveText('Dawn club')
    await match.click()
    await expect(page).toHaveURL(baseURL + href('weekends'))
  })

  test('cinema dates change screening times and the dialog returns focus', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(baseURL + templatePreviewHref('cinema-program'))
    const programme = page.getByRole('region', { name: 'Weekly programme' })
    const screening = programme.getByRole('button', { name: 'Salt Index at 13:45', exact: true })
    await expect(screening).toBeHidden()
    await programme.getByRole('radio', { name: /Fri 8/ }).press('ArrowRight')
    await expect(programme.getByRole('status')).toContainText('Sat 9')
    await screening.click()
    const detail = page.getByRole('dialog', { name: 'Screening details' })
    await expect(detail).toContainText('Sat 9 Oct 2027 · 13:45')
    await expect(detail.getByRole('heading')).toHaveText('Salt Index')
    await page.keyboard.press('Escape')
    await expect(detail).toBeHidden()
    await expect(screening).toBeFocused()
  })

  test('daycare plans recalculate pickup when the session or wash changes', async ({ page }) => {
    await page.goto(baseURL + templatePreviewHref('pet-care'))
    const day = page.getByRole('region', { name: /Plan a day/ })
    const pickup = day.getByRole('status')
    await expect(pickup).toContainText('17:30')
    await day.getByText('Morning', { exact: true }).click()
    await expect(pickup).toContainText('12:00')
    const wash = day.getByRole('checkbox', { name: /Add a wash/ })
    await wash.press('Space')
    await expect(pickup).toContainText('12:30')
    await expect(day.getByRole('list')).toContainText('Wash, dry & brush')
    await day.getByText('Full day', { exact: true }).click()
    await expect(pickup).toContainText('18:00')
    await wash.press('Space')
    await expect(day.getByRole('list')).not.toContainText('Wash, dry & brush')
    await expect(pickup).toContainText('17:30')
  })

  test('a session and wash chosen before scripts load survive hydration', async ({ page }) => {
    let resume!: () => void
    const scripts = new Promise<void>((resolve) => {
      resume = resolve
    })
    await page.route('**/_next/static/**/*.js*', async (route) => {
      await scripts
      await route.continue()
    })

    const planner = page.getByRole('region', { name: /Plan a day/ })
    const pickup = planner.getByRole('status')
    const wash = planner.getByRole('checkbox', { name: /Add a wash/ })
    try {
      await page.goto(baseURL + templatePreviewHref('pet-care'), { waitUntil: 'commit' })
      await planner.getByText('Morning', { exact: true }).click()
      await wash.press('Space')
      await expect(wash).toBeChecked()
      await expect(pickup).toContainText('17:30')
    } finally {
      resume()
    }
    await expect(pickup).toContainText('12:30')
    await wash.press('Space')
    await expect(pickup).toContainText('12:00')
  })

  test('a featured walk opens the itinerary currently on screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const href = (path = '') => templatePreviewHref('outdoor-adventure', path)
    await page.goto(baseURL + href())
    const walks = page.getByRole('region', { name: 'Featured walks' })
    const itinerary = walks.getByRole('link', { name: /View itinerary for/ })
    await expect(itinerary).toHaveAttribute('href', href('giau'))
    await walks.getByRole('button', { name: 'Previous trip' }).click()
    await expect(itinerary).toHaveAttribute('href', href('tre-cime'))
    const next = walks.getByRole('button', { name: 'Next trip' })
    await next.click()
    await next.click()
    await expect(itinerary).toHaveAttribute('href', href('seceda'))
    await itinerary.click()
    await expect(page).toHaveURL(baseURL + href('seceda'))
    await expect(page.locator('h1')).toContainText('Seceda')
  })

  test('filtering the pottery shelf updates both the visible pieces and the count', async ({
    page,
  }) => {
    await page.goto(baseURL + templatePreviewHref('ceramics-shop'))
    const filter = page.getByRole('group', { name: 'Filter by object type' })
    const shelf = page.locator('[data-template-section="shelf"]')
    const count = page.getByRole('status').filter({ hasText: 'pieces' })
    await filter.getByRole('radio', { name: 'All pieces' }).press('ArrowRight')
    await expect(filter.getByRole('radio', { name: 'Cups' })).toBeChecked()
    await expect(count).toContainText('2 pieces')
    await expect(shelf.getByText('Tide cup', { exact: true })).toBeVisible()
    await expect(shelf.getByText('Jam plate', { exact: true })).toBeHidden()
    await filter.getByRole('radio', { name: 'Cups' }).press('ArrowLeft')
    await expect(count).toContainText('6 pieces')
    await expect(shelf.getByText('Jam plate', { exact: true })).toBeVisible()
  })

  test('switching trace samples recalculates latency and preserves the selected span', async ({
    page,
  }) => {
    await page.goto(baseURL + templatePreviewHref('developer-tools', 'lab'))
    const chart = page.getByRole('region', { name: 'Checkout waterfall' })
    await expect(chart.getByRole('button', { name: /pool\.acquire, 548 ms/ })).toBeVisible()
    const query = chart.getByRole('button', { name: /SELECT cart, 58 ms/ })
    await query.click()
    await chart.getByRole('button', { name: 'After', exact: true }).click()
    await expect(query).toHaveAttribute('aria-pressed', 'true')
    const checkout = chart.getByRole('button', { name: /POST \/checkout, 302 ms/ })
    await expect(checkout).toBeVisible()
    await chart.getByRole('checkbox', { name: 'Leaf spans only' }).check()
    await expect(checkout).toBeHidden()
    await expect(chart.getByRole('button', { name: /pool\.acquire, 8 ms/ })).toBeVisible()
  })

  test('building controls wrap and announce the visible project', async ({ page }) => {
    await page.goto(`${baseURL}${templatePreviewHref('architecture-office')}`)
    const controls = page.getByRole('group', { name: 'Selected buildings' })
    const status = controls.getByRole('status')
    const plates = page.locator('[data-template-section="plates"]')
    const next = controls.getByRole('button', { name: 'Next building' })
    for (const [key, title] of [
      ['ArrowLeft', 'Canal Court'],
      ['ArrowRight', 'Weser Archive'],
      ['Enter', 'Library at the Bend'],
    ]) {
      await next.press(key)
      await expect(status).toContainText(title)
      await expect(plates.getByText(title, { exact: true })).toBeVisible()
    }
  })

  test('the mobile coat gallery changes photographs in both directions', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`${baseURL}${templatePreviewHref('fashion-label', 'trench')}`)
    const gallery = page.getByRole('figure', { name: 'Trench coat photographs' })
    for (const [direction, photo] of [
      ['Previous', 'open'],
      ['Next', 'trench'],
      ['Next', 'back'],
    ]) {
      await gallery.getByRole('button', { name: `${direction} photograph` }).click()
      await expect(gallery.getByRole('img')).toHaveAttribute(
        'src',
        `/templates/fashion-label/${photo}.webp`,
      )
    }
  })

  test('each Afterhours cover story opens its own article', async ({ page }) => {
    const issue = `${baseURL}${templatePreviewHref('editorial-magazine')}`
    await page.goto(issue)
    for (const [path, title] of [
      ['essay', 'After the last showing'],
      ['photo-story', 'Reading the street in neon'],
      ['interview', 'The shape of a missing letter'],
    ]) {
      await page.getByRole('link', { name: `Read ${title}`, exact: true }).click()
      await expect(page).toHaveURL(`${issue}/${path}`)
      await expect(page.locator('h1')).toContainText(title)
      await page.goBack()
      await expect(page).toHaveURL(issue)
    }
  })
})

test.describe('Templates gallery (/templates)', () => {
  test('publishes indexable metadata and a canonical URL', async ({ page }) => {
    await page.goto(`${baseURL}/templates`)

    await expect(page).toHaveTitle(new RegExp(escapeRegExp(templatesMetadataTitle)))
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      templatesMetadataDescription,
    )
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${baseURL}/templates`,
    )
    // Gallery is indexable — noindex belongs to the preview routes only.
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0)
  })

  test('renders one H1, the disclosure, and a concept card per template', async ({ page }) => {
    await page.goto(`${baseURL}/templates`)

    await expect(page.getByRole('heading', { level: 1, name: templatesTitle })).toBeVisible()
    await expect(page.getByText(TEMPLATE_CONCEPT_DISCLOSURE).first()).toBeVisible()

    for (const template of templateShowcases) {
      const card = page.locator('article').filter({ hasText: template.title })
      await expect(card).toHaveCount(1)
      const cover = await card.locator('img').getAttribute('src')
      expect(decodeURIComponent(cover ?? '')).toContain(
        `/templates/${template.slug}/posters/home-desktop.jpg?v=${template.revision}`,
      )
      await expect(card.getByText(TEMPLATE_CONCEPT_STATUS_LABEL).first()).toBeVisible()
      await expect(
        card.locator(`a[href="${templateDetailHref(template.slug)}"]`).first(),
      ).toBeVisible()
      await expect(
        card.locator(`a[href="${templatePreviewHref(template.slug)}"]`).first(),
      ).toBeVisible()
    }

    // The gallery never mounts live previews — posters only.
    await expect(page.locator('iframe')).toHaveCount(0)
  })

  test('keeps supported starting points connected to the gallery', async ({ page }) => {
    await page.goto(`${baseURL}/templates`)

    await expect(page.getByText(templatesDescription)).toBeVisible()
    await expect(page.locator('main a[href="/components"]')).toBeVisible()
    await expect(page.locator('main a[href="/docs/installation"]')).toBeVisible()
    await expect(
      page.locator(
        'main a[href="https://github.com/payloadcms/payload/tree/main/templates/website"]',
      ),
    ).toBeVisible()

    await page.goto(`${baseURL}/components`)
    await expect(page.getByRole('link', { name: catalogTemplatesLinkLabel })).toHaveAttribute(
      'href',
      '/templates',
    )
  })

  test('labels each contribution link with its own copy', async ({ page }) => {
    await page.goto(`${baseURL}/templates`)

    for (const link of templatesContribution.links) {
      const card = page.locator(`main a[href="${link.href}"]`).filter({ hasText: link.label })
      await expect(card).toHaveCount(1)
      await expect(card).toContainText(link.description)
    }
  })

  test('shows no install, waitlist, or price UI', async ({ page }) => {
    await page.goto(`${baseURL}/templates`)
    await expect(page.locator('h1')).toHaveCount(1)

    /* Scoped to main: the concept surface itself must never render an install
       command. The shared SiteFooter's component install command is sitewide
       chrome pinned by the frontend suite, not a template availability claim. */
    const text = await page.locator('main').innerText()
    expect(text).not.toMatch(/payload-components\s+add/i)
    expect(text).not.toMatch(/\bwaitlist\b/i)
    expect(text).not.toMatch(/coming\s+soon/i)
    expect(text).not.toMatch(/\$\d/)
  })

  test('keeps the gallery free of horizontal overflow on desktop and mobile', async ({ page }) => {
    await page.goto(`${baseURL}/templates`)
    await expect(page.locator('h1')).toHaveCount(1)
    expect(await hasHorizontalOverflow(page)).toBe(false)

    await page.setViewportSize({ height: 844, width: 390 })
    await page.goto(`${baseURL}/templates`)
    await expect(page.locator('h1')).toHaveCount(1)
    expect(await hasHorizontalOverflow(page)).toBe(false)
  })
})

test.describe('Template detail pages (/templates/<slug>)', () => {
  for (const template of templateShowcases) {
    const detailHref = templateDetailHref(template.slug)

    test(`${template.slug}: offers attributed site and block installs with matching metadata`, async ({
      context,
      page,
    }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      await page.goto(`${baseURL}${detailHref}`)
      await page.evaluate(() => {
        window.__disablePostHogNetwork = true
        window.__posthogEvents = []
      })
      await expect
        .poll(() => page.evaluate(() => document.documentElement.dataset.copyControllerReady))
        .toBe('true')

      await expect(page).toHaveTitle(new RegExp(escapeRegExp(template.title)))
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${baseURL}${detailHref}`,
      )
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0)

      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.getByRole('heading', { level: 1, name: template.title })).toBeVisible()
      await expect(page.getByText(TEMPLATE_CONCEPT_STATUS_LABEL).first()).toBeVisible()
      await expect(page.getByText(TEMPLATE_CONCEPT_DISCLOSURE).first()).toBeVisible()

      const zip = page.getByRole('link', { name: 'Download project ZIP' })
      await expect(zip).toBeVisible()
      await expect(zip).toHaveAttribute('href', `/sites/${template.slug}.zip`)
      await expect(zip).toHaveAttribute('download')
      await expect(zip).toHaveAttribute('data-cta-level', 'primary')
      const createCommand = `npx payload-components create-site ${template.slug}`
      await page.getByText('Create with the CLI instead', { exact: true }).click()
      await expect(page.getByText(/If create-site is missing/)).toBeVisible()
      const createButton = page.getByRole('button', {
        name: `Copy the command to create a new ${template.title} site`,
      })
      await expect(createButton).toHaveAttribute('data-cta-level', 'secondary')
      await expect(createButton).toHaveAttribute('data-copy-command', createCommand)
      await createButton.click()
      await expect
        .poll(() => page.evaluate(() => navigator.clipboard.readText()))
        .toBe(createCommand)
      expect(await page.evaluate(() => window.__posthogEvents)).toEqual(
        expect.arrayContaining([
          {
            event: 'copy_install_command',
            properties: {
              command: createCommand,
              component: 'template',
              template: template.slug,
              scope: 'site',
              source_path: detailHref,
            },
          },
        ]),
      )

      await page.getByRole('button', { name: 'Existing project', exact: true }).click()
      await expect(createButton).toHaveCount(0)
      await expect(zip).toHaveCount(0)
      const starterBlockSlug = templateStarterBlockSlug(template)
      const starterInstallCommand = templateStarterInstallCommand(template)
      const installButton = page.getByRole('button', {
        name: `Copy the ${starterBlockSlug} install command`,
      })
      await expect(installButton).toHaveCount(1)
      await expect(installButton).toHaveAttribute('data-cta-level', 'primary')
      await expect(page.locator('main')).toContainText(`This installs only ${starterBlockSlug}`)
      await installButton.click()
      await expect
        .poll(() => page.evaluate(() => navigator.clipboard.readText()))
        .toBe(starterInstallCommand)
      expect(await page.evaluate(() => window.__posthogEvents)).toEqual(
        expect.arrayContaining([
          {
            event: 'copy_install_command',
            properties: {
              command: starterInstallCommand,
              component: starterBlockSlug,
              template: template.slug,
              scope: 'block',
              source_path: detailHref,
            },
          },
        ]),
      )

      /* The inspector shows only the active scope’s copyable command. */
      const text = await page.locator('main').innerText()
      expect(text.match(/payload-components\s+add/gi)).toHaveLength(1)
      expect(text).not.toMatch(/\bwaitlist\b/i)
      expect(text).not.toMatch(/coming\s+soon/i)
      expect(text).not.toMatch(/\$\d/)

      expect(await hasHorizontalOverflow(page)).toBe(false)

      await page.setViewportSize({ height: 844, width: 390 })
      await page.goto(`${baseURL}${detailHref}`)
      await expect(page.getByRole('heading', { level: 1, name: template.title })).toBeVisible()
      expect(await hasHorizontalOverflow(page)).toBe(false)
    })

    test(`${template.slug}: drives one iframe through the page switcher`, async ({ page }) => {
      await page.setViewportSize({ height: 900, width: 1280 })
      await page.goto(`${baseURL}${detailHref}`)

      // Exactly one live preview per detail page.
      const frame = page.locator('iframe')
      await expect(frame).toHaveCount(1)
      await expect(frame).toHaveAttribute('src', templatePreviewHref(template.slug))

      // Five pages in the launch contract — one aria-pressed button each.
      expect(template.pages.length).toBe(5)
      for (const templatePage of template.pages) {
        await expect(switcherButton(page, templatePage.label)).toBeVisible()
      }

      const openFullPreview = page.getByRole('link', { name: /open full preview/i })
      await expect(openFullPreview).toHaveAttribute('href', templatePreviewHref(template.slug))

      // Switching pages retargets the iframe and the open-full-preview link.
      for (const templatePage of template.pages.slice(1)) {
        const pageHref = templatePreviewHref(template.slug, templatePage.path)
        const button = switcherButton(page, templatePage.label)

        await expect(button).toHaveAttribute('aria-pressed', 'false')
        await button.click()
        await expect(button).toHaveAttribute('aria-pressed', 'true')
        await expect(frame).toHaveAttribute('src', pageHref)
        await expect(openFullPreview).toHaveAttribute('href', pageHref)
      }
    })

    test(`${template.slug}: viewport presets resize the frame to real device widths`, async ({
      page,
    }) => {
      await page.setViewportSize({ height: 900, width: 1280 })
      await page.goto(`${baseURL}${detailHref}`)

      const frame = page.locator('iframe')
      await expect(frame).toHaveCount(1)

      const frameWidth = async () => (await frame.boundingBox())?.width ?? 0

      const desktop = switcherButton(page, 'Desktop')
      const tablet = switcherButton(page, 'Tablet')
      const mobile = switcherButton(page, 'Mobile')

      await expect(desktop).toHaveAttribute('aria-pressed', 'true')
      const desktopWidth = await frameWidth()

      // Real widths, not CSS scaling: the iframe element itself narrows so the
      // template's Tailwind breakpoints genuinely reflow.
      await tablet.click()
      await expect(tablet).toHaveAttribute('aria-pressed', 'true')
      await expect(desktop).toHaveAttribute('aria-pressed', 'false')
      await expect.poll(frameWidth).toBeLessThanOrEqual(770)
      await expect.poll(frameWidth).toBeGreaterThanOrEqual(766)

      await mobile.click()
      await expect(mobile).toHaveAttribute('aria-pressed', 'true')
      await expect.poll(frameWidth).toBeLessThanOrEqual(392)
      await expect.poll(frameWidth).toBeGreaterThanOrEqual(388)

      await desktop.click()
      await expect(desktop).toHaveAttribute('aria-pressed', 'true')
      await expect.poll(frameWidth).toBeGreaterThan(770)
      expect(desktopWidth).toBeGreaterThan(770)
    })

    test(`${template.slug}: lists every page recipe as ordered docs links`, async ({ page }) => {
      await page.goto(`${baseURL}${detailHref}`)
      await expect(page.getByRole('heading', { level: 1, name: template.title })).toBeVisible()

      const hrefs = await page
        .locator('main a[href^="/docs/components/"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href')))

      // Every page's recipe must appear as a docs-link run in section order
      // (an ordered subsequence of the rendered docs links).
      let cursor = 0
      for (const templatePage of template.pages) {
        for (const section of templatePage.sections) {
          const expected = `/docs/components/${section.componentSlug}`
          const index = hrefs.indexOf(expected, cursor)
          expect(
            index,
            `${templatePage.label} recipe link ${expected} is missing or out of order (rendered: ${hrefs.join(', ')})`,
          ).toBeGreaterThanOrEqual(cursor)
          cursor = index + 1
        }
      }
    })
  }

  test('unknown template slugs return 404', async ({ page }) => {
    const detail = await page.goto(`${baseURL}/templates/not-a-template`)
    expect(detail?.status()).toBe(404)
  })
})

test.describe('Template full previews (/templates/<slug>/preview/<page>)', () => {
  for (const template of templateShowcases) {
    test(`${template.slug}: every page serves its shell, recipe, and noindex`, async ({ page }) => {
      for (const templatePage of template.pages) {
        const href = templatePreviewHref(template.slug, templatePage.path)
        const response = await page.goto(`${baseURL}${href}`, { waitUntil: 'domcontentloaded' })
        expect(response?.status(), `${href} must serve 200`).toBe(200)

        await expect(page).toHaveTitle(new RegExp(escapeRegExp(TEMPLATE_CONCEPT_STATUS_LABEL)))

        // Shareable but never indexable.
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /nofollow/)

        // One screen-reader H1 naming the fictional page.
        const h1 = page.locator('h1')
        await expect(h1).toHaveCount(1)
        await expect(h1).toHaveClass(/sr-only/)
        await expect(h1).toHaveText(templatePage.title)

        // The template's own shell navigation, not the site chrome.
        await expect(page.locator('a[aria-label="Payload Components home"]')).toHaveCount(0)
        for (const item of template.navigation) {
          await expect(
            page.locator(`a[href="${templatePreviewHref(template.slug, item.path)}"]`).first(),
          ).toBeAttached()
        }

        // The full composed recipe renders — one wrapper per declared section.
        for (const section of templatePage.sections) {
          await expect(page.locator(`[data-template-section="${section.id}"]`)).toHaveCount(1)
        }

        expect(await hasHorizontalOverflow(page), `${href} has horizontal overflow`).toBe(false)
      }
    })

    test(`${template.slug}: internal navigation navigates and browser back returns`, async ({
      page,
    }) => {
      const homeHref = templatePreviewHref(template.slug)
      const target = template.navigation.find((item) => item.path !== '')
      expect(target, 'navigation must include at least one non-home page').toBeTruthy()
      const targetHref = templatePreviewHref(template.slug, target!.path)

      await page.goto(`${baseURL}${homeHref}`)
      await expect(page.locator('[data-template-canvas]')).toBeVisible()

      await page.locator(`a[href="${targetHref}"]`).first().click()
      await expect(page).toHaveURL(`${baseURL}${targetHref}`)
      await expect(page.locator('[data-template-canvas]')).toBeVisible()

      await page.goBack()
      await expect(page).toHaveURL(`${baseURL}${homeHref}`)
      await expect(page.locator('[data-template-canvas]')).toBeVisible()
    })

    test(`${template.slug}: shell navigation stays operable at 390px`, async ({ page }) => {
      await page.setViewportSize({ height: 844, width: 390 })
      await page.goto(`${baseURL}${templatePreviewHref(template.slug)}`)
      await expect(page.locator('[data-template-canvas]')).toBeVisible()

      const target = template.navigation.find((item) => item.path !== '')!
      const targetHref = templatePreviewHref(template.slug, target.path)
      const targetLink = page.locator(`a[href="${targetHref}"]`).first()

      if (await targetLink.isVisible()) {
        // The shell keeps its navigation inline at mobile widths — fine, as
        // long as it stays reachable and nothing overflows.
        await expect(targetLink).toBeVisible()
      } else {
        // Disclosure pattern: a labelled menu trigger opens the navigation,
        // Escape closes it and restores focus to the trigger.
        const trigger = page
          .getByRole('button', { name: /menu|navigation/i })
          .and(page.locator('[aria-expanded]'))
          .first()
        await expect(trigger).toBeVisible()

        await trigger.click()
        await expect(trigger).toHaveAttribute('aria-expanded', 'true')

        /* Assert inside the element the trigger controls — a bare .first()
           href match can resolve to the hidden desktop nav link, which shares
           the same href. */
        const menuId = await trigger.getAttribute('aria-controls')
        expect(menuId).toBeTruthy()
        const menu = page.locator(`#${menuId}`)
        await expect(menu.locator(`a[href="${targetHref}"]`).first()).toBeVisible()

        await page.keyboard.press('Escape')
        await expect(menu.locator(`a[href="${targetHref}"]`).first()).toBeHidden()
        await expect(trigger).toBeFocused()
      }

      expect(await hasHorizontalOverflow(page)).toBe(false)
    })
  }

  test('the preview exit names its concept and keeps clear of the mobile content column', async ({
    page,
  }) => {
    // Chrome shared by every concept's preview shell, so one concept covers it.
    const template = templateShowcases[0]
    const exit = page.locator('[data-template-preview-exit] a')

    const mobile = { height: 844, width: 390 }
    await page.setViewportSize(mobile)
    await page.goto(`${baseURL}${templatePreviewHref(template.slug)}`)
    await expect(page.locator('[data-template-canvas]')).toBeVisible()

    await expect(exit).toHaveAttribute('href', templateDetailHref(template.slug))
    /* The concept's name is dropped from the VISIBLE label at this width, never
       from the accessible name — the link still says what it leaves. */
    await expect(exit).toHaveAccessibleName(`${template.title} · ${TEMPLATE_CONCEPT_STATUS_LABEL}`)

    /* Being fixed, it floats over the concept it describes. With one column to
       work with it has to stay in the corner: centred and full-width it covered
       a band of hero content at 390px. */
    const mobileBox = (await exit.boundingBox())!
    expect(mobileBox.x).toBeGreaterThan(mobile.width / 2)
    expect(mobileBox.x + mobileBox.width).toBeLessThanOrEqual(mobile.width)

    const desktop = { height: 900, width: 1280 }
    await page.setViewportSize(desktop)
    await page.goto(`${baseURL}${templatePreviewHref(template.slug)}`)
    await expect(page.locator('[data-template-canvas]')).toBeVisible()

    // From sm up there is room for the full pill, centred.
    const desktopBox = (await exit.boundingBox())!
    expect(desktopBox.width).toBeGreaterThan(mobileBox.width)
    expect(Math.abs(desktopBox.x + desktopBox.width / 2 - desktop.width / 2)).toBeLessThanOrEqual(2)
  })

  test('the preview exit leaves all four conference numbers visible on arrival', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const viewport of [
      { width: 375, height: 812 },
      { width: 390, height: 844 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(viewport)
      await page.goto(`${baseURL}${templatePreviewHref('event-conference')}`)
      await page.evaluate(() => document.fonts.ready)
      const metrics = page.locator('[data-aurora-root] dl')
      const exit = page.locator('[data-template-preview-exit] a')
      await expect(metrics.locator('dd')).toHaveCount(4)
      await expect(exit).toBeVisible()
      const bottom = await metrics.evaluate((el) => el.getBoundingClientRect().bottom)
      const top = await exit.evaluate((el) => el.getBoundingClientRect().top)
      expect(bottom, `conference metrics at ${viewport.width}px`).toBeLessThanOrEqual(top)
    }
  })

  test('every concept reserves a strip so the exit pill never covers its footer', async ({
    page,
  }) => {
    /* The pill is fixed, so at the END of the document there is no scroll left
       to move content out from under it — anything it covers there is covered
       for good. preview-exit-clearance.css reserves a strip inside each shell's
       footer for it to land on; this proves the strip is actually big enough on
       every concept, which the visual baselines cannot: they would only show
       that the page height changed, and a reviewer re-minting them would accept
       the regression. 390px is the tight case — one content column. */
    const occluded: string[] = []

    async function checkFooter(label: string) {
      /* `behavior: instant` because globals.css sets `scroll-behavior: smooth`
         on html — a plain scrollTo animates, and the first measurement then
         reads the page still at the top, reporting hero content as "covered". */
      await page.evaluate(() =>
        window.scrollTo({
          behavior: 'instant',
          left: 0,
          top: document.documentElement.scrollHeight,
        }),
      )
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              Math.ceil(window.scrollY + window.innerHeight) >=
              document.documentElement.scrollHeight,
          ),
        )
        .toBe(true)

      const covered = await page.evaluate(() => {
        const pill = document.querySelector('[data-template-preview-exit] a')
        if (!pill) return ['the exit pill is missing entirely']
        const box = pill.getBoundingClientRect()
        const hits: string[] = []

        /* Text nodes, not elements: a <p> box can extend under the pill while
           its rendered lines stop short, and the reverse. Range rects are what
           the reader actually sees. */
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        let node: Node | null
        while ((node = walker.nextNode())) {
          const text = node.textContent?.trim()
          const parent = node.parentElement
          if (!text || !parent) continue
          if (parent.closest('[data-template-preview-exit]') || parent.closest('.sr-only')) continue
          const style = getComputedStyle(parent)
          // Range can return rectangles for unpainted text in closed disclosures.
          // A display: contents parent can still have visible text without a box.
          if (
            style.visibility === 'hidden' ||
            (style.display !== 'contents' && !parent.checkVisibility())
          )
            continue

          const range = document.createRange()
          range.selectNodeContents(node)
          for (const rect of Array.from(range.getClientRects())) {
            if (rect.width < 1 || rect.height < 1) continue
            if (
              rect.right > box.left &&
              rect.left < box.right &&
              rect.bottom > box.top &&
              rect.top < box.bottom
            ) {
              hits.push(text.slice(0, 50))
              break
            }
          }
        }

        return hits
      })

      if (covered.length > 0) occluded.push(`${label}: ${covered.join(' | ')}`)
    }

    for (const template of templateShowcases) {
      await page.setViewportSize({ height: 844, width: 390 })
      await page.goto(`${baseURL}${templatePreviewHref(template.slug)}`)
      await expect(page.locator('[data-template-canvas]')).toBeVisible()
      // Font swap moves every line; measuring before it lands reads stale boxes.
      await page.evaluate(() => document.fonts.ready)

      await checkFooter(template.slug)
      for (const disclosure of await page.locator('footer details').all()) {
        const open = await disclosure.evaluate((el) => el.hasAttribute('open'))
        const toggle = disclosure.locator('summary')
        await toggle.click()
        await expect(disclosure).toHaveJSProperty('open', !open)
        await checkFooter(
          `${template.slug} (${await toggle.innerText()} ${open ? 'closed' : 'expanded'})`,
        )
      }
    }

    expect(
      occluded,
      `the exit pill permanently covers footer content on ${occluded.length} concept(s) at 390px:\n  ${occluded.join('\n  ')}`,
    ).toEqual([])
  })

  test('unknown preview slugs and pages return 404', async ({ page }) => {
    const template = templateShowcases[0]

    const unknownTemplate = await page.goto(`${baseURL}/templates/not-a-template/preview`)
    expect(unknownTemplate?.status()).toBe(404)

    const unknownPage = await page.goto(
      `${baseURL}${templatePreviewHref(template.slug, 'not-a-page')}`,
    )
    expect(unknownPage?.status()).toBe(404)

    const deepSegments = await page.goto(
      `${baseURL}${templatePreviewHref(template.slug)}/pricing/extra`,
    )
    expect(deepSegments?.status()).toBe(404)
  })

  test('preview routes never mount the general analytics stream', async ({ context, page }) => {
    const template = templateShowcases[0]
    /* GA4 only mounts on a production host, so without this the absences below
     * would pass on localhost for the wrong reason. The tag mounts offline. */
    await mountGoogleTagOffline(context)

    await page.goto(`${baseURL}${templatePreviewHref(template.slug)}`)
    await expect(page.locator('[data-template-canvas]')).toBeVisible()
    await page.waitForLoadState('load')
    // AnalyticsShell returns null on preview routes — no GA tag, ever.
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0)
    await expect(page.locator('script#google-tag')).toHaveCount(0)

    /* Localized previews are the same chrome-free resource, and the localized
     * detail page loads a localized iframe URL — so a locale prefix must not
     * exempt the route. It did: /zh previews mounted the tag that / suppressed. */
    for (const localizedPreview of [
      `/zh${templatePreviewHref(template.slug)}`,
      '/zh/components/preview/hero-basic',
    ]) {
      await page.goto(`${baseURL}${localizedPreview}`)
      await page.waitForLoadState('load')
      await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0)
      await expect(page.locator('script#google-tag')).toHaveCount(0)
    }

    // ...while the indexable gallery keeps the one Google tag.
    await page.goto(`${baseURL}/templates`)
    await expect(
      page.locator(`script[src="https://www.googletagmanager.com/gtag/js?id=${googleTagId}"]`),
    ).toHaveCount(1)
  })

  test('sitemap lists the gallery and detail pages but never preview routes', async ({
    request,
  }) => {
    const sitemap = await request.get(`${baseURL}/sitemap.xml`)
    expect(sitemap.ok()).toBe(true)

    const body = await sitemap.text()
    expect(body).toContain(`${baseURL}/templates</loc>`)
    for (const template of templateShowcases) {
      expect(body).toContain(`${baseURL}${templateDetailHref(template.slug)}</loc>`)
    }
    expect(body).not.toContain('/preview')
  })
})

test.describe('Templates under reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  for (const template of templateShowcases) {
    test(`${template.slug} preview renders its final state without motion`, async ({ page }) => {
      await page.goto(`${baseURL}${templatePreviewHref(template.slug)}`)
      await expect(page.locator('[data-template-canvas]')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)

      const home = template.pages.find((templatePage) => templatePage.path === '')!
      const firstSection = page.locator(`[data-template-section="${home.sections[0].id}"]`)
      const lastSection = page.locator(
        `[data-template-section="${home.sections[home.sections.length - 1].id}"]`,
      )

      await expect(firstSection).toBeVisible()
      await lastSection.scrollIntoViewIfNeeded()
      await expect(lastSection).toBeVisible()

      expect(await hasHorizontalOverflow(page)).toBe(false)
    })
  }
})

/* The accessibility sweep lives in templates-a11y.e2e.spec.ts. It used to be a
   describe block here, pinned to templateShowcases[0] — one concept out of ten,
   each with its own scoped theme and hand-tuned contrast. It now covers every
   concept's detail page and full preview at both widths, plus the painted-pixel
   contrast pass axe cannot do, and runs as its own isolated Playwright batch. */
