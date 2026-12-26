import { expect, test } from '@playwright/test'

import { grantConsent } from './support/consent'

/* Cross-engine guard for the landing's type.
 *
 * WebKit's text autosizer multiplies the type of a cluster it judges to be laid
 * out far wider than the viewport. It once shipped: the previous landing drew
 * demo twins at 1280px and shrank them with `zoom`, WebKit boosted their type
 * 3.117x on a phone (16px -> 49.87px), the boxes stayed put, and every block
 * collapsed into overlapping lines. Chromium rendered it perfectly, so nothing
 * caught it: every visual baseline we own is Chromium-only.
 * `-webkit-text-size-adjust` does NOT opt out of it, so there is no declaration
 * to assert the presence of. The only durable check is the rendered outcome.
 *
 * Bounds rather than a pinned type ramp: at 390px the landing's authored text
 * runs 10px..40px. A boost multiplies a cluster uniformly, so the bounds below
 * leave room to redesign the type and still fail on any re-inflation.
 *
 * Runs in BOTH projects on purpose. WebKit is the engine that regressed; the
 * Chromium run is the control that proves the assertion tracks real inflation
 * rather than something WebKit-specific about how it reports font sizes. */

const baseURL = `http://localhost:${process.env.E2E_PORT ?? '3100'}`

const SMALLEST_TEXT_CEILING_PX = 16
const LARGEST_TEXT_CEILING_PX = 64

test.beforeEach(async ({ context }) => grantConsent(context))

test.describe('Landing type', () => {
  test('is not inflated by the rendering engine at mobile width', async ({ page }) => {
    // The narrowest common viewport is the worst case for a layout-width boost.
    await page.setViewportSize({ height: 844, width: 390 })
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.lp-stage')
    await page.evaluate(() => document.fonts.ready)

    /* Per region, so an inflated cluster cannot hide behind a small label
       elsewhere on the page. The scenes are measured whether shown or not. */
    const regions = await page.evaluate(() =>
      ['.lp-preview:not([hidden])', '.lp-split', '.lp-admin', '.lp-theme', '.lp-code'].map(
        (selector) => {
          const root = document.querySelector(selector)
          // Leaf text only: a wrapper inherits its child's box and would double-count.
          const sizes = [...(root?.querySelectorAll('*') ?? [])]
            .filter((element) => element.children.length === 0 && element.textContent?.trim())
            .map((element) => Number.parseFloat(getComputedStyle(element).fontSize))
          return { count: sizes.length, max: Math.max(...sizes), min: Math.min(...sizes), selector }
        },
      ),
    )

    for (const { count, max, min, selector } of regions) {
      // Guards the selectors above: an empty set would make every bound pass.
      expect(count, `no leaf text found inside ${selector}`).toBeGreaterThan(5)

      const detail = `${selector}: ${min}px to ${max}px across ${count} nodes`
      expect(min, `type inflated (${detail})`).toBeLessThanOrEqual(SMALLEST_TEXT_CEILING_PX)
      expect(max, `type inflated (${detail})`).toBeLessThanOrEqual(LARGEST_TEXT_CEILING_PX)
    }
  })
})
