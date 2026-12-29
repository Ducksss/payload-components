import { describe, expect, it } from 'vitest'

import { getCuratedIssues, getCuratedPage } from '../../src/lib/templates/curated'
import { templateShowcases } from '../../src/lib/templates/registry'
import {
  assertTemplatePages,
  loadTemplateManifest,
  selectTemplatePages,
  templatePageKey,
} from '../../tools/payload-components/templates'
import { loadManifest } from '../../tools/payload-components/manifest'
import { sampleContentNeedsDemoMedia } from '../../tools/payload-components/seed/seed-script'

/* The site and CLI never execute consumer source. In this test alone resolve
 * actual configs, including their shared field factories and the starter link
 * group. Verify the fields an editor would save, even for individual sections
 * on a page with another section we currently can't represent. */
type Field = {
  name: string
  type: string
  required?: boolean
  admin?: { condition?: (_: unknown, sibling: Record<string, unknown>) => boolean }
  fields?: Field[]
  minRows?: number
  maxRows?: number
  min?: number
  max?: number
  options?: { value: string }[]
  validate?: (value: unknown) => boolean | string
}

async function loadConfig(component: string) {
  const manifest = await loadManifest(component)
  const block = manifest.payloadFragments.find(({ kind }) => kind === 'pagesLayout')!
  const config = await import(
    `../../payload-components/source/blocks/${block.importName}/config.ts`
  )
  const { slug, fields } = config[block.importName] as { slug: string; fields: Field[] }
  expect(slug).toBe(manifest.sampleContent.blockType)
  return fields
}

function checkFields(
  fields: Field[],
  data: Record<string, unknown>,
  path: string,
  parentArray?: string,
) {
  const named = fields.flatMap((field) => (field.type === 'row' ? field.fields! : [field]))
  const keys = named.map(({ name }) => name)
  expect
    .soft(
      Object.keys(data).filter((key) => !keys.includes(key)),
      path,
    )
    .toEqual([])
  for (const field of named) {
    if (field.admin?.condition && !field.admin.condition(undefined, data)) continue
    const value = data[field.name]
    const label = `${path}.${field.name}`
    if (field.type === 'upload') {
      // Required Media references are filled at runtime by the seed script.
      expect.soft(value ?? null, label).toBeNull()
      if (field.required) {
        // A missing property is synthesized only in these array rows. Other
        // uploads must have an explicit null slot for the generated Media ID.
        const implicit = ['avatars.avatar', 'members.avatar', 'logos.logo', 'integrations.logo']
        if (!implicit.includes(`${parentArray}.${field.name}`)) expect.soft(value, label).toBeNull()
      }
      continue
    }
    if (field.required || field.minRows) expect.soft(value, label).toBeDefined()
    if (value == null) continue
    if (field.options)
      expect
        .soft(
          field.options.map(({ value }) => value),
          label,
        )
        .toContain(value)
    if (field.validate) expect.soft(field.validate(value), label).toBe(true)
    if (field.type === 'array') {
      expect.soft(Array.isArray(value), label).toBe(true)
      const rows = value as Record<string, unknown>[]
      expect.soft(rows.length, label).toBeGreaterThanOrEqual(field.minRows ?? 0)
      expect.soft(rows.length, label).toBeLessThanOrEqual(field.maxRows ?? Infinity)
      rows.forEach((row, index) =>
        checkFields(field.fields!, row, `${label}[${index}]`, field.name),
      )
    } else if (field.type === 'group') {
      checkFields(field.fields!, value as Record<string, unknown>, label)
    } else if (field.type === 'number') {
      expect.soft(value, label).toBeGreaterThanOrEqual(field.min ?? -Infinity)
      expect.soft(value, label).toBeLessThanOrEqual(field.max ?? Infinity)
    } else if (field.type === 'checkbox') {
      expect.soft(value, label).toBeTypeOf('boolean')
    } else {
      expect.soft(value, label).toBeTypeOf('string')
      if (field.required) expect.soft(value, label).not.toBe('')
    }
  }
}

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  return value && typeof value === 'object' ? Object.values(value).flatMap(strings) : []
}

