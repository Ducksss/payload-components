import type { TemplatePage, TemplateShowcase } from './types'

/* A fictional hut-walking operator. These short trip outlines illustrate the
   editorial content of the site and are not trail directions or bookings. */
type Walk = {
  path: string
  name: string
  distance: number
  description: string
  start: string
  stages: { title: string; description: string }[]
  hut: { title: string; text: string }
  notebook: { title: string; text: string }
  questions: { question: string; answer: string }[]
}

const walks: Walk[] = [
  {
    path: 'giau',
    name: 'Passo Giau',
    distance: 28,
    description: 'A long weekend among the meadows and rock towers west of Cortina.',
    start: 'Cortina',
    stages: [
      {
        title: 'Up from the larches',
        description:
          'We meet beside the old station in Cortina. A short ride puts us at the edge of the woods. Our first walk ends on a bench outside the hut, where you can usually hear the cows before you see them.',
      },
      {
        title: 'The high pastures',
        description:
          'Today belongs to the open grassland around Giau. Lunch comes out of the rucksacks at the pass. Leave room for a slice of buckwheat cake when we get in.',
      },
      {
        title: 'A last look at Ra Gusela',
        description:
          'The tower behind the hut catches the early light. After breakfast we spend the morning walking down through the trees, with time for lunch in Cortina before the afternoon buses.',
      },
    ],
    hut: {
      title: 'The boot room',
      text: 'Hang your wet jacket on the peg above your boots. The hut keeps a basket of felt slippers at the door, and you’ll hear the clatter of the kitchen from the stairs.',
    },
    notebook: {
      title: 'The hour before supper',
      text: 'The day visitors have gone down the pass. From the terrace, the only moving things are clouds and the long shadow of Ra Gusela coming across the grass.',
    },
    questions: [
      {
        question: 'How many nights are in the huts?',
        answer:
          'Two, in two different huts. We leave our overnight bags in Cortina and carry what we need for the weekend.',
      },
      {
        question: 'Is there time for a slow start?',
        answer:
          'Our first meeting is at ten. The second morning starts earlier so we can take a long midday break up on the grass.',
      },
    ],
  },
  {
    path: 'seceda',
    name: 'Seceda',
    distance: 37,
    description: 'Four days above Val Gardena, from hay barns to the pale teeth of the Odle.',
    start: 'Ortisei',
    stages: [
      {
        title: 'The wooden barns',
        description:
          'We leave the cafés of Ortisei behind and walk among old hay barns. The family at our first hut keeps a notebook of the wildflowers beside the terrace.',
      },
      {
        title: 'The edge of the grass',
        description:
          'On the shoulder of Seceda the meadow falls away into a wall of grey rock. We bring lunch for a long stop here, then head on to a second hut in the pastures.',
      },
      {
        title: 'Below the Odle',
        description:
          'The path beneath the towers changes colour with every bend. Today is the longest outing, with a late return to the same hut for a second night.',
      },
      {
        title: 'Coffee in the valley',
        description:
          'The sound of water follows us into the woods. We take a final break by the stream before coming back to Ortisei for coffee at the table where we first met.',
      },
    ],
    hut: {
      title: 'Two nights in one place',
      text: 'Leave your sleeping liner on the bunk and borrow a small day bag for the third morning. That evening, the same carving in the wooden bedstead tells you you’re home.',
    },
    notebook: {
      title: 'First light on the Odle',
      text: 'In the half-hour before breakfast the valley is still blue. A little gold appears on the points of the range, then travels down the stone like a tide.',
    },
    questions: [
      {
        question: 'Why start in Ortisei?',
        answer:
          'Our walks begin and end in the same valley. It gives you a place to leave a suitcase and a familiar meeting point when you come back.',
      },
      {
        question: 'Which day is the longest?',
        answer:
          'Allow most of the third day for the walk below the Odle. We keep the last morning short so there is time to get back to town.',
      },
    ],
  },
  {
    path: 'tre-cime',
    name: 'Tre Cime',
    distance: 46,
    description: 'Five days of limestone, high lakes and early starts in the eastern Dolomites.',
    start: 'Dobbiaco',
    stages: [
      {
        title: 'Into the valley',
        description:
          'We gather at the station in Dobbiaco, share out the picnic and take the morning bus to the trail. The first night is beside the tree line.',
      },
      {
        title: 'White stone',
        description:
          'The woods thin and the footpath turns to pale gravel. We settle in at the high hut in time to watch its shadow stretch across the basin.',
      },
      {
        title: 'The three towers',
        description:
          'We spend an unhurried day looking at the same three peaks from different sides. At lunch, compare the outline in your sketchbook with the one you drew at breakfast.',
      },
      {
        title: 'An afternoon by the water',
        description:
          'The longest stretch of walking comes before lunch. We finish the day beside a pair of lakes with the last of the bread and cheese from the hut.',
      },
      {
        title: 'Back among the pines',
        description:
          'A slow descent takes us into the shade. At the bottom we trade boots for spare shoes and catch a ride back to the station.',
      },
    ],
    hut: {
      title: 'The early table',
      text: 'Breakfast is laid out the night before. At first light the hut keeper brings coffee and warm milk in two enamel pots. Everyone packs their own lunch before we leave.',
    },
    notebook: {
      title: 'A different skyline',
      text: 'At noon sunlight fills every corner of the basin. By supper the pale rock has darkened to violet, and the last light is sitting in a thin line along the tops.',
    },
    questions: [
      {
        question: 'Where do we spend the four nights?',
        answer:
          'We stay at three huts. The middle two nights are under the same roof, so our walk around the towers starts and ends at the same table.',
      },
      {
        question: 'What makes this the longest walk?',
        answer:
          'The fourth morning covers the most ground of any of our trips. The first and final days are shorter, with time set aside for the bus at either end.',
      },
    ],
  },
]

