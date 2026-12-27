import { NextIntlClientProvider } from 'next-intl'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import messages from '../../messages/en.json' with { type: 'json' }
import { CommandCopyButton } from '../../src/components/site/CommandCopyButton'
import { ComponentCatalogBrowser } from '../../src/components/site/ComponentCatalogBrowser'
import { ComponentInstall } from '../../src/components/site/ComponentInstall'
import { ComponentPreviewThumb } from '../../src/components/site/ComponentPreviewThumb'
import { ComponentRequirements } from '../../src/components/site/ComponentRequirements'
import { ComponentUsage } from '../../src/components/site/ComponentUsage'
import { ComponentWiring } from '../../src/components/site/ComponentWiring'
import {
  componentCategories,
  componentEntries,
  componentFamilies,
  githubRepoUrl,
} from '../../src/lib/site'

vi.mock('next/navigation', () => ({
  usePathname: () => '/components',
  useSearchParams: () => new URLSearchParams('type=posts&category=editor&add=post-hero,poll'),
}))

const blocks = componentEntries.filter(({ category }) => category === 'editor')

describe('Post editor site surfaces', () => {
  it('renders labelled copy buttons in documentation exports without a page locale', () => {
    const html = renderToStaticMarkup(
      <CommandCopyButton command="npx payload-components add poll" label="Copy install command" />,
    )
    expect(html).toContain('data-copy-default-label="Copy install command"')
  })

  it('filters to live editor previews while retaining a mixed install selection', () => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
        <ComponentCatalogBrowser
          categories={componentCategories}
          families={componentFamilies}
          githubRepoUrl={githubRepoUrl}
          pages={componentEntries}
          posts={[]}
          previews={Object.fromEntries(
            blocks.map(({ slug }) => [slug, <ComponentPreviewThumb key={slug} slug={slug} />]),
          )}
        />
      </NextIntlClientProvider>,
    )
    expect(html.match(/<article /g)).toHaveLength(16)
    expect(html.match(/<div class="preview-scope preview-themed /g)).toHaveLength(16)
    expect(html).toContain('npx payload-components add post-hero poll')
    expect(html).not.toContain('/docs/components/post-hero')
    for (const { href, command } of blocks) {
      expect(html).toContain(`href="${href}"`)
      expect(html).toContain(`data-copy-command="${command}"`)
    }
  })

  it.each(blocks)('shows the Lexical install and usage for $slug', async ({ command, slug }) => {
    const [usage, wiring, requirements] = await Promise.all([
      ComponentUsage({ slug }),
      ComponentWiring({ slug }),
      ComponentRequirements({ slug }),
    ])
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
        <ComponentInstall
          command={command}
          manual={`pnpm dlx shadcn@latest add https://www.payload-components.xyz/r/${slug}.json`}
          slug={slug}
        />
        {usage}
        {wiring}
        {requirements}
      </NextIntlClientProvider>,
    )
    expect(html).toContain(`data-copy-command="${command}"`)
    expect(html).toContain('generate:types and generate:importmap')
    expect(html).toContain('Lexical editor for Posts.content')
    expect(html).toContain('Posts.content via BlocksFeature')
    expect(html).toContain('RichText JSX converter')
    expect(html).toContain('Regenerates types')
    expect(html).toContain('Regenerates the admin import map')
    expect(html).toContain('payload-website-starter')
    expect(html).not.toMatch(/Page layout|RenderBlocks|file-only component|payload-blocks-app/)
    expect(html.includes('Registers the PollVotes collection')).toBe(slug === 'poll')
    if (slug === 'math') expect(html).toContain('katex@')
  })
})
