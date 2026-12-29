import { localizeHref, type SiteLocale } from '@/i18n/config'
import { siteUrl } from '@/lib/site'
import { templateCommands } from '@/lib/templates/commands'
import { getCuratedPage } from '@/lib/templates/curated'
import {
  templateDetailHref,
  templateInstallCommand,
  uniqueTemplateBlockSlugs,
} from '@/lib/templates/registry'
import { TEMPLATE_CONCEPT_DISCLOSURE, type TemplateShowcase } from '@/lib/templates/types'

/** Serialize the same recipe shown on the template detail and preview pages. */
export function getTemplateLLMText(template: TemplateShowcase, locale: SiteLocale = 'en') {
  return [
    `# ${template.title} (${localizeHref(templateDetailHref(template.slug), locale)})`,
    '',
    template.summary,
    '',
    template.description,
    '',
    `Status: Concept preview · Revision ${template.revision}`,
    TEMPLATE_CONCEPT_DISCLOSURE,
    '',
    '## Installation',
    '',
    'Choose a scope. Run a dry run in your project before installing. The CLI only writes scripts for drafts. Review them and run the printed Payload command yourself against a development database. Check links, media and actions before publishing.',
    '',
    'All blocks, without drafts',
    '',
    '```bash',
    templateInstallCommand(template),
    '```',
    '',
    ...(template.pages.every((page) => getCuratedPage(template, page))
      ? [
          'All pages with authored copy',
          '',
          '```bash',
          templateInstallCommand(template) + ' --demo --curated',
          '```',
          '',
        ]
      : []),
    'All pages with sample copy',
    '',
    '```bash',
    templateInstallCommand(template) + ' --demo',
    '```',
    '',
    '## Included blocks',
    '',
    ...uniqueTemplateBlockSlugs(template).map(
      (slug) => `- [${slug}](${siteUrl}${localizeHref(`/docs/components/${slug}`, locale)})`,
    ),
    '',
    '## Page plan',
    ...template.pages.flatMap((page) => {
      const commands = templateCommands(template.slug, page.path, page.sections[0].componentSlug)
      const curated = getCuratedPage(template, page)
      return [
        '',
        `### ${page.label} (/${page.path})`,
        '',
        page.title,
        page.description,
        '',
        `- First block only · \`${commands.one}\``,
        `- Preview page changes · \`${commands.plan}\``,
        `- Prepare a sample draft · \`${commands.page}\``,
        ...(curated
          ? [
              `- Prepare a curated draft · \`${commands.curated}\``,
              `- Check ${curated.unresolvedLinks.length} placeholder links, ${curated.unresolvedActions.length} actions and ${curated.placeholderMedia.length} media slots.`,
            ]
          : ['- Sample copy only.']),
        '',
        ...page.sections.map(
          (section, index) => `${index + 1}. ${section.componentSlug} — ${section.id}`,
        ),
      ]
    }),
    '',
    '## Visual direction',
    '',
    template.theme.description,
    `Tone: ${template.visualTone.join(', ')}`,
    '',
  ].join('\n')
}
