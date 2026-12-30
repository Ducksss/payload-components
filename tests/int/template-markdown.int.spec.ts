import { describe, expect, it } from 'vitest'

import { GET } from '../../src/app/llms.txt/route'
import { siteUrl } from '../../src/lib/site'
import { templateCommands } from '../../src/lib/templates/commands'
import { getCuratedPage } from '../../src/lib/templates/curated'
import { getTemplateLLMText } from '../../src/lib/template-markdown'
import { templateShowcases } from '../../src/lib/templates/registry'

describe('template markdown', () => {
  it('links directly to each project and checks CLI compatibility before suggesting commands', async () => {
    const index = await GET().text()
    for (const template of templateShowcases) {
      const zip = `[Download project ZIP](${siteUrl}/sites/${template.slug}.zip)`
      expect(index).toContain(zip)
      const text = getTemplateLLMText(template)
      expect(text).toContain('npx payload-components --help')
      expect(text.indexOf('npx payload-components --help')).toBeLessThan(
        text.indexOf(`npx payload-components create-site ${template.slug}`),
      )
      expect(text).toContain('npx payload-components templates')
    }
  })

  it('includes every page and ordered section without losing the install boundary', () => {
    for (const template of templateShowcases) {
      const text = getTemplateLLMText(template)
      const create = `npx payload-components create-site ${template.slug}`
      expect(text).toContain(
        `${create}\ncd ${template.slug} && pnpm install && pnpm seed && pnpm dev`,
      )
      expect(text).toContain(`${create} --dry-run`)
      expect(text).toContain(`/sites/${template.slug}.zip)`)
      expect(text).toContain('/admin')
      expect(text).toContain(`npx payload-components add-template ${template.slug}`)
      expect(text).toContain('development database')
      for (const page of template.pages) {
        expect(text).toContain(`### ${page.label} (/${page.path})`)
        const commands = templateCommands(template.slug, page.path, page.sections[0].componentSlug)
        for (const command of [
          commands.one,
          commands.plan,
          commands.page,
          commands.all,
          commands.drafts,
          commands.curatedDrafts,
        ])
          expect(text).toContain(command)
        expect(text.includes(commands.curated)).toBe(Boolean(getCuratedPage(template, page)))
        const recipe = page.sections
          .map((section, index) => `${index + 1}. ${section.componentSlug} — ${section.id}`)
          .join('\n')
        expect(text).toContain(recipe)
      }
    }
  })

  it('uses localized page links while preserving canonical registry slugs', () => {
    const template = templateShowcases[0]
    const text = getTemplateLLMText(template, 'zh')
    expect(text).toContain(`/zh/templates/${template.slug}`)
    expect(text).toContain('/zh/docs/components/')
    expect(text).toContain(`npx payload-components add-template ${template.slug}`)
  })
})
