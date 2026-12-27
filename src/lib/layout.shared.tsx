import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'

import { localizeHref, type SiteLocale } from '@/i18n/config'
import { githubRepoUrl } from '@/lib/site'

export function baseOptions(
  locale: SiteLocale = 'en',
  documentationLabel = 'Documentation',
): BaseLayoutProps {
  return {
    githubUrl: githubRepoUrl,
    nav: {
      // DocsContainer puts the mobile triggers in SiteHeader. Keep the
      // linked Documentation title in the sidebar without a second header.
      enabled: false,
      title: (
        <span className="text-sm font-semibold tracking-tight text-foreground">
          {documentationLabel}
        </span>
      ),
      url: localizeHref('/docs', locale),
    },
  }
}
