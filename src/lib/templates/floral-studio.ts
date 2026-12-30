import type { TemplateShowcase } from './types'

/** A stem list accompanies each plate in the album. The bouquet page reuses the
 * same lists so the flowers chosen in the preview also have an editable home. */
export const veloursSeasons = [
  {
    season: 'Spring',
    flower: 'Double tulip',
    stems: 'Spirea and sweet narcissus',
    colours: ['#ca3920', '#ed961c', '#faf4d4'],
    image: 'spring',
  },
  {
    season: 'Summer',
    flower: 'Garden rose',
    stems: 'Sweet pea and scented geranium',
    colours: ['#8d3248', '#df796c', '#f7cfba'],
    image: 'summer',
  },
  {
    season: 'Autumn',
    flower: 'Apricot dahlia',
    stems: 'Copper beech and rose hips',
    colours: ['#735245', '#ce682e', '#fac893'],
    image: 'autumn',
  },
  {
    season: 'Winter',
    flower: 'White hellebore',
    stems: 'Star jasmine and flowering quince',
    colours: ['#415034', '#bbb886', '#fffcea'],
    image: 'winter',
  },
] as const

export const floralStudioTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'Peach and raspberry garden roses lit against a dark background.',
      height: 1280,
      license: 'Pexels License',
      path: '/templates/floral-studio/summer.webp',
      provenance:
        'Nadezhda Moryak · https://www.pexels.com/photo/pink-flowers-on-dark-background-6434293/',
      width: 1920,
    },
    {
      alt: 'Double tulips in burnt orange, cream and red, opening at different angles.',
      height: 1140,
      license: 'Pexels License',
      path: '/templates/floral-studio/spring.webp',
      provenance:
        'Jeffry Surianto · https://www.pexels.com/photo/photo-of-multicolour-tulip-bouquet-against-black-background-17985428/',
      width: 1710,
    },
    {
      alt: 'Apricot dahlias, blushed at the tips, tucked into dark green leaves.',
      height: 1140,
      license: 'Pexels License',
      path: '/templates/floral-studio/autumn.webp',
      provenance:
        'Irina Iriser · https://www.pexels.com/photo/orange-petaled-flower-in-bloom-1405709/',
      width: 1710,
    },
    {
      alt: 'A white hellebore with a chartreuse centre against deep shade.',
      height: 1792,
      license: 'Pexels License',
      path: '/templates/floral-studio/winter.webp',
      provenance:
        'Bejan Adrian · https://www.pexels.com/photo/close-up-of-hellebore-flowers-in-bloom-36937219/',
      width: 1195,
    },
    {
      alt: 'A hand-tied bouquet of pink and cream flowers laid across brown wrapping paper.',
      height: 853,
      license: 'Pexels License',
      path: '/templates/floral-studio/bundle.webp',
      provenance:
        'Anastasia Koren · https://www.pexels.com/photo/bouquet-of-flowers-on-top-of-a-table-12074474/',
      width: 1280,
    },
    {
      alt: 'Long tables lit by candles under a ceiling of gold lights.',
      height: 1792,
      license: 'Pexels License',
      path: '/templates/floral-studio/evening.webp',
      provenance:
        'Flávio Nascimento · https://www.pexels.com/photo/elegant-dinner-party-with-floral-centerpieces-40041424/',
      width: 1008,
    },
    {
      alt: 'A full urn of rose-coloured flowers reflected in a polished sideboard.',
      height: 967,
      license: 'Pexels License',
      path: '/templates/floral-studio/salon.webp',
      provenance:
        'Matheus Bertelli · https://www.pexels.com/photo/decorative-bouquet-on-table-17023112/',
      width: 1450,
    },
    {
      alt: 'Two florists working on hand-tied flowers at a wooden table.',
      height: 1530,
      license: 'Pexels License',
      path: '/templates/floral-studio/binding.webp',
      provenance:
        'Mahoney Fotos · https://www.pexels.com/photo/crafting-flower-bouquets-at-a-workshop-34501810/',
      width: 1020,
    },
    {
      alt: 'Deep plum peonies gathered in a fluted vase.',
      height: 1500,
      license: 'Pexels License',
      path: '/templates/floral-studio/peonies.webp',
      provenance:
        'Albina White · https://www.pexels.com/photo/close-up-shot-of-peonies-in-a-vase-12246246/',
      width: 1000,
    },
    {
      alt: 'Three roses casting long shadows across a sunlit table.',
      height: 1361,
      license: 'Pexels License',
      path: '/templates/floral-studio/shadows.webp',
      provenance: 'stayhereforu · https://www.pexels.com/photo/still-life-with-roses-16349261/',
      width: 930,
    },
    {
      alt: 'White tapers on either side of a low bowl of roses.',
      height: 900,
      license: 'Pexels License',
      path: '/templates/floral-studio/table.webp',
      provenance:
        'Rene Terp · https://www.pexels.com/photo/bunch-of-flowers-on-wedding-table-10970554/',
      width: 1350,
    },
    {
      alt: 'Small bundles of white flowers and greenery tied with blue ribbon.',
      height: 1349,
      license: 'Pexels License',
      path: '/templates/floral-studio/archive.webp',
      provenance:
        'Filipp Romanovski · https://www.pexels.com/photo/bouquets-of-flowers-on-black-background-18478450/',
      width: 900,
    },
    {
      alt: 'A round dinner table set with rose-coloured linens and glasses.',
      height: 1792,
      license: 'Pexels License',
      path: '/templates/floral-studio/meal.webp',
      provenance:
        'Letícia Alvares · https://www.pexels.com/photo/elegant-dining-setup-with-candles-and-flowers-36239185/',
      width: 1006,
    },
    {
      alt: 'Red and pink flowers kept in buckets near the open window of a workroom.',
      height: 1530,
      license: 'Pexels License',
      path: '/templates/floral-studio/workroom.webp',
      provenance:
        'RDNE Stock project · https://www.pexels.com/photo/pink-flowers-on-brown-wooden-table-8279800/',
      width: 1020,
    },
    {
      alt: 'A glass jug of pink flowers on a dining table beside a votive.',
      height: 867,
      license: 'Pexels License',
      path: '/templates/floral-studio/glass.webp',
      provenance: 'Valeriia Miller · https://www.pexels.com/photo/pink-flowers-on-table-26018022/',
      width: 1300,
    },
    {
      alt: 'Blush peonies in a row across a pink table.',
      height: 1673,
      license: 'Pexels License',
      path: '/templates/floral-studio/apricot.webp',
      provenance:
        'Dagmara Dombrovska · https://www.pexels.com/photo/pink-roses-on-white-table-8893077/',
      width: 1120,
    },
    {
      alt: 'Hands arranging stems in a tall glass vase.',
      height: 1440,
      license: 'Pexels License',
      path: '/templates/floral-studio/foliage.webp',
      provenance:
        'Allan González · https://www.pexels.com/photo/creating-elegant-flower-arrangement-at-a-workshop-31505801/',
      width: 960,
    },
  ],
  category: 'florist',
  description:
    'A Paris flower studio with a seasonal album of cut stems, bouquets for the house, dinner installations, notes from the workroom and a guide to commissioning an arrangement.',
  navigation: [
    { path: '', label: 'Album' },
    { path: 'bouquets', label: 'Bouquets' },
    { path: 'events', label: 'Events' },
    { path: 'atelier', label: 'Atelier' },
    { path: 'visit', label: 'Visit' },
  ],
  pages: [
    {
      title: 'Velours — Floral compositions in Paris',
      label: 'Album',
      path: '',
      description:
        'An album of four seasonal flowers and their companion stems, a hand tie for the house and a candlelit table.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'plate',
          content: {
            eyebrow: 'Atelier floral',
            title: 'Velours',
            description: 'Flowers for private houses and gatherings in Paris.',
            links: [],
            proofItems: [],
          },
        },
        {
          componentSlug: 'content-quote',
          id: 'pace',
          content: {
            eyebrow: 'In the workroom',
            title: 'A loose gathering',
            paragraphs: [
              {
                text: 'On the table this morning, three peonies have opened far enough to hide the vase. We take one out and let it rest on the marble.',
              },
            ],
            quote:
              'I like the moment a flower begins to lean. It tells me where to put the next stem.',
            citation: 'Maëlle, founder of Velours',
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'mirror',
          tone: 'contrast',
          content: {
            eyebrow: 'An evening at home',
            title: 'Double the roses',
            paragraphs: [
              {
                text: 'A mirror ran the length of the dining room. We set one large bowl at the end of the table and watched the reflection fill the space behind the guests.',
              },
              {
                text: 'At dusk we moved the candles closer to the glass. The last roses opened over dessert.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'first-letter',
          tone: 'muted',
          content: {
            title: 'An invitation',
            paragraphs: [
              {
                text: 'Tell us about the room and the hour you would like it to come alive. A photograph of the mantelpiece or a swatch of linen makes a good beginning.',
              },
              {
                text: 'For a hand tie, a dinner or a weekly vase, write to bonjour@velours.example with a date and a Paris address.',
              },
            ],
            links: [],
          },
        },
      ],
    },
    {
      title: 'Velours — Bouquets for the house',
      label: 'Bouquets',
      path: 'bouquets',
      description:
        'A field guide to four hand-tied bouquets, choosing a vase and keeping fresh flowers at home.',
      sections: [
        {
          componentSlug: 'content-image-lead',
          id: 'hand-tied',
          content: {
            eyebrow: 'Bouquets',
            title: 'Flowers to carry',
            paragraphs: [
              {
                text: 'The smallest bouquet fits in one hand. We bind it just below the leaves and wrap the stems in damp linen for the walk home.',
              },
              {
                text: 'Let us know if you already have a vase. Its opening tells us how wide to make the bunch.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-rows',
          id: 'calendar',
          tone: 'muted',
          content: {
            eyebrow: 'The cutting year',
            title: 'Four hand ties',
            paragraphs: [
              {
                text: 'The first flower sets the colour. Two companions give each bunch its line and scent. The market decides the exact week.',
              },
            ],
            rows: veloursSeasons.map(({ season, flower, stems }) => ({
              title: flower,
              description: season + ' · ' + stems + '.',
            })),
          },
        },
        {
          componentSlug: 'content-feature-split',
          id: 'quiet',
          content: {
            eyebrow: 'At home',
            title: 'When the paper comes off',
            paragraphs: [
              {
                text: 'Set out a clean vase before you unwrap the flowers. Leave the tie in place for a compact shape or cut it to let the stems fall wide.',
              },
            ],
            features: [
              {
                title: 'First cut',
                description: 'Trim each stem at an angle and remove leaves below the water line.',
              },
              {
                title: 'Each morning',
                description: 'Refresh the water and turn the vase away from direct sun.',
              },
            ],
          },
        },
        {
          componentSlug: 'faq-split',
          id: 'house-notes',
          tone: 'contrast',
          content: {
            title: 'Sending flowers',
            items: [
              {
                question: 'May I choose a colour?',
                answer:
                  'Send a photograph or name a shade you love. We will suggest flowers in that range when we see the market list.',
              },
              {
                question: 'Can you include a note?',
                answer:
                  'Write your message exactly as you would like it to appear. We copy it by hand on a small folded card.',
              },
              {
                question: 'What about a weekly vase?',
                answer:
                  'Choose a regular day with the studio. We take back the empty vase when the next arrangement arrives.',
              },
            ],
            links: [],
          },
        },
      ],
    },
    {
      title: 'Velours — Dinners and celebrations',
      label: 'Events',
      path: 'events',
      description:
        'A supper for twelve, the ceremony flowers that travelled with the guests and a guide to planning an installation.',
      sections: [
        {
          componentSlug: 'content-feature-split',
          id: 'supper',
          tone: 'contrast',
          content: {
            eyebrow: 'Private events',
            title: 'After the lamps come on',
            paragraphs: [
              {
                text: 'We visited this dining room twice. At noon it called for white flowers. By six, in the light of the brass lamps, the same petals had turned gold.',
              },
            ],
            features: [
              { title: 'Occasion', description: 'A wedding supper for twelve.' },
              { title: 'Flowers', description: 'Tea roses, clematis and fine trailing jasmine.' },
            ],
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'conversation',
          content: {
            eyebrow: 'The long table',
            title: 'Below the candle line',
            paragraphs: [
              {
                text: 'We sat down opposite each other before cutting a single stem. Everything between us had to fit below the line of sight.',
              },
              {
                text: 'Small bowls carried the flowers down the table, leaving room for bread and a bottle at each end.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-quote',
          id: 'ribbons',
          tone: 'muted',
          content: {
            eyebrow: 'Flowers to wear',
            title: 'At the door',
            paragraphs: [
              {
                text: 'We tied each sprig with washed blue silk, wrote the guest’s name on the tail and pinned them in rows beside the door.',
              },
            ],
            quote:
              'My father carried his buttonhole home on the train and kept it in an eggcup for a week.',
            citation: 'Inès, a June bride',
          },
        },
        {
          componentSlug: 'faq-split',
          id: 'brief',
          content: {
            title: 'A first meeting',
            items: [
              {
                question: 'What should we bring?',
                answer:
                  'A floor plan, the date, a guest count and the time you expect to sit down. A photograph of the tableware is particularly useful.',
              },
              {
                question: 'Who looks after the room?',
                answer:
                  'Our team takes care of the vases, installation and collection. We agree the access times with your venue before the day.',
              },
              {
                question: 'Can the flowers go home with guests?',
                answer:
                  'Yes. We can make small tied bunches that lift out of the table vessels after the meal.',
              },
            ],
            links: [],
          },
        },
      ],
    },
    {
      title: 'Velours — Inside the atelier',
      label: 'Atelier',
      path: 'atelier',
      description:
        'Meet the florists at Velours and follow a working day from the first market trolley to the final delivery.',
      sections: [
        {
          componentSlug: 'content-quote',
          id: 'hands',
          content: {
            eyebrow: 'The atelier',
            title: 'Four hands, one table',
            paragraphs: [
              {
                text: 'Maëlle opened Velours in a former framing shop. Her sister Camille joined her a year later. They still work from opposite ends of the same oak table.',
              },
            ],
            quote: 'We turn the vase between us. My sister always catches the gap I missed.',
            citation: 'Maëlle, Paris XI',
          },
        },
        {
          componentSlug: 'content-rows',
          id: 'day',
          tone: 'contrast',
          content: {
            eyebrow: 'A Thursday in June',
            title: 'From market to mantel',
            paragraphs: [
              { text: 'Three moments from the day we filled a house on rue de Charonne.' },
            ],
            rows: [
              {
                title: 'The first buckets',
                description:
                  'At six we find coral peonies in three stages of opening. Camille takes two bunches of each.',
              },
              {
                title: 'A short pause',
                description:
                  'The flowers drink in the cool workroom. We set the stems side by side and choose a few long branches for the hall.',
              },
              {
                title: 'The last vase',
                description:
                  'At five we carry the smallest vase upstairs. Two roses lean into the last strip of light beside the window.',
              },
            ],
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'week',
          content: {
            eyebrow: 'House flowers',
            title: 'The same room each Friday',
            paragraphs: [
              {
                text: 'A standing arrangement gives us time to learn a room. We know when the sun reaches this table, which chair the cat prefers and where the post gets put down.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'returns',
          tone: 'muted',
          content: {
            title: 'A shelf of vessels',
            paragraphs: [
              {
                text: 'We lend our bowls and vases for the life of an arrangement. A little pencil number under the foot tells us which shelf they belong on.',
              },
              {
                text: 'Bring an empty vessel back to the workroom during collection hours or leave it with us at the next delivery.',
              },
            ],
            links: [],
          },
        },
      ],
    },
    {
      title: 'Velours — Visit and commissions',
      label: 'Visit',
      path: 'visit',
      description:
        'Collection hours in Paris, the courtyard entrance and what to send when arranging a bouquet or event.',
      sections: [
        {
          componentSlug: 'content-feature-split',
          id: 'courtyard',
          content: {
            eyebrow: 'Paris XI',
            title: 'Through the courtyard',
            paragraphs: [
              {
                text: 'At 8 passage du Ruban, walk past the bicycle racks to the green double doors. The studio looks onto a small courtyard.',
              },
            ],
            features: [
              { title: 'Collections', description: 'Thursday to Saturday, 11am to 6pm.' },
              { title: 'Appointments', description: 'Wednesday afternoons by arrangement.' },
            ],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'write',
          tone: 'contrast',
          content: {
            title: 'Write to Velours',
            paragraphs: [
              {
                text: 'Reach both florists at bonjour@velours.example. Include your name, the occasion, a date and whether you would like collection or delivery.',
              },
              {
                text: 'For a dinner, send the table measurements and a photograph taken near the hour your guests will arrive.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-quote',
          id: 'sample',
          tone: 'muted',
          content: {
            eyebrow: 'Before a visit',
            title: 'A fragment of colour',
            paragraphs: [
              {
                text: 'Bring a ribbon, a napkin or a sketch. You are welcome to bring the vase itself. We can try a stem or two while you are here.',
              },
            ],
            quote:
              'A guest once brought the lining of her grandfather’s jacket. We found the exact shade of plum in a peony.',
            citation: 'Camille, florist at Velours',
          },
        },
        {
          componentSlug: 'faq-accordion',
          id: 'access',
          content: {
            title: 'At the studio',
            items: [
              {
                question: 'Can I visit without an appointment?',
                answer:
                  'Drop in during collection hours to return a vase or pick up a confirmed bouquet. For design work, arrange a time with us first.',
              },
              {
                question: 'Is there step-free access?',
                answer:
                  'The right-hand courtyard gate opens onto a level route to the worktable. Tell us when you expect to arrive and we will open both doors.',
              },
              {
                question: 'Can a friend collect my flowers?',
                answer:
                  'Send their name before they come. We will keep the bouquet in water until they reach the studio.',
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
  slug: 'floral-studio',
  status: 'concept',
  summary:
    'A Paris florist’s seasonal flower album, hand-tied bouquets, evening installations and courtyard workroom.',
  theme: {
    id: 'floral-studio',
    description:
      'Pale lettering across shadowed flowers, ink-dark plum, warm blush pages and the fine pen strokes of a florist’s signature.',
    swatches: ['#24101f', '#f4d9d2', '#fffbef'],
  },
  title: 'Floral Studio',
  visualTone: ['Romantic', 'Botanical', 'Chiaroscuro'],
}
