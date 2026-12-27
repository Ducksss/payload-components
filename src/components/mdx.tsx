import defaultMdxComponents from 'fumadocs-ui/mdx'
import type { ComponentProps } from 'react'
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion'
import { Card as FumadocsCard, type CardProps } from 'fumadocs-ui/components/card'
import { File, Files, Folder } from 'fumadocs-ui/components/files'
import { Step, Steps } from 'fumadocs-ui/components/steps'
import { Tab, Tabs } from 'fumadocs-ui/components/tabs'
import { TypeTable } from 'fumadocs-ui/components/type-table'
import {
  Blocks,
  Boxes,
  Database,
  DraftingCompass,
  GitPullRequest,
  Globe,
  Languages,
  Layers,
  LayoutGrid,
  LayoutPanelTop,
  Package,
  ShieldCheck,
  Terminal,
  Workflow,
} from 'lucide-react'
import type { MDXComponents } from 'mdx/types'
import { useLocale } from 'next-intl'

import { BlogFigure } from '@/components/blog/BlogFigure'
import { CommandCopyButton } from '@/components/site/CommandCopyButton'
import { ComponentDocPreview } from '@/components/site/ComponentDocPreview'
import { ComponentExample } from '@/components/site/ComponentExample'
import { ComponentFamily } from '@/components/site/ComponentFamily'
import { ComponentInstall } from '@/components/site/ComponentInstall'
import { ComponentRequirements } from '@/components/site/ComponentRequirements'
import { ComponentUsage } from '@/components/site/ComponentUsage'
import { ComponentWiring } from '@/components/site/ComponentWiring'
import {
  DesignColophon,
  DesignContents,
  DesignDecision,
  DesignLedger,
  DesignPrinciple,
  DesignPrinciples,
  DesignQuote,
  DesignRefusals,
} from '@/components/site/design/DesignEditorial'
import { DesignFrontispiece } from '@/components/site/design/DesignFrontispiece'
import { DesignStudy } from '@/components/site/design/DesignStudies'
import { ManifestChangelog } from '@/components/site/ManifestChangelog'
import { RunnableCommand } from '@/components/site/RunnableCommand'
import Link from '@/i18n/Link'
import { localizeHref, normalizeSiteLocale } from '@/i18n/config'

// Curated Lucide set so MDX can pass `icon={<Layers />}` to <Card> without a
// per-file import. Keep this list tight — only icons the docs actually use.
const icons = {
  Blocks,
  Boxes,
  Database,
  DraftingCompass,
  GitPullRequest,
  Globe,
  Languages,
  Layers,
  LayoutGrid,
  LayoutPanelTop,
  Package,
  ShieldCheck,
  Terminal,
  Workflow,
}

function LocalizedCard({ href, ...props }: CardProps) {
  const locale = normalizeSiteLocale(useLocale())

  return <FumadocsCard href={href ? localizeHref(href, locale) : href} {...props} />
}

function LocalizedAnchor({ href, ...props }: ComponentProps<'a'>) {
  if (!href) return <a {...props} />
  return <Link href={href} {...props} />
}

// `defaultMdxComponents` already wires `Card`, `Cards`, `Callout`, code blocks,
// headings, and links. We layer on the structural components the docs use —
// step flows, tabbed alternatives, file trees, field tables — so MDX authors
// can reach for them without importing per page.
export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    ...icons,
    Accordion,
    Accordions,
    a: LocalizedAnchor,
    BlogFigure,
    Card: LocalizedCard,
    File,
    Files,
    Folder,
    // Kit doc-page sections (data-driven from the manifest/registry) — see the
    // "Component doc page format" in AGENTS.md. <ComponentPreview>/<ComponentWiring>/<ComponentUsage>/
    // <ComponentRequirements>/<ComponentFamily slug="…" />.
    CommandCopyButton,
    ComponentExample,
    ComponentFamily,
    ComponentInstall,
    ComponentPreview: ComponentDocPreview,
    ComponentRequirements,
    ComponentUsage,
    ComponentWiring,
    // The /docs/design essay: plates, principles, and the decision ledger.
    DesignColophon,
    DesignContents,
    DesignDecision,
    DesignFrontispiece,
    DesignLedger,
    DesignPrinciple,
    DesignPrinciples,
    DesignQuote,
    DesignRefusals,
    DesignStudy,
    ManifestChangelog,
    RunnableCommand,
    Step,
    Steps,
    Tab,
    Tabs,
    TypeTable,
    ...components,
  }
}

export const useMDXComponents = getMDXComponents

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>
}
