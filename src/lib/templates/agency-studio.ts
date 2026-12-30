import type { TemplateShowcase } from './types'

/* Agency Studio — "Northline", a fictional brand and digital-product studio.
 *
 * Art direction: a Swiss grid with oversized type and a two-piece campaign spread. Every string below is
 * original Northline copy written for this concept; clients, people, metrics,
 * and testimonials are invented and plausible, never real. Content stays
 * editor-shaped (the demo-content types demanded by TemplateSectionContentMap)
 * so a future installer RFC can reuse the recipe as Payload field data.
 *
 * CTA labels correspond to routes included in this concept:
 * 'Start a project' / 'Ask about availability' / 'Book a first conversation' /
 * 'Ask us directly' / 'Introduce yourself' → contact · 'See the work' /
 * 'See it in the work' → work · 'Read about the studio' → about. */

export const agencyStudioTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'A ferry travels across the water, leaving a wake',
      height: 1160,
      license: 'Unsplash License',
      path: '/templates/agency-studio/tidewater.webp',
      provenance:
        'Look Up Look Down Photography · https://unsplash.com/photos/a-ferry-travels-across-the-water-leaving-a-wake-xO2zmRDo7Tc',
      width: 1680,
    },
    {
      alt: 'Close-up of dark wooden letterpress type blocks arranged on a flat surface',
      height: 970,
      license: 'Unsplash License',
      path: '/templates/agency-studio/letterpress.webp',
      provenance:
        'Egor Myznik · https://unsplash.com/photos/wooden-letterpress-type-blocks-IIeILbUe8Eo',
      width: 1440,
    },
    {
      alt: 'A modern open plan office with curved desks, ergonomic chairs, and potted plants under exposed ceiling beams',
      height: 960,
      license: 'Unsplash License',
      path: '/templates/agency-studio/studio.webp',
      provenance:
        'Tiago ib Machado · https://unsplash.com/photos/modern-open-plan-office-workspace-rRpYF8BIInI',
      width: 1536,
    },
    {
      alt: 'Dark concrete building interior with red railings and multiple levels',
      height: 1200,
      license: 'Unsplash License',
      path: '/templates/agency-studio/atrium.webp',
      provenance:
        'argelis disla · https://unsplash.com/photos/dark-concrete-building-interior-with-red-railings-and-multiple-levels-FUtEOxWGeP4',
      width: 1440,
    },
    {
      alt: 'Red and clear concrete glass building low angle photography',
      height: 960,
      license: 'Unsplash License',
      path: '/templates/agency-studio/facade.webp',
      provenance:
        'CHRSNDRSN · https://unsplash.com/photos/red-and-clear-concrete-glass-building-low-angle-photography-E_qQaw1zDdk',
      width: 1280,
    },
    {
      alt: 'Vermilion Cobalt Editions print cover with a layered black C',
      height: 900,
      license: 'MIT',
      path: '/templates/agency-studio/cobalt.svg',
      provenance: 'Original vector artwork for this preview',
      width: 800,
    },
  ],
  category: 'agency',
  description:
    'Northline is a fictional design studio in Amsterdam and New York. Its five-page portfolio pairs a ferry identity with a print cover for an independent publisher, then follows the work through the studio, services and contact pages.',
  navigation: [
    { label: 'Home', path: '' },
    { label: 'Services', path: 'services' },
    { label: 'Work', path: 'work' },
    { label: 'About', path: 'about' },
    { label: 'Contact', path: 'contact' },
  ],
  pages: [
    {
      description:
        'States the studio point of view, shows the practice, proof, and the people behind it.',
      label: 'Home',
      path: '',
      sections: [
        {
          componentSlug: 'hero-kinetic',
          content: {
            description: 'An independent studio for visual identity, digital products and print.',
            eyebrow: 'Amsterdam / New York',
            imageCaption: 'Tidewater Ferries and Cobalt Editions, 2026',
            links: [
              { link: { appearance: 'default', label: 'See the work' } },
              { link: { appearance: 'outline', label: 'Start a project' } },
            ],
            marqueeItems: [
              { label: 'Brand strategy' },
              { label: 'Identity systems' },
              { label: 'Naming & voice' },
              { label: 'Digital product' },
              { label: 'Design systems' },
              { label: 'Editorial' },
              { label: 'Motion & film' },
              { label: 'Brand guardianship' },
            ],
            proofItems: [],
            title: 'Northline',
          },
          id: 'cover',
        },
        {
          componentSlug: 'content-showcase',
          content: {
            eyebrow: 'The practice',
            features: [
              {
                description: 'Naming, marks, and visual languages built to be used, not framed.',
                icon: 'sparkles',
                title: 'Identity',
              },
              {
                description:
                  'Sites and products designed and shipped with the identity, not after it.',
                icon: 'cpu',
                title: 'Digital product',
              },
              {
                description: 'Voice, content systems, and the discipline to say less, better.',
                icon: 'zap',
                title: 'Editorial',
              },
              {
                description:
                  'Title sequences, product film, and the thirty seconds people remember.',
                icon: 'gauge',
                title: 'Motion & film',
              },
            ],
            paragraphs: [
              {
                text: 'Writers, designers and engineers share a table. On a ferry project, that meant testing the timetable on a phone and the lettering on a hull in the same week.',
              },
            ],
            title: 'Inside the studio',
          },
          id: 'practice',
        },
        {
          componentSlug: 'logo-cloud-inline-wrap',
          content: {
            logos: [
              { name: 'Tidewater' },
              { name: 'Cobalt Editions' },
              { name: 'Aster Health' },
              { name: 'Hollis & Crane' },
              { name: 'Meridian' },
              { name: 'Parallels' },
            ],
            heading: 'A few of our clients',
          },
          id: 'clients',
          tone: 'muted',
        },
        {
          componentSlug: 'feature-split',
          content: {
            description:
              'The partner you first speak to stays on your project through launch. You also have direct contact with every designer, writer and engineer working on it.',
            eyebrow: 'How we work',
            items: [
              {
                description:
                  'Every engagement is led by a founding partner, from kickoff to launch day.',
                title: 'Principals in the room',
              },
              {
                description:
                  'Every Friday we share a working prototype, a printed proof or an early cut of a film.',
                title: 'Friday reviews',
              },
              {
                description:
                  'We leave your team with editable files, documented components and a walkthrough.',
                title: 'Handovers',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'Read about the studio' } }],
            title: 'Who works on your project?',
          },
          id: 'approach',
        },
        {
          componentSlug: 'stats-proof',
          content: {
            author: 'Petra Molnar',
            body: 'Hollis & Crane relaunched across 140 years of archive material without losing a single regular customer.',
            description:
              'Our first commission was a set of invitations. Our longest is a publishing system we’ve been building with the same client for six years.',
            eyebrow: 'The record',
            logoLabel: 'HOLLIS & CRANE',
            metrics: [
              { label: 'brands shipped since 2017', value: '31' },
              { label: 'of clients come back', value: '74%' },
              { label: 'median engagement', value: '11 wks' },
              { label: 'cities, one studio', value: '2' },
            ],
            quote:
              'Northline told us the truth about our brand, then gave us the tools to act on it. Three years on, we still open their brand book every week.',
            role: 'Managing Director, Hollis & Crane',
            title: 'Nine years of work',
          },
          id: 'proof',
          tone: 'muted',
        },
        {
          componentSlug: 'testimonials-quote',
          content: {
            testimonial: {
              author: 'Jonas Verhoeven',
              quote:
                'They treat a brand the way an editor treats a manuscript — nothing precious, everything considered. The work got sharper every single week.',
              role: 'Founder, Tidewater Ferries',
            },
          },
          id: 'voices',
          tone: 'contrast',
        },
        {
          componentSlug: 'team-roster',
          content: {
            eyebrow: 'The studio',
            groups: [
              {
                label: 'Founding partners',
                members: [
                  { name: 'Mara Lindqvist', role: 'Strategy & Voice' },
                  { name: 'Deniz Okur', role: 'Design Director' },
                  { name: 'August Rhee', role: 'Product & Engineering' },
                  { name: 'Ines Beaumont', role: 'Editorial Director' },
                ],
              },
            ],
            title: 'Meet the partners',
          },
          id: 'principals',
        },
        {
          componentSlug: 'call-to-action-centered',
          content: {
            description:
              'Tell us what you’re making, where you’re based and when you need it. A partner will write back within two working days.',
            links: [
              { link: { appearance: 'default', label: 'Start a project' } },
              { link: { appearance: 'outline', label: 'See the work' } },
            ],
            title: 'Bring us a brief.',
          },
          id: 'cta',
        },
      ],
      title: 'Northline — A brand and digital product studio',
    },
    {
      description: 'Explains the two engagement shapes, six disciplines, method, and deliverables.',
      label: 'Services',
      path: 'services',
      sections: [
        {
          componentSlug: 'hero-basic',
          content: {
            description:
              'We design identities, work with printers and build digital products. You can book the team for a single launch or keep us on for the next few seasons.',
            eyebrow: 'Services',
            links: [{ link: { appearance: 'default', label: 'Ask about availability' } }],
            proofItems: [
              { label: 'Principal-led' },
              { label: 'Fixed teams' },
              { label: 'Weekly cadence' },
            ],
            title: 'Identity, publishing and digital design',
          },
          id: 'hero',
        },
        {
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'Two ways in',
            links: [{ link: { appearance: 'outline', label: 'Ask about availability' } }],
            paragraphs: [
              {
                text: 'The Sprint is six to twelve weeks with a fixed team and a fixed promise: a full identity, a launched product, or both. It suits founders with momentum and institutions with a deadline.',
              },
              {
                text: 'The Retainer is for brands we have already built together. A standing team keeps the system honest — campaigns, product cycles, and the hundred small decisions that erode a brand when nobody owns them.',
              },
            ],
            title: 'The Sprint, or the long game.',
          },
          id: 'offers',
        },
        {
          componentSlug: 'feature-icon-grid',
          content: {
            description:
              'Every discipline is practiced in-house by the people who lead it. When a project needs something outside this list, we say so and recommend someone better.',
            eyebrow: 'Disciplines',
            items: [
              {
                description:
                  'Positioning, architecture, and the argument your brand makes before design begins.',
                icon: 'chart',
                title: 'Brand strategy',
              },
              {
                description:
                  'Marks, typography, and colour built as a system, with rules your team can hold.',
                icon: 'fingerprint',
                title: 'Identity systems',
              },
              {
                description:
                  'Names that clear trademark and survive the boardroom; a voice your writers can keep.',
                icon: 'id-card',
                title: 'Naming & voice',
              },
              {
                description:
                  'Marketing sites and product interfaces, designed and built by the same hands.',
                icon: 'zap',
                title: 'Digital products',
              },
              {
                description:
                  'Tokens, components, and documentation that keep product and brand in step.',
                icon: 'database',
                title: 'Design systems',
              },
              {
                description:
                  'Standing counsel on retainer: reviews, refreshes, and a firm no when it matters.',
                icon: 'shield',
                title: 'Brand guardianship',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'See the work' } }],
            title: 'What goes into a project',
          },
          id: 'disciplines',
          tone: 'muted',
        },
        {
          componentSlug: 'feature-steps',
          content: {
            description:
              'The process is not the product, so we keep it short enough to explain in one breath.',
            eyebrow: 'Method',
            items: [
              {
                description:
                  'Two weeks inside your world — customers, archives, numbers, and the questions nobody has asked out loud.',
                title: 'Immerse',
              },
              {
                description:
                  'One page that states what the brand is, what it refuses, and what the work must prove. Everyone signs it.',
                title: 'Define',
              },
              {
                description:
                  'Design and build in weekly cycles, with something real on the table every Friday until launch.',
                title: 'Make',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'Book a first conversation' } }],
            title: 'From fieldwork to launch',
          },
          id: 'method',
        },
        {
          componentSlug: 'feature-cards-media',
          content: {
            description:
              'Everything we hand over is built to be used by your team on an ordinary Tuesday, without us in the room.',
            eyebrow: 'What you keep',
            items: [
              {
                description:
                  'Strategy, system, and voice in one working document — with the reasoning attached, so future decisions stay easy.',
                icon: 'chart',
                title: 'A brand book that gets opened',
              },
              {
                description:
                  'Production code, a documented design system, and a content model your editors actually enjoy.',
                icon: 'zap',
                title: 'A product your team can run',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'See the work' } }],
            title: 'Deliverables that outlive the engagement.',
          },
          id: 'deliverables',
        },
        {
          componentSlug: 'faq-accordion',
          content: {
            description:
              'What most clients want to know before the first call, answered the way we would answer in person.',
            eyebrow: 'Before you ask',
            items: [
              {
                answer:
                  'Sprints start where a senior annual hire would, and we will give you a number in the first call — no discovery-phase suspense.',
                question: 'What does an engagement cost?',
              },
              {
                answer:
                  'We run three teams and book six to eight weeks out. If your deadline is real, say so — we occasionally re-sequence for the right project.',
                question: 'How fast can we start?',
              },
              {
                answer:
                  'Preferably. The system lands better when the people who will run it help build it. Your designers and writers get a seat, not a review link.',
                question: 'Do you work with in-house teams?',
              },
              {
                answer:
                  'Yes. A founding partner leads every engagement from kickoff to launch — it is the only way we know to keep the bar where we put it.',
                question: 'Will the partners actually be involved?',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'Ask us directly' } }],
            title: 'Working with Northline',
          },
          id: 'faq',
          tone: 'muted',
        },
        {
          componentSlug: 'call-to-action-boxed',
          content: {
            description:
              'Send a few lines about the project and we’ll match you with a partner within two working days.',
            links: [
              { link: { appearance: 'default', label: 'Start a project' } },
              { link: { appearance: 'outline', label: 'See the work' } },
            ],
            title: 'Tell us what you are making.',
          },
          id: 'cta',
        },
      ],
      title: 'Northline — Services',
    },
    {
      description: 'A curated portfolio narrative: five invented case stories with client proof.',
      label: 'Work',
      path: 'work',
      sections: [
        {
          /* Work opens on a still from the Tidewater Ferries commission. */
          componentSlug: 'hero-video',
          content: {
            description:
              'A ferry timetable, a stationer’s shop, a credit union, a patient booking system and a collection of books for Cobalt Editions.',
            links: [],
            eyebrow: 'Selected work',
            proofItems: [{ label: '2017–2026' }, { label: 'Identity · Product · Editorial' }],
            title: 'Five commissions',
          },
          id: 'hero',
        },
        {
          componentSlug: 'content-image-frame',
          content: {
            eyebrow: 'Hollis & Crane — Heritage retail',
            paragraphs: [
              {
                text: 'Hollis & Crane came to us with three floors of archive and a website that apologised for both. We rebuilt the identity from the 1926 ledger stamps, wrote a voice that sounds like the shop floor, and shipped a commerce experience that made the archive the storefront. Online revenue tripled in the first year; the letterpress department is profitable for the first time since 1989.',
              },
            ],
            title: 'A new shop for a 140-year-old stationer',
          },
          id: 'lead',
        },
        {
          componentSlug: 'content-rows',
          content: {
            eyebrow: 'Meridian Mutual & Tidewater',
            paragraphs: [
              {
                text: 'Different sectors, same brief underneath: institutions people depend on, speaking a language nobody trusted. Both projects began with the words, not the visuals.',
              },
            ],
            rows: [
              {
                description:
                  'A 96-branch credit union with paperwork nobody could read. We rewrote the product language first, then rebuilt the identity and app around it. Complaint volume fell by a third; new accounts among under-35s doubled.',
                title: 'Meridian Mutual — Banking in plain language',
              },
              {
                description:
                  'Nine islands, four seasons, one confusing timetable. A new mark, a signage system that survives salt spray, and live-service screens run from a small CMS the crew updates from the dock.',
                title: 'Tidewater Ferries — Wayfinding for a coastline',
              },
            ],
            title: 'Banking and coastal transit',
          },
          id: 'case-studies',
          tone: 'muted',
        },
        {
          componentSlug: 'content-feature-split',
          content: {
            eyebrow: 'Aster Health — Digital product',
            features: [
              {
                description:
                  'No tracking, no dark patterns, and health data that never leaves the region.',
                icon: 'lock',
                title: 'Private by design',
              },
              {
                description:
                  'Median booking time across 40,000 appointments in the first six months.',
                icon: 'gauge',
                title: 'Ninety seconds, measured',
              },
            ],
            paragraphs: [
              {
                text: 'Aster runs nineteen clinics and was losing patients to a phone queue. We designed and built the booking flow, the triage language, and the design system behind both — then trained their team to own it.',
              },
            ],
            title: 'Booking a clinic visit in ninety seconds.',
          },
          id: 'feature',
        },
        {
          componentSlug: 'testimonials-wall',
          content: {
            description:
              'Collected from post-project reviews, quoted with permission, edited only for length.',
            items: [
              {
                author: 'Petra Molnar',
                quote:
                  'The first deck they showed us was the one we launched. I have never seen that before.',
                role: 'Managing Director, Hollis & Crane',
              },
              {
                author: 'Sam Idowu',
                quote:
                  'They killed our favourite idea in week two, and they were right. The one that replaced it won over our own board.',
                role: 'Head of Brand, Meridian Mutual',
              },
              {
                author: 'Jonas Verhoeven',
                quote:
                  'Our crew updates the ferry screens from a phone on the dock. That sentence was science fiction two years ago.',
                role: 'Founder, Tidewater Ferries',
              },
              {
                author: 'Amara Sy',
                quote:
                  'Northline writes like clinicians and designs like publishers. Our patients noticed within a week.',
                role: 'Clinical Director, Aster Health',
              },
              {
                author: 'Ruth Ellison',
                quote:
                  'The brand book is the most-read document in the company — including the payroll calendar.',
                role: 'Publisher, Cobalt Editions',
              },
              {
                author: 'Felix Braun',
                quote: 'Expensive, punctual, and worth it. Hire them before your competitor does.',
                role: 'CEO, Larkspur Markets',
              },
            ],
            title: 'Notes from clients',
          },
          id: 'wall',
          tone: 'contrast',
        },
        {
          componentSlug: 'call-to-action-centered',
          content: {
            description:
              'We take on eight to ten projects a year and choose them carefully. Tell us what you are making and where it needs to go.',
            links: [
              { link: { appearance: 'default', label: 'Start a project' } },
              { link: { appearance: 'outline', label: 'Read about the studio' } },
            ],
            title: 'Commission a project',
          },
          id: 'cta',
        },
      ],
      title: 'Northline — Work',
    },
    {
      description:
        'Explains the philosophy, the founders, the record, the roster, and the open door.',
      label: 'About',
      path: 'about',
      sections: [
        {
          componentSlug: 'hero-basic',
          content: {
            description:
              'We share an old canal house in Amsterdam and a loft in Brooklyn. The hours overlap just enough for a daily critique.',
            links: [],
            eyebrow: 'About',
            proofItems: [{ label: 'Est. 2017' }, { label: 'Partner owned' }],
            title: 'Twenty-three people across two cities',
          },
          id: 'hero',
        },
        {
          componentSlug: 'content-image-lead',
          content: {
            eyebrow: 'What we believe',
            links: [{ link: { appearance: 'outline', label: 'See it in the work' } }],
            paragraphs: [
              {
                text: 'Most brands do not have a design problem; they have a decision problem. The logo is fine. The product is fine. What is missing is one clear sentence everyone upstream agreed to — so we start there, and we do not touch a typeface until it is written.',
              },
            ],
            title: 'Clarity is a design decision.',
          },
          id: 'philosophy',
        },
        {
          /* No logoLabel: these are Northline's own founders talking about
           * Northline, so badging the quote with a client mark would misread. */
          componentSlug: 'content-quote',
          content: {
            citation: 'Mara Lindqvist, founding partner',
            eyebrow: 'From the founders',
            paragraphs: [
              {
                text: 'We founded Northline after a decade inside large agencies, watching good work die in handoffs between departments that never met. The fix was structural, not motivational: keep the room small enough that everyone hears the client say the important thing.',
              },
            ],
            quote:
              'Every brand we admire says one true thing, repeatedly, in a voice you could pick out of a crowd. That is the entire method. The rest is craft and stamina.',
            title: 'Why we kept the studio small.',
          },
          id: 'founders',
          tone: 'contrast',
        },
        {
          componentSlug: 'content-stats',
          content: {
            eyebrow: 'The record',
            features: [
              {
                description:
                  'Practised daily: crits every Thursday, no exceptions, partners included.',
                icon: 'sparkles',
                title: 'Taste is a discipline',
              },
              {
                description:
                  'No investors, no network, no upsell quota — advice with nothing behind it but the work.',
                icon: 'shield',
                title: 'Independence keeps us honest',
              },
              {
                description: 'Constraint sharpens judgement. Every project ships on a named date.',
                icon: 'gauge',
                title: 'Deadlines are design tools',
              },
            ],
            paragraphs: [
              {
                text: 'We have turned down more work than we have taken, kept the team under twenty-five, and never chased a pitch we did not believe. These are the numbers we actually watch.',
              },
            ],
            stats: [
              { label: 'Founded in Amsterdam', value: '2017' },
              { label: 'People across two studios', value: '23' },
              { label: 'Brands shipped', value: '31' },
              { label: 'Clients who return', value: '74%' },
            ],
            title: 'Slow growth, on purpose.',
          },
          id: 'record',
          tone: 'muted',
        },
        {
          componentSlug: 'team-roster',
          content: {
            description:
              'No account layer, no juniors hidden in the back. This is the whole senior bench.',
            eyebrow: 'The roster',
            groups: [
              {
                label: 'Founding partners',
                members: [
                  { name: 'Mara Lindqvist', role: 'Strategy & Voice' },
                  { name: 'Deniz Okur', role: 'Design Director' },
                  { name: 'August Rhee', role: 'Product & Engineering' },
                  { name: 'Ines Beaumont', role: 'Editorial Director' },
                ],
              },
              {
                label: 'Studio',
                members: [
                  { name: 'Noor El-Amin', role: 'Senior Brand Designer' },
                  { name: 'Tomas Brandt', role: 'Design Engineer' },
                  { name: 'Yuki Onodera', role: 'Motion Designer' },
                  { name: 'Callum Doyle', role: 'Senior Writer' },
                ],
              },
            ],
            title: 'Everyone here makes things.',
          },
          id: 'roster',
        },
        {
          componentSlug: 'content-community',
          content: {
            avatars: [
              { name: 'Mara Lindqvist' },
              { name: 'Deniz Okur' },
              { name: 'August Rhee' },
              { name: 'Ines Beaumont' },
              { name: 'Noor El-Amin' },
              { name: 'Tomas Brandt' },
              { name: 'Yuki Onodera' },
              { name: 'Callum Doyle' },
            ],
            eyebrow: 'Open door',
            paragraphs: [
              {
                text: 'The Amsterdam studio opens once a month for talks, crits, and arguments about typography — free, recorded, and open to anyone. Students get first crack at the portfolio reviews.',
              },
            ],
            title: 'Northline Nights, first Thursday of the month.',
          },
          id: 'community',
        },
        {
          componentSlug: 'call-to-action-boxed',
          content: {
            description:
              'We hire slowly and answer everyone. If the work on this site looks like the work you want to make, introduce yourself.',
            links: [
              { link: { appearance: 'default', label: 'Introduce yourself' } },
              { link: { appearance: 'outline', label: 'See the work' } },
            ],
            title: 'Work here, or work with us.',
          },
          id: 'cta',
        },
      ],
      title: 'Northline — About',
    },
    {
      description:
        'Routes new business, studio, and post conversations without collecting any real data.',
      label: 'Contact',
      path: 'contact',
      sections: [
        {
          componentSlug: 'hero-basic',
          content: {
            description:
              'Tell us a little about the project, your schedule and a budget range if you have one. For a studio visit, let us know which city you’ll be in.',
            links: [],
            eyebrow: 'Contact',
            proofItems: [
              { label: 'Replies within two working days' },
              { label: 'Amsterdam and New York' },
            ],
            title: 'Write to the studio',
          },
          id: 'hero',
        },
        {
          componentSlug: 'contact-routing-form',
          content: {
            channels: [
              {
                description:
                  'Projects, retainers, and first conversations. Read by a founding partner every morning.',
                label: 'New business',
                value: 'new@northline.studio',
              },
              {
                description:
                  'Amsterdam, Monday to Friday, 9:30–18:00 CET. New York picks up after 15:00.',
                label: 'The studio',
                value: '+31 20 555 0141',
              },
              {
                description: 'Post, portfolios, and the occasional pigeon. Visits by appointment.',
                label: 'Everything else',
                value: 'Herengracht 480, 1017 CB Amsterdam',
              },
            ],
            description: 'A partner reads each enquiry and connects you with the right team.',
            eyebrow: 'Routes',
            formConfigured: true,
            formDescription:
              'The form feeds straight into our Monday review. Budget honesty gets you a faster, better answer.',
            formLabels: ['Name', 'Email', 'Company', 'Timeline', 'What are you making?'],
            formTitle: 'Start the conversation',
            submitLabel: 'Send it north',
            title: 'Three ways to reach the studio.',
          },
          id: 'routes',
        },
        {
          componentSlug: 'faq-split',
          content: {
            description: 'The questions that decide it, answered plainly.',
            eyebrow: 'Fit',
            items: [
              {
                answer:
                  'Sprints typically land in the range of a senior annual hire; retainers are scoped per quarter. If that is out of reach, ask anyway — we keep a shortlist of smaller studios we rate.',
                question: 'What budgets do you work with?',
              },
              {
                answer:
                  'Rarely, and only alongside a paid engagement with a founder we already know. Cash keeps the advice clean.',
                question: 'Do you take equity or performance deals?',
              },
              {
                answer:
                  'Yes. Roughly a third of our work is evolution rather than reinvention — the discipline is knowing which one you actually need.',
                question: 'Can you work with our existing brand?',
              },
              {
                answer:
                  'The thinking happens in rooms; the making happens anywhere. Expect two or three in-person weeks per engagement — in Amsterdam, New York, or your office.',
                question: 'Do you work remotely?',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'Start a project' } }],
            title: 'Are we the right studio for you?',
          },
          id: 'fit',
          tone: 'muted',
        },
      ],
      title: 'Northline — Contact',
    },
  ],
  revision: 7,
  schemaVersion: 1,
  slug: 'agency-studio',
  status: 'concept',
  summary:
    'A design studio portfolio with an oversized wordmark, a ferry identity and a print campaign.',
  theme: {
    description:
      'Black grotesk type on white, vermilion print graphics and a two-column campaign spread with full-colour photography.',
    id: 'agency-studio',
    swatches: ['#fafaf8', '#131310', '#ff512b'],
  },
  title: 'Agency Studio',
  visualTone: ['Graphic', 'Swiss', 'Portfolio-led'],
}
