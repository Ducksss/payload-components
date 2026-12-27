import { resolveArtifact } from './artifacts'
import { blogVisualCatalog } from './catalog'

import type { BlogVisualSeries, FigureMode } from './types'

type DiagramNodeKind = 'code' | 'standard' | 'terminal'

export type DiagramNode = {
  body: string
  id: string
  kind?: DiagramNodeKind
  title: string
}

export type DiagramEdge = {
  from: string
  label?: string
  to: string
}

export type DiagramDefinition = {
  description: string
  edges?: readonly DiagramEdge[]
  evidenceLines?: number
  evidenceRole?: 'primary' | 'secondary'
  path: string
  rows: readonly (readonly DiagramNode[])[]
  title: string
}

export type HydratedDiagram = DiagramDefinition & {
  evidenceExcerpt?: string
  mode: Exclude<FigureMode, 'see'>
  order: number
  prompt: string
  provenance: string
  series: BlogVisualSeries
  slug: string
}

export const diagramDefinitions: readonly DiagramDefinition[] = [
  {
    path: '/blog/hello/figure-01-origin-story.svg',
    title: 'What gets installed with Hero Basic',
    description:
      'The Hero Basic shared fields, block source, host wiring, and generated application contracts join as one install.',
    evidenceLines: 8,
    rows: [
      [
        {
          id: 'shared-fields',
          title: 'Shared field source',
          body: 'src/blocks/shared/heroFields.ts\nships with Hero Basic',
          kind: 'code',
        },
        {
          id: 'block-source',
          title: 'Block source',
          body: 'config.ts defines the fields. Component.tsx renders the section.',
          kind: 'code',
        },
      ],
      [
        {
          id: 'host-wiring',
          title: 'Payload wiring',
          body: 'Register Hero Basic on Pages and map it in RenderBlocks.',
        },
        {
          id: 'generated-contracts',
          title: 'Generated files',
          body: 'Run generate:types and generate:importmap after wiring.',
          kind: 'code',
        },
      ],
    ],
    edges: [
      { from: 'shared-fields', to: 'block-source' },
      { from: 'block-source', to: 'host-wiring' },
      { from: 'host-wiring', to: 'generated-contracts' },
    ],
  },
  {
    path: '/blog/anatomy-of-an-install/figure-01-five-stage-pipeline.svg',
    title: 'The five stages of a block install',
    description:
      'Planning and preflight happen before the five named installer stages; installed state is written only after every required stage succeeds.',
    evidenceLines: 7,
    rows: [
      [
        {
          id: 'plan',
          title: 'Plan + preflight',
          body: 'load manifest · detect target · resolve plan\ncheck files · deps · fragments · state',
        },
      ],
      [
        {
          id: 'registry-build',
          title: 'registry-build',
          body: 'Build temporary\nregistry output',
          kind: 'code',
        },
        {
          id: 'registry-add',
          title: 'registry-add',
          body: 'Install source and registry deps',
          kind: 'code',
        },
        {
          id: 'dependency-install',
          title: 'dependency-install',
          body: 'Add missing packages',
          kind: 'code',
        },
        {
          id: 'fragment-apply',
          title: 'fragment-apply',
          body: 'Wire Pages and RenderBlocks',
          kind: 'code',
        },
        {
          id: 'post-install',
          title: 'post-install',
          body: 'Generate types and import map',
          kind: 'code',
        },
      ],
      [
        {
          id: 'state-outcome',
          title: 'State records attempt, failure, or success',
          body: 'failure → lastError { stage, message }\nsuccess → installed after all required stages',
          kind: 'code',
        },
      ],
    ],
    edges: [
      { from: 'plan', to: 'registry-build' },
      { from: 'registry-build', to: 'registry-add' },
      { from: 'registry-add', to: 'dependency-install' },
      { from: 'dependency-install', to: 'fragment-apply' },
      { from: 'fragment-apply', to: 'post-install' },
      { from: 'post-install', to: 'state-outcome' },
    ],
  },
  {
    path: '/blog/what-is-a-payload-cms-block/figure-01-block-lifecycle.svg',
    title: 'How a block reaches the page',
    description:
      'Payload config drives the editor and generated types, while stored layout data moves at runtime through RenderBlocks into React.',
    evidenceLines: 8,
    rows: [
      [
        {
          id: 'config',
          title: 'Block config',
          body: "slug: 'heroBasic'\nfields define editor data",
          kind: 'code',
        },
      ],
      [
        {
          id: 'editor',
          title: 'Payload editor',
          body: 'Choose the block\nfill fields · save',
        },
        {
          id: 'types',
          title: 'Compile-time guard',
          body: "TypeScript checks Page['layout'] against the renderer.",
          kind: 'code',
        },
      ],
      [
        {
          id: 'stored',
          title: 'Stored layout data',
          body: "layout[] carries\nblockType: 'heroBasic'",
          kind: 'code',
        },
        {
          id: 'renderer',
          title: 'RenderBlocks',
          body: 'Runtime lookup by blockType',
          kind: 'code',
        },
        {
          id: 'component',
          title: 'HeroBasicBlock',
          body: 'Pass fields and wrapper props.',
          kind: 'code',
        },
        {
          id: 'react',
          title: 'React output',
          body: 'The section appears on the page.',
        },
      ],
    ],
    edges: [
      { from: 'config', to: 'editor' },
      { from: 'config', to: 'types' },
      { from: 'editor', to: 'stored' },
      { from: 'types', to: 'renderer' },
      { from: 'stored', to: 'renderer' },
      { from: 'renderer', to: 'component' },
      { from: 'component', to: 'react' },
    ],
  },
  {
    path: '/blog/production-ready-payload-block-config/figure-01-config-anatomy.svg',
    title: 'Four fields to check in a block config',
    description:
      'Slug, interface name, labels, and fields serve different consumers without claiming to prove production readiness on their own.',
    evidenceLines: 9,
    rows: [
      [
        { id: 'slug', title: 'slug', body: 'Stable stored discriminator', kind: 'code' },
        {
          id: 'interface',
          title: 'interfaceName',
          body: 'Readable generated type name',
          kind: 'code',
        },
        {
          id: 'labels',
          title: 'labels',
          body: 'Singular and plural editor labels',
          kind: 'code',
        },
        {
          id: 'fields',
          title: 'fields',
          body: 'Field types and validation',
          kind: 'code',
        },
      ],
      [
        {
          id: 'contract',
          title: 'Reviewable block contract',
          body: 'Clear stored data · editor language · generated type expectations',
        },
      ],
    ],
    edges: [
      { from: 'slug', to: 'contract' },
      { from: 'interface', to: 'contract' },
      { from: 'labels', to: 'contract' },
      { from: 'fields', to: 'contract' },
    ],
  },
  {
    path: '/blog/how-renderblocks-works/figure-01-renderer-dispatch.svg',
    title: 'How RenderBlocks selects a component',
    description:
      'Ordered Page layout data dispatches through explicit renderer keys to the repository’s actual named block exports.',
    evidenceLines: 8,
    rows: [
      [
        {
          id: 'layout',
          title: "Page['layout']",
          body: 'Ordered runtime block records',
          kind: 'code',
        },
      ],
      [
        {
          id: 'hero',
          title: 'heroBasic',
          body: 'HeroBasicBlock',
          kind: 'code',
        },
        {
          id: 'feature',
          title: 'featureBento',
          body: 'FeatureBentoBlock',
          kind: 'code',
        },
        {
          id: 'quote',
          title: 'contentQuote',
          body: 'ContentQuoteBlock',
          kind: 'code',
        },
      ],
      [
        {
          id: 'page',
          title: 'Next.js page',
          body: 'Sections keep the editor’s order',
        },
      ],
    ],
    edges: [
      { from: 'layout', to: 'hero' },
      { from: 'layout', to: 'feature' },
      { from: 'layout', to: 'quote' },
      { from: 'hero', to: 'page' },
      { from: 'feature', to: 'page' },
      { from: 'quote', to: 'page' },
    ],
  },
  {
    path: '/blog/payload-types-and-import-map/figure-01-generation-pipelines.svg',
    title: 'When to rebuild types and the import map',
    description:
      'The two generators derive different artifacts from Payload config and protect different consumers.',
    evidenceLines: 4,
    rows: [
      [
        {
          id: 'schema-config',
          title: 'Schema changes',
          body: 'Block fields + interface names',
          kind: 'code',
        },
        {
          id: 'admin-config',
          title: 'Admin paths change',
          body: 'Custom component module paths',
          kind: 'code',
        },
      ],
      [
        {
          id: 'generate-types',
          title: 'generate:types',
          body: 'Refresh payload-types.ts',
          kind: 'code',
        },
        {
          id: 'generate-map',
          title: 'generate:importmap',
          body: 'Refresh admin importMap.js',
          kind: 'code',
        },
      ],
      [
        {
          id: 'compile',
          title: 'TypeScript boundary',
          body: 'Compile-time field and union guard',
        },
        {
          id: 'admin',
          title: 'Payload admin runtime',
          body: 'Module specifiers resolve to components',
        },
      ],
    ],
    edges: [
      { from: 'schema-config', to: 'generate-types' },
      { from: 'generate-types', to: 'compile' },
      { from: 'admin-config', to: 'generate-map' },
      { from: 'generate-map', to: 'admin' },
    ],
  },
  {
    path: '/blog/payload-block-not-rendering/figure-01-debug-tree.svg',
    title: 'How to trace a missing block',
    description:
      'The checklist follows the article’s actual diagnostic order instead of grouping unrelated failures into one browser symptom.',
    evidenceLines: 7,
    rows: [
      [
        {
          id: 'document',
          title: '1 · Route and document',
          body: 'Confirm the slug, locale, draft and access. Inspect the saved layout[].',
        },
      ],
      [
        {
          id: 'registration',
          title: '2 · Registration',
          body: 'Check the blocks allowed in Pages layout.',
        },
        {
          id: 'dispatch',
          title: '3–4 · Dispatch',
          body: 'Check blockType, import and named export.',
        },
        {
          id: 'generated',
          title: '5–6 · Generated files',
          body: 'Regenerate types and the admin import map.',
        },
      ],
      [
        {
          id: 'props',
          title: '7 · Real props',
          body: 'Check relationship values and optional fields.',
        },
        {
          id: 'dom',
          title: '8 · DOM + CSS',
          body: 'Is the section present and visible?',
        },
        {
          id: 'runtime',
          title: '9 · Runtime boundary',
          body: 'Check server errors and hydration.',
        },
        {
          id: 'cache',
          title: '10 · Caches last',
          body: 'Clear caches if the output is stale.',
        },
      ],
    ],
    edges: [
      { from: 'document', to: 'registration' },
      { from: 'document', to: 'dispatch' },
      { from: 'registration', to: 'dispatch' },
      { from: 'dispatch', to: 'generated' },
      { from: 'generated', to: 'props' },
      { from: 'props', to: 'dom' },
      { from: 'dom', to: 'runtime' },
      { from: 'runtime', to: 'cache' },
    ],
  },
  {
    path: '/blog/copying-is-not-installing/figure-01-copy-vs-install.svg',
    title: 'Who wires the block into Payload?',
    description:
      'Both paths deliver reviewable source, while the companion installer also handles Payload integration and recorded recovery state.',
    rows: [
      [
        {
          id: 'direct',
          title: 'Direct shadcn delivery',
          body: 'Shared fields, config, component and public registry dependencies',
        },
        {
          id: 'wrapper',
          title: 'payload-components add',
          body: 'The same files and a manifest with project-specific instructions',
          kind: 'code',
        },
      ],
      [
        {
          id: 'manual',
          title: 'You wire the block',
          body: 'Register it on Pages, map the renderer and run the generators.',
        },
        {
          id: 'wired',
          title: 'The CLI wires the block',
          body: 'It installs dependencies, edits the host files, runs generators and records state.',
        },
      ],
    ],
    edges: [
      { from: 'direct', to: 'manual' },
      { from: 'wrapper', to: 'wired' },
    ],
  },
  {
    path: '/blog/shadcn-registry-for-payload-cms/figure-01-registry-delivery.svg',
    title: 'How shadcn delivers a block',
    description:
      'The shadcn build resolves source content into public registry artifacts for direct file delivery.',
    rows: [
      [
        {
          id: 'source',
          title: 'Source registry',
          body: 'registry.json · item paths\n~/src consumer targets',
          kind: 'code',
        },
        {
          id: 'build',
          title: 'shadcn build',
          body: 'Resolve + embed source content',
          kind: 'code',
        },
      ],
      [
        {
          id: 'public',
          title: 'Public artifacts',
          body: '/r/registry.json\n/r/hero-basic.json',
          kind: 'code',
        },
        {
          id: 'consumer',
          title: 'Direct shadcn add',
          body: 'Files land under the consumer src tree',
        },
      ],
    ],
  },
  {
    path: '/blog/manifest-wiring-contract/figure-01-manifest-layers.svg',
    title: 'From manifest to install state',
    description:
      'Files, dependencies, fragments, and post-install scripts feed CLI execution rather than being copied verbatim into install state.',
    evidenceLines: 10,
    rows: [
      [
        {
          id: 'files',
          title: 'files',
          body: 'Expected consumer paths',
          kind: 'code',
        },
        {
          id: 'dependencies',
          title: 'dependencies',
          body: 'packages + peer requirements',
          kind: 'code',
        },
        {
          id: 'fragments',
          title: 'payloadFragments',
          body: 'Pages + RenderBlocks edits',
          kind: 'code',
        },
        {
          id: 'post',
          title: 'postInstall',
          body: 'types + import map scripts',
          kind: 'code',
        },
      ],
      [
        {
          id: 'cli',
          title: 'CLI contract',
          body: 'resolve plan · execute missing work · doctor checks expectations',
        },
      ],
      [
        {
          id: 'state',
          title: 'Install state',
          body: 'manifestVersion · registryItemName · targetId · status\ninstalledAt · lastAttemptAt · lastError · patchedFiles · fileHashes',
          kind: 'code',
        },
      ],
    ],
    edges: [
      { from: 'files', to: 'cli' },
      { from: 'dependencies', to: 'cli' },
      { from: 'fragments', to: 'cli' },
      { from: 'post', to: 'cli' },
      { from: 'cli', to: 'state' },
    ],
  },
  {
    path: '/blog/text-anchors-vs-ast/figure-01-scoped-diff.svg',
    title: 'Adding a renderer to the block map',
    description:
      'The renderer patch masks comments and strings, checks the named import and direct map entry, and preserves surrounding source.',
    evidenceRole: 'secondary',
    evidenceLines: 8,
    rows: [
      [
        {
          id: 'before',
          title: 'Before',
          body: 'const blockComponents = {\n}',
          kind: 'code',
        },
      ],
      [
        {
          id: 'patch',
          title: 'Supported top-level object',
          body: 'ignore comments + strings\ndedupe named import + direct key',
          kind: 'code',
        },
      ],
      [
        {
          id: 'after',
          title: 'After',
          body: 'const blockComponents = {\n  heroBasic: HeroBasicBlock,\n}',
          kind: 'code',
        },
      ],
    ],
    edges: [
      { from: 'before', to: 'patch', label: 'locate' },
      { from: 'patch', to: 'after', label: 'insert once' },
    ],
  },
  {
    path: '/blog/idempotent-code-installer/figure-01-convergence-state.svg',
    title: 'What happens when you run add again?',
    description:
      'Every staged attempt begins partial, failures record the last failed stage, and valid installed work returns before mutation.',
    evidenceLines: 9,
    rows: [
      [
        {
          id: 'preflight',
          title: 'Preflight observations',
          body: 'state + files + deps + fragments',
        },
      ],
      [
        {
          id: 'attempt',
          title: 'Partial attempt',
          body: 'recorded before staged mutation',
          kind: 'code',
        },
      ],
      [
        {
          id: 'failure',
          title: 'Partial failure',
          body: 'lastError: { stage, message }\nnext add rechecks preflight',
          kind: 'code',
        },
        {
          id: 'installed',
          title: 'Installed',
          body: 'All required stages succeeded.',
          kind: 'code',
        },
        {
          id: 'unchanged',
          title: 'No changes',
          body: 'matching state + valid disk → no stages replayed',
          kind: 'code',
        },
      ],
    ],
    edges: [
      { from: 'preflight', to: 'attempt' },
      { from: 'attempt', to: 'failure' },
      { from: 'attempt', to: 'installed' },
      { from: 'installed', to: 'unchanged' },
    ],
  },
  {
    path: '/blog/payload-components-doctor/figure-01-doctor-report.svg',
    title: 'A healthy project with Hero Basic installed',
    description:
      'A representative healthy fixture report uses the exact strings emitted by the read-only doctor command.',
    evidenceLines: 8,
    rows: [
      [
        {
          id: 'terminal',
          title: '$ npx payload-components doctor',
          body: [
            '[ok] project: payload-website-starter (Payload 3, Next 16, pnpm)',
            '[ok] scripts: generate:importmap',
            '[ok] scripts: generate:types',
            '[ok] state: 1 recorded component',
            '[ok] hero-basic: peer dependencies',
            '[ok] hero-basic: dependencies',
            '[ok] hero-basic: files',
            '[ok] hero-basic: registry dependencies',
            '[ok] hero-basic: Payload fragments',
          ].join('\n'),
          kind: 'terminal',
        },
      ],
    ],
  },
  {
    path: '/blog/component-variants-without-prop-explosion/figure-01-family-vs-matrix.svg',
    title: 'Four layouts, one set of shared fields',
    description:
      'The real Feature family keeps structural choices in separate registry items while sharing editorial vocabulary.',
    rows: [
      [
        {
          id: 'overloaded',
          title: 'One overloaded component',
          body: 'layout? · emphasis? · sequence? · density?',
          kind: 'code',
        },
        {
          id: 'family',
          title: 'Feature family',
          body: 'Shared section fields\nexplicit structural items',
        },
      ],
      [
        {
          id: 'matrix',
          title: 'Prop matrix',
          body: 'Each flag adds cases to test',
        },
        {
          id: 'grid',
          title: 'feature-grid-basic',
          body: 'Even card grid',
          kind: 'code',
        },
        {
          id: 'split',
          title: 'feature-split',
          body: 'Heading + CTA beside list',
          kind: 'code',
        },
        {
          id: 'bento',
          title: 'feature-bento',
          body: 'Featured first cell',
          kind: 'code',
        },
        {
          id: 'steps',
          title: 'feature-steps',
          body: 'Ordered numbered flow',
          kind: 'code',
        },
      ],
    ],
    edges: [
      { from: 'overloaded', to: 'matrix' },
      { from: 'family', to: 'grid' },
      { from: 'family', to: 'split' },
      { from: 'family', to: 'bento' },
      { from: 'family', to: 'steps' },
    ],
  },
  {
    path: '/blog/shared-fields-across-component-families/figure-01-shared-fields.svg',
    title: 'How Feature blocks share fields',
    description:
      'Each Feature config spreads the shared eyebrow, title, and description fields before adding its own item and CTA constraints.',
    evidenceLines: 12,
    rows: [
      [
        {
          id: 'shared',
          title: 'shared/featureFields.ts',
          body: 'eyebrow · title · description',
          kind: 'code',
        },
      ],
      [
        {
          id: 'grid',
          title: 'feature-grid-basic',
          body: '3–6 items\nUp to one link',
          kind: 'code',
        },
        {
          id: 'split',
          title: 'feature-split',
          body: '2–6 items\nUp to two links',
          kind: 'code',
        },
        {
          id: 'bento',
          title: 'feature-bento',
          body: '3–6 items\nFirst item leads',
          kind: 'code',
        },
        {
          id: 'steps',
          title: 'feature-steps',
          body: '2–6 items\nNumbered in order',
          kind: 'code',
        },
      ],
    ],
    edges: [
      { from: 'shared', to: 'grid' },
      { from: 'shared', to: 'split' },
      { from: 'shared', to: 'bento' },
      { from: 'shared', to: 'steps' },
    ],
  },
  {
    path: '/blog/build-saas-homepage/figure-01-page-blueprint.svg',
    title: 'Five jobs for a SaaS homepage',
    description:
      'Promise, proof, explanation, trust, and action give each installed block one clear role.',
    rows: [
      [
        { id: 'promise', title: '1. Promise', body: 'Describe the result in the hero.' },
        { id: 'proof', title: '2. Proof', body: 'Show a real customer or example.' },
        { id: 'explain', title: '3. Explain', body: 'Show how the features work.' },
      ],
      [
        { id: 'trust', title: '4. Trust', body: 'Use the FAQ to answer objections.' },
        { id: 'action', title: '5. Action', body: 'Offer one clear next step.' },
      ],
    ],
  },
  {
    path: '/blog/build-payload-blog-frontend/figure-01-editorial-architecture.svg',
    title: 'Where one MDX post appears',
    description:
      'The repository blog is MDX-backed; consumers can substitute a selected Payload Post without changing the projection boundaries.',
    rows: [
      [
        {
          id: 'mdx',
          title: 'MDX post',
          body: 'content/blog/<slug>.mdx',
          kind: 'code',
        },
        {
          id: 'schema',
          title: 'source.config',
          body: 'Checks the cover, date, order, series and tags',
          kind: 'code',
        },
        {
          id: 'source',
          title: 'blogSource',
          body: 'Flat Fumadocs page source',
          kind: 'code',
        },
      ],
      [
        {
          id: 'index',
          title: 'Blog index',
          body: 'Posts in publication order',
        },
        {
          id: 'article',
          title: 'Article route',
          body: 'Article, contents and related posts',
        },
        {
          id: 'discovery',
          title: 'Discovery',
          body: 'Tags, related posts and internal links',
        },
        {
          id: 'feed',
          title: 'RSS + OG + sitemap',
          body: 'Canonical URLs, dates and covers',
        },
      ],
    ],
    edges: [
      { from: 'mdx', to: 'schema' },
      { from: 'schema', to: 'source' },
      { from: 'source', to: 'index' },
      { from: 'source', to: 'article' },
      { from: 'source', to: 'discovery' },
      { from: 'source', to: 'feed' },
    ],
  },
  {
    path: '/blog/accessible-faq-blocks/figure-01-faq-anatomy.svg',
    title: 'How the FAQ accordion works',
    description:
      'FaqAccordionBlock is built on the details element; keyboard, expanded state, focus, and panel semantics remain behaviors to verify.',
    evidenceLines: 8,
    rows: [
      [
        {
          id: 'block',
          title: 'FaqAccordionBlock',
          body: 'Maps editor items into one accordion',
          kind: 'code',
        },
        {
          id: 'group',
          title: 'Shared row name',
          body: 'useId() · one row open at a time',
          kind: 'code',
        },
        {
          id: 'item',
          title: 'AccordionItem',
          body: '<details name={accordionName}>',
          kind: 'code',
        },
      ],
      [
        {
          id: 'trigger',
          title: 'AccordionTrigger',
          body: '<summary> handles state + keyboard',
          kind: 'code',
        },
        {
          id: 'panel',
          title: 'AccordionContent',
          body: 'Answer panel · Region only when useful',
          kind: 'code',
        },
      ],
      [
        {
          id: 'verify',
          title: 'Consumer verification',
          body: 'Keyboard · expanded state · focus · reduced motion',
        },
      ],
    ],
    edges: [
      { from: 'block', to: 'group' },
      { from: 'group', to: 'item' },
      { from: 'item', to: 'trigger' },
      { from: 'item', to: 'panel' },
      { from: 'trigger', to: 'verify' },
      { from: 'panel', to: 'verify' },
    ],
  },
  {
    path: '/blog/safe-links-forms-embeds/figure-01-trust-boundary.svg',
    title: 'Which URL checks belong in your app?',
    description:
      'Shipped guards check form paths and embed hosts. Application policy controls link destinations, submissions, CSP, privacy and access.',
    evidenceLines: 10,
    rows: [
      [
        {
          id: 'input',
          title: 'Editor-managed values',
          body: 'link destination · form action · embed URL',
        },
      ],
      [
        {
          id: 'embed',
          title: 'Shipped guard\nEmbeds',
          body: 'HTTPS + approved host\nsafeUrls.ts',
          kind: 'code',
        },
        {
          id: 'form-action',
          title: 'Shipped guard\nForm actions',
          body: 'Same-origin relative path\nsafeUrls.ts',
          kind: 'code',
        },
        {
          id: 'link-policy',
          title: 'App policy\nLinks',
          body: 'Allowed protocols and destinations',
        },
        {
          id: 'handler',
          title: 'App policy\nForms',
          body: 'Schema, access, CSRF and rate limits',
        },
        {
          id: 'browser-policy',
          title: 'App policy\nEmbeds',
          body: 'CSP, consent, privacy and providers',
        },
      ],
      [
        {
          id: 'output',
          title: 'Allowed actions',
          body: 'Navigate, submit a form or load third-party media.',
        },
      ],
    ],
    edges: [
      { from: 'input', to: 'embed' },
      { from: 'input', to: 'form-action' },
      { from: 'input', to: 'link-policy' },
      { from: 'input', to: 'handler' },
      { from: 'input', to: 'browser-policy' },
      { from: 'embed', to: 'output' },
      { from: 'form-action', to: 'output' },
      { from: 'link-policy', to: 'output' },
      { from: 'handler', to: 'output' },
      { from: 'browser-policy', to: 'output' },
    ],
  },
  {
    path: '/blog/motion-without-performance-cost/figure-01-motion-timeline.svg',
    title: 'How the logo slider handles reduced motion',
    description:
      'InfiniteSlider renders the content first, then branches between an x-axis loop and an early reduced-motion return.',
    evidenceLines: 12,
    rows: [
      [
        {
          id: 'content',
          title: 'Rendered row',
          body: 'children + children\ntranslation starts at 0',
          kind: 'code',
        },
      ],
      [
        {
          id: 'motion',
          title: 'Motion allowed',
          body: 'x: 0 → -contentSize / 2\nlinear · repeat Infinity',
          kind: 'code',
        },
        {
          id: 'reduced',
          title: 'Reduced motion',
          body: 'effect returns; row stays static\nhover speed handlers omitted',
          kind: 'code',
        },
      ],
      [
        {
          id: 'result',
          title: 'Same content remains',
          body: 'Preference changes movement, not the rendered children',
        },
      ],
    ],
    edges: [
      { from: 'content', to: 'motion' },
      { from: 'content', to: 'reduced' },
      { from: 'motion', to: 'result' },
      { from: 'reduced', to: 'result' },
    ],
  },
  {
    path: '/blog/type-safe-block-rendering/figure-01-type-safe-rendering.svg',
    title: 'From a layout union to typed props',
    description:
      'The actual Hero Basic component intersects its generated block data with id, className, and container-control wrapper props.',
    evidenceLines: 10,
    rows: [
      [
        {
          id: 'union',
          title: "Page['layout']",
          body: 'Generated discriminated union',
          kind: 'code',
        },
        {
          id: 'block-type',
          title: 'blockType',
          body: 'Selects one union member',
          kind: 'code',
        },
        {
          id: 'map',
          title: 'Renderer map',
          body: 'heroBasic → HeroBasicBlock',
          kind: 'code',
        },
      ],
      [
        {
          id: 'props',
          title: 'Wrapper props',
          body: 'Add id, className and disableInnerContainer to HeroBasicBlockData.',
          kind: 'code',
        },
        {
          id: 'output',
          title: 'HeroBasicBlock',
          body: 'Typed fields render one section',
          kind: 'code',
        },
      ],
    ],
  },
  {
    path: '/blog/demo-twins/figure-01-architecture-mirror.svg',
    title: 'What the demo twin shares with the block',
    description:
      'The test checks one-way class containment. Each source class group must stay on one preview element. The preview never runs the installed component.',
    evidenceLines: 8,
    rows: [
      [
        {
          id: 'source',
          title: 'Installable source',
          body: 'payload-components/source',
          kind: 'code',
        },
        {
          id: 'test',
          title: 'Class check',
          body: 'One twin element must keep each source class group.',
          kind: 'code',
        },
        {
          id: 'twin',
          title: 'Site demo twin',
          body: 'src/components/site/demos',
          kind: 'code',
        },
      ],
      [
        {
          id: 'consumer',
          title: 'Consumer runtime',
          body: 'Payload types + real CMSLink',
        },
        {
          id: 'preview',
          title: 'Preview route',
          body: 'Static, aria-hidden examples without interactive controls or headings',
        },
      ],
    ],
    edges: [
      { from: 'source', to: 'consumer' },
      { from: 'twin', to: 'preview' },
      { from: 'source', to: 'test' },
      { from: 'twin', to: 'test' },
    ],
  },
  {
    path: '/blog/visual-regression-component-registry/figure-01-regression-pipeline.svg',
    title: 'How to review a visual change',
    description:
      'A new local platform can skip comparisons until its first baseline. Linux CI requires baselines for every demo.',
    evidenceLines: 12,
    rows: [
      [
        {
          id: 'route',
          title: 'Preview route',
          body: '/components/preview/<slug>',
          kind: 'code',
        },
        {
          id: 'capture',
          title: 'Playwright capture',
          body: '1280×800 · fonts ready\nreduced motion · full page',
        },
      ],
      [
        {
          id: 'bootstrap',
          title: 'No baselines yet',
          body: 'Run the visual-baselines workflow on Linux.',
        },
        {
          id: 'coverage',
          title: 'Check coverage',
          body: 'Every demo needs a baseline for this platform.',
        },
        {
          id: 'compare',
          title: 'Compare pixels',
          body: 'Disable animations.\nAllow a 1% difference.',
          kind: 'code',
        },
      ],
      [
        {
          id: 'decision',
          title: 'Review the diff',
          body: 'Fix the regression or approve the new baseline.',
        },
      ],
    ],
    edges: [
      { from: 'route', to: 'capture' },
      { from: 'capture', to: 'bootstrap' },
      { from: 'bootstrap', to: 'coverage' },
      { from: 'capture', to: 'coverage' },
      { from: 'coverage', to: 'compare' },
      { from: 'compare', to: 'decision' },
    ],
  },
  {
    path: '/blog/contribute-payload-component/figure-01-contribution-workflow.svg',
    title: 'Seven parts of a component contribution',
    description:
      'The canonical template workflow joins source, manifest, registry, demo twin, catalog and ledgers, docs, and tests.',
    evidenceLines: 5,
    rows: [
      [
        {
          id: 'source',
          title: '1 · Source',
          body: 'Write the fields, config and renderer.',
        },
        {
          id: 'manifest',
          title: '2 · Manifest',
          body: 'Declare files, patches and dependencies.',
        },
        {
          id: 'registry',
          title: '3 · Registry',
          body: 'Set paths, targets and public dependencies.',
        },
        {
          id: 'demo',
          title: '4 · Demo twin',
          body: 'Build a static preview with sample content.',
        },
      ],
      [
        {
          id: 'catalog',
          title: '5 · Catalog + ledgers',
          body: 'Update the component lists and counts.',
        },
        {
          id: 'docs',
          title: '6 · Docs',
          body: 'Add the page and list it in the sidebar.',
        },
        {
          id: 'tests',
          title: '7 · Tests',
          body: 'Test the demo, registry and install state.',
        },
      ],
    ],
    edges: [
      { from: 'source', to: 'manifest' },
      { from: 'manifest', to: 'registry' },
      { from: 'registry', to: 'demo' },
      { from: 'demo', to: 'catalog' },
      { from: 'catalog', to: 'docs' },
      { from: 'docs', to: 'tests' },
    ],
  },
  {
    path: '/blog/reproducible-shadcn-registry/figure-01-deterministic-build.svg',
    title: 'What registry:check compares',
    description:
      'The reproducibility helper creates one fresh shadcn build, then checks index JSON, item metadata, and exact embedded file content.',
    evidenceLines: 3,
    rows: [
      [
        {
          id: 'inputs',
          title: 'Canonical inputs',
          body: 'registry.json + component source',
          kind: 'code',
        },
        {
          id: 'build',
          title: 'One temporary build',
          body: 'mkdtemp + shadcn build',
          kind: 'code',
        },
      ],
      [
        {
          id: 'index',
          title: 'Index agreement',
          body: 'Parsed registry.json equals source',
        },
        {
          id: 'metadata',
          title: 'Item agreement',
          body: 'Generated metadata equals registry entry',
        },
        {
          id: 'content',
          title: 'Content agreement',
          body: 'Exact embedded content matches source text',
        },
      ],
      [
        {
          id: 'pass',
          title: 'registry:check passes',
          body: 'Temporary output is removed',
          kind: 'code',
        },
        {
          id: 'schema',
          title: 'Separate schema gate',
          body: 'registry:validate runs beside this check',
          kind: 'code',
        },
      ],
    ],
    edges: [
      { from: 'inputs', to: 'build' },
      { from: 'build', to: 'index' },
      { from: 'build', to: 'metadata' },
      { from: 'build', to: 'content' },
      { from: 'index', to: 'pass' },
      { from: 'metadata', to: 'pass' },
      { from: 'content', to: 'pass' },
    ],
  },
  {
    path: '/blog/open-source-provenance/figure-01-provenance-chain.svg',
    title: 'How a component keeps its attribution',
    description:
      'Pinned upstream source, license review, adaptation notes, attribution surfaces, and shipped source comments preserve context.',
    evidenceLines: 10,
    rows: [
      [
        {
          id: 'upstream',
          title: 'Upstream source',
          body: 'Record the repository, item and commit.',
        },
        {
          id: 'license',
          title: 'License review',
          body: 'Check the license and required notices.',
        },
        {
          id: 'adaptation',
          title: 'Adaptation',
          body: 'Note changes to tokens, fields and layout.',
        },
      ],
      [
        {
          id: 'attribution',
          title: 'Attribution',
          body: 'Credit the source in code, docs and the ledger.',
        },
        {
          id: 'distribution',
          title: 'Distribution',
          body: 'Keep the notice in the files you ship.',
        },
      ],
    ],
  },
  {
    path: '/blog/community-driven-roadmap/figure-01-feedback-loop.svg',
    title: 'From an install report to a release',
    description:
      'The loop preserves a private route for security reports and describes releases as available to install rather than automatically adopted.',
    evidenceLines: 1,
    rows: [
      [
        {
          id: 'install',
          title: 'Real install',
          body: 'Try the block in a project',
        },
        {
          id: 'evidence',
          title: 'Evidence',
          body: 'Command, versions and redacted output',
        },
        {
          id: 'route',
          title: 'Report',
          body: 'Public issue or private advisory',
        },
      ],
      [
        {
          id: 'release',
          title: 'Release',
          body: 'Available to future installs',
        },
        {
          id: 'contribution',
          title: 'Contribution',
          body: 'code · docs · design · fixture · test',
        },
      ],
    ],
    edges: [
      { from: 'install', to: 'evidence' },
      { from: 'evidence', to: 'route' },
      { from: 'route', to: 'contribution' },
      { from: 'contribution', to: 'release' },
      { from: 'release', to: 'install' },
    ],
  },
  {
    path: '/blog/upgrade-payload-3-to-4/figure-01-upgrade-path.svg',
    title: 'Upgrading a website to Payload 4 beta.13',
    description:
      'The website template upgrade from Payload 3.95.0 to 4.0.0-beta.13 starts with a database backup. After the codemod, check access, depth and versions. Migrate existing media before the first build, then test public pages and drafts.',
    evidenceLines: 14,
    rows: [
      [
        {
          id: 'floors',
          title: '1. Prepare a test copy',
          body: 'Back up the database and check Node.js, Next.js, React and TypeScript versions.',
        },
        {
          id: 'codemod',
          title: '2. Preview the codemod',
          body: 'Review the --dry output, apply the changes and upgrade Next.js separately.',
        },
      ],
      [
        {
          id: 'access',
          title: '3. Review queries',
          body: 'Check overrideAccess and depth on Local API reads.',
        },
        {
          id: 'defaults',
          title: '4. Protect history',
          body: 'Restrict readVersions.\nReview authorship.',
        },
        {
          id: 'media',
          title: '5. Migrate media',
          body: 'Run the adapter’s\nsizes-to-variants\nmigration first.',
        },
      ],
      [
        {
          id: 'migrate',
          title: '6. Apply schema changes',
          body: 'Review and run any remaining SQL migrations. Build against the test copy.',
        },
        {
          id: 'verify',
          title: '7. Test the site',
          body: 'Compare signed-out and editor access. Check old uploads and new variants.',
        },
      ],
    ],
    edges: [
      { from: 'floors', to: 'codemod' },
      { from: 'codemod', to: 'access' },
      { from: 'access', to: 'defaults' },
      { from: 'defaults', to: 'media' },
      { from: 'media', to: 'migrate' },
      { from: 'migrate', to: 'verify' },
    ],
  },
] as const

