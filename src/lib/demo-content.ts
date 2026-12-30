/**
 * Sample content for the landing-page demo twins.
 *
 * Types hand-mirror the component field contracts in
 * payload-components/source/blocks/{HeroBasic,FeatureGridBasic}/config.ts —
 * if a component config changes its fields, update the matching type here.
 *
 * Deliberately NOT in site.ts: the e2e specs and the OG image import
 * site.ts, and this fictional specimen copy ("Acme") must never leak
 * into assertions or metadata. The fictional product matches the
 * `./acme-site` repo the terminal replay installs into.
 */

export type DemoLinkData = {
  appearance: 'default' | 'outline'
  label: string
}

export type HeroBasicDemoContent = {
  description: string
  eyebrow?: string
  links: { link: DemoLinkData }[]
  proofItems: { label: string }[]
  title: string
}

export type HeroVideoDemoContent = HeroBasicDemoContent

export type HeroSplitDemoContent = Omit<HeroBasicDemoContent, 'proofItems'> & {
  highlights: { label: string }[]
  imagePosition?: 'left' | 'right'
}

export type HeroProductTiltDemoContent = HeroBasicDemoContent & {
  imageCaption?: string
}

/* Motion-first showpiece heroes. Both animate in their installed source (via
   the `motion` package) and in their twins; content stays static data. */
export type HeroAuroraDemoContent = HeroBasicDemoContent & {
  imageCaption?: string
  metrics: { label: string; value: string }[]
}

export type HeroKineticDemoContent = HeroBasicDemoContent & {
  imageCaption?: string
  marqueeItems: { label: string }[]
}

/* The whole Feature family (grid-basic, split, bento, steps) renders from one
   demo-content shape: the shared featureFields header plus title+description
   items and optional CTA links. */
export type FeatureSectionDemoContent = {
  description?: string
  eyebrow?: string
  items: { description: string; title: string }[]
  links: { link: DemoLinkData }[]
  title: string
}

export type FeatureGridBasicDemoContent = FeatureSectionDemoContent

export type FeatureDemoIconName =
  'chart' | 'database' | 'fingerprint' | 'id-card' | 'shield' | 'zap'

export type FeatureAccordionDemoContent = Omit<FeatureSectionDemoContent, 'items'> & {
  items: {
    description: string
    hasImage: boolean
    icon?: FeatureDemoIconName
    title: string
  }[]
}

export type FeatureCardsMediaDemoContent = Omit<FeatureSectionDemoContent, 'items'> & {
  items: {
    description: string
    icon?: FeatureDemoIconName
    title: string
  }[]
}

export type FeatureIconGridDemoContent = Omit<FeatureSectionDemoContent, 'items'> & {
  items: {
    description: string
    icon: FeatureDemoIconName
    title: string
  }[]
}

export type EmbedBasicDemoContent = {
  allowFullscreen?: boolean
  aspectRatio: '16:9' | '4:3' | '1:1' | '21:9'
  caption?: string
  title: string
  url: string
}

/* `logoLabel` mirrors the block's text-wordmark fallback for the customer logo
   upload: the twin has no Media to render, so the label is the only logo the
   preview can show. Omit it for an unbadged quote. */
export type StatsProofDemoContent = {
  author: string
  body?: string
  description: string
  eyebrow?: string
  logoLabel?: string
  metrics: { label: string; value: string }[]
  quote: string
  role?: string
  title: string
}

/* The form-free contact variant: the shared heading plus the channel grid and
   an optional response-time note. Channel hrefs are resolved by the block at
   render time, so the twin only needs the display strings. */
export type ContactChannelsDemoContent = {
  channels: { description?: string; label: string; value: string }[]
  description?: string
  eyebrow?: string
  footnote?: string
  title: string
}

export type ContactRoutingFormDemoContent = {
  channels: {
    description?: string
    label: string
    type?: 'email' | 'phone' | 'text' | 'url'
    value: string
  }[]
  description?: string
  eyebrow?: string
  formConfigured: boolean
  formDescription?: string
  formLabels: string[]
  formTitle: string
  submitLabel: string
  title: string
}

/* The whole Logo Cloud family (grid, hover, marquee, inline, inline-wrap)
   renders from one demo-content shape: the shared heading, and for the hover
   variant an optional CTA link. The logos themselves are presentational and
   backend-free, so the twins pull invented monochrome marks from
   `@/components/site/demos/DemoLogos` rather than carrying logo data here. */
export type LogoCloudDemoContent = {
  heading: string
  logos?: { name: string }[]
  links?: { link: DemoLinkData }[]
}

/* The whole Call To Action family (centered, boxed, signup) renders from one
   demo-content shape: the shared title+description, optional CTA links for the
   centered/boxed variants, and the email-form labels for the signup variant. */
export type CtaDemoContent = {
  action?: string
  title: string
  assurance?: string
  description?: string
  emailPlaceholder?: string
  links?: { link: DemoLinkData }[]
  submitLabel?: string
}

export type CollectionQueryDemoPost = {
  categories: string[]
  description: string
  publishedAt: string
  title: string
}

/* A committed fixture rather than a live Payload query: catalog previews stay
   deterministic while the installed server component exercises the real DB. */
export const collectionQueryDemoPosts: CollectionQueryDemoPost[] = [
  {
    categories: ['Engineering'],
    description: 'A practical guide to keeping Payload block registration and rendering in sync.',
    publishedAt: 'Aug 28, 2026',
    title: 'The wiring after the copy',
  },
  {
    categories: ['Design systems'],
    description: 'How shared primitives keep editorial cards consistent across every query layout.',
    publishedAt: 'Aug 19, 2026',
    title: 'Build the card once',
  },
  {
    categories: ['Payload CMS'],
    description:
      'Model category filters and manual curation without creating two competing blocks.',
    publishedAt: 'Aug 7, 2026',
    title: 'One query block, two workflows',
  },
]

export const heroBasicDemoContent: HeroBasicDemoContent = {
  description:
    'Acme gives product teams hosted dashboards, usage reports, and alerting on one platform — wired to your data in an afternoon.',
  eyebrow: 'Acme Cloud · New',
  links: [
    { link: { appearance: 'default', label: 'Start free trial' } },
    { link: { appearance: 'outline', label: 'Talk to sales' } },
  ],
  proofItems: [
    { label: 'SOC 2 Type II' },
    { label: '99.99% uptime' },
    { label: 'No credit card required' },
  ],
  title: 'Ship customer dashboards in days, not quarters.',
}

export const heroVideoDemoContent: HeroVideoDemoContent = {
  description:
    'Turn live product data into dashboards, reports, and alerts your customers can act on immediately.',
  eyebrow: 'Acme Cloud · Live',
  links: [
    { link: { appearance: 'default', label: 'Start free trial' } },
    { link: { appearance: 'outline', label: 'Watch the demo' } },
  ],
  proofItems: [
    { label: 'Live in one afternoon' },
    { label: 'SOC 2 Type II' },
    { label: 'No credit card' },
  ],
  title: 'See every customer signal as it happens.',
}

export const heroSplitDemoContent: HeroSplitDemoContent = {
  description:
    'Model the data once, then hand your team a workspace that reads clearly on the first look and holds up under a thousand rows.',
  eyebrow: 'Acme Cloud · Platform',
  highlights: [
    { label: 'Typed end to end, from field to render' },
    { label: 'Flip the visual per block, no second component' },
    { label: 'Reviewable diff on every install' },
  ],
  links: [
    { link: { appearance: 'default', label: 'Start free trial' } },
    { link: { appearance: 'outline', label: 'Take the tour' } },
  ],
  imagePosition: 'right',
  title: 'Ship the dashboard your customers keep open all day.',
}

