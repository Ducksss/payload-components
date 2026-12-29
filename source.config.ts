import { existsSync, readFileSync } from 'node:fs'
import { relative } from 'node:path'

import { defineCollections, defineConfig, defineDocs } from 'fumadocs-mdx/config'
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema'
import { z } from 'zod'

// Only CI uploads this file. Ordinary checkouts use Fumadocs' Git reader.
const datesFile = 'src/generated/doc-dates.json'
const uploadedDates: Record<string, string> | undefined = existsSync(datesFile)
  ? JSON.parse(readFileSync(datesFile, 'utf8'))
  : undefined

export const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    lastModified: uploadedDates
      ? async (file) => {
          const stamp = uploadedDates[relative(process.cwd(), file).replaceAll('\\', '/')]
          return stamp ? new Date(stamp) : undefined
        }
      : true,
    schema: pageSchema.extend({
      seoTitle: z.string().optional(),
      // Opt-in essay layout (e.g. /docs/design): EditorialDocHeader replaces the
      // stock title with an eyebrow and a display <h1> that sets one word in the
      // serif accent. The body gets `data-editorial` for its scoped styles.
      editorial: z
        .object({
          accent: z.string().optional(),
          eyebrow: z.string(),
        })
        .optional(),
    }),
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
})

// The blog is a flat collection (no sidebar/meta tree). We extend the shared
// pageSchema with the post metadata the blog index and post header render.
export const blog = defineCollections({
  type: 'doc',
  dir: 'content/blog',
  postprocess: {
    includeProcessedMarkdown: true,
  },
  schema: pageSchema.extend({
    author: z.string(),
    cover: z.object({
      alt: z.string().min(20),
      src: z.string().regex(/^\/blog\/[a-z0-9-]+\/cover\.webp$/),
    }),
    date: z.string().date().or(z.date()),
    publicationOrder: z.number().int().min(1),
    series: z.enum([
      'project-notes',
      'foundations',
      'installer-internals',
      'component-design',
      'production-guides',
      'open-source',
    ]),
    tags: z.array(z.string()).min(2).max(4),
  }),
})

export default defineConfig()
