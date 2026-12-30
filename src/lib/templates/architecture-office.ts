import type { TemplateShowcase } from './types'

/* The three entries of the opening plate are also the captions announced by
 * the shell's gallery controls. The draft retains all three in reading order. */
export const architectureOfficeTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'Folded concrete and rust-coloured panels against a blue sky',
      height: 1950,
      license: 'Unsplash License',
      path: '/templates/architecture-office/archive.webp',
      provenance:
        'Ivan Rohovchenko · https://unsplash.com/photos/modern-concrete-building-with-geometric-shapes-under-a-clear-sky-6p7fqlZ8NiA',
      width: 1440,
    },
    {
      alt: 'A ribbon of sunlight glancing along a curved concrete gallery',
      height: 730,
      license: 'Unsplash License',
      path: '/templates/architecture-office/gallery.webp',
      provenance:
        'Raimo Lantelankallio · https://unsplash.com/photos/modern-concrete-architecture-with-dramatic-light-and-shadow-W6ZYYtHCzis',
      width: 1024,
    },
    {
      alt: 'Repeating pale balconies with a curved edge',
      height: 1150,
      license: 'Unsplash License',
      path: '/templates/architecture-office/library.webp',
      provenance:
        'Marc Cordeau · https://unsplash.com/photos/modern-curved-buildings-against-a-bright-sky-YbyJqY-C-sg',
      width: 1300,
    },
    {
      alt: 'Dark and light bands of shadow on the stairs',
      height: 825,
      license: 'Unsplash License',
      path: '/templates/architecture-office/steps.webp',
      provenance:
        'Margo Evardson · https://unsplash.com/photos/concrete-stairs-with-shadows-cast-by-sunlight-7Uix7lJGuNk',
      width: 985,
    },
    {
      alt: 'Alternating projecting terraces and recessed windows',
      height: 1480,
      license: 'Unsplash License',
      path: '/templates/architecture-office/housing.webp',
      provenance:
        'Ollie Singleton · https://unsplash.com/photos/modern-brutalist-architecture-against-a-blue-sky-ElQF7UN-8Vo',
      width: 1150,
    },
    {
      alt: 'A planted courtyard seen from above',
      height: 800,
      license: 'Unsplash License',
      path: '/templates/architecture-office/court.webp',
      provenance:
        'Miguel Picq · https://unsplash.com/photos/minimalist-concrete-courtyard-with-white-furniture-plants-and-geometric-shadows-poEga0PVyPs',
      width: 1100,
    },
    {
      alt: 'Three stepped concrete roofs in hazy sunlight',
      height: 770,
      license: 'Unsplash License',
      path: '/templates/architecture-office/sheds.webp',
      provenance:
        'Angel Maldonado · https://unsplash.com/photos/modern-concrete-building-with-stepped-roofline-qjngrsKYxQo',
      width: 1440,
    },
    {
      alt: 'White models of buildings along a harbour on a worktable',
      height: 850,
      license: 'Unsplash License',
      path: '/templates/architecture-office/models.webp',
      provenance:
        'Karori Production · https://unsplash.com/photos/architectural-city-model-with-harbor-9hD0NVqY3g0',
      width: 1440,
    },
    {
      alt: 'A white house model with a shadow falling across a drawing surface',
      height: 680,
      license: 'Unsplash License',
      path: '/templates/architecture-office/maquette.webp',
      provenance:
        'Salvus · https://unsplash.com/photos/a-white-architectural-model-of-a-building-b1lMe6ughXc',
      width: 1080,
    },
    {
      alt: 'Curved and flat planes of concrete in shadow',
      height: 960,
      license: 'Unsplash License',
      path: '/templates/architecture-office/curve.webp',
      provenance:
        'The D · https://unsplash.com/photos/abstract-architectural-forms-in-grayscale-o6Xy6Cd3Bdc',
      width: 800,
    },
    {
      alt: 'Light through tall windows falling onto a staircase',
      height: 1024,
      license: 'Unsplash License',
      path: '/templates/architecture-office/light.webp',
      provenance:
        'Kristian Gonzalez · https://unsplash.com/photos/sunlight-streams-down-a-concrete-staircase-OoiQnoTKkNU',
      width: 855,
    },
    {
      alt: 'Plan of the reading room, stacks and sheltered court at the fictional Weser Archive',
      height: 640,
      license: 'MIT',
      path: '/templates/architecture-office/archive-plan.svg',
      provenance: 'Original floor plan drawn for this preview',
      width: 920,
    },
  ],
  category: 'architecture',
  description:
    'Falk Ott Architekten is a fictional practice in Bremen. A photographic index pairs an exterior with a detail from each commission. Separate pages collect built work, the people in the office, notes from site visits and contact details.',
  navigation: [
    { label: 'Overview', path: '' },
    { label: 'Projects', path: 'projects' },
    { label: 'Office', path: 'office' },
    { label: 'Journal', path: 'journal' },
    { label: 'Contact', path: 'contact' },
  ],
  pages: [
    {
      label: 'Overview',
      path: '',
      title: 'Falk Ott — Architecture in Bremen',
      description:
        'Three buildings by Falk Ott Architekten, a reading room plan and an invitation to visit the model workshop in Bremen.',
      sections: [
        {
          id: 'plates',
          componentSlug: 'content-rows',
          content: {
            title: 'Selected works',
            paragraphs: [{ text: 'Bremen, Germany' }],
            rows: [
              { title: 'Weser Archive', description: 'Bremen, 2025' },
              { title: 'Library at the Bend', description: 'Oldenburg, 2023' },
              { title: 'Canal Court', description: 'Hamburg, 2021' },
            ],
          },
        },
        {
          id: 'practice',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'The practice',
            title: 'Rooms for public life',
            paragraphs: [
              {
                text: 'Our office sits above a boat repair shop on the Weser. Since 2011 we have worked on libraries, homes and public buildings across northern Germany.',
              },
              {
                text: 'We spend the first week of each project on site, drawing where people wait, sit, shelter from rain and cross the street. Those drawings usually find their way into the ground floor plan.',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'Inside the office' } }],
          },
        },
        {
          id: 'plan',
          componentSlug: 'content-image-lead',
          tone: 'muted',
          content: {
            eyebrow: 'Drawing 041 / 02',
            title: 'A passage through the archive',
            paragraphs: [
              {
                text: 'A covered walk crosses the old freight yard in Bremen. Keeping it open meant splitting the archive in two, with a public reading room bridging the gap.',
              },
              {
                text: 'Visitors can follow the line of columns to the river even when the reading room is closed.',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'See the buildings' } }],
          },
        },
        {
          id: 'open-table',
          componentSlug: 'call-to-action-centered',
          content: {
            title: 'Open model table',
            description:
              'On the first Friday of each month, the office opens its workshop from 15:00 to 18:00. Bring a drawing if you have one.',
            links: [{ link: { appearance: 'default', label: 'Plan a visit' } }],
          },
        },
      ],
    },
    {
      label: 'Projects',
      path: 'projects',
      title: 'Falk Ott — Projects',
      description:
        'A register of public buildings and homes in northern Germany, with details of the archive, library, courtyard housing and boathouse.',
      sections: [
        {
          id: 'register',
          componentSlug: 'content-image-lead',
          content: {
            eyebrow: '2018–2025',
            title: 'Built work',
            paragraphs: [
              {
                text: 'Four commissions along the Weser and Elbe, beginning in the Bremen docklands. Each entry records a decision made on site and its effect on the finished building.',
              },
            ],
          },
        },
        {
          id: 'public-buildings',
          componentSlug: 'content-rows',
          content: {
            eyebrow: '01 / Public buildings',
            title: 'Archive and library',
            paragraphs: [{ text: 'Both projects gave an existing public path a roof.' }],
            rows: [
              {
                title: '041   Weser Archive',
                description:
                  'Bremen, 2025. Layers of shuttered concrete protect the paper collection from direct sun. The upper reading room faces north across the river.',
              },
              {
                title: '032   Library at the Bend',
                description:
                  'Oldenburg, 2023. The curve of the old tram route sets out the façade. A deep ledge outside each reading room carries the shade of the floor above.',
              },
            ],
          },
        },
        {
          id: 'homes',
          componentSlug: 'content-rows',
          tone: 'muted',
          content: {
            eyebrow: '02 / Domestic buildings',
            title: 'Two edges of the canal',
            paragraphs: [
              { text: 'One house for a boatbuilder and a shared courtyard for eighteen families.' },
            ],
            rows: [
              {
                title: '026   Canal Court',
                description:
                  'Hamburg, 2021. Each landing serves three homes. A broad stair doubles as a place to sit and look into the planted court.',
              },
              {
                title: '019   Boathouse',
                description:
                  'Bremen, 2018. A narrow stair leads from the workshop to a one-room flat. The tall landing window catches the last of the evening light.',
              },
            ],
          },
        },
        {
          id: 'archive-detail',
          componentSlug: 'content-quote',
          content: {
            eyebrow: '041 / Detail',
            title: 'Light on the gallery wall',
            paragraphs: [
              {
                text: 'The reading room has one continuous window. On the way up, a narrow opening brings a moving line of sunlight into the gallery.',
              },
            ],
            quote:
              'By three in the afternoon the light has reached the handrail, just as it did in the model.',
            citation: 'Eva Ott, site journal, September 2025',
          },
        },
      ],
    },
    {
      label: 'Office',
      path: 'office',
      title: 'Falk Ott — Office',
      description:
        'Meet the six people working above the boatyard and follow a building from its first site drawing to a visit after handover.',
      sections: [
        {
          id: 'office',
          componentSlug: 'content-image-lead',
          content: {
            eyebrow: 'Falk Ott Architekten',
            title: 'Above the boatyard',
            paragraphs: [
              {
                text: 'In 2011, Hanne Falk and Eva Ott rented the sail loft above a repair shop in Bremen. The long cutting table became a place to test the first commission, a small lending library.',
              },
              {
                text: 'Six of us share the room today. Our models still have to fit through the old loading doors.',
              },
            ],
          },
        },
        {
          id: 'people',
          componentSlug: 'team-roster',
          content: {
            eyebrow: 'Office directory',
            title: 'People',
            groups: [
              {
                label: 'Partners',
                members: [
                  { name: 'Hanne Falk', role: 'Public buildings' },
                  { name: 'Eva Ott', role: 'Housing and reuse' },
                ],
              },
              {
                label: 'Project team',
                members: [
                  { name: 'Nils Brandt', role: 'Project architect' },
                  { name: 'Mina Arendt', role: 'Project architect' },
                  { name: 'Lou Evers', role: 'Materials and models' },
                  { name: 'Kaya Rehm', role: 'Office and archives' },
                ],
              },
            ],
          },
        },
        {
          id: 'models',
          componentSlug: 'content-image-frame',
          tone: 'muted',
          content: {
            eyebrow: 'Model room',
            title: 'Working at one to fifty',
            paragraphs: [
              {
                text: 'We cut the first models from the grey board that arrives with paper deliveries. At one to fifty, a hand can move a wall and a small camera can take the place of a visitor.',
              },
            ],
          },
        },
        {
          id: 'process',
          componentSlug: 'feature-steps',
          content: {
            eyebrow: 'Commissions',
            title: 'From drawing to occupation',
            description:
              'The same project architect follows a commission from the first visit to the first winter in use.',
            items: [
              {
                title: 'Survey',
                description:
                  'We spend a day with the people who use the building and record the structure, doors, surfaces and trees worth keeping.',
              },
              {
                title: 'Test',
                description:
                  'Two or three models go on the table together. We compare the cost, daylight and movement through each proposal.',
              },
              {
                title: 'Return',
                description:
                  'After the first winter we walk the building again with its occupants, taking notes for adjustments and future work.',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'Discuss a site' } }],
          },
        },
      ],
    },
    {
      label: 'Journal',
      path: 'journal',
      title: 'Falk Ott — Journal',
      description:
        'Three illustrated field notes on the cast of a stair, the trees of Canal Court and the sound of a reading room.',
      sections: [
        {
          id: 'journal',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'Journal / 2026',
            title: 'Notes from the site',
            description:
              'Short observations from the office notebooks. We return to the same buildings in different weather and at different times of day.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'stair',
          componentSlug: 'content-quote',
          content: {
            eyebrow: '17 June 2026  /  Oldenburg',
            title: 'The hour of the stair',
            paragraphs: [
              {
                text: 'In early summer the shadow of the library parapet reaches the pavement in two clean steps. At noon, the edges line up with the risers for about eight minutes.',
              },
            ],
            quote: 'We came to measure the nosing and stayed to watch the shadow.',
            citation: 'Nils Brandt, notebook 18',
          },
        },
        {
          id: 'trees',
          componentSlug: 'content-image-lead',
          tone: 'muted',
          content: {
            eyebrow: '08 April 2026  /  Hamburg',
            title: 'The fifth spring',
            paragraphs: [
              {
                text: 'The planting plan for Canal Court allowed five years for the tree crowns to touch. This morning the gardener pointed to the first branches meeting over the small stone bench.',
              },
              {
                text: 'The bench was a late addition. A neighbour brought a folding chair down every day during the first summer and left it in the same corner.',
              },
            ],
          },
        },
        {
          id: 'sound',
          componentSlug: 'content-quote',
          content: {
            eyebrow: '19 January 2026  /  Bremen',
            title: 'A quiet threshold',
            paragraphs: [
              {
                text: 'A thick curtain divides the archive entrance from the public stair. On a wet day a visitor can hear a change in the room before the reading desks come into view.',
              },
            ],
            quote: 'Rain on the steel canopy, a few steps, then the soft knock of a book on wood.',
            citation: 'Hanne Falk, notebook 32',
          },
        },
      ],
    },
    {
      label: 'Contact',
      path: 'contact',
      title: 'Falk Ott — Contact',
      description:
        'Directions to the practice, a route for project and publication enquiries, and visiting arrangements for the monthly open workshop.',
      sections: [
        {
          id: 'visit',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'Bremen / Germany',
            title: 'Visit the office',
            paragraphs: [
              {
                text: 'Falk Ott Architekten, 8 Segelmacherhof, Bremen. Walk through the arch beside the boatyard. The entrance to the sail loft is on the left, opposite the slipway.',
              },
              {
                text: 'The step-free entrance faces the river. Ring the office bell and a member of the team will meet you at the lift.',
              },
            ],
          },
        },
        {
          id: 'enquiries',
          componentSlug: 'contact-routing-form',
          content: {
            eyebrow: 'Correspondence',
            title: 'Write to us',
            description:
              'Kaya looks after the office inbox and passes each project enquiry to one of the partners.',
            channels: [
              {
                label: 'New work',
                value: 'office@falkott.example',
                description:
                  'Include the location, intended use and your preferred time for a first visit.',
              },
              {
                label: 'Images and publications',
                value: 'archive@falkott.example',
                description: 'Tell us which project, the publication and your deadline.',
              },
            ],
            formConfigured: true,
            formTitle: 'Project enquiry',
            formDescription:
              'An outline of the site and what you hope to do there is enough to begin.',
            formLabels: ['Name', 'Email', 'Site location', 'Preferred timing', 'About the project'],
            submitLabel: 'Send enquiry',
          },
        },
        {
          id: 'visitors',
          componentSlug: 'faq-split',
          tone: 'muted',
          content: {
            eyebrow: 'Visitor information',
            title: 'Before you arrive',
            description:
              'Appointments are available on weekdays. The open workshop takes place on the first Friday of each month.',
            items: [
              {
                question: 'Do I need to book the workshop?',
                answer:
                  'Individuals can come by between 15:00 and 18:00 on the first Friday. For groups of four or more, please arrange a time by email.',
              },
              {
                question: 'Can I bring drawings to a first meeting?',
                answer:
                  'Yes. A sketch, an old survey or a handful of photographs will help us understand the site. Please leave original archival documents at home.',
              },
              {
                question: 'Are there places to leave a bicycle?',
                answer:
                  'There are covered stands on the river side of the arch. Leave the boatyard gates clear for deliveries.',
              },
            ],
            links: [],
          },
        },
      ],
    },
  ],
  revision: 1,
  schemaVersion: 1,
  slug: 'architecture-office',
  status: 'concept',
  summary:
    'A Bremen architecture practice seen through paired photographs, floor plans and field notes.',
  theme: {
    id: 'architecture-office',
    description:
      'A fixed index sits beside large photographic plates. Fine black type, warm paper and an original floor plan give each project the rhythm of an architectural monograph.',
    swatches: ['#f9f9f6', '#171713', '#c8c5b9'],
  },
  title: 'Architecture Office',
  visualTone: ['Monographic', 'Photographic', 'Quiet'],
}
