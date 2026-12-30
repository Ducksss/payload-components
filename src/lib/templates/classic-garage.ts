import type { TemplatePage, TemplateShowcase } from './types'

// Years refer to the model debut. Engines and layouts describe a representative
// production version. The photographs show several cars from each family.
const models = [
  {
    path: 'f40',
    maker: 'Ferrari',
    model: 'F40',
    year: '1987',
    country: 'Italy',
    engine: 'Twin-turbo V8',
    position: 'Mid',
    body: 'Coupé',
    standfirst: 'Even with the lights off, that wing gives it away.',
    study: 'A window into the engine room',
    text: 'The first time I stood behind an F40, I looked straight through the back of it. The sloped cover lets you see the plumbing below. Step to one side and the view disappears behind a row of black slots.',
    background:
      'Ferrari introduced the F40 in 1987 to mark forty years of building cars under its own name. Behind the two seats sits a V8 fed by a pair of turbochargers.',
    detail: 'Two circles and a square',
    rows: [
      {
        title: 'At the front axle',
        description:
          'The red curve above the wheel looks almost delicate from the side. Stand a little lower and you can see how quickly the nose drops to meet the front lip.',
      },
      {
        title: 'On the end plate',
        description:
          'The model name is pressed into the side of the wing. In hard light it almost disappears. A shower of rain makes each letter easy to read.',
      },
    ],
    closing: 'The view from the balcony',
    essay:
      'From above, the car looks surprisingly narrow through the middle. The cockpit draws in around two people, then the body opens out to the full width of the rear wheels. The wing draws a line across the lot.',
  },
  {
    path: 'e-type',
    maker: 'Jaguar',
    model: 'E-Type',
    year: '1961',
    country: 'England',
    engine: 'Straight-six',
    position: 'Front',
    body: 'Roadster',
    standfirst:
      'There’s room for six cylinders in the distance between the driver and the road ahead.',
    study: 'An oval cut into a curve',
    text: 'Most of the photographs on our desk show the Jaguar in profile. We kept one taken head on. The opening between the lamps sits surprisingly low, just above the line between the two small bumpers.',
    background:
      'Jaguar showed the E-Type in Geneva in 1961. The first cars paired a 3.8-litre straight-six with a choice of an open two-seater or a fixed-head coupé.',
    detail: 'Small flashes of chrome',
    rows: [
      {
        title: 'Below the bonnet',
        description:
          'The spokes turn into a blur as the wheel begins to move. In a still photograph you can follow a single one from the edge of the rim all the way to the hub.',
      },
      {
        title: 'Under the tail',
        description:
          'The body tucks in sharply behind the wheels. Two exhaust pipes continue past it, picking up a pair of bright reflections from the ground.',
      },
    ],
    closing: 'A silver line through the trees',
    essay:
      'On a shaded road the blue of the paint falls away first. A white line runs along the edge of the bonnet, dips beside the driver and rises over the back wheel. You can trace the whole car in that reflection.',
  },
  {
    path: '356',
    maker: 'Porsche',
    model: '356',
    year: '1948',
    country: 'Austria',
    engine: 'Flat-four',
    position: 'Rear',
    body: 'Speedster',
    standfirst: 'Round lamps, a low screen and a soft roof that folds almost out of sight.',
    study: 'A small car with a long memory',
    text: 'On an open 356 the tallest shapes ahead of the driver are the two front wings. From the seat, the road appears in the little valley between them.',
    background:
      'The first Porsche to carry the name was registered in Gmünd, Austria, in 1948. Its engine sat ahead of the rear axle. The production 356 moved the flat-four behind it. The Speedster seen here came later.',
    detail: 'In the driver’s eyeline',
    rows: [
      {
        title: 'Three round instruments',
        description:
          'The gauges sit close together under one shallow hood. A thin steering wheel leaves the numbers in view, with only the spokes passing through as the driver turns.',
      },
      {
        title: 'A strip down the centre',
        description:
          'Look at the narrow handle on the luggage lid. Its reflection draws a fine straight line down a panel that curves in every direction.',
      },
    ],
    closing: 'At the garage door',
    essay:
      'A side view explains why our photographer waited for the garage to close. Against a straight run of doors, the low windscreen and the small rise of the folded hood become the highest points on the car.',
  },
]