export const heroProductTiltDemoContent: HeroProductTiltDemoContent = {
  description:
    'Launch polished dashboards and reports without rebuilding analytics infrastructure for every account.',
  eyebrow: 'Acme Analytics',
  imageCaption: 'A single workspace for dashboards, reports, and alerts.',
  links: [
    { link: { appearance: 'default', label: 'Start building' } },
    { link: { appearance: 'outline', label: 'View the product' } },
  ],
  proofItems: [
    { label: 'Deploy in days' },
    { label: 'Fully white-label' },
    { label: 'Built for scale' },
  ],
  title: 'Your product data, ready for every customer.',
}

export const heroAuroraDemoContent: HeroAuroraDemoContent = {
  description:
    'Acme turns raw usage events into live dashboards, reports, and alerts — an aurora of product signal, readable at a glance.',
  eyebrow: 'Acme Cloud · Aurora',
  imageCaption: 'Live metrics, streaming into one workspace.',
  links: [
    { link: { appearance: 'default', label: 'Start free trial' } },
    { link: { appearance: 'outline', label: 'See it live' } },
  ],
  metrics: [
    { label: 'events per day', value: '2.4B' },
    { label: 'median query', value: '86ms' },
    { label: 'uptime', value: '99.99%' },
  ],
  proofItems: [
    { label: 'SOC 2 Type II' },
    { label: 'Deploy in days' },
    { label: 'No credit card' },
  ],
  title: 'Product analytics that feels alive.',
}

export const heroKineticDemoContent: HeroKineticDemoContent = {
  description:
    'Acme Studio is a fictional practice press — big type, moving pictures, and work that holds attention long after launch.',
  eyebrow: 'Acme Studio',
  imageCaption: 'Selected work, in motion.',
  links: [
    { link: { appearance: 'default', label: 'See the work' } },
    { link: { appearance: 'outline', label: 'Start a project' } },
  ],
  marqueeItems: [
    { label: 'Identity' },
    { label: 'Digital product' },
    { label: 'Editorial' },
    { label: 'Motion' },
    { label: 'Film' },
  ],
  proofItems: [{ label: 'Independent since 2017' }, { label: '31 brands shipped' }],
  title: 'Work that moves. Brands that hold.',
}

export const featureGridBasicDemoContent: FeatureGridBasicDemoContent = {
  description: 'Three surfaces cover the reporting work that used to take a sprint.',
  eyebrow: 'Platform',
  items: [
    {
      description: 'Composable charts on live data, embedded in your product with one snippet.',
      title: 'Hosted dashboards',
    },
    {
      description: 'Weekly digests rendered to PDF and delivered to every customer workspace.',
      title: 'Scheduled reports',
    },
    {
      description: 'Threshold alerts that page the right owner before customers notice.',
      title: 'Usage alerts',
    },
  ],
  links: [{ link: { appearance: 'outline', label: 'Explore the platform' } }],
  title: 'Everything a data team ships weekly.',
}

export const featureAccordionDemoContent: FeatureAccordionDemoContent = {
  description: 'Move from a product question to the supporting data without losing context.',
  eyebrow: 'Platform',
  items: [
    {
      description:
        'Give every customer a current view of the metrics that matter to their workspace.',
      hasImage: true,
      icon: 'chart',
      title: 'Live dashboards',
    },
    {
      description: 'Query governed warehouse data without copying it into another analytics silo.',
      hasImage: false,
      icon: 'database',
      title: 'Warehouse sync',
    },
    {
      description: 'Keep every embedded surface isolated to the customer and role viewing it.',
      hasImage: false,
      icon: 'shield',
      title: 'Scoped access',
    },
  ],
  links: [{ link: { appearance: 'default', label: 'Explore the platform' } }],
  title: 'Explore every signal from one workspace.',
}

export const featureCardsMediaDemoContent: FeatureCardsMediaDemoContent = {
  description: 'Pair each core capability with the product surface that makes it tangible.',
  eyebrow: 'Customer experience',
  items: [
    {
      description:
        "Compose every workspace from governed metrics while matching your product's visual language.",
      icon: 'chart',
      title: 'Dashboards customers recognize',
    },
    {
      description:
        'Route threshold changes to the right owner with the account and metric context intact.',
      icon: 'zap',
      title: 'Alerts teams can trust',
    },
  ],
  links: [{ link: { appearance: 'outline', label: 'See every workflow' } }],
  title: 'Give every workflow the visual context it deserves.',
}

export const featureIconGridDemoContent: FeatureIconGridDemoContent = {
  description:
    'One governed platform covers the data, access, and delivery layers behind every embedded surface.',
  eyebrow: 'Infrastructure',
  items: [
    {
      description: 'Query current product and warehouse data without another copy.',
      icon: 'chart',
      title: 'Live metrics',
    },
    {
      description: 'Keep metric definitions consistent across every customer workspace.',
      icon: 'database',
      title: 'Governed storage',
    },
    {
      description: 'Carry account and user identity into every embedded view.',
      icon: 'fingerprint',
      title: 'Identity context',
    },
    {
      description: "Translate your application's roles into precise analytics access.",
      icon: 'id-card',
      title: 'Role mapping',
    },
    {
      description: 'Scope every query and asset to the workspace viewing it.',
      icon: 'shield',
      title: 'Tenant isolation',
    },
    {
      description: 'Ship updates across dashboards, reports, and alerts together.',
      icon: 'zap',
      title: 'Instant delivery',
    },
  ],
  links: [{ link: { appearance: 'outline', label: 'Explore the infrastructure' } }],
  title: 'Every foundation your customer experience needs.',
}

export const featureSplitDemoContent: FeatureSectionDemoContent = {
  description:
    'Pair the story on the left with the proof on the right — side by side on desktop, stacked on mobile.',
  eyebrow: 'Built for teams',
  items: [
    {
      description: 'Scope access by workspace so the right people edit the right surfaces.',
      title: 'Roles and permissions',
    },
    {
      description: 'Every publish is versioned and reversible, with a record of who changed what.',
      title: 'Audit trail',
    },
    {
      description: 'Bring your own identity provider and onboard the whole team in minutes.',
      title: 'Single sign-on',
    },
  ],
  links: [{ link: { appearance: 'default', label: 'See how it works' } }],
  title: 'Everything your team needs to ship with confidence.',
}

export const featureBentoDemoContent: FeatureSectionDemoContent = {
  description:
    'Lead with the headline capability, then let the supporting cells fill in around it.',
  eyebrow: 'Platform',
  items: [
    {
      description:
        'Composable charts on live data, embedded in your product with one snippet — the workspace your customers open every day.',
      title: 'Hosted dashboards',
    },
    {
      description: 'Weekly digests rendered to PDF and delivered to every customer workspace.',
      title: 'Scheduled reports',
    },
    {
      description: 'Threshold alerts that page the right owner before customers notice.',
      title: 'Usage alerts',
    },
    {
      description: 'Every change is versioned, attributed, and reversible.',
      title: 'Audit log',
    },
  ],
  links: [{ link: { appearance: 'outline', label: 'Explore the platform' } }],
  title: 'One platform, every surface.',
}

export const featureStepsDemoContent: FeatureSectionDemoContent = {
  description:
    'Number the path from install to launch so prospects see the whole journey at a glance.',
  eyebrow: 'Onboarding',
  items: [
    {
      description:
        'Point the SDK at your warehouse or stream events directly — no migration required.',
      title: 'Connect your data',
    },
    {
      description: 'Drag charts onto a canvas and bind them to the metrics that matter.',
      title: 'Compose a view',
    },
    {
      description:
        'Embed the finished workspace with one snippet and roll it out to every account.',
      title: 'Ship to customers',
    },
  ],
  links: [{ link: { appearance: 'default', label: 'Start onboarding' } }],
  title: 'Live in three steps.',
}

export const embedBasicDemoContent: EmbedBasicDemoContent = {
  allowFullscreen: true,
  aspectRatio: '16:9',
  caption: 'Acme product tour — two minutes from sign-up to first dashboard.',
  title: 'Acme product tour',
  url: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
}