describe('curated template content', () => {
  it('keeps authored values and fits actual Payload fields across the catalog', async () => {
    const configs = new Map<string, Field[]>()
    for (const template of templateShowcases) {
      for (const page of template.pages) {
        for (const section of page.sections) {
          const adapted = getCuratedPage(template, { ...page, sections: [section] })
          if (!adapted) continue
          const { component, content } = adapted.sections[0]
          const label = `${template.slug}/${page.path || 'home'}:${component}`
          if (!configs.has(component)) configs.set(component, await loadConfig(component))
          checkFields(configs.get(component)!, JSON.parse(JSON.stringify(content)), label)
          const text = strings(content)
          expect
            .soft(
              strings(section.content).filter((s) => !text.includes(s)),
              label,
            )
            .toEqual([])
          expect
            .soft(sampleContentNeedsDemoMedia(content), label)
            .toBe(adapted.placeholderMedia.length > 0)
          expect
            .soft(
              text.filter((s) => s === '#'),
              label,
            )
            .toHaveLength(adapted.unresolvedLinks.length)
        }
      }
    }
    expect(configs.size).toBe(39)
  })

  it('matches page selection, coverage and fallback reasons across site and CLI', async () => {
    let eligible = 0
    for (const template of templateShowcases) {
      const manifest = await loadTemplateManifest(template.slug)
      for (const page of template.pages) {
        const key = templatePageKey(page)
        const selected = selectTemplatePages(manifest, key)
        const curated = getCuratedPage(template, page)
        expect(selected.pages).toHaveLength(1)
        expect(selected.components).toEqual([
          ...new Set(page.sections.map(({ componentSlug }) => componentSlug)),
        ])
        if (curated) {
          eligible++
          const [install] = selectTemplatePages(manifest, key, true).pages
          expect(install.curated).toEqual(JSON.parse(JSON.stringify(curated)))
          expect(install.curatedIssues).toBeUndefined()
        } else {
          const issues = getCuratedIssues(page)
          expect(issues.length).toBeGreaterThan(0)
          expect(selected.pages[0].curatedIssues).toEqual(issues)
          expect(selected.pages[0].curated).toBeUndefined()
          expect(() => selectTemplatePages(manifest, key, true)).toThrow(issues[0].reason)
        }
      }
    }
    expect(eligible).toBeGreaterThanOrEqual(43)
  })

  it('refuses stale placement data and reserved block fields before seeding', async () => {
    const template = await loadTemplateManifest('restaurant-bistro')
    const { sections } = template.pages[0].curated!
    const [first, second] = sections
    sections[0] = second
    expect(() => assertTemplatePages(template)).toThrow('invalid curated content')
    sections[0] = first
    first.content.blockName = 'override'
    expect(() => assertTemplatePages(template)).toThrow('invalid curated content')
    delete first.content.blockName
    first.content.id = 'another-draft'
    expect(() => assertTemplatePages(template)).toThrow('invalid curated content')
  })

  it.each(['restaurant-bistro', 'civic-council'])(
    'covers every section and identifies unresolved links on %s home',
    (slug) => {
      const template = templateShowcases.find((t) => t.slug === slug)!
      const page = template.pages[0]
      const curated = getCuratedPage(template, page)!
      expect(curated.sections.map(({ component }) => component)).toEqual(
        page.sections.map(({ componentSlug }) => componentSlug),
      )
      expect(curated.unresolvedLinks).toHaveLength(6)
      expect(curated.unresolvedActions).toEqual([])
      expect(curated.placeholderMedia).toEqual([])
      expect(curated.sections[0].content.links).toMatchObject([
        {
          link: {
            type: 'custom',
            newTab: false,
            label: curated.unresolvedLinks[0].label,
            url: '#',
          },
        },
        {
          link: {
            type: 'custom',
            newTab: false,
            label: curated.unresolvedLinks[1].label,
            url: '#',
          },
        },
      ])
    },
  )
})
