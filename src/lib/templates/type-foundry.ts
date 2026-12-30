import type { TemplateShowcase } from './types'

const studies = [
  {
    title: 'Fold / 03',
    description:
      'A folding programme for a small press fair. The spine has room for six characters and a slash.',
  },
  {
    title: 'Relay FM',
    description:
      'A poster for an all-night broadcast. The frequency has to read from the far side of the road.',
  },
]

export const typeFoundryTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'A black spiral of overlapping elliptical rings on lemon paper',
      path: '/templates/type-foundry/orbit.svg',
      width: 1200,
      height: 900,
      license: 'MIT',
      provenance: 'Original optical drawing for Sorts Bureau by Payload Components',
    },
    {
      alt: 'A stack of folded lavender leaves with black slits along the spine',
      path: '/templates/type-foundry/fold.svg',
      width: 1200,
      height: 900,
      license: 'MIT',
      provenance: 'Original programme study for Sorts Bureau by Payload Components',
    },
    {
      alt: 'An orange field of black radio waves crossing a white horizon',
      path: '/templates/type-foundry/relay.svg',
      width: 1200,
      height: 900,
      license: 'MIT',
      provenance: 'Original poster study for Sorts Bureau by Payload Components',
    },
    {
      alt: 'Four modular shapes built from circles, notches and bars',
      path: '/templates/type-foundry/sorts.svg',
      width: 1200,
      height: 900,
      license: 'MIT',
      provenance: 'Original geometric type case for Sorts Bureau by Payload Components',
    },
  ],
  category: 'typography',
  description:
    'Sorts Bureau is a fictional type studio publishing a specimen of Unbounded. The preview pairs a live typesetter with a glyph sheet, two design studies, studio notes and the actual font credits.',
  navigation: [
    { label: 'Tester', path: '' },
    { label: 'Glyphs', path: 'glyphs' },
    { label: 'In use', path: 'in-use' },
    { label: 'Studio', path: 'studio' },
    { label: 'Credits', path: 'credits' },
  ],
  pages: [
    {
      label: 'Tester',
      path: '',
      title: 'Sorts Bureau — Unbounded type tester',
      description:
        'Set your own line in Unbounded and compare the width of its letters at different sizes and weights.',
      sections: [
        {
          componentSlug: 'content-columns',
          id: 'introduction',
          content: {
            title: 'Shape study',
            eyebrow: '01 / Unbounded',
            paragraphs: [
              {
                text: 'Start with a short line. Ag&? puts a flat foot, a descender, a tight knot and a curve in the same space.',
              },
              {
                text: 'Move from 200 to 900. Follow the white space inside the ampersand as the black strokes grow into it.',
              },
            ],
          },
        },
        {
          componentSlug: 'feature-cards-media',
          id: 'studies',
          content: {
            title: 'Two print tests',
            eyebrow: 'In use / 01—02',
            items: studies,
            links: [],
          },
        },
        {
          componentSlug: 'feature-steps',
          id: 'method',
          tone: 'contrast',
          content: {
            title: 'Make a proof',
            eyebrow: 'Try this',
            items: [
              {
                title: 'Type a name',
                description:
                  'Use a real name with an awkward pair of letters. Keep the punctuation you expect to print.',
              },
              {
                title: 'Set the weight',
                description:
                  'Start at 400. Push the slider up to 900 and watch how the gaps change between letters.',
              },
              {
                title: 'Step away',
                description:
                  'Reduce the size until the word fits in one glance. Can you still see the dot on the question mark?',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'faq-split',
          id: 'tester-faq',
          content: {
            title: 'About the tester',
            items: [
              {
                question: 'What do the two controls change?',
                answer:
                  'Size scales the proof to your screen. Weight changes the outlines inside one variable font file.',
              },
              {
                question: 'Why did my line break?',
                answer:
                  'The setting wraps inside the proof area. Try a smaller size to compare long words on the same line.',
              },
              {
                question: 'Where does my text go?',
                answer:
                  'The tester renders your line in this browser. Reset restores the opening specimen.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'call-to-action-centered',
          id: 'tester-next',
          tone: 'muted',
          content: {
            title: 'Try a tricky pair.',
            description: 'The glyph sheet puts a capital I beside a lowercase l and the number 1.',
            links: [{ link: { label: 'See the glyphs', appearance: 'default' } }],
          },
        },
      ],
    },
    {
      label: 'Glyphs',
      path: 'glyphs',
      title: 'Sorts Bureau — Latin glyph sheet',
      description:
        'Compare capitals, lowercase letters, accents, numbers and punctuation in the Latin subset of Unbounded.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'glyph-cover',
          tone: 'contrast',
          content: {
            title: 'Aa ß Ø',
            eyebrow: 'Unbounded / Latin sheet',
            description:
              'A selection of letters and signs from the file used in the tester. Set a familiar pair beside a stranger.',
            proofItems: [],
            links: [],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'capitals',
          content: {
            title: 'Upper & lower',
            eyebrow: '01 / Alphabet',
            paragraphs: [
              { text: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
              { text: 'abcdefghijklmnopqrstuvwxyz' },
            ],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'numbers',
          tone: 'muted',
          content: {
            title: 'Figures & signs',
            eyebrow: '02 / Punctuation',
            paragraphs: [{ text: '0123456789' }, { text: '&!?*()[]{}+÷×=@%' }],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'accents',
          content: {
            title: 'Above & below',
            eyebrow: '03 / Diacritics',
            paragraphs: [{ text: 'ÀÁÂÃÄÅÆÇÈÉÊËÑØÜ' }, { text: 'àáâãäåæçèéêëñøü' }],
          },
        },
        {
          componentSlug: 'feature-split',
          id: 'comparisons',
          tone: 'contrast',
          content: {
            title: 'Look twice',
            eyebrow: '04 / Similar shapes',
            items: [
              {
                title: 'Il1',
                description:
                  'Set the capital I, lowercase l and numeral 1 in a room number. Read the three back in reverse order.',
              },
              {
                title: 'O0',
                description:
                  'Try the capital letter and the zero at the end of a platform sign. Cover the surrounding word.',
              },
              {
                title: 'AV',
                description:
                  'Two diagonals leave a pocket of white space. Compare it with the space between two upright Hs.',
              },
            ],
            links: [],
          },
        },
      ],
    },
    {
      label: 'In use',
      path: 'in-use',
      title: 'Sorts Bureau — Unbounded in use',
      description:
        'Two original print studies put the same variable family on the spine of a programme and a radio poster.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'work-cover',
          content: {
            title: 'In use',
            eyebrow: 'Two studies / One family',
            description:
              'A few centimetres of folded paper. A wall across the street. We set the same letters for two very different reading distances.',
            proofItems: [],
            links: [],
          },
        },
        {
          componentSlug: 'content-feature-split',
          id: 'fold',
          content: {
            title: studies[0].title,
            eyebrow: '01 / Programme',
            paragraphs: [
              { text: studies[0].description },
              {
                text: 'Fold the sheet before judging the title. A wide F on the flat page loses its first stem if the fold drifts.',
              },
            ],
            features: [
              { title: 'Format', description: 'A3 folded twice to A5. Black ink on lilac stock.' },
              { title: 'Setting', description: 'Unbounded 540 for the title, 350 for the index.' },
            ],
          },
        },
        {
          componentSlug: 'content-feature-split',
          id: 'relay',
          tone: 'contrast',
          content: {
            title: studies[1].title,
            eyebrow: '02 / Street poster',
            paragraphs: [
              { text: studies[1].description },
              {
                text: 'The station name sits high on the sheet. A band of signal waves carries the eye down to the frequency.',
              },
            ],
            features: [
              { title: 'Format', description: 'A1 portrait. Two inks on uncoated paper.' },
              { title: 'Setting', description: 'Unbounded 900 for the name, 650 for the figures.' },
            ],
          },
        },
        {
          componentSlug: 'content-quote',
          id: 'proof-note',
          tone: 'muted',
          content: {
            title: 'The wall test',
            eyebrow: 'Press note / 12',
            paragraphs: [
              {
                text: 'We print the small version first. A postcard at arm’s length is a quick way to compare two versions before committing to a full sheet.',
              },
            ],
            quote:
              'The station name worked on the wall. It took a second proof to get the decimal point back.',
            citation: 'Noa Hart, print editor',
          },
        },
        {
          componentSlug: 'call-to-action-centered',
          id: 'work-next',
          content: {
            title: 'Set the frequency.',
            description:
              'Type 87.6 in the tester. Increase the weight until the full stop holds its own beside the figures.',
            links: [{ link: { label: 'Open the tester', appearance: 'default' } }],
          },
        },
      ],
    },
    {
      label: 'Studio',
      path: 'studio',
      title: 'Sorts Bureau — Inside the studio',
      description:
        'Meet the two editors behind Sorts Bureau and follow one specimen from an initial reading test to the press.',
      sections: [
        {
          componentSlug: 'content-image-lead',
          id: 'studio-cover',
          content: {
            title: 'Sorts Bureau',
            eyebrow: 'Type & printed matter',
            paragraphs: [
              {
                text: 'We make small editions about type. Each begins with a family we admire and a question we can answer by printing it.',
              },
              {
                text: 'For the first issue we took Unbounded out of the font menu and put it on a folded programme and a street poster.',
              },
            ],
          },
        },
        {
          componentSlug: 'feature-split',
          id: 'editors',
          tone: 'contrast',
          content: {
            title: 'At the desk',
            eyebrow: 'Two editors',
            items: [
              {
                title: 'Noa Hart',
                description:
                  'Print editor. Noa lays out the sheets, folds the dummies and keeps the proofs that went wrong.',
              },
              {
                title: 'Kit Sato',
                description:
                  'Type editor. Kit tests the browser settings and marks the places where the printed line reads differently.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-rows',
          id: 'process',
          content: {
            title: 'On the bench',
            eyebrow: 'Studio routine',
            paragraphs: [
              { text: 'Every issue spends a week moving between the screen and the cutting mat.' },
            ],
            rows: [
              {
                title: 'Monday / Collect',
                description:
                  'Gather names, street numbers and short lines from the place where the design will be read.',
              },
              {
                title: 'Wednesday / Print',
                description:
                  'Set the same line three times and mark the weight in the margin of each sheet.',
              },
              {
                title: 'Friday / Read',
                description:
                  'Take the proof to its intended distance. Write down the first word you can read and the last mark to disappear.',
              },
            ],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'studio-desk',
          tone: 'muted',
          content: {
            title: 'Send a brief',
            eyebrow: 'Studio correspondence',
            paragraphs: [
              {
                text: 'Tell us what you are setting, where someone will encounter it and how much room the letters have.',
              },
              {
                text: 'Studio enquiries go to desk@sortsbureau.example. Include a rough size and the languages you need to set.',
              },
            ],
          },
        },
        {
          componentSlug: 'call-to-action-centered',
          id: 'studio-next',
          content: {
            title: 'Behind the letters',
            description:
              'The credits separate our specimen design from the design of the typeface itself.',
            links: [{ link: { label: 'Read the credits', appearance: 'default' } }],
          },
        },
      ],
    },
    {
      label: 'Credits',
      path: 'credits',
      title: 'Sorts Bureau — Font credits and files',
      description:
        'Identify the creators of Unbounded, the variable file used in this edition and the license distributed with it.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'credits-cover',
          tone: 'muted',
          content: {
            title: 'Colophon',
            eyebrow: 'Edition 01 / Unbounded',
            description:
              'A record of the people, font file and source material behind this edition.',
            links: [],
            proofItems: [],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'design-credit',
          content: {
            title: 'Type design',
            eyebrow: '01 / Unbounded',
            paragraphs: [
              {
                text: 'Google Fonts credits NaN as the designer of Unbounded. The project brought together Studio Koto, NaN, Parity Technologies and Web3 Foundation for Polkadot.',
              },
              {
                text: 'Copyright 2022 The Unbounded Project Authors. The font ships under the SIL Open Font License, version 1.1.',
              },
            ],
          },
        },
        {
          componentSlug: 'feature-steps',
          id: 'file-credit',
          tone: 'contrast',
          content: {
            title: 'File details',
            eyebrow: '02 / Browser specimen',
            items: [
              {
                title: 'Latin',
                description:
                  'The tester uses the Latin subset. Your browser may use another font when a character falls outside that file.',
              },
              {
                title: '200–900',
                description:
                  'The wght axis runs continuously from ExtraLight to Black. The tester moves in steps of ten.',
              },
              {
                title: 'WOFF2',
                description:
                  'Fontsource packages the normal, variable cut. This edition serves a local copy of version 5.3.1 of that package.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-quote',
          id: 'art-credit',
          content: {
            title: 'Art direction',
            eyebrow: '03 / The edition',
            paragraphs: [
              {
                text: 'The Sorts Bureau wordmark, optical drawings and two print studies were made for this fictional studio. Fold and Relay FM are sample projects.',
              },
            ],
            quote:
              'A specimen is a chance to separate what the type designer drew from what the typesetter did.',
            citation: 'Kit Sato, type editor',
          },
        },
        {
          componentSlug: 'faq-card',
          id: 'source-faq',
          tone: 'muted',
          content: {
            title: 'Source notes',
            items: [
              {
                question: 'Where is the license?',
                answer:
                  'The footer links to the full copyright notice and the SIL Open Font License included with this edition.',
              },
              {
                question: 'Is this the complete family?',
                answer:
                  'This page serves one Latin file. The upstream Unbounded project includes other scripts, additional glyphs and design sources.',
              },
              {
                question: 'Which settings open the specimen?',
                answer:
                  'The default line is Ag&? at weight 800. Its starting size adapts to the width of the page.',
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
  slug: 'type-foundry',
  status: 'concept',
  summary:
    'A graphic type specimen with a live weight and size tester, a Latin glyph sheet and two original print studies.',
  theme: {
    id: 'type-foundry',
    description:
      'Black Unbounded letterforms on lemon proofs. Ruled controls, a geometric printer’s mark and original optical prints carry the studio identity.',
    swatches: ['#edff29', '#11110f', '#c0b1ff'],
  },
  title: 'Type Foundry',
  visualTone: ['Experimental', 'Graphic', 'Swiss'],
}