export const statsProofDemoContent: StatsProofDemoContent = {
  author: 'Maya Chen',
  body: 'Teams launch faster, customers answer questions without support tickets, and every workspace stays governed.',
  description:
    'Acme turns analytics delivery into a repeatable product capability instead of a queue of custom requests.',
  eyebrow: 'Measured impact',
  logoLabel: 'NORTHWIND',
  metrics: [
    { label: 'faster analytics launches', value: '56%' },
    { label: 'customer workspaces served', value: '+1,200' },
    { label: 'governed monthly queries', value: '22M' },
    { label: 'platform availability', value: '99.99%' },
  ],
  quote:
    'Acme let us replace a quarter of bespoke reporting work with one product surface our customers actually prefer.',
  role: 'VP Product, Northwind',
  title: 'A platform customers adopt and teams can prove.',
}

/* Shared by the bare stats bands (stats-grid, stats-card, stats-inline). stats-proof
   keeps its own richer type because it also carries the customer quote. */
export type StatsBandDemoContent = {
  description?: string
  eyebrow?: string
  metrics: { label: string; value: string }[]
  title: string
}

export const statsGridDemoContent: StatsBandDemoContent = {
  description:
    'Every workspace reports the same governed metrics, so the numbers on this page are the numbers in the product.',
  eyebrow: 'By the numbers',
  metrics: [
    { label: 'Integrations', value: '90+' },
    { label: 'Productivity boost', value: '56%' },
    { label: 'Customer support', value: '24/7' },
    { label: 'Active users', value: '10k+' },
  ],
  title: 'Growth teams can measure.',
}

export const statsCardDemoContent: StatsBandDemoContent = {
  eyebrow: 'Adoption',
  metrics: [
    { label: 'Stars on GitHub', value: '+1,200' },
    { label: 'Conversion rate', value: '56%' },
    { label: 'Powered apps', value: '+500' },
  ],
  title: 'Trusted where the numbers matter.',
}

export const statsInlineDemoContent: StatsBandDemoContent = {
  description:
    'The platform delivers measurable results that help businesses scale faster and work smarter.',
  eyebrow: 'Reliability',
  metrics: [
    { label: 'uptime guarantee.', value: '99.9%' },
    { label: 'API requests processed daily.', value: '10M+' },
    { label: 'enterprise customers.', value: '500+' },
  ],
  title: 'Trusted by teams worldwide.',
}

/* Shared by every footer variant. Links carry only their label — the twins render
   them as plain <div>s, so no href is needed. */
export type FooterDemoContent = {
  brandLabel: string
  copyright: string
  groups?: { links: { label: string }[]; name: string }[]
  legalLinks?: { label: string }[]
  links?: { label: string }[]
  tagline?: string
}

export const footerColumnsDemoContent: FooterDemoContent = {
  brandLabel: 'Acme',
  copyright: '© Acme 2026 — Present',
  groups: [
    {
      links: [
        { label: 'Security' },
        { label: 'Customization' },
        { label: 'Enterprise' },
        { label: 'Changelog' },
      ],
      name: 'Product',
    },
    {
      links: [{ label: 'About' }, { label: 'Customers' }, { label: 'Careers' }, { label: 'Blog' }],
      name: 'Company',
    },
    {
      links: [
        { label: 'Licence' },
        { label: 'Privacy policy' },
        { label: 'Terms of service' },
        { label: 'Cookie policy' },
      ],
      name: 'Legal',
    },
  ],
  tagline: 'The analytics workspace product teams open every day.',
}

export const footerSimpleDemoContent: FooterDemoContent = {
  brandLabel: 'Acme',
  copyright: '© Acme 2026 — All rights reserved',
  links: [
    { label: 'Features' },
    { label: 'Solution' },
    { label: 'Customers' },
    { label: 'Pricing' },
    { label: 'Help' },
    { label: 'About' },
  ],
}

export const footerCenteredDemoContent: FooterDemoContent = {
  brandLabel: 'Acme',
  copyright: '© Acme 2026',
  legalLinks: [{ label: 'Privacy policy' }, { label: 'Terms of service' }, { label: 'Cookies' }],
  links: [
    { label: 'Features' },
    { label: 'Pricing' },
    { label: 'About' },
    { label: 'Blog' },
    { label: 'Contact' },
  ],
  tagline: 'One governed metric layer for every team in the company.',
}

export const contactChannelsDemoContent: ContactChannelsDemoContent = {
  channels: [
    {
      description: 'Implementation questions and existing workspaces.',
      label: 'Product and support',
      value: 'hello@example.com',
    },
    {
      description: 'Pricing, procurement, and security review.',
      label: 'Sales',
      value: 'sales@example.com',
    },
    { description: 'Weekdays, 9am to 6pm Eastern.', label: 'Phone', value: '+1 555 0100' },
    {
      description: 'Live incident history and uptime.',
      label: 'Status page',
      value: 'status.example.com',
    },
    {
      description: 'Guides, API reference, and changelog.',
      label: 'Documentation',
      value: '/docs',
    },
    {
      description: 'Coordinated vulnerability disclosure.',
      label: 'Security',
      value: 'security@example.com',
    },
  ],
  description:
    'Every channel below is monitored by the team named on it — nothing routes through a shared triage inbox.',
  eyebrow: 'Contact',
  footnote: 'We answer support email within one business day.',
  title: 'Reach the team that owns the answer.',
}

export const contactRoutingFormDemoContent: ContactRoutingFormDemoContent = {
  channels: [
    {
      description: 'For implementation questions and existing workspaces.',
      label: 'Product and support',
      value: 'hello@example.com',
    },
    {
      description: 'Weekdays, 9:00–17:00 Pacific.',
      label: 'Talk to sales',
      value: '+1 (555) 010-1000',
    },
  ],
  description: 'Choose the channel that fits or send the context the team needs to respond.',
  eyebrow: 'Contact Acme',
  formConfigured: true,
  formDescription: 'Share the product, timeline, and customer experience you want to launch.',
  formLabels: ['Name', 'Email', 'Organization', 'Phone', 'Message'],
  formTitle: 'Tell us what you are building',
  submitLabel: 'Send inquiry',
  title: 'Route every question to the right team.',
}

export const logoCloudGridDemoContent: LogoCloudDemoContent = {
  heading: 'Trusted by teams shipping on Payload.',
}

export const logoCloudHoverDemoContent: LogoCloudDemoContent = {
  heading: 'Powering the best product teams.',
  links: [{ link: { appearance: 'default', label: 'Meet our customers' } }],
}

export const logoCloudMarqueeDemoContent: LogoCloudDemoContent = {
  heading: 'Powering the best teams',
}

export const logoCloudInlineDemoContent: LogoCloudDemoContent = {
  heading: 'Trusted by teams at:',
}

export const logoCloudInlineWrapDemoContent: LogoCloudDemoContent = {
  heading: 'Trusted by teams at:',
}

export type ContentIconKey = 'zap' | 'cpu' | 'lock' | 'sparkles' | 'gauge' | 'shield'

export type ContentFeatureDemo = {
  description: string
  icon?: ContentIconKey
  title: string
}

/* The whole Content family (columns, image-lead, feature-media, feature-split,
   showcase, quote, community) renders from one demo-content shape: the shared
   eyebrow/title/paragraphs plus the optional media, features, CTA, quote, or
   avatars a given variant uses. Media uploads are backend-free on the
   landing/docs previews, so the twins render presentational placeholders.

   `logoLabel` (content-quote only) mirrors the block's text-wordmark fallback
   for the logo upload under the citation — the twin has no Media to render, so
   the label is the only logo the preview can show. Omit it for a bare quote. */