/* Keep the cover switcher, the home comparison and each itinerary in sync.
   The interactive controls live in the shell. The route text also projects
   into the corresponding Payload fields without client-only dependencies. */
export const outdoorWalks = walks.map(({ path, name, distance, stages }) => ({
  path,
  name,
  facts: [stages.length + ' days', distance + ' km', stages.length - 1 + ' hut nights'],
}))

const itineraryPages: TemplatePage[] = walks.map((walk, index) => {
  const { path, name, facts } = outdoorWalks[index]
  return {
    path,
    label: name,
    title: 'Passo Nord — ' + name,
    description: walk.description + ' Meet in ' + walk.start + ' for ' + facts[0] + ' on foot.',
    sections: [
      {
        id: 'trip',
        componentSlug: 'hero-video',
        content: {
          eyebrow: 'Walk 0' + (index + 1) + ' / ' + walk.start,
          title: name,
          description: walk.description,
          proofItems: facts.map((label) => ({ label })),
          links: [],
        },
      },
      {
        id: 'stages',
        componentSlug: 'content-rows',
        content: {
          eyebrow: 'The itinerary',
          title: 'Day by day',
          paragraphs: [
            {
              text:
                'We start and finish in ' +
                walk.start +
                '. This is how our ' +
                facts[1] +
                ' walk usually unfolds.',
            },
          ],
          rows: walk.stages,
        },
      },
      {
        id: 'overnight',
        componentSlug: 'content-columns',
        tone: 'muted',
        content: {
          eyebrow: 'Under the roof',
          title: walk.hut.title,
          paragraphs: [{ text: walk.hut.text }],
          links: [],
        },
      },
      {
        id: 'field-note',
        componentSlug: 'content-image-lead',
        tone: 'contrast',
        content: {
          eyebrow: 'From the notebook',
          title: walk.notebook.title,
          paragraphs: [{ text: walk.notebook.text }],
          links: [],
        },
      },
      {
        id: 'route-faq',
        componentSlug: 'faq-split',
        content: {
          eyebrow: 'Before you set out',
          title: 'About this walk',
          items: walk.questions,
          links: [],
        },
      },
    ],
  }
})

