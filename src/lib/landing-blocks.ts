import {
  contactFormBasicDemoContent,
  faqSplitDemoContent,
  featureSplitDemoContent,
  heroBasicDemoContent,
  pricingSplitDemoContent,
} from '@/lib/demo-content'
import { getComponentManifest } from '@/lib/component-manifest'
import { familyOfSlug } from '@/lib/component-page-tree'
import { componentEntries } from '@/lib/site'

/* The facts behind the landing's worked example: five blocks a visitor can take
 * from the catalog, through the install, into Payload's admin. File lists and
 * registration names come from each block's manifest and field values from the
 * demo content its twin renders, so the example cannot say something an install
 * would not do. Server-only (it reads manifests from disk); client components
 * import the types. */

export type LandingField = {
  label: string
  required?: boolean
  /* A single value, or the collapsed rows of an array field. */
  rows?: string[]
  value?: string
}

export type LandingPicture = { slug: string; title: string }

export type LandingBlock = {
  /* Payload's admin Blocks Drawer: the block's own heading, then a neighbour. */
  drawer: { blocks: LandingPicture[]; label: string }[]
  fields: LandingField[]
  files: string[]
  /* PascalCase export name, e.g. PricingSplit. */
  name: string
  slug: string
  title: string
  /* The key it gets in RenderBlocks, e.g. pricingSplit. */
  type: string
}

const rowsOf = (label: string, rows: readonly unknown[]) =>
  rows.map((_, index) => `${label} ${String(index + 1).padStart(2, '0')}`)

const heading = (
  { description, title }: { description?: string; title: string },
  { descriptionRequired = false } = {},
): LandingField[] => [
  { label: 'Title', required: true, value: title },
  { label: 'Description', required: descriptionRequired, value: description },
]

/* `neighbor` is the drawer heading shown under the block's own one. */
const examples: { fields: LandingField[]; neighbor: string; slug: string }[] = [
  {
    fields: [
      ...heading(pricingSplitDemoContent),
      { label: 'Plans', required: true, rows: rowsOf('Plan', pricingSplitDemoContent.plans) },
    ],
    neighbor: 'faq',
    slug: 'pricing-split',
  },
  {
    fields: [
      ...heading(contactFormBasicDemoContent),
      { label: 'Action', required: true, value: contactFormBasicDemoContent.action },
    ],
    neighbor: 'team',
    slug: 'contact-form-basic',
  },
  {
    fields: [
      ...heading(faqSplitDemoContent),
      { label: 'Items', required: true, rows: rowsOf('Item', faqSplitDemoContent.items) },
    ],
    neighbor: 'contact',
    slug: 'faq-split',
  },
  {
    fields: [
      ...heading(featureSplitDemoContent),
      { label: 'Items', required: true, rows: rowsOf('Item', featureSplitDemoContent.items) },
    ],
    neighbor: 'stats',
    slug: 'feature-split',
  },
  {
    fields: [
      ...heading(heroBasicDemoContent, { descriptionRequired: true }),
      { label: 'Links', rows: rowsOf('Link', heroBasicDemoContent.links) },
    ],
    neighbor: 'pricing',
    slug: 'hero-basic',
  },
]

/* Titles come from the manifests: they are the names editors read in the
 * drawer. tests/int/component-docs.int.spec.ts holds the catalog to them. */
const pictureOf = async (slug: string): Promise<LandingPicture> => {
  const manifest = await getComponentManifest(slug)
  if (!manifest) throw new Error(`The landing names "${slug}", which is not in the registry.`)
  return { slug, title: manifest.title }
}

const picturesOf = (entries: readonly { slug: string }[]) =>
  Promise.all(entries.map(({ slug }) => pictureOf(slug)))

const blocksInFamily = (family: string) =>
  picturesOf(componentEntries.filter(({ slug }) => familyOfSlug(slug).key === family))

export async function getLandingBlocks(): Promise<LandingBlock[]> {
  return Promise.all(
    examples.map(async ({ fields, neighbor, slug }) => {
      const manifest = await getComponentManifest(slug)
      const render = manifest?.payloadFragments.find(({ kind }) => kind === 'renderBlocks')
      const layout = manifest?.payloadFragments.find(({ kind }) => kind === 'pagesLayout')

      if (!manifest || render?.kind !== 'renderBlocks' || layout?.kind !== 'pagesLayout') {
        throw new Error(`The landing example "${slug}" is not an installable Pages block.`)
      }

      const family = familyOfSlug(slug)
      const [siblings, nearby] = await Promise.all([
        blocksInFamily(family.key),
        blocksInFamily(neighbor),
      ])

      return {
        drawer: [
          {
            /* The picked block leads its heading so its picture is always in view. */
            blocks: [
              ...siblings.filter((block) => block.slug === slug),
              ...siblings.filter((block) => block.slug !== slug),
            ],
            label: family.label,
          },
          { blocks: nearby.slice(0, 3), label: familyOfSlug(nearby[0].slug).label },
        ],
        fields,
        files: [...manifest.files].sort(),
        name: layout.blockName,
        slug,
        title: manifest.title,
        type: render.blockSlug,
      }
    }),
  )
}

export type LandingShelf = {
  blocks: LandingPicture[]
  /* Where the shelf's "see all" link goes, and what it says. */
  href: string
  label: string
  more: string
}

const mixSlugs = [
  'hero-split',
  'pricing-split',
  'content-feature-media',
  'testimonials-wall',
  'contact-form-basic',
  'comparator-table',
  'feature-steps',
  'faq-accordion',
  'stats-proof',
  'team-grid',
  'call-to-action-boxed',
  'footer-columns',
]

const shelfTypes = [
  { category: 'hero', label: 'Heroes', noun: 'heroes' },
  { category: 'features', label: 'Features', noun: 'feature blocks' },
  { category: 'content', label: 'Content', noun: 'content blocks' },
  { category: 'pricing', label: 'Pricing', noun: 'pricing blocks' },
  { category: 'comparator', label: 'Comparisons', noun: 'comparisons' },
  { category: 'faq', label: 'FAQs', noun: 'FAQs' },
  { category: 'testimonials', label: 'Testimonials', noun: 'testimonials' },
  { category: 'integration', label: 'Integrations', noun: 'integration blocks' },
  { category: 'logos', label: 'Logos', noun: 'logo clouds' },
  { category: 'stats', label: 'Stats', noun: 'stats blocks' },
  { category: 'team', label: 'Team', noun: 'team blocks' },
  { category: 'contact', label: 'Contact', noun: 'contact blocks' },
  { category: 'cta', label: 'CTAs', noun: 'calls to action' },
  { category: 'footer', label: 'Footers', noun: 'footers' },
] as const

export async function getLandingShelves(): Promise<LandingShelf[]> {
  const types = shelfTypes.map(async ({ category, label, noun }) => {
    const blocks = await picturesOf(componentEntries.filter((entry) => entry.category === category))

    return {
      blocks,
      href: `/components?category=${category}`,
      label,
      more: `Browse all ${blocks.length} ${noun}`,
    }
  })

  return [
    {
      blocks: await Promise.all(mixSlugs.map(pictureOf)),
      href: '/components',
      label: 'A mix',
      more: `Browse all ${componentEntries.length} blocks`,
    },
    ...(await Promise.all(types)),
  ]
}