export type ContentSectionDemoContent = {
  avatars?: { name: string }[]
  citation?: string
  eyebrow?: string
  features?: ContentFeatureDemo[]
  links?: { link: DemoLinkData }[]
  logoLabel?: string
  paragraphs: { text: string }[]
  quote?: string
  rows?: { description: string; title: string }[]
  stats?: { label: string; value: string }[]
  title: string
}

/* The serif "list" content variants (content-list, content-list-columns,
   content-list-icons) render from a labeled-term list rather than paragraphs,
   so they carry their own demo-content shape. */
export type ContentListDemoContent = {
  description?: string
  eyebrow?: string
  items: { description: string; icon?: ContentIconKey; term: string }[]
  title: string
}

export const contentColumnsDemoContent: ContentSectionDemoContent = {
  eyebrow: 'Why teams switch',
  paragraphs: [
    {
      text: 'Acme is more than just the dashboard. It supports an entire ecosystem — from the products you ship to the APIs and platforms helping your team move faster.',
    },
    {
      text: 'Pair the headline on the left with the detail on the right: a layout that reads top-to-bottom on mobile and side-by-side on desktop.',
    },
  ],
  links: [{ link: { appearance: 'default', label: 'Learn more' } }],
  title: 'The Acme ecosystem brings together your products and platforms.',
}

export const contentImageLeadDemoContent: ContentSectionDemoContent = {
  eyebrow: 'Built in the open',
  paragraphs: [
    {
      text: 'Acme is more than just the dashboard. It supports an entire ecosystem — from the products you ship to the APIs and platforms helping your team move faster.',
    },
  ],
  links: [{ link: { appearance: 'default', label: 'Learn more' } }],
  title: 'The Acme ecosystem brings together your products and platforms.',
}

export const contentFeatureMediaDemoContent: ContentSectionDemoContent = {
  eyebrow: 'Under the hood',
  features: [
    {
      description: 'Server-rendered sections keep pages quick for developers and editors alike.',
      icon: 'zap',
      title: 'Fast',
    },
    {
      description: 'A real content model behind every section, not a wall of hardcoded markup.',
      icon: 'cpu',
      title: 'Powerful',
    },
  ],
  paragraphs: [
    {
      text: 'Acme is more than just the dashboard. It supports an entire ecosystem helping your team move faster.',
    },
  ],
  title: 'The Acme ecosystem brings together your models.',
}

export const contentFeatureSplitDemoContent: ContentSectionDemoContent = {
  eyebrow: 'Built to scale',
  features: [
    {
      description: 'Access control and versioning are part of the platform, not bolted on.',
      icon: 'lock',
      title: 'Secure',
    },
    {
      description: 'Polished, accessible markup that matches the rest of your site.',
      icon: 'sparkles',
      title: 'Refined',
    },
  ],
  paragraphs: [
    {
      text: 'Acme is more than just the dashboard. It supports an entire ecosystem helping your team move faster.',
    },
  ],
  title: 'The Acme ecosystem brings together your models.',
}

export const contentShowcaseDemoContent: ContentSectionDemoContent = {
  eyebrow: 'The platform',
  features: [
    { description: 'Server-rendered sections keep pages quick.', icon: 'zap', title: 'Fast' },
    { description: 'A real content model behind every section.', icon: 'cpu', title: 'Powerful' },
    { description: 'Access control and versioning built in.', icon: 'lock', title: 'Secure' },
    { description: 'Polished, accessible markup throughout.', icon: 'sparkles', title: 'Refined' },
  ],
  paragraphs: [
    {
      text: 'Acme is more than just the dashboard. It supports an entire ecosystem helping your team move faster.',
    },
  ],
  title: 'The Acme ecosystem brings together your products and platforms.',
}

export const contentQuoteDemoContent: ContentSectionDemoContent = {
  citation: 'Jordan Rivera, CTO',
  eyebrow: 'In their words',
  logoLabel: 'NORTHWIND',
  paragraphs: [
    {
      text: 'Acme is more than just the dashboard. It supports an entire ecosystem helping your team move faster.',
    },
  ],
  quote:
    'Using Acme has been like unlocking a design superpower — the perfect fusion of simplicity and versatility.',
  title: 'The Acme ecosystem brings together your models.',
}

export const contentCommunityDemoContent: ContentSectionDemoContent = {
  avatars: [
    { name: 'Ada Lovelace' },
    { name: 'Alan Turing' },
    { name: 'Grace Hopper' },
    { name: 'Linus Torvalds' },
    { name: 'Margaret Hamilton' },
    { name: 'Dennis Ritchie' },
    { name: 'Katherine Johnson' },
    { name: 'Tim Berners-Lee' },
  ],
  eyebrow: 'Open source',
  paragraphs: [
    {
      text: 'Acme grows from real installs and pull requests. Every block ships with its full contract: source, manifest, docs, and installer coverage.',
    },
  ],
  title: 'Built by the community, for the community.',
}

export const contentSplitRowsDemoContent: ContentSectionDemoContent = {
  eyebrow: 'Smart editor',
  paragraphs: [
    {
      text: 'Efficient content creation is our mission. Edit text, generate snippets, format documents, and integrate with your existing workflow.',
    },
  ],
  rows: [
    {
      description:
        'We put together your schedule automatically and work the highest-priority items first.',
      title: 'Marketing campaigns',
    },
    {
      description:
        'Ask the chat to create or update your events, or have it prepare today’s agenda.',
      title: 'AI meeting scheduler',
    },
  ],
  title: 'Ask Acme to edit anything.',
}

export const contentRowsDemoContent: ContentSectionDemoContent = {
  eyebrow: 'Smart editor',
  paragraphs: [
    {
      text: 'Efficient content creation is our mission. Edit text, generate snippets, format documents, and integrate with your existing workflow.',
    },
  ],
  rows: [
    {
      description:
        'We put together your schedule automatically and work the highest-priority items first.',
      title: 'Marketing campaigns',
    },
    {
      description:
        'Ask the chat to create or update your events, or have it prepare today’s agenda.',
      title: 'AI meeting scheduler',
    },
  ],
  title: 'Ask Acme to edit anything.',
}

export const contentImageFrameDemoContent: ContentSectionDemoContent = {
  eyebrow: 'Built in the open',
  paragraphs: [
    {
      text: 'Our assistant helps you create better content faster — generate ideas, improve your writing, and design layouts with simple prompts.',
    },
  ],
  title: 'Create content with AI assistance.',
}

export const contentStatsDemoContent: ContentSectionDemoContent = {
  eyebrow: 'The platform',
  features: [
    {
      description: 'Spark creativity with AI-powered content suggestions and inspiration.',
      icon: 'sparkles',
      title: 'Generate ideas',
    },
    {
      description: 'Enhance your text with smart editing suggestions and style refinements.',
      icon: 'zap',
      title: 'Improve writing',
    },
    {
      description: 'Create visually appealing layouts that capture your audience’s attention.',
      icon: 'gauge',
      title: 'Design layouts',
    },
  ],
  paragraphs: [
    {
      text: 'Our assistant helps you create better content faster with simple prompts.',
    },
  ],
  stats: [
    { label: 'Integrations', value: '90+' },
    { label: 'Productivity boost', value: '56%' },
    { label: 'Customer support', value: '24/7' },
    { label: 'Active users', value: '10k+' },
  ],
  title: 'Create content with AI assistance.',
}

export const contentListDemoContent: ContentListDemoContent = {
  eyebrow: 'What you get',
  items: [
    {
      description: 'Spark creativity with AI-powered content suggestions and inspiration.',
      term: 'Generate ideas',
    },
    {
      description: 'Enhance your text with smart editing suggestions and style refinements.',
      term: 'Improve writing',
    },
    {
      description: 'Create visually appealing layouts that capture your audience’s attention.',
      term: 'Design layouts',
    },
  ],
  title: 'Create content with AI assistance.',
}

