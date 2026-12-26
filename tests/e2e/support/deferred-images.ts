import type { Page } from '@playwright/test'

/* Loads every deferred image before a full-page capture. The capture expands
   the viewport to the document height, which itself triggers loading="lazy"
   images, so left alone they land during or after it: the picture is blank, or
   the page moves between two captures. */
export async function settleDeferredImages(page: Page) {
  await page.evaluate(async () => {
    const images = Array.from(document.images)
    for (const image of images) image.loading = 'eager'

    const loaded = Promise.all(
      images.map(
        (image) =>
          new Promise<void>((resolve) => {
            if (image.complete) {
              resolve()
              return
            }
            image.addEventListener('load', () => resolve(), { once: true })
            image.addEventListener('error', () => resolve(), { once: true })
          }),
      ),
    )

    // A never-loading asset must not hang the run.
    await Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, 5000))])
    await Promise.all(images.map((image) => image.decode().catch(() => undefined)))
  })
}
