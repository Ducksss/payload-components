import type { TemplatePage, TemplateShowcase } from './types'

// An imaginary Saturday on a local railway. These are entries in a travel
// diary, never departure times or instructions for travelling on a real line.
const stops = [
  {
    path: 'minato',
    name: 'Minato',
    kanji: '港',
    time: '08:10',
    short: 'Baskets of silver fish, a row of blue awnings and the first train along the bay.',
    landmark: 'The harbour wakes up',
    arrival:
      'The ticket window is still closed when I get to Minato. Across the road, the fish shops have been open for hours. A woman in a rubber apron winds a green hose back onto its hook.',
    memory:
      'My grandfather used to buy a paper cone of tiny fried fish here. I find the same shop by the lettering on the curtain. The cone is a little smaller than I remember.',
    pair: 'Before the whistle',
    caption:
      'There’s time for a short circuit of the harbour while the morning train waits under the long roof.',
    scenes: [
      {
        title: 'Down to the boats',
        description:
          'From the top of the stairs, the masts in the marina look like a second set of rails. A striped parasol makes its way through the trees ahead of me.',
      },
      {
        title: 'The fish shop curtain',
        description:
          'A basket leans against the door and the smell of charcoal drifts into the street. Inside, somebody is folding paper cones for the next batch.',
      },
    ],
    closing: 'The driver’s white gloves',
    scene:
      'The driver takes a folded sheet from a clip beside the windscreen, checks it and puts it back. From my seat behind the cab I can see the green of the hills reflected in the glass.',
    souvenir: 'A paper cone, folded flat',
    note: 'A translucent mark in one corner has survived three changes of notebook. Even now it smells faintly of the sea.',
  },
  {
    path: 'sakamichi',
    name: 'Sakamichi',
    kanji: '坂道',
    time: '11:35',
    short: 'A bakery at the foot of the hill and a view across the rooftops from the last bend.',
    landmark: 'Up the long slope',
    arrival:
      'The middle station has a wooden bench and a fan that turns very slowly. Opposite the gate a narrow lane climbs between houses. It looks short until you reach the first corner.',
    memory:
      'I used to count the steps in tens. Today I stop wherever a gap between two houses shows a little more blue. The same train passes below me twice.',
    pair: 'Two reasons to stop',
    caption:
      'An extra hour between trains means a paper bag of warm bread and a seat at the top of the hill.',
    scenes: [
      {
        title: 'Through the bakery curtain',
        description:
          'The baker cuts two thick slices from a square loaf, spreads one with orange marmalade and wraps them together in thin white paper.',
      },
      {
        title: 'Above the tiled roofs',
        description:
          'From a stone wall at the top of the lane, the little town sorts itself into layers. First come grey tiles, then the railway wires, then the water.',
      },
    ],
    closing: 'A pair of red lights',
    scene:
      'On the way down I hear a bell from behind the garden walls. At the crossing, a green carriage glides by so close that I can read the title of a book on a passenger’s lap.',
    souvenir: 'A square of waxed paper',
    note: 'I drew the bend in the street on the back of the wrapper. The marmalade left a small amber sun above the roofs.',
  },
  {
    path: 'shiosaki',
    name: 'Shiosaki',
    kanji: '塩崎',
    time: '15:20',
    short: 'The last platform, a wide strip of sand and the silhouette of a tower at sunset.',
    landmark: 'Where the rails end',
    arrival:
      'At Shiosaki the driver walks through the carriage to the cab at the other end. For the first time all day, the sea is louder than the train.',
    memory:
      'A few people stay on the platform to watch the local go back. A boy with a red bucket waves until the last carriage disappears behind the houses.',
    pair: 'An afternoon by the water',
    caption:
      'By the time I reach the sand the hills are turning pale. The boards and the umbrellas are the brightest things on the beach.',
    scenes: [
      {
        title: 'Across the coast road',
        description:
          'The crossing bell goes quiet. The black and yellow stripes of the signal pole make a sharp edge against the blue water.',
      },
      {
        title: 'On the beach',
        description:
          'A surfer stands ankle-deep for a long time, watching the white lines come in. Then she tucks the board under one arm and wades out.',
      },
    ],
    closing: 'One light on the island',
    scene:
      'From the beach the tower looks small enough to hold between two fingers. The sky changes colour several times before its light comes on. I finish the last of the bread.',
    souvenir: 'A line of sand',
    note: 'The spine of the book still drops a few grains whenever I open it to this page. I stopped trying to shake them out.',
  },
]