export const contentListColumnsDemoContent: ContentListDemoContent = {
  eyebrow: 'What you get',
  items: [
    {
      description: 'Spark creativity with AI-powered content suggestions and inspiration.',
      term: 'Generate ideas',
    },
    {
      description: 'Enhance your text with smart editing suggestions and style refinements.',
      term: 'Improve writing',
    },
  ],
  title: 'Create content with AI assistance.',
}

export const contentListIconsDemoContent: ContentListDemoContent = {
  description: 'Our assistant helps you create better content faster with simple prompts.',
  eyebrow: 'What you get',
  items: [
    {
      description: 'Spark creativity with AI-powered content suggestions and inspiration.',
      icon: 'sparkles',
      term: 'Generate ideas',
    },
    {
      description: 'Enhance your text with smart editing suggestions and style refinements.',
      icon: 'zap',
      term: 'Improve writing',
    },
    {
      description: 'Create visually appealing layouts that capture your audience’s attention.',
      icon: 'gauge',
      term: 'Design layouts',
    },
  ],
  title: 'Create content with AI assistance.',
}

/* The whole Integration family (grid, cluster, split, connect, orbit, list,
   marquee, testimonial) renders from one demo-content shape: the shared
   heading + optional subtext, an optional generic per-item blurb for the
   card/list variants, an optional CTA link, and an optional testimonial for
   the testimonial variant. The logos themselves are presentational and
   backend-free, so the twins pull invented monochrome marks from
   `@/components/site/demos/DemoLogos` rather than carrying logo data here. */
export type IntegrationDemoContent = {
  heading: string
  itemDescription?: string
  links?: { link: DemoLinkData }[]
  subtext?: string
  testimonial?: { author: string; quote: string; role?: string }
}

export const integrationGridDemoContent: IntegrationDemoContent = {
  heading: 'Connect Acme to the tools you already run.',
  itemDescription:
    'Two-way sync that keeps usage, billing, and events flowing without a line of glue code.',
  subtext: 'Native integrations across analytics, billing, and messaging — wired in an afternoon.',
}

export const integrationClusterDemoContent: IntegrationDemoContent = {
  heading: 'Plug Acme into your stack.',
  links: [{ link: { appearance: 'outline', label: 'Browse integrations' } }],
  subtext: 'A growing catalog of native connections, with your workspace at the center.',
}

export const integrationSplitDemoContent: IntegrationDemoContent = {
  heading: 'One hub for every integration.',
  links: [{ link: { appearance: 'default', label: 'Browse integrations' } }],
  subtext: 'Connect the tools your team lives in and let Acme keep them in sync, automatically.',
}

export const integrationConnectDemoContent: IntegrationDemoContent = {
  heading: 'Everything routes through Acme.',
  subtext: 'Your data flows out to every connected tool and back again, in real time.',
}

export const integrationOrbitDemoContent: IntegrationDemoContent = {
  heading: 'An ecosystem in orbit.',
  subtext: 'Hover to see the integrations that revolve around your Acme workspace.',
}

export const integrationListDemoContent: IntegrationDemoContent = {
  heading: 'Add an integration in one click.',
  itemDescription: 'Connect once and keep usage, billing, and events in sync automatically.',
  subtext: 'Browse the catalog and switch on the connections your team needs.',
}

export const integrationMarqueeDemoContent: IntegrationDemoContent = {
  heading: 'Works with the tools you already use.',
  subtext: 'A growing catalog of native integrations across your whole stack.',
}

export const integrationTestimonialDemoContent: IntegrationDemoContent = {
  heading: 'Integrate with your favorite tools.',
  itemDescription: 'Native two-way sync, no glue code required.',
  subtext: 'Connect seamlessly with the platforms and services that power your workflow.',
  testimonial: {
    author: 'Jordan Lee',
    quote:
      'We had Acme talking to our warehouse, billing, and Slack in a single afternoon — the integrations just worked.',
    role: 'Head of Platform, Northwind',
  },
}

export const callToActionCenteredDemoContent: CtaDemoContent = {
  description:
    'Ship customer-facing dashboards in an afternoon — no infrastructure to manage and nothing to wire by hand.',
  links: [
    { link: { appearance: 'default', label: 'Get started' } },
    { link: { appearance: 'outline', label: 'Book a demo' } },
  ],
  title: 'Start building with Acme today.',
}

export const callToActionBoxedDemoContent: CtaDemoContent = {
  description:
    'A framed, high-emphasis call to action for the end of a landing page — the box draws the eye to the next step.',
  links: [
    { link: { appearance: 'default', label: 'Create an account' } },
    { link: { appearance: 'outline', label: 'Talk to sales' } },
  ],
  title: 'Bring your team to Acme.',
}

export const callToActionSplitDemoContent: CtaDemoContent = {
  assurance: 'Free for 14 days. No card required.',
  description:
    'Start with a workspace today and invite your team when you are ready — no migration project required.',
  links: [
    { link: { appearance: 'default', label: 'Start free' } },
    { link: { appearance: 'outline', label: 'Talk to sales' } },
  ],
  title: 'Ready to move your reporting onto Acme?',
}

export const callToActionSignupDemoContent: CtaDemoContent = {
  action: '/newsletter',
  description:
    'Join the Acme newsletter for product updates, changelog highlights, and the occasional deep dive.',
  emailPlaceholder: 'Your email address',
  submitLabel: 'Subscribe',
  title: 'Stay in the loop.',
}

/* The Team family (roster, grid) renders from one demo-content shape: the shared
   eyebrow/title plus the grouped department roster (team-roster) or the flat
   member grid (team-grid) a given variant uses. Member avatars are backend-free
   on the landing/docs previews, so the twins render presentational placeholders
   rather than real images — only names and roles carry into the preview. */
export type TeamMemberDemo = { bio?: string; name: string; role: string }

export type TeamSectionDemoContent = {
  description?: string
  eyebrow?: string
  groups?: { label: string; members: TeamMemberDemo[] }[]
  members?: TeamMemberDemo[]
  title: string
}

export const teamRosterDemoContent: TeamSectionDemoContent = {
  eyebrow: 'Our team',
  groups: [
    {
      label: 'Leadership',
      members: [
        { name: 'Ada Lovelace', role: 'Co-Founder & CEO' },
        { name: 'Alan Turing', role: 'Co-Founder & CTO' },
        { name: 'Grace Hopper', role: 'Chief Operating Officer' },
        { name: 'Katherine Johnson', role: 'VP of Product' },
      ],
    },
    {
      label: 'Engineering',
      members: [
        { name: 'Linus Torvalds', role: 'Principal Engineer' },
        { name: 'Margaret Hamilton', role: 'Staff Engineer' },
        { name: 'Dennis Ritchie', role: 'Backend Lead' },
        { name: 'Barbara Liskov', role: 'Platform Engineer' },
      ],
    },
  ],
  title: 'The people building Acme.',
}

export const teamGridDemoContent: TeamSectionDemoContent = {
  description: 'A small, senior team shipping the platform that product teams open every day.',
  eyebrow: 'Team',
  members: [
    { name: 'Henry Lee', role: 'UX Engineer' },
    { name: 'Isabella Garcia', role: 'Sales Manager' },
    { name: 'Liam Brown', role: 'Founder & CEO' },
    { name: 'Olivia Miller', role: 'Visual Designer' },
    { name: 'Ava Williams', role: 'Interaction Designer' },
    { name: 'Elijah Jones', role: 'Co-Founder & CTO' },
  ],
  title: 'Our dream team.',
}