// One set of specifications for the live selector, editable plates and table.
export const garageCars = models.map(
  ({ path, maker, model, year, country, engine, position, body }) => ({
    path,
    maker,
    model,
    name: maker + ' ' + model,
    year,
    country,
    engine,
    position,
    body,
  }),
)
const pages: TemplatePage[] = models.map((entry, i) => {
  const car = garageCars[i]
  return {
    path: car.path,
    label: car.model,
    title: 'Registro — ' + car.name,
    description:
      entry.standfirst +
      ' See the ' +
      car.engine +
      ' design in our collection of sports car photographs.',
    sections: [
      {
        componentSlug: 'hero-video',
        id: 'portrait',
        content: {
          eyebrow: 'File 0' + (i + 1) + ' / ' + car.country + ' / ' + car.year,
          title: car.name,
          description: entry.standfirst,
          proofItems: [],
          links: [],
        },
      },
      {
        componentSlug: 'content-columns',
        id: 'essay',
        content: {
          eyebrow: 'Model history',
          title: entry.study,
          paragraphs: [{ text: entry.text }, { text: entry.background }],
          links: [],
        },
      },
      {
        componentSlug: 'content-rows',
        id: 'details',
        tone: 'muted',
        content: {
          eyebrow: 'Contact sheet',
          title: entry.detail,
          paragraphs: [{ text: 'A closer look at the ' + car.name + ' in two photographs.' }],
          rows: entry.rows,
        },
      },
      {
        componentSlug: 'content-image-lead',
        id: 'angle',
        tone: 'contrast',
        content: {
          eyebrow: 'Behind the lens',
          title: entry.closing,
          paragraphs: [{ text: entry.essay }],
          links: [],
        },
      },
      {
        componentSlug: 'feature-steps',
        id: 'specs',
        content: {
          eyebrow: 'Archive notes',
          title: car.model + ' at a glance',
          items: [
            { title: car.year, description: 'Model debut in the ' + car.maker + ' catalogue.' },
            { title: car.engine, description: car.position + ' engine, rear-wheel drive.' },
            {
              title: car.body,
              description: 'Body style selected for our study of the ' + car.name + '.',
            },
          ],
          links: [],
        },
      },
    ],
  }
})