const catalogDiagramBindings = () =>
  blogVisualCatalog.flatMap((entry) =>
    entry.figures
      .filter(
        (
          figure,
        ): figure is typeof figure & {
          mode: Exclude<FigureMode, 'see'>
        } => figure.path.endsWith('.svg') && figure.mode !== 'see',
      )
      .map((figure) => ({ entry, figure })),
  )

export const hydrateDiagramDefinitions = async (
  definitions: readonly DiagramDefinition[] = diagramDefinitions,
  {
    requireCompleteCatalog = definitions.length === diagramDefinitions.length,
  }: { requireCompleteCatalog?: boolean } = {},
): Promise<readonly HydratedDiagram[]> => {
  const bindings = catalogDiagramBindings()
  const expectedPaths = bindings.map(({ figure }) => figure.path)
  const definitionPaths = definitions.map((definition) => definition.path)

  if (requireCompleteCatalog && JSON.stringify(definitionPaths) !== JSON.stringify(expectedPaths)) {
    throw new Error(
      'Diagram definitions must match the ordered SVG paths in the blog visual catalog exactly.',
    )
  }

  const bindingsByPath = new Map(bindings.map((binding) => [binding.figure.path, binding] as const))

  return await Promise.all(
    definitions.map(async (definition) => {
      const binding = bindingsByPath.get(definition.path)
      if (!binding) {
        throw new Error(
          `Diagram definition is not bound to an SVG figure in the blog visual catalog: ${definition.path}`,
        )
      }
      const evidenceRole = definition.evidenceRole ?? 'primary'
      const resolved = await resolveArtifact(binding.entry[evidenceRole])
      const evidenceExcerpt = definition.evidenceLines
        ? resolved.evidence.split(/\r?\n/).slice(0, definition.evidenceLines).join('\n')
        : undefined

      return {
        ...definition,
        evidenceExcerpt,
        mode: binding.figure.mode,
        order: binding.entry.order,
        prompt: binding.entry.prompt,
        provenance: resolved.provenance,
        series: binding.entry.series,
        slug: binding.entry.slug,
      }
    }),
  )
}