export const teamBiosDemoContent: TeamSectionDemoContent = {
  description:
    'A small team with long tenure in analytics infrastructure — the same people you will talk to after you sign.',
  eyebrow: 'Leadership',
  members: [
    {
      bio: 'Previously led the reporting platform at Northwind. Maya sets product direction and still reviews every customer escalation personally.',
      name: 'Maya Chen',
      role: 'Chief Executive Officer',
    },
    {
      bio: 'Built query infrastructure for two data platforms before Acme. Daniel owns reliability, and the on-call rotation he shares with the team.',
      name: 'Daniel Okafor',
      role: 'Chief Technology Officer',
    },
    {
      bio: "Runs onboarding and solution architecture. Priya's team gets most workspaces to first dashboard inside a single afternoon.",
      name: 'Priya Raman',
      role: 'VP Customer Engineering',
    },
    {
      bio: 'Responsible for the editor experience and the design system every Acme surface is built from.',
      name: 'Tom Vasquez',
      role: 'Head of Design',
    },
  ],
  title: 'The people accountable for the platform.',
}

export type FaqIconKey = 'clock' | 'credit-card' | 'truck' | 'globe' | 'package' | 'help-circle'

export type FaqItemDemo = { answer: string; question: string }

/* The plain FAQ variants (faq-accordion, faq-split, faq-card, faq-grid) render
   from one demo-content shape: the shared heading, question/answer items, and
   an optional CTA link (the grid variant passes none). */
export type FaqDemoContent = {
  description?: string
  eyebrow?: string
  items: FaqItemDemo[]
  links: { link: DemoLinkData }[]
  title: string
}

/* faq-icons tags each question with an icon from the faqIcons allowlist. */
export type FaqIconsDemoContent = {
  description?: string
  eyebrow?: string
  items: (FaqItemDemo & { icon?: FaqIconKey })[]
  title: string
}

/* faq-grouped buckets questions under titled, icon-tagged categories. */
export type FaqGroupedDemoContent = {
  description?: string
  eyebrow?: string
  groups: { icon?: FaqIconKey; items: FaqItemDemo[]; title: string }[]
  title: string
}

export const faqAccordionDemoContent: FaqDemoContent = {
  description: 'Short answers to what teams ask before rolling Acme out company-wide.',
  eyebrow: 'Support',
  items: [
    {
      answer:
        'Most teams connect their first data source and ship a dashboard in an afternoon — there is no infrastructure to provision.',
      question: 'How long does setup take?',
    },
    {
      answer:
        'Postgres, BigQuery, Snowflake, and any warehouse that speaks SQL, plus a REST ingestion endpoint for everything else.',
      question: 'Which data sources are supported?',
    },
    {
      answer:
        'Yes — every dashboard ships with a signed embed snippet and row-level access controls.',
      question: 'Can I embed dashboards in my own app?',
    },
    {
      answer:
        'Start on the free tier with no credit card; upgrade once you outgrow the included usage.',
      question: 'Is there a free trial?',
    },
  ],
  links: [{ link: { appearance: 'outline', label: 'Contact support' } }],
  title: 'Frequently asked questions',
}

export const faqSplitDemoContent: FaqDemoContent = {
  description: 'Billing, security, and onboarding — answered before you have to ask.',
  eyebrow: 'FAQs',
  items: [
    {
      answer:
        'Upgrade or downgrade at any time; changes take effect immediately and we prorate the difference.',
      question: 'Can I change my plan later?',
    },
    {
      answer: 'All major credit cards, PayPal, and invoicing for annual enterprise plans.',
      question: 'What payment methods do you accept?',
    },
    {
      answer:
        'We are SOC 2 Type II certified, encrypt data in transit and at rest, and never train on your data.',
      question: 'How do you handle security?',
    },
    {
      answer:
        'Every workspace gets SSO, audit logs, and role-based access so the right people see the right surfaces.',
      question: 'Do you support single sign-on?',
    },
  ],
  links: [{ link: { appearance: 'outline', label: 'Talk to sales' } }],
  title: 'Questions, answered',
}

export const faqCardDemoContent: FaqDemoContent = {
  description: 'The essentials on trials, billing, and support before you commit.',
  eyebrow: 'Support',
  items: [
    {
      answer:
        'Start with a 14-day free trial with full access to every feature. No credit card required.',
      question: 'How does the free trial work?',
    },
    {
      answer: 'No setup fees and no hidden costs — you only ever pay for your subscription plan.',
      question: 'Is there a setup fee?',
    },
    {
      answer:
        'We offer a 30-day money-back guarantee. Contact us within 30 days for a full refund.',
      question: 'Do you offer refunds?',
    },
    {
      answer:
        'Cancel anytime from your account settings; access continues until the billing period ends.',
      question: 'How do I cancel my subscription?',
    },
  ],
  links: [{ link: { appearance: 'outline', label: 'Contact support' } }],
  title: 'Frequently asked questions',
}

export const faqGridDemoContent: FaqDemoContent = {
  description: 'Everything you need to know about the Acme platform, at a glance.',
  eyebrow: 'Help center',
  items: [
    {
      answer:
        'Click Sign up and follow the prompts. You can register with email or connect your Google account.',
      question: 'How do I create an account?',
    },
    {
      answer:
        'Yes — a 14-day free trial with full access to all features, no credit card required.',
      question: 'Is there a free trial?',
    },
    {
      answer: 'All major credit cards, PayPal, and bank transfers for annual plans.',
      question: 'What payment methods do you accept?',
    },
    {
      answer:
        'We offer a 30-day money-back guarantee — contact support within 30 days for a refund.',
      question: 'Can I get a refund?',
    },
    {
      answer: 'Upgrade, downgrade, or cancel at any time from your billing settings.',
      question: 'Can I change my plan?',
    },
    {
      answer: 'Our team is available by email and live chat, with priority support on paid plans.',
      question: 'How do I reach support?',
    },
  ],
  links: [],
  title: 'Common questions',
}

export const faqIconsDemoContent: FaqIconsDemoContent = {
  description: 'Quick answers, grouped by the part of Acme you are asking about.',
  eyebrow: 'Support',
  items: [
    {
      answer:
        'Our team is available Monday to Friday, 9:00 AM to 8:00 PM EST, and weekends from 10:00 AM to 6:00 PM EST.',
      icon: 'clock',
      question: 'What are your support hours?',
    },
    {
      answer:
        'Subscriptions are charged to your default payment method on the same day each cycle; manage everything from the billing dashboard.',
      icon: 'credit-card',
      question: 'How does billing work?',
    },
    {
      answer:
        'Yes — guided onboarding and white-glove migration are available for teams that need to move fast.',
      icon: 'truck',
      question: 'Can I expedite onboarding?',
    },
    {
      answer:
        'We offer multilingual support in English, Spanish, French, German, and Japanese during regional business hours.',
      icon: 'globe',
      question: 'Do you offer localized support?',
    },
  ],
  title: 'Frequently asked questions',
}

export const faqGroupedDemoContent: FaqGroupedDemoContent = {
  description: 'Browse answers by topic, or reach out if you still need a hand.',
  eyebrow: 'Help center',
  groups: [
    {
      icon: 'package',
      items: [
        {
          answer:
            'Click Sign up, then connect your first data source — most teams ship in an afternoon.',
          question: 'How do I get started?',
        },
        {
          answer: 'Yes, a 14-day free trial with full access to every feature and no credit card.',
          question: 'Is there a free trial?',
        },
      ],
      title: 'Getting started',
    },
    {
      icon: 'credit-card',
      items: [
        {
          answer: 'All major credit cards, PayPal, and bank transfers for annual plans.',
          question: 'What payment methods do you accept?',
        },
        {
          answer: 'We offer a 30-day money-back guarantee — contact support within 30 days.',
          question: 'Can I get a refund?',
        },
      ],
      title: 'Billing',
    },
    {
      icon: 'help-circle',
      items: [
        {
          answer:
            'Email and live chat are available to every plan, with priority routing on paid tiers.',
          question: 'How do I reach support?',
        },
        {
          answer: 'We are SOC 2 Type II certified and encrypt your data in transit and at rest.',
          question: 'How is my data protected?',
        },
      ],
      title: 'Support',
    },
  ],
  title: 'How can we help?',
}

