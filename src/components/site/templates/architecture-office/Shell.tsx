import Link from '@/i18n/Link'
import { templatePreviewHref } from '@/lib/templates/registry'

import type { TemplateShellProps } from '../shells'

import { OfficeIndex } from './OfficeIndex'
import './theme.css'

export function ArchitectureOfficeShell({ activePath, children, template }: TemplateShellProps) {
  const opening = template.pages.find(({ path }) => path === '')?.sections[0]
  const plates =
    activePath === '' && opening?.componentSlug === 'content-rows'
      ? opening.content.rows
      : undefined
  return (
    <OfficeIndex
      key={activePath}
      activePath={activePath}
      navigation={template.navigation}
      plates={plates}
      slug={template.slug}
    >
      <main>{children}</main>
      <footer>
        <Link href={templatePreviewHref(template.slug)}>Falk Ott Architekten</Link>
        <div>
          8 Segelmacherhof
          <br />
          Bremen, Germany
        </div>
        <Link href={templatePreviewHref(template.slug, 'contact')}>Enquiries ↗</Link>
        <span>Fictional practice · 2026</span>
      </footer>
    </OfficeIndex>
  )
}