const navigation = [
  { label: 'Overview', path: '' },
  ...outdoorWalks.map(({ name, path }) => ({ label: name, path })),
  { label: 'Trip planner', path: 'planner' },
]

export const outdoorAdventureTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'A single trail winds through high grass toward the rock tower at Passo Giau.',
      height: 1368,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/giau.webp',
      provenance:
        'Nicola Pavan · https://unsplash.com/photos/green-grass-field-near-rocky-mountain-under-white-clouds-during-daytime-ySIhrENsguE',
      width: 2048,
    },
    {
      alt: 'Walkers and cables below the jagged ridge at Seceda.',
      height: 1280,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/seceda.webp',
      provenance:
        'Matteo Tiraboschi · https://unsplash.com/photos/people-walking-on-green-grass-field-near-mountain-under-white-clouds-during-daytime-seV-NPnuWcc',
      width: 1920,
    },
    {
      alt: 'Three stone towers seen through an opening in a dark rock wall.',
      height: 1280,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/tre-cime.webp',
      provenance:
        'Jan Valečka · https://unsplash.com/photos/brown-and-gray-rock-formation-2sxvjKRowvw',
      width: 1920,
    },
    {
      alt: 'A pale track crosses the green saddle under a limestone summit.',
      height: 680,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/pass.webp',
      provenance: 'Sven · https://unsplash.com/photos/a-road-on-a-mountain-dl6VBjCUbaM',
      width: 960,
    },
    {
      alt: 'Hikers overlook the cloud drifting up a steep green ridge.',
      height: 850,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/ridge.webp',
      provenance:
        'Luca · https://unsplash.com/photos/a-couple-of-people-standing-on-top-of-a-mountain-NRh3WekkeOA',
      width: 960,
    },
    {
      alt: 'The first sunlight reaches the top of a group of Dolomite spires.',
      height: 800,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/alpenglow.webp',
      provenance:
        'Gabor Kozmon · https://unsplash.com/photos/a-very-tall-mountain-with-some-snow-on-it-oYqd_hgMC8E',
      width: 1030,
    },
    {
      alt: 'The timber gable of an alpine hut reflected in the pond outside.',
      height: 790,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/rifugio.webp',
      provenance:
        'Florian Dormann · https://unsplash.com/photos/a-mountain-range-is-reflected-in-the-still-water-of-a-lake-TkGaDKWe6nk',
      width: 1230,
    },
    {
      alt: 'Backpackers walk in single file through golden grass.',
      height: 730,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/party.webp',
      provenance:
        'Benjamin Chambon · https://unsplash.com/photos/people-hiking-on-mountain-trail-zO0le9E7Ono',
      width: 1100,
    },
    {
      alt: 'Yellow wildflowers and daisies in a high alpine meadow.',
      height: 740,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/flowers.webp',
      provenance:
        'Tim Krisztian · https://unsplash.com/photos/a-field-of-wildflowers-and-daisies-in-front-of-a-mountain-range-uAZTXWd6ZFU',
      width: 900,
    },
    {
      alt: 'A dark timber barn on a grassy hillside under low clouds.',
      height: 660,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/barn.webp',
      provenance:
        'Michele Tardivo · https://unsplash.com/photos/wooden-house-on-grass-field-on-hill-under-cloudy-sky-at-daytime-G0OnHccvwcA',
      width: 940,
    },
    {
      alt: 'The sun drops behind a mountain valley lined with dark green pines.',
      height: 760,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/valley.webp',
      provenance:
        'Lars Eisenberg · https://unsplash.com/photos/a-view-of-a-mountain-range-with-trees-in-the-foreground-G_nYf48psXk',
      width: 1350,
    },
    {
      alt: 'Warm light breaks through the mist along the Seceda ridge.',
      height: 820,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/morning.webp',
      provenance: 'Guillaume Briard · https://unsplash.com/photos/mountain-photography-QegnXyECDfw',
      width: 1120,
    },
    {
      alt: 'Two hikers walk past a single larch tree on open pasture.',
      height: 730,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/larch.webp',
      provenance:
        'Mattia Bericchia · https://unsplash.com/photos/person-in-red-shirt-walking-on-green-grass-field-near-green-trees-and-mountains-during-daytime-tqPcU28uUW0',
      width: 980,
    },
    {
      alt: 'A walker in a green jacket on a limestone path below the peaks.',
      height: 710,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/scree.webp',
      provenance:
        'Hikerwise.com · https://unsplash.com/photos/a-man-hiking-up-a-trail-in-the-mountains-l3fkqYm1_5E',
      width: 1060,
    },
    {
      alt: 'A cluster of high mountain buildings and footpaths seen from above.',
      height: 714,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/roof.webp',
      provenance:
        'David Sousa · https://unsplash.com/photos/white-and-brown-house-on-top-of-hill-6o8P5w5nSD4',
      width: 950,
    },
    {
      alt: 'A winding road and a small cabin below the peaks at Gardena Pass.',
      height: 835,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/dusk.webp',
      provenance:
        'Intricate Explorer · https://unsplash.com/photos/dramatic-mountain-valley-with-a-winding-road-and-cabin-L6-l45Y_om0',
      width: 1360,
    },
    {
      alt: 'Golden larches stand beneath a line of crags.',
      height: 740,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/forest.webp',
      provenance:
        'sara nudaveritas · https://unsplash.com/photos/green-grass-field-near-snow-covered-mountain-during-daytime-S9xIDIOlWKU',
      width: 1030,
    },
    {
      alt: 'A walker with a red pack follows a track into the mountains.',
      height: 740,
      license: 'Unsplash License',
      path: '/templates/outdoor-adventure/pack.webp',
      provenance:
        'Toomas Tartes · https://unsplash.com/photos/hikers-on-trail-toward-mountain-peaks-Yizrl9N_eDA',
      width: 1080,
    },
  ],
  category: 'travel',
  description:
    'Passo Nord is a fictional walking company in the Italian Dolomites. Visitors can switch between three routes, read the day-by-day itineraries and compare nights in the huts before planning their journey.',
  navigation,
  pages: [
    {
      path: '',
      label: 'Overview',
      title: 'Passo Nord — Walking in the Dolomites',
      description:
        'Choose a three, four or five day walk in the Dolomites, then meet the people who walk with you.',
      sections: [
        {
          componentSlug: 'hero-video',
          id: 'cover',
          content: {
            title: 'Dolomiti',
            description: 'Guided hut walks in the Italian Alps',
            proofItems: [],
            links: [],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'company',
          content: {
            eyebrow: 'Passo Nord',
            title: 'The long way to supper',
            paragraphs: [
              {
                text: 'Our first walk was a favour to a friend. He had a summer job in a mountain kitchen and wanted company on the way up. We stayed for the dumplings and walked home three days later.',
              },
              {
                text: 'Now we take six guests at a time between the huts of the Dolomites. A guide walks with you, the hut keepers cook, and each morning you leave for the next table.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'feature-cards-media',
          id: 'routes',
          tone: 'muted',
          content: {
            eyebrow: 'The summer programme',
            title: 'Three ways across',
            items: outdoorWalks.map(({ name, facts }, index) => ({
              title: name,
              description: facts.join(' · ') + '. ' + walks[index].description,
            })),
            links: [],
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'hut',
          tone: 'contrast',
          content: {
            eyebrow: 'Life in a rifugio',
            title: 'A bed above the clouds',
            paragraphs: [
              {
                text: 'The last hour of each day is the quietest. Boots stay by the door, damp socks hang in the sun and the kitchen windows steam up.',
              },
              {
                text: 'We eat at long tables with whoever has walked in that afternoon. Expect a bowl of soup, something substantial from the stove and a very early night.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'testimonials-quote',
          id: 'postcard',
          content: {
            testimonial: {
              author: 'Lidia Ferri',
              role: 'Seceda walk, September',
              quote:
                'I came home with the names of three mountains, two kinds of dumpling and the address of a new friend in Parma.',
            },
          },
        },
      ],
    },
    ...itineraryPages,
    {
      path: 'planner',
      label: 'Trip planner',
      title: 'Passo Nord — Trip planner',
      description:
        'Compare trip lengths, read about the meeting points, and see what the hut keepers provide.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'planner',
          content: {
            eyebrow: 'Before the walk',
            title: 'Trip planner',
            description:
              'Decide how long you want to be away, where to meet us and what to carry between huts.',
            proofItems: [],
            links: [],
          },
        },
        {
          componentSlug: 'feature-steps',
          id: 'compare',
          content: {
            eyebrow: 'Choose a walk',
            title: 'How many nights?',
            items: outdoorWalks.map(({ name, facts }, index) => ({
              title: name,
              description:
                facts[2] +
                ' and ' +
                facts[1] +
                ' on foot. Meet the group in ' +
                walks[index].start +
                '.',
            })),
            links: [],
          },
        },
        {
          componentSlug: 'content-rows',
          id: 'preparations',
          tone: 'contrast',
          content: {
            eyebrow: 'Getting ready',
            title: 'From train to trail',
            paragraphs: [
              {
                text: 'There is a night in town on either side of every walk. We keep those evenings free so everyone has time to arrive and unpack.',
              },
            ],
            rows: [
              {
                title: 'At the station',
                description:
                  'Tell us which train or bus you plan to take. We send a meeting point with a photo of the corner, so the first morning starts with coffee instead of a search.',
              },
              {
                title: 'In the rucksack',
                description:
                  'Keep a small bag for town clothes. The huts have blankets and pillows, and everyone brings a light sleeping liner. Your guide goes through the full kit list with the group before the walk.',
              },
              {
                title: 'At the table',
                description:
                  'Breakfast and supper are served at the hut. Tell us about dietary needs before we arrange the bunks so we can check each kitchen individually.',
              },
            ],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'season',
          tone: 'muted',
          content: {
            eyebrow: 'The walking season',
            title: 'Late June to September',
            paragraphs: [
              {
                text: 'Early summer brings flowers to the meadows. By September the hay is stacked, evenings come sooner and the coffee rooms in the villages are quieter.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'faq-split',
          id: 'common-questions',
          content: {
            eyebrow: 'Correspondence',
            title: 'Questions from walkers',
            items: [
              {
                question: 'Can I come on my own?',
                answer:
                  'Yes. Most people join as individuals. The group meets over coffee on the first morning, and the hut rooms are shared.',
              },
              {
                question: 'Who leads each walk?',
                answer:
                  'One local guide stays with the group for the entire trip. You’ll meet them on the group call before travelling.',
              },
              {
                question: 'What does the operator arrange?',
                answer:
                  'Passo Nord organises the guide, bunks, hut breakfasts and evening meals. You organise travel to the meeting town and your nights in the valley.',
              },
              {
                question: 'Can the programme change?',
                answer:
                  'Yes. Hut opening dates and conditions can change the plan. The guide confirms the next stage with the group each evening.',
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
  slug: 'outdoor-adventure',
  status: 'concept',
  summary:
    'An alpine walking company with a trip switcher, three hut-to-hut itineraries and a practical travel planner.',
  theme: {
    description:
      'An Italian mountain poster in chalk and signal orange. A wide skyline, condensed lettering and hand-drawn elevation profiles introduce the photographic walking journals.',
    id: 'outdoor-adventure',
    swatches: ['#f5f1e7', '#172222', '#ff653a'],
  },
  title: 'Outdoor Adventure',
  visualTone: ['Cinematic', 'Alpine', 'Field journal'],
}