/* The whole Comparator family (table, grid, stack) renders from one set of demo
   shapes: an optional heading plus plans and either a shared feature matrix
   (table/grid, values index-aligned to plans) or per-plan checklists (stack).
   A cell with `included` shows a check, a `label`/`value` shows text, and an
   empty cell shows a dash. */
export type ComparatorPlanDemo = {
  badge?: string
  highlighted?: boolean
  links?: { link: DemoLinkData }[]
  name: string
  period?: string
  price?: string
}

export type ComparatorCellDemo = {
  included?: boolean
  label?: string
}

export type ComparatorTableDemoContent = {
  description?: string
  features: { feature: string; groupLabel?: string; values: ComparatorCellDemo[] }[]
  plans: ComparatorPlanDemo[]
  title?: string
}

export type ComparatorGridDemoContent = {
  description?: string
  features: { feature: string; values: ComparatorCellDemo[] }[]
  plans: ComparatorPlanDemo[]
  title?: string
}

export type ComparatorStackPlanDemo = ComparatorPlanDemo & {
  description?: string
  features: { included?: boolean; label: string; value?: string }[]
}

export type ComparatorStackDemoContent = {
  description?: string
  plans: ComparatorStackPlanDemo[]
  title?: string
}

export const comparatorTableDemoContent: ComparatorTableDemoContent = {
  description:
    'A full feature matrix so teams can see exactly what each tier unlocks before they commit.',
  features: [
    {
      feature: 'Projects',
      groupLabel: 'Usage',
      values: [{ label: '3' }, { label: 'Unlimited' }, { label: 'Unlimited' }],
    },
    {
      feature: 'API calls',
      values: [{ label: '10K / mo' }, { label: '1M / mo' }, { label: 'Custom' }],
    },
    { feature: 'Team members', values: [{ label: '1' }, { label: '10' }, { label: 'Unlimited' }] },
    {
      feature: 'Analytics dashboard',
      groupLabel: 'Capabilities',
      values: [{ included: true }, { included: true }, { included: true }],
    },
    { feature: 'Custom webhooks', values: [{}, { included: true }, { included: true }] },
    { feature: 'SSO / SAML', values: [{}, {}, { included: true }] },
    { feature: 'Priority support', values: [{}, { included: true }, { included: true }] },
  ],
  plans: [
    { links: [{ link: { appearance: 'outline', label: 'Get started' } }], name: 'Free' },
    {
      badge: 'Most popular',
      highlighted: true,
      links: [{ link: { appearance: 'default', label: 'Start free trial' } }],
      name: 'Pro',
    },
    { links: [{ link: { appearance: 'outline', label: 'Talk to sales' } }], name: 'Scale' },
  ],
  title: 'Compare every plan',
}

export const comparatorGridDemoContent: ComparatorGridDemoContent = {
  description: 'Compare plans side by side and pick the tier that fits your team today.',
  features: [
    {
      feature: 'Integrations',
      values: [{ label: '5' }, { label: 'Unlimited' }, { label: 'Unlimited' }],
    },
    {
      feature: 'API calls',
      values: [{ label: '10K / mo' }, { label: '100K / mo' }, { label: '1M / mo' }],
    },
    { feature: 'Team members', values: [{ label: '1' }, { label: '5' }, { label: 'Unlimited' }] },
    { feature: 'Analytics', values: [{ included: true }, { included: true }, { included: true }] },
    { feature: 'Custom webhooks', values: [{}, { included: true }, { included: true }] },
    { feature: 'SSO / SAML', values: [{}, {}, { included: true }] },
  ],
  plans: [
    {
      links: [{ link: { appearance: 'outline', label: 'Get started' } }],
      name: 'Starter',
      period: '/mo',
      price: '$0',
    },
    {
      badge: 'Most popular',
      highlighted: true,
      links: [{ link: { appearance: 'default', label: 'Start free trial' } }],
      name: 'Pro',
      period: '/mo',
      price: '$29',
    },
    {
      links: [{ link: { appearance: 'outline', label: 'Start free trial' } }],
      name: 'Team',
      period: '/mo',
      price: '$79',
    },
  ],
  title: 'Pricing that scales with you',
}

export const comparatorStackDemoContent: ComparatorStackDemoContent = {
  description: "Start free and scale as you grow — every plan lists exactly what's included.",
  plans: [
    {
      description: 'For individuals and small projects.',
      features: [
        { label: 'Integrations', value: '3' },
        { label: 'API calls', value: '1,000 / mo' },
        { included: false, label: 'Analytics' },
        { included: false, label: 'Custom webhooks' },
      ],
      links: [{ link: { appearance: 'outline', label: 'Get started' } }],
      name: 'Starter',
      period: '/mo',
      price: '$0',
    },
    {
      badge: 'Most popular',
      description: 'For growing teams.',
      features: [
        { label: 'Integrations', value: 'Unlimited' },
        { label: 'API calls', value: '100K / mo' },
        { included: true, label: 'Analytics' },
        { included: true, label: 'Custom webhooks' },
      ],
      highlighted: true,
      links: [{ link: { appearance: 'default', label: 'Start free trial' } }],
      name: 'Pro',
      period: '/mo',
      price: '$29',
    },
    {
      description: 'For large organizations.',
      features: [
        { label: 'Integrations', value: 'Unlimited' },
        { label: 'API calls', value: 'Unlimited' },
        { included: true, label: 'Analytics' },
        { included: true, label: 'SSO / SAML' },
      ],
      links: [{ link: { appearance: 'outline', label: 'Contact sales' } }],
      name: 'Enterprise',
      price: 'Custom',
    },
  ],
  title: 'Choose your plan',
}

/* The whole Testimonials family (quote, spotlight, grid, rating, bento, wall)
   renders from one demo-content shape: the shared eyebrow/title/description
   heading plus either a single featured `testimonial` or an `items` array of
   quotes. Avatars and per-card logos are Media uploads, backend-free on the
   landing/docs previews, so the twins render presentational placeholders (a
   monogram or a bg-muted block) rather than carrying real image data. */
export type TestimonialDemoItem = {
  author: string
  featured?: boolean
  quote: string
  rating?: number
  role?: string
}

export type TestimonialDemoContent = {
  description?: string
  eyebrow?: string
  items?: TestimonialDemoItem[]
  testimonial?: TestimonialDemoItem
  title?: string
}

export const testimonialsQuoteDemoContent: TestimonialDemoContent = {
  testimonial: {
    author: 'Théa Marchetti',
    quote:
      'Acme has been like unlocking a design superpower — the perfect fusion of simplicity and versatility. We shipped our customer dashboards weeks ahead of schedule.',
    role: 'VP Engineering, Northwind',
  },
}

export const testimonialsSpotlightDemoContent: TestimonialDemoContent = {
  testimonial: {
    author: 'Marcus Webb',
    quote:
      'We replaced three internal tools with Acme in a single quarter. The team ships faster, and our customers finally get the dashboards they kept asking for.',
    role: 'Founder & CEO, Lattice',
  },
}

export const testimonialsGridDemoContent: TestimonialDemoContent = {
  description:
    'Read why product teams choose Acme for the reporting work that used to take a sprint.',
  eyebrow: 'Loved by teams',
  items: [
    {
      author: 'Henry Lee',
      quote:
        'Using Acme has been like unlocking a secret design superpower. The flexibility to customize every surface is incredible.',
      role: 'UX Engineer',
    },
    {
      author: 'Isabella Garcia',
      quote:
        'Acme transformed the way we ship customer dashboards. What used to take a sprint now takes an afternoon.',
      role: 'Product Lead',
    },
    {
      author: 'Liam Brown',
      quote:
        'The component library accelerated our entire workflow. Acme is a genuine game-changer for our team.',
      role: 'Founder & CEO',
    },
  ],
  title: 'What our customers say.',
}