const navigation = [
  { path: '', label: 'Collection' },
  ...pages.map(({ path, label }) => ({ path, label })),
  { path: 'compare', label: 'Compare' },
]
export const classicGarageTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'A red Ferrari F40 under a single light in a corrugated metal garage.',
      height: 1320,
      license: 'Unsplash License',
      path: '/templates/classic-garage/f40.webp',
      provenance:
        'Stefano Romanello · https://unsplash.com/photos/red-ferrari-parked-in-a-dark-garage-I3UaymZXVa8',
      width: 2100,
    },
    {
      alt: 'A dark Jaguar E-Type catches the light on a quiet country road.',
      height: 1233,
      license: 'Unsplash License',
      path: '/templates/classic-garage/e-type.webp',
      provenance: 'Jason Clifton · https://unsplash.com/photos/a-car-on-a-road-DkKlMhV7ftA',
      width: 1850,
    },
    {
      alt: 'A low white Porsche 356 with a burgundy hood folded behind the seats.',
      height: 1213,
      license: 'Unsplash License',
      path: '/templates/classic-garage/356.webp',
      provenance:
        'Ömer Haktan Bulut · https://unsplash.com/photos/a-white-convertible-car-Hcu90mJmo9w',
      width: 1820,
    },
    {
      alt: 'The rear wing and cooling gills of a red F40 emerge from the shadows.',
      height: 1120,
      license: 'Unsplash License',
      path: '/templates/classic-garage/wing.webp',
      provenance:
        'yokatan · https://unsplash.com/photos/a-red-sports-car-parked-in-the-dark-evnlVYsKp3E',
      width: 1250,
    },
    {
      alt: 'A five-spoke front wheel below the curve of a red Ferrari wing.',
      height: 940,
      license: 'Unsplash License',
      path: '/templates/classic-garage/alloy.webp',
      provenance:
        'yokatan · https://unsplash.com/photos/a-red-sports-car-parked-in-the-dark-bOfnYZZPg9U',
      width: 1080,
    },
    {
      alt: 'The cockpit and engine cover of a red F40 seen from above.',
      height: 1490,
      license: 'Unsplash License',
      path: '/templates/classic-garage/overhead.webp',
      provenance:
        'yokatan · https://unsplash.com/photos/an-overhead-view-of-a-red-sports-car-fePmiSHK2mg',
      width: 1230,
    },
    {
      alt: 'Raindrops collect inside the F40 lettering on the wing.',
      height: 940,
      license: 'Unsplash License',
      path: '/templates/classic-garage/stamp.webp',
      provenance:
        'Drew Stock · https://unsplash.com/photos/a-close-up-of-the-hood-of-a-red-car-Vlh0TzLpmaY',
      width: 940,
    },
    {
      alt: 'An E-Type roadster casts a long shadow on the lawn.',
      height: 810,
      license: 'Unsplash License',
      path: '/templates/classic-garage/roadster.webp',
      provenance:
        'Abhinand Venugopal · https://unsplash.com/photos/a-silver-car-parked-on-top-of-a-lush-green-field-aDLHwH0sHtM',
      width: 1300,
    },
    {
      alt: 'A fine chrome bumper above a silver wire wheel.',
      height: 700,
      license: 'Unsplash License',
      path: '/templates/classic-garage/spokes.webp',
      provenance:
        'Komorebi Photo · https://unsplash.com/photos/a-car-parked-in-a-parking-lot-next-to-a-wall-FqpSQ9PuH8E',
      width: 1050,
    },
    {
      alt: 'A blue Jaguar in motion on a road through the trees.',
      height: 930,
      license: 'Unsplash License',
      path: '/templates/classic-garage/motion.webp',
      provenance:
        'Jeff Cooper · https://unsplash.com/photos/blue-convertible-car-driving-on-a-tree-lined-road-yh0QopvRHm0',
      width: 1390,
    },
    {
      alt: 'Tail lamps and polished exhaust pipes below a boot lid.',
      height: 960,
      license: 'Unsplash License',
      path: '/templates/classic-garage/pipes.webp',
      provenance:
        'Cook aynne · https://unsplash.com/photos/a-close-up-of-a-car-with-smoke-coming-out-of-it-kwh0IS54Ihw',
      width: 960,
    },
    {
      alt: 'The rounded wings of a white open Porsche seen from above.',
      height: 895,
      license: 'Unsplash License',
      path: '/templates/classic-garage/speedster.webp',
      provenance:
        'Ömer Haktan Bulut · https://unsplash.com/photos/a-white-car-on-a-road-r_qW51I0Qgc',
      width: 1330,
    },
    {
      alt: 'A three-spoke steering wheel in front of round Porsche gauges.',
      height: 960,
      license: 'Unsplash License',
      path: '/templates/classic-garage/dials.webp',
      provenance:
        'Haberdoedas · https://unsplash.com/photos/interior-view-of-a-classic-porsche-car-WEsY9d1RzMI',
      width: 960,
    },
    {
      alt: 'A dark blue Porsche in profile against painted green garage doors.',
      height: 935,
      license: 'Unsplash License',
      path: '/templates/classic-garage/profile.webp',
      provenance:
        'Paul Harris · https://unsplash.com/photos/a-black-sports-car-parked-in-front-of-a-building-gFB2PiJ0YBw',
      width: 1450,
    },
    {
      alt: 'The central bonnet trim between two raised headlights.',
      height: 920,
      license: 'Unsplash License',
      path: '/templates/classic-garage/bonnet.webp',
      provenance:
        'Ömer Haktan Bulut · https://unsplash.com/photos/a-white-car-parked-on-a-road-lL34F7TM-HA',
      width: 920,
    },
    {
      alt: 'A chrome bumper below the round headlamp of a pale Porsche.',
      height: 970,
      license: 'Unsplash License',
      path: '/templates/classic-garage/chrome.webp',
      provenance:
        'Simon de Vries · https://unsplash.com/photos/the-front-of-a-white-car-OWXTkkMfBsw',
      width: 970,
    },
    {
      alt: 'Twin dark stripes run down the back of a silver Porsche coupé.',
      height: 830,
      license: 'Unsplash License',
      path: '/templates/classic-garage/coupe.webp',
      provenance:
        'Nick Russill · https://unsplash.com/photos/a-silver-car-with-a-black-and-white-stripe-on-it-p0KY_kZBYe0',
      width: 1250,
    },
    {
      alt: 'Afternoon sun picks out the louvres over the engine of an F40.',
      height: 900,
      license: 'Unsplash License',
      path: '/templates/classic-garage/louvres.webp',
      provenance:
        'Adrian Newell · https://unsplash.com/photos/red-ferrari-458-italia-on-road-6So_bn4FW_w',
      width: 1350,
    },
  ],
  category: 'automotive',
  description:
    'Registro is a fictional photographic archive devoted to three European sports cars. Switch between models, explore each body in close-up and compare engine layouts across four decades.',
  navigation,
  pages: [
    {
      path: '',
      label: 'Collection',
      title: 'Registro — The sports car collection',
      description:
        'A photographic collection of the Ferrari F40, Jaguar E-Type and Porsche 356. Select a car to read its model file.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'collection',
          content: {
            eyebrow: 'Registro / Volume 01',
            title: 'A study in bodywork',
            description:
              'Three sports cars, photographed from the height of a headlamp, a garage window and a passing car. In each frame we looked for the detail that gives the model away.',
            proofItems: [],
            links: [],
          },
        },
        {
          componentSlug: 'feature-cards-media',
          id: 'index',
          content: {
            eyebrow: 'The model files',
            title: 'Three silhouettes',
            items: garageCars.map(({ name, year, engine }, i) => ({
              title: name,
              description: year + ' · ' + engine + '. ' + models[i].standfirst,
            })),
            links: [],
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'approach',
          tone: 'contrast',
          content: {
            eyebrow: 'Editing the collection',
            title: 'Too close for the whole car',
            paragraphs: [
              {
                text: 'When we laid out the first contact sheets, we kept coming back to the frames cut off at the edges. A bumper caught the light. A row of slots cast shadows across an engine cover.',
              },
              {
                text: 'So each model file pairs a full portrait with two close studies and a final photograph from an unexpected angle.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'about',
          content: {
            eyebrow: 'About Registro',
            title: 'An independent picture desk',
            paragraphs: [
              {
                text: 'We group photographs by model, so you’ll see different cars, colours and years in the same file. The date on the cover marks the first appearance of the model.',
              },
              {
                text: 'The comparison sheet brings one version of each design together. It records where the engine sits and what kind of body surrounds it.',
              },
            ],
            links: [],
          },
        },
      ],
    },
    ...pages,
    {
      path: 'compare',
      label: 'Compare',
      title: 'Registro — Compare the collection',
      description: 'Compare the engine, body and year of introduction of the F40, E-Type and 356.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'compare',
          content: {
            eyebrow: 'Registro / Reference',
            title: 'Side by side',
            description:
              'The E-Type carries its engine ahead of the driver. In the F40 it sits behind the seats. In the production 356 it hangs behind the rear axle.',
            proofItems: [],
            links: [],
          },
        },
        {
          componentSlug: 'comparator-table',
          id: 'table',
          content: {
            title: 'The specification sheet',
            description:
              'One example from each file. Dates refer to the first appearance of the model family.',
            plans: garageCars.map((car) => ({ name: car.model, links: [] })),
            features: [
              { feature: 'Make', values: garageCars.map((car) => ({ label: car.maker })) },
              { feature: 'Debut', values: garageCars.map((car) => ({ label: car.year })) },
              { feature: 'Body', values: garageCars.map((car) => ({ label: car.body })) },
              { feature: 'Engine', values: garageCars.map((car) => ({ label: car.engine })) },
              { feature: 'Position', values: garageCars.map((car) => ({ label: car.position })) },
            ],
          },
        },
        {
          componentSlug: 'feature-cards-media',
          id: 'studies',
          tone: 'muted',
          content: {
            eyebrow: 'Look again',
            title: 'Where the eye lands',
            items: [
              {
                title: 'The Ferrari wing',
                description:
                  'A flat top edge cuts across the glass and the repeating slits in the engine cover.',
              },
              {
                title: 'The Jaguar bonnet',
                description:
                  'The centre rises to clear the top of the engine. Each side rolls away over a wheel.',
              },
              {
                title: 'The Porsche roof',
                description:
                  'With a steel roof in place, the coupé draws one long arc from the windscreen to the rear bumper.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'reading',
          tone: 'contrast',
          content: {
            eyebrow: 'A note on editions',
            title: 'One name, several shapes',
            paragraphs: [
              {
                text: 'The 356 Speedster and closed coupé share a family name. Their roofs, screens and even the shape of the side windows tell different stories.',
              },
              {
                text: 'Read the body row alongside the photographs. It names the version we chose to compare, while the files show a wider range.',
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
  slug: 'classic-garage',
  status: 'concept',
  summary:
    'A photographic sports car collection with a live showroom selector, three illustrated model files and a comparison sheet.',
  theme: {
    id: 'classic-garage',
    description:
      'Red enamel, black lacquer and warm white print. Slanted racing type and three photographic tabs open into a motoring magazine with full-width plates and a technical index.',
    swatches: ['#0b0b0c', '#ed3229', '#f6f3ed'],
  },
  title: 'Classic Garage',
  visualTone: ['Motoring', 'High contrast', 'Photographic'],
}