export const railwayStops = stops.map(({ path, name, kanji, time, short }, index) => ({
  path,
  name,
  kanji,
  time,
  short,
  code: 'N0' + (index + 1),
}))
const stationPages: TemplatePage[] = stops.map((stop, index) => {
  const { path, name, time, short, code } = railwayStops[index]
  return {
    path,
    label: name,
    title: 'Natsushio Railway — ' + name,
    description: short + ' A chapter from an imaginary train journey on the Japanese coast.',
    sections: [
      {
        id: 'station',
        componentSlug: 'hero-video',
        content: {
          eyebrow: code + ' / Travel diary / ' + time,
          title: name,
          description: short,
          proofItems: [],
          links: [],
        },
      },
      {
        id: 'arrival',
        componentSlug: 'content-columns',
        content: {
          eyebrow: 'Off the train',
          title: stop.landmark,
          paragraphs: [{ text: stop.arrival }, { text: stop.memory }],
          links: [],
        },
      },
      {
        id: 'walk',
        componentSlug: 'content-rows',
        tone: 'muted',
        content: {
          eyebrow: 'Around ' + name,
          title: stop.pair,
          paragraphs: [{ text: stop.caption }],
          rows: stop.scenes,
        },
      },
      {
        id: 'photograph',
        componentSlug: 'content-image-lead',
        content: {
          eyebrow: 'From the camera roll',
          title: stop.closing,
          paragraphs: [{ text: stop.scene }],
          links: [],
        },
      },
      {
        id: 'souvenir',
        componentSlug: 'content-columns',
        tone: 'contrast',
        content: {
          eyebrow: 'Inside my notebook / ' + code,
          title: stop.souvenir,
          paragraphs: [{ text: stop.note }],
          links: [],
        },
      },
    ],
  }
})

