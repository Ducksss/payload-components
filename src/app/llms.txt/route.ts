import {
  aiDiscoveryRoute,
  blogRoute,
  experimentalStackItem,
  faqEntries,
  feedRoute,
  githubRepoUrl,
  componentEntries,
  primaryInstallCommand,
  siteDescription,
  siteUrl,
  stackItems,
} from '@/lib/site'
import {
  templateDetailHref,
  templateInstallCommand,
  templateShowcases,
} from '@/lib/templates/registry'
import { templateSiteArchiveHref } from '@/lib/templates/commands'
import { TEMPLATE_CONCEPT_DISCLOSURE } from '@/lib/templates/types'

/* Concise, AI-readable site index following the llmstxt.org convention:
   H1 + one-line summary, then linked sections. The FAQ is included verbatim
   because Q&A pairs are the format generative engines cite most reliably.
   The exhaustive dump (all docs) lives at /llms-full.txt. */
export function GET() {
  const body = [
    '# Payload Components',
    '',
    `> ${siteDescription}`,
    '',
    'Payload Components is an open-source (MIT) registry and CLI for Payload CMS v3 + Next.js, with experimental Payload v4 support.',
    `Running \`${primaryInstallCommand}\` copies a block's source, registers it in your`,
    'Pages collection, maps the renderer, and regenerates Payload types and the admin',
    'import map — landing as one reviewable git diff rather than a manual checklist.',
    'Docs runtime: Fumadocs-powered Next.js site.',
    '',
    '## Primary links',
    `- [Home](${siteUrl}/)`,
    `- [Docs](${siteUrl}/docs)`,
    `- [AI discovery guide](${siteUrl}${aiDiscoveryRoute})`,
    `- [Component catalog](${siteUrl}/components)`,
    `- [Component changelog](${siteUrl}/docs/changelog)`,
    `- [Template concepts](${siteUrl}/templates)`,
    `- [Blog](${siteUrl}${blogRoute})`,
    `- [Blog RSS](${siteUrl}${blogRoute}/rss.xml)`,
    `- [Updates feed](${siteUrl}${feedRoute})`,
    `- [About](${siteUrl}/about)`,
    `- [Public registry](${siteUrl}/r/registry.json)`,
    `- [Full LLM context](${siteUrl}/llms-full.txt)`,
    `- [GitHub repository](${githubRepoUrl})`,
    '',
    '## Supported stack',
    ...stackItems.map((item) => `- ${item.label} (${item.detail})`),
    `- ${experimentalStackItem}`,
    '',
    '## Markdown and agent surfaces',
    `Every docs page is also plain markdown — append \`.md\` to its URL (for example ${siteUrl}/docs/installation.md).`,
    `Blog posts and template detail pages also support \`.md\` and \`Accept: text/markdown\`: ${siteUrl}/blog/hello.md and ${siteUrl}/templates/saas-launch.md.`,
    `The CLI ships a read-only MCP server for coding agents: \`npx payload-components mcp\` — see [CLI reference](${siteUrl}/docs/cli).`,
    '',
    '## Installable components',
    /* Keep "<title>: <command>" intact (no backticks) — the GEO contract test
       in tests/e2e/geo.e2e.spec.ts pins that exact substring. */
    ...componentEntries.map(
      (component) =>
        `- ${component.title}: ${component.command} — ${component.description} (${siteUrl}${component.href})`,
    ),
    '',
    '## Payload CMS templates',
    TEMPLATE_CONCEPT_DISCLOSURE,
    'Download a ZIP for a new site. For existing projects, check `npx payload-components templates` for the design first. Open the template Markdown for setup and draft options.',
    ...templateShowcases.map(
      (template) =>
        `- [${template.title}](${siteUrl}${templateDetailHref(template.slug)}) — ${template.summary} [Download project ZIP](${siteUrl}${templateSiteArchiveHref(template.slug)}). For an existing project, run \`${templateInstallCommand(template)}\`.`,
    ),
    '',
    '## FAQ',
    ...faqEntries.flatMap((entry) => [`### ${entry.question}`, entry.answer, '']),
  ].join('\n')

  return new Response(body, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
    },
  })
}
