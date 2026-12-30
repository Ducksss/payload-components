import { localizeHref, type SiteLocale } from '@/i18n/config'
import { siteUrl } from '@/lib/site'
import {
  templateCommands,
  templateSiteArchiveHref,
  templateSiteCommands,
} from '@/lib/templates/commands'
import { getCuratedPage } from '@/lib/templates/curated'
import {
  templateDetailHref,
  templateInstallCommand,
  uniqueTemplateBlockSlugs,
} from '@/lib/templates/registry'
import {
  TEMPLATE_CONCEPT_DISCLOSURE,
  TEMPLATE_CONCEPT_STATUS_LABEL,
  type TemplateShowcase,
} from '@/lib/templates/types'

/** Serialize the same recipe shown on the template detail and preview pages. */
export function getTemplateLLMText(template: TemplateShowcase, locale: SiteLocale = 'en') {
  const site = templateSiteCommands(template.slug)
  return [
    `# ${template.title} (${localizeHref(templateDetailHref(template.slug), locale)})`,
    '',
    template.summary,
    '',
    template.description,
    '',
    `${TEMPLATE_CONCEPT_STATUS_LABEL} · Revision ${template.revision}`,
    TEMPLATE_CONCEPT_DISCLOSURE,
    '',
    '## Create a new site',
    '',
    `[Download the project ZIP](${siteUrl}${templateSiteArchiveHref(template.slug)}), extract it and start at the cd command below. Use Node.js 24.22.3 or a newer 24.x and pnpm 10.`,
    '',
    'To use the CLI instead, check `npx payload-components --help` for `create-site` before running both commands. CLI 3.2.0 and earlier require the ZIP.',
    '',
    'The new Next.js project includes Payload CMS v3, SQLite, the page blocks, navigation, theme, fonts and images. The second command installs dependencies, publishes the sample pages locally and starts the development server.',
    '',
    '```bash',
    site.create,
    site.start,
    '```',
    '',
    `To check the destination and routes before creating files, run \`${site.plan}\`.`,
    '',
    'Open /admin to create your first administrator before sharing the site. Edit the blocks in Pages and navigation labels in Site settings. Connect bookings, payments and email separately.',
    '',
    '## Install blocks and editable page drafts in an existing project',
    '',
    'Your project supplies the theme, media and navigation. Check `npx payload-components templates` for this design first. CLI 3.2.0 and earlier lack `--page` and `--curated`.',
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