export const railJourneyTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'A green local train at a seaside platform, with clear blue water beyond the rails.',
      height: 1376,
      license: 'Unsplash License',
      path: '/templates/rail-journey/platform.webp',
      provenance:
        'CJ Wang · https://unsplash.com/photos/a-green-train-traveling-down-tracks-next-to-the-ocean-rYF-prmrzws',
      width: 2060,
    },
    {
      alt: 'Passengers walk under the platform roof beside a bright blue bay.',
      height: 1190,
      license: 'Unsplash License',
      path: '/templates/rail-journey/minato.webp',
      provenance:
        'Roméo A. · https://unsplash.com/photos/a-group-of-people-waiting-for-a-train-at-a-train-station-9BZ4emjIWfU',
      width: 1790,
    },
    {
      alt: 'A green and cream electric train approaches between the houses on a sloping street.',
      height: 1590,
      license: 'Unsplash License',
      path: '/templates/rail-journey/sakamichi.webp',
      provenance:
        'Tsukada Kazuhiro · https://unsplash.com/photos/a-train-travels-down-the-tracks-7YosncLYqMI',
      width: 1250,
    },
    {
      alt: 'People on a long beach below the pale outline of Mount Fuji.',
      height: 1300,
      license: 'Unsplash License',
      path: '/templates/rail-journey/shiosaki.webp',
      provenance:
        'note thanun · https://unsplash.com/photos/a-group-of-people-standing-on-top-of-a-sandy-beach-lgbCK1cddys',
      width: 1850,
    },
    {
      alt: 'A staircase descends towards boats with slender masts and blue water.',
      height: 825,
      license: 'Unsplash License',
      path: '/templates/rail-journey/boats.webp',
      provenance:
        'Roméo A. · https://unsplash.com/photos/a-person-with-an-umbrella-walking-up-a-set-of-stairs-6Xhzaz0jp0w',
      width: 1210,
    },
    {
      alt: 'A coastal street outside a shop selling fish.',
      height: 960,
      license: 'Unsplash License',
      path: '/templates/rail-journey/fish.webp',
      provenance:
        'Ong Cheng Zheng · https://unsplash.com/photos/a-woman-pushing-a-baby-in-a-stroller-EbgZfrBQwsc',
      width: 960,
    },
    {
      alt: 'Grey tiled roofs seen through the trees on the hillside.',
      height: 1070,
      license: 'Unsplash License',
      path: '/templates/rail-journey/roofs.webp',
      provenance:
        'Zhaoli JIN · https://unsplash.com/photos/white-and-brown-concrete-house-xuzs96Az2aU',
      width: 980,
    },
    {
      alt: 'White fabric signs hang across the window of a bread shop.',
      height: 620,
      license: 'Unsplash License',
      path: '/templates/rail-journey/bakery.webp',
      provenance:
        'Declan Sun · https://unsplash.com/photos/a-store-front-with-asian-writing-on-it-N1eTTd9wTEs',
      width: 1160,
    },
    {
      alt: 'Striped signals frame a pedestrian crossing with the sea beyond.',
      height: 1230,
      license: 'Unsplash License',
      path: '/templates/rail-journey/crossing.webp',
      provenance:
        'Ong Cheng Zheng · https://unsplash.com/photos/a-man-walking-across-a-street-next-to-railroad-tracks-xIh0RCV5rLw',
      width: 1040,
    },
    {
      alt: 'A surfer wades into the waves with a board under one arm.',
      height: 680,
      license: 'Unsplash License',
      path: '/templates/rail-journey/surfer.webp',
      provenance:
        'Ye Lin Wai · https://unsplash.com/photos/man-in-black-jacket-and-pants-holding-surfboard-walking-on-seashore-during-daytime-Z5Pu-eFSq5w',
      width: 1160,
    },
    {
      alt: 'A tower on a dark headland against a deep orange sky.',
      height: 814,
      license: 'Unsplash License',
      path: '/templates/rail-journey/dusk.webp',
      provenance:
        'natsuki · https://unsplash.com/photos/silhouette-of-mountain-and-body-of-water-during-sunset-VycvbZo4UPQ',
      width: 1240,
    },
    {
      alt: 'Two points of light on a green tram in a narrow street at sunset.',
      height: 1250,
      license: 'Unsplash License',
      path: '/templates/rail-journey/evening.webp',
      provenance:
        'Ikarovski · https://unsplash.com/photos/a-green-train-traveling-down-train-tracks-next-to-tall-buildings-o-k4nqMTOEI',
      width: 1440,
    },
    {
      alt: 'A driver framed by the curved windscreen of an electric train.',
      height: 1250,
      license: 'Unsplash License',
      path: '/templates/rail-journey/driver.webp',
      provenance:
        'b_rolls · https://unsplash.com/photos/green-enoden-train-in-fujisawa-JmJx9vfl0Bk',
      width: 1010,
    },
    {
      alt: 'The contact arm of a train against the sky above a strip of sea.',
      height: 920,
      license: 'Unsplash License',
      path: '/templates/rail-journey/wire.webp',
      provenance:
        'Oh Taeyeon · https://unsplash.com/photos/a-train-traveling-down-train-tracks-next-to-a-body-of-water-voi_8uMdaHw',
      width: 1500,
    },
    {
      alt: 'A single wave folds over on a sandy beach in the afternoon.',
      height: 876,
      license: 'Unsplash License',
      path: '/templates/rail-journey/tide.webp',
      provenance:
        'note thanun · https://unsplash.com/photos/a-group-of-people-standing-on-top-of-a-beach-next-to-the-ocean-rMHXP8EQfnI',
      width: 1210,
    },
    {
      alt: 'A green and ivory train curves past a coastal crossing.',
      height: 1180,
      license: 'Unsplash License',
      path: '/templates/rail-journey/carriage.webp',
      provenance:
        'Rachel T · https://unsplash.com/photos/enoden-train-passing-coastal-road-kamakura-bUHJZVo4CjI',
      width: 1800,
    },
    {
      alt: 'Sunset behind a green train on the seafront.',
      height: 1500,
      license: 'Unsplash License',
      path: '/templates/rail-journey/last-light.webp',
      provenance:
        'Tsukada Kazuhiro · https://unsplash.com/photos/a-train-on-the-railway-tracks-J--maaXZwLI',
      width: 1190,
    },
    {
      alt: 'A red crossing light above a pair of railway carriages.',
      height: 1020,
      license: 'Unsplash License',
      path: '/templates/rail-journey/lamps.webp',
      provenance:
        'Greg @greegorey · https://unsplash.com/photos/two-green-trains-stopped-at-a-railway-crossing-Qi4U0HQpjX4',
      width: 1040,
    },
    {
      alt: 'The blue horizon framed in a carriage window.',
      height: 790,
      license: 'Unsplash License',
      path: '/templates/rail-journey/window.webp',
      provenance:
        'realfish · https://unsplash.com/photos/view-of-the-ocean-from-a-moving-train-window-LwgceMJNBSM',
      width: 1200,
    },
    {
      alt: 'A passenger on the long bench seat of a bright local train.',
      height: 810,
      license: 'Unsplash License',
      path: '/templates/rail-journey/seats.webp',
      provenance:
        'Victoriano Izquierdo · https://unsplash.com/photos/man-and-woman-sitting-chair-inside-the-train-vkKzl4KsKv8',
      width: 1190,
    },
  ],
  category: 'rail',
  description:
    'Natsushio Railway follows a writer along an imaginary Japanese coastal railway. A station diagram opens three illustrated chapters, with photographs and a travel diary from the morning harbour to the last light on the water.',
  navigation: [
    { label: 'The line', path: '' },
    ...railwayStops.map(({ name, path }) => ({ label: name, path })),
    { label: 'Journal', path: 'journal' },
  ],
  pages: [
    {
      path: '',
      label: 'The line',
      title: 'Natsushio Railway — The Seaside Local',
      description:
        'Explore three stations on a fictional train journey along the coast of Japan, from Minato to Shiosaki.',
      sections: [
        {
          id: 'coast',
          componentSlug: 'hero-video',
          content: {
            title: 'The Seaside Local',
            description:
              'Three stops along the coast of Japan, from the morning fish market to the last light on the water.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'opening',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'A day on the Natsushio line',
            title: 'The seat by the window',
            paragraphs: [
              {
                text: 'I found a green paper ticket in my grandfather’s desk. The date had faded, but I could still read the names at either end. Minato to Shiosaki, on the little railway beside the sea.',
              },
              {
                text: 'On the first Saturday of summer I took a notebook and a camera and set off to ride the length of the line. I got off every time the train stopped.',
              },
            ],
            links: [],
          },
        },
        {
          id: 'route',
          componentSlug: 'feature-cards-media',
          tone: 'muted',
          content: {
            eyebrow: 'Pages from the diary',
            title: 'One Saturday in June',
            description:
              'The line and these diary times are fictional. Each chapter follows a different stop.',
            items: railwayStops.map(({ time, name, short }) => ({
              title: time + ' / ' + name,
              description: short,
            })),
            links: [],
          },
        },
        {
          id: 'railcar',
          componentSlug: 'content-image-lead',
          content: {
            eyebrow: 'The local',
            title: 'Green below the windows',
            paragraphs: [
              {
                text: 'The train is green and cream, the colour of a melon soda with a scoop of ice cream. You can pick it out between the houses from halfway up the hill.',
              },
              {
                text: 'Inside there are two long benches. Sit facing inland and the sea appears in the opposite windows, one small picture after another.',
              },
            ],
            links: [],
          },
        },
      ],
    },
    ...stationPages,
    {
      path: 'journal',
      label: 'Journal',
      title: 'Natsushio Railway — Travel journal',
      description:
        'A writer’s notebook from the return journey, with a photo essay about a train, its passengers and the evening light.',
      sections: [
        {
          id: 'journal',
          componentSlug: 'hero-video',
          content: {
            eyebrow: 'Travel journal / Return journey',
            title: 'Back along the bay',
            description:
              'Words and photographs from the other side of the carriage, after a day at the sea.',
            proofItems: [],
            links: [],
          },
        },
        {
          id: 'evening',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'Shiosaki, early evening',
            title: 'The view in reverse',
            paragraphs: [
              {
                text: 'I meant to sleep on the way home. I put the notebook away, rested my head against the cool end of the seat and closed my eyes.',
              },
              {
                text: 'Then someone said, “Look.” Through the square of glass in the door I saw a fishing boat moving at exactly our speed. For a minute it seemed to be tied to the train.',
              },
            ],
            links: [],
          },
        },
        {
          id: 'observations',
          componentSlug: 'feature-cards-media',
          tone: 'muted',
          content: {
            eyebrow: 'Three frames',
            title: 'Things I missed this morning',
            items: [
              {
                title: 'Above the roof',
                description:
                  'The arm that touches the wire folds like a pair of scissors. It makes a black signature across the last pale patch of sky.',
              },
              {
                title: 'Inside the carriage',
                description:
                  'The seats are the colour of an apricot. A passenger at the far end turns a page each time we pass a crossing.',
              },
              {
                title: 'Between the curtains',
                description:
                  'The horizon holds still while the foreground runs by. In the window, the sea looks like a picture hung on a wall.',
              },
            ],
            links: [],
          },
        },
        {
          id: 'return',
          componentSlug: 'content-image-lead',
          content: {
            eyebrow: 'Minato, after sunset',
            title: 'The bench at the end',
            paragraphs: [
              {
                text: 'On the platform I wait to watch the train leave again. Somebody has left a small straw hat on the bench beside me.',
              },
              {
                text: 'I take out the old ticket and lay it on the last page of the notebook. In blue ink I write the same two names in the opposite order.',
              },
            ],
            links: [],
          },
        },
        {
          id: 'colophon',
          componentSlug: 'content-columns',
          tone: 'contrast',
          content: {
            eyebrow: 'Colophon',
            title: 'About this journey',
            paragraphs: [
              {
                text: 'Natsushio Railway is an imaginary line inspired by local trains along the coast of Japan. Its stations and diary times belong to the story. For actual travel, check the local operator’s published timetable.',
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
  slug: 'rail-journey',
  status: 'concept',
  title: 'Rail Journey',
  summary:
    'Explore a fictional Japanese seaside railway through a station diagram, three illustrated stops and a return journey in photographs.',
  theme: {
    id: 'rail-journey',
    description:
      'A summer railway annual in deep marine blue, vermilion and cream. A stamped ticket, bilingual station signs and panoramic photography frame a first-person coastal diary.',
    swatches: ['#12366a', '#fbf8ef', '#cd4127'],
  },
  visualTone: ['Coastal', 'Nostalgic', 'Illustrated'],
}