export const testimonialsRatingDemoContent: TestimonialDemoContent = {
  items: [
    {
      author: 'Olivia Miller',
      quote:
        'Acme is really extraordinary and practical — no need to break your head. A real gold mine for product teams.',
      rating: 5,
      role: 'Visual Designer',
    },
    {
      author: 'Ava Williams',
      quote:
        'Acme transformed the way I develop web applications. The flexibility to customize every aspect is amazing.',
      rating: 4,
      role: 'Frontend Dev',
    },
    {
      author: 'Elijah Jones',
      quote:
        'The extensive collection of blocks has significantly accelerated my workflow. Highly recommended.',
      rating: 5,
      role: 'Co-Founder & CTO',
    },
  ],
  title: 'Rated by the people who ship on it.',
}

export const testimonialsBentoDemoContent: TestimonialDemoContent = {
  eyebrow: 'Wall of proof',
  items: [
    {
      author: 'Shantanu Rao',
      featured: true,
      quote:
        'Acme has transformed the way our company develops web applications. The extensive collection of blocks and templates has significantly accelerated our workflow, and the freedom to customize every surface lets us create experiences that feel genuinely our own. Acme is a game-changer for modern product teams.',
      role: 'Staff Engineer',
    },
    {
      author: 'Jonathan Yombo',
      quote: 'Acme is really extraordinary and very practical. A real gold mine.',
      role: 'Software Engineer',
    },
    {
      author: 'Yucel Faruksahan',
      quote: 'Great work on Acme. One of the best platforms I have seen so far.',
      role: 'Creator, Tailkits',
    },
    {
      author: 'Rodrigo Aguilar',
      quote:
        'I love Acme. The blocks are well-structured, simple to use, and beautifully designed.',
      role: 'Creator, TailwindAwesome',
    },
  ],
  title: 'Built by makers, loved by thousands of developers.',
}

export const testimonialsWallDemoContent: TestimonialDemoContent = {
  description: 'Hundreds of teams ship on Acme every day. Here is what a few of them told us.',
  items: [
    {
      author: 'Jonathan Yombo',
      quote:
        'Acme is really extraordinary and very practical, no need to break your head. A real gold mine.',
      role: 'Software Engineer',
    },
    {
      author: 'Yves Kalume',
      quote:
        'With no experience in web design I redesigned my entire site in a few minutes thanks to Acme.',
      role: 'GDE — Android',
    },
    {
      author: 'Oketa Fred',
      quote: 'I absolutely love Acme! The blocks are beautifully designed and easy to use.',
      role: 'Fullstack Developer',
    },
    {
      author: 'Zeki',
      quote:
        'Using Acme has been like unlocking a secret design superpower — stunning and user-friendly.',
      role: 'Founder, ChatExtend',
    },
    {
      author: 'Joseph Kitheka',
      quote:
        'Acme has transformed the way I develop web applications. The flexibility is unmatched.',
      role: 'Fullstack Developer',
    },
    {
      author: 'Khatab Wedaa',
      quote: 'Acme is elegant, clean, and responsive — very helpful to start fast with a project.',
      role: 'Creator, MerakiUI',
    },
    {
      author: 'Rodrigo Aguilar',
      quote:
        'I love Acme. The blocks are well-structured, simple to use, and beautifully designed.',
      role: 'Creator, TailwindAwesome',
    },
    {
      author: 'Yucel Faruksahan',
      quote: 'Great work on Acme. One of the best platforms I have seen so far.',
      role: 'Creator, Tailkits',
    },
    {
      author: 'Shekinah Tshiokufila',
      quote:
        'Acme is redefining the standard of web design — an easy, efficient way to ship beauty.',
      role: 'Senior Software Engineer',
    },
  ],
  title: 'Loved by the community.',
}

/* The whole Pricing family (cards, cards-muted, cards-cta, split, enterprise)
   renders from one demo-content shape: the shared eyebrow/title/description
   heading plus a list of plans. Each plan carries its price, optional period,
   blurb, a `featured` flag (the emerald highlight), a feature list, and one CTA.
   The enterprise variant renders a single plan; its trust logos are
   presentational and pulled from `@/components/site/demos/DemoLogos`. */
export type PricingPlanDemo = {
  description?: string
  featured?: boolean
  features: string[]
  link: DemoLinkData
  name: string
  period?: string
  price: string
}

export type PricingDemoContent = {
  description?: string
  eyebrow?: string
  plans: PricingPlanDemo[]
  title: string
}

const pricingPlansDemo: PricingPlanDemo[] = [
  {
    description: 'Per editor',
    features: ['Basic analytics dashboard', '5GB cloud storage', 'Email and chat support'],
    link: { appearance: 'outline', label: 'Get started' },
    name: 'Free',
    period: '/ mo',
    price: '$0',
  },
  {
    description: 'Per editor',
    featured: true,
    features: [
      'Everything in Free',
      'Unlimited cloud storage',
      'Priority support',
      'Custom reports',
      'Advanced security',
    ],
    link: { appearance: 'default', label: 'Get started' },
    name: 'Pro',
    period: '/ mo',
    price: '$19',
  },
  {
    description: 'Per editor',
    features: ['Everything in Pro', 'Dedicated success manager', 'SSO and audit logs'],
    link: { appearance: 'outline', label: 'Get started' },
    name: 'Startup',
    period: '/ mo',
    price: '$29',
  },
]

const pricingHeadingDemo = {
  description:
    'Start free and upgrade as you grow — every plan ships with the core platform and support.',
  eyebrow: 'Pricing',
  title: 'Pricing that scales with your team.',
}

export const pricingCardsDemoContent: PricingDemoContent = {
  ...pricingHeadingDemo,
  plans: pricingPlansDemo,
}

export const pricingCardsMutedDemoContent: PricingDemoContent = {
  ...pricingHeadingDemo,
  plans: pricingPlansDemo,
}

export const pricingCardsCtaDemoContent: PricingDemoContent = {
  ...pricingHeadingDemo,
  plans: pricingPlansDemo,
}

export const pricingSplitDemoContent: PricingDemoContent = {
  description: 'Start on the entry plan and unlock the full platform when you are ready.',
  eyebrow: 'Pricing',
  plans: [
    {
      description: 'Per editor',
      features: ['Basic analytics dashboard', '5GB cloud storage', 'Email and chat support'],
      link: { appearance: 'outline', label: 'Get started' },
      name: 'Free',
      period: '/ mo',
      price: '$0',
    },
    {
      description: 'Everything in Free, plus the tools growing teams need.',
      featured: true,
      features: [
        'Unlimited cloud storage',
        'Priority support',
        'Access to community forum',
        'Custom reports',
        'Advanced security',
        'Single sign-on',
      ],
      link: { appearance: 'default', label: 'Get started' },
      name: 'Pro',
      period: '/ mo',
      price: '$19',
    },
  ],
  title: 'Pricing that scales with your team.',
}

export const pricingEnterpriseDemoContent: PricingDemoContent = {
  description: 'One plan for teams of any size, with every feature included.',
  eyebrow: 'Enterprise',
  plans: [
    {
      description: 'For your company of any size',
      features: [
        'Security and compliance',
        'Unlimited storage',
        'Payments and search engine',
        'Access to all components',
      ],
      link: { appearance: 'default', label: 'Get started' },
      name: 'Suite Enterprise',
      period: '/ mo',
      price: '$234',
    },
  ],
  title: 'Start managing your company smarter today.',
}

export const contactFormBasicDemoContent = {
  blockType: 'contactFormBasic',
  title: 'Good work starts with a conversation.',
  description: 'Tell us what you have in mind. We’ll help you find the right next step.',
  action: '/api/contact',
  submitLabel: 'Send message',
  successMessage: 'Thanks for reaching out. Your message has been received.',
  nameLabel: 'Name',
  emailLabel: 'Email',
  organizationLabel: 'Organization',
  messageLabel: 'Message',
}
