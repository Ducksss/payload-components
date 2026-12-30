import type { TemplateShowcase } from './types'

/* A fictional, narrated planetarium show. Image credits and science sources
 * live next to the six local rasters in public/templates/planetarium-show. */
export const planetariumShowTemplate: TemplateShowcase = {
  assets: [
    {
      path: '/templates/planetarium-show/mars.webp',
      width: 1280,
      height: 1280,
      license: 'JPL Image Use Policy',
      provenance: 'NASA/JPL-Caltech, Valles Marineris: The Grand Canyon of Mars',
      alt: 'The long branching canyon of Valles Marineris across the face of Mars.',
    },
    {
      path: '/templates/planetarium-show/moon.webp',
      width: 985,
      height: 985,
      license: 'NASA Media Usage Guidelines',
      provenance: 'NASA/Goddard/Lunar Reconnaissance Orbiter, Full Moon on Christmas Day',
      alt: 'Bright crater rays among dark plains on the near side of the Moon.',
    },
    {
      path: '/templates/planetarium-show/saturn.webp',
      width: 1920,
      height: 1440,
      license: 'JPL Image Use Policy',
      provenance: 'NASA/JPL-Caltech/SSI/Cornell, Cassini PIA17474',
      alt: 'Saturn casts a broad shadow over the rings on its night side.',
    },
    {
      path: '/templates/planetarium-show/sunset.webp',
      width: 1440,
      height: 1109,
      license: 'NASA Media Usage Guidelines',
      provenance: 'NASA/JPL/Texas A&M/Cornell, Spirit PIA07997',
      alt: 'A pale blue glow surrounds the setting Sun at Gusev crater on Mars.',
    },
    {
      path: '/templates/planetarium-show/earthrise.webp',
      width: 1440,
      height: 1440,
      license: 'NASA Media Usage Guidelines',
      provenance: 'NASA/Bill Anders, Apollo 8 AS08-14-2383',
      alt: 'A half-lit Earth above the grey lunar horizon, photographed from Apollo 8.',
    },
    {
      path: '/templates/planetarium-show/rings.webp',
      width: 2160,
      height: 840,
      license: 'JPL Image Use Policy',
      provenance: 'NASA/JPL-Caltech/SSI, Cassini PIA17172',
      alt: 'Saturn eclipses the Sun in a panorama with a luminous blue outer ring.',
    },
  ],
  category: 'astronomy',
  title: 'Planetarium Show',
  slug: 'planetarium-show',
  status: 'concept',
  schemaVersion: 1,
  revision: 1,
  description:
    'Vesper is a fictional planetarium presenting a narrated dome show. Visitors can choose a world, read three illustrated field notes and plan a visit. The interactive selector and NASA photography belong to the preview.',
  summary:
    'A planetarium programme with a choice of three worlds, spacecraft photography and a guide to visiting the dome.',
  theme: {
    id: 'planetarium-show',
    description:
      'Silver serif titles and fine orbital lines against a midnight sky. A gallery of spacecraft images follows the show from the rust of Mars to the pale rings of Saturn.',
    swatches: ['#080f1c', '#dfe7f4', '#df946e'],
  },
  visualTone: ['Cinematic', 'Celestial', 'Museum editorial'],
  navigation: [
    { label: 'The show', path: '' },
    { label: 'Mars', path: 'mars' },
    { label: 'Moon', path: 'moon' },
    { label: 'Saturn', path: 'saturn' },
    { label: 'Visit', path: 'visit' },
  ],
  pages: [
    {
      title: 'Vesper Planetarium — Near Worlds',
      label: 'The show',
      path: '',
      description:
        'Choose a world from Near Worlds and see what to look for in each chapter of the dome show.',
      sections: [
        {
          id: 'show',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'Now showing  /  36 minutes',
            title: 'Near Worlds',
            description:
              'A live tour of Mars, the Moon and Saturn under the dome at Vesper Planetarium.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'programme',
          componentSlug: 'content-rows',
          content: {
            eyebrow: 'On the dome',
            title: 'Three changes of perspective',
            paragraphs: [
              {
                text: 'Each chapter opens with a view of a whole world. Then the lights fall and our presenter takes you into a single photograph.',
              },
            ],
            rows: [
              {
                title: 'I. A sunset on Mars',
                description:
                  'At the rim of Gusev crater, the Sun sinks into blue light. Look for the small notch in the skyline as the image expands overhead.',
              },
              {
                title: 'II. Earth from the Moon',
                description:
                  'The view turns around. Above a bare lunar horizon, a blue and white Earth fits into a small patch of sky.',
              },
              {
                title: 'III. In Saturn’s shadow',
                description:
                  'The planet slips in front of the Sun. The last light catches thin rings that were nearly invisible a moment ago.',
              },
            ],
          },
        },
        {
          id: 'narration',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'The live programme',
            title: 'A voice in the dark',
            paragraphs: [
              {
                text: 'An astronomer guides each performance from the centre of the room. You can follow the edge of a crater or the sweep of a ring as the presenter traces a line across the dome.',
              },
              {
                text: 'Stay in your seat after the lights come up for a short conversation about how the spacecraft made these images.',
              },
            ],
          },
        },
        {
          id: 'times',
          componentSlug: 'content-stats',
          content: {
            eyebrow: 'At Vesper',
            title: 'This weekend',
            paragraphs: [
              {
                text: 'Drop in on Saturday or Sunday. The first show has softer sound and low aisle lighting. Admission is free and seats are available in order of arrival.',
              },
            ],
            features: [
              {
                title: 'At the door',
                description: 'Pick up a seat card in the foyer before joining the queue.',
              },
              {
                title: 'Afterwards',
                description: 'Allow ten extra minutes for questions with the presenter.',
              },
            ],
            stats: [
              { value: '11 am', label: 'Relaxed performance' },
              { value: '2 pm', label: 'Afternoon show' },
              { value: '5 pm', label: 'Last show' },
            ],
          },
        },
      ],
    },
    {
      title: 'Vesper Planetarium — Mars at dusk',
      label: 'Mars',
      path: 'mars',
      description:
        'Trace Valles Marineris from orbit and watch a blue sunset through the camera of the Spirit rover.',
      sections: [
        {
          id: 'red',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'Chapter I  /  Mars',
            title: 'Mars',
            description:
              'Start with the dark line across the middle of the planet. A whole system of canyons lies inside it.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'canyon',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'From orbit',
            title: 'A scar across the globe',
            paragraphs: [
              {
                text: 'Valles Marineris stretches for roughly 3,870 kilometres. The branching valleys are so long that our presenter has to turn to follow the whole system across the dome.',
              },
              {
                text: 'Farther out, most of the surface takes on a rusty hue. Iron in the rocks and dust has oxidised. Wind lifts some of that fine dust into the air.',
              },
            ],
          },
        },
        {
          id: 'dusk',
          componentSlug: 'content-image-lead',
          content: {
            eyebrow: 'Spirit rover  /  19 May 2005',
            title: 'The Sun sets in blue',
            paragraphs: [
              {
                text: 'At Gusev crater, Spirit turned its camera towards the western rim. Dust in the Martian air lets more blue light reach the camera close to the Sun.',
              },
              {
                text: 'The rover combined exposures through three filters. This processed view gives us a way to compare the bright centre of the sky with the dusty edges.',
              },
            ],
          },
        },
        {
          id: 'sols',
          componentSlug: 'content-stats',
          content: {
            eyebrow: 'Field notes',
            title: 'Keeping Martian time',
            paragraphs: [
              {
                text: 'Rover teams count solar days on Mars in sols. A Martian year lasts nearly twice as long as a year on Earth.',
              },
            ],
            features: [
              {
                title: 'A sol',
                description: 'Count from one local noon to the next for a full solar day.',
              },
              {
                title: 'A year',
                description: 'Follow Mars on one complete journey around the Sun.',
              },
            ],
            stats: [
              { value: '687', label: 'Earth days in a Martian year' },
              { value: '668.6', label: 'Sols in a Martian year' },
              { value: '2', label: 'Moons, Phobos and Deimos' },
            ],
          },
        },
      ],
    },
    {
      title: 'Vesper Planetarium — A view from the Moon',
      label: 'Moon',
      path: 'moon',
      description:
        'Read the dark markings on the lunar surface and turn towards Earth with the crew of Apollo 8.',
      sections: [
        {
          id: 'lunar',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'Chapter II  /  Earth’s satellite',
            title: 'The Moon',
            description:
              'Follow the dark patches across a familiar face. Each one tells us where lava once flowed.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'maria',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'Near side',
            title: 'Seas of stone',
            paragraphs: [
              {
                text: 'The dark plains are called maria, the Latin word for seas. Long ago, lava spread into basins left by impacts. It cooled into dark rock alongside the brighter highlands.',
              },
              {
                text: 'Choose one of those plains and keep your eye on it. As our view moves through the lunar phases, the changing sunlight reveals different parts of the same landscape.',
              },
            ],
          },
        },
        {
          id: 'anders',
          componentSlug: 'content-image-lead',
          content: {
            eyebrow: 'Apollo 8  /  24 December 1968',
            title: 'Looking back at Earth',
            paragraphs: [
              {
                text: 'Bill Anders made this photograph while orbiting the Moon. As Apollo 8 moved, Earth appeared over the lunar horizon.',
              },
              {
                text: 'For a moment the dome holds still. Look at how much of the frame is empty, and how little room the entire Earth takes up.',
              },
            ],
          },
        },
        {
          id: 'rotation',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'After the show',
            title: 'Why the same face?',
            paragraphs: [
              {
                text: 'The Moon turns once on its axis in about the time it takes to circle Earth. This synchrony keeps much the same side facing us.',
              },
              {
                text: 'Try it with a friend. Walk a circle around them while keeping your face towards them. By the time you return to your starting point you will have turned all the way around.',
              },
            ],
          },
        },
      ],
    },
    {
      title: 'Vesper Planetarium — The light around Saturn',
      label: 'Saturn',
      path: 'saturn',
      description:
        'Look between the rings of Saturn and see how the Cassini spacecraft photographed the planet from its shadow.',
      sections: [
        {
          id: 'gas',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'Chapter III  /  Outer planets',
            title: 'Saturn',
            description:
              'From a distance the rings look solid. Move closer and the light breaks into billions of pieces.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'ice',
          componentSlug: 'content-stats',
          content: {
            eyebrow: 'Reading the rings',
            title: 'A ribbon of ice and rock',
            paragraphs: [
              {
                text: 'Saturn’s rings contain everything from dusty grains to enormous chunks of ice. Look for the dark lane between the bright A and B rings. Astronomers call it the Cassini Division.',
              },
            ],
            features: [
              {
                title: 'Inside the gap',
                description: 'Follow the outer edge of the broad B ring.',
              },
              {
                title: 'Outside the gap',
                description: 'Look for the A ring beyond the dark lane.',
              },
            ],
            stats: [
              { value: '4,700 km', label: 'Approximate width of the Cassini Division' },
              { value: '10 m', label: 'Typical thickness of the main rings' },
              { value: '29.4', label: 'Earth years in one orbit of the Sun' },
            ],
          },
        },
        {
          id: 'eclipse',
          componentSlug: 'content-image-frame',
          content: {
            eyebrow: 'Cassini  /  19 July 2013',
            title: 'Behind the planet',
            paragraphs: [
              {
                text: 'Cassini flew into Saturn’s shadow and pointed back towards the Sun. With the planet blocking the glare, faint rings appeared as a veil of light around the globe.',
              },
            ],
          },
        },
        {
          id: 'dot',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'Last frame',
            title: 'A point of blue',
            paragraphs: [
              {
                text: 'Earth is in the original panorama, far to the lower right. The imaging team brightened our planet and several other objects to help them stand out.',
              },
              {
                text: 'At the end of the show, the presenter returns to the Apollo 8 photograph. Compare the size of Earth in the two views.',
              },
            ],
          },
        },
      ],
    },
    {
      title: 'Vesper Planetarium — Visiting the dome',
      label: 'Visit',
      path: 'visit',
      description:
        'Find the weekend programme, seating arrangements and access information for a performance of Near Worlds.',
      sections: [
        {
          id: 'foyer',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'Vesper Planetarium  /  West Hall',
            title: 'Visit the dome',
            description:
              'Find us at the river entrance to West Hall. Look for the silver crescent above the doors.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'admission',
          componentSlug: 'content-stats',
          content: {
            eyebrow: 'Saturday and Sunday',
            title: 'When to arrive',
            paragraphs: [
              {
                text: 'The foyer opens at 10.30 am. Collect a free seat card at the desk for the next available show. Doors open fifteen minutes before each performance.',
              },
            ],
            features: [
              {
                title: 'West Hall',
                description: 'Enter at river level for the foyer and the seat card desk.',
              },
              {
                title: 'Late arrivals',
                description: 'Ask the host about the next available performance.',
              },
            ],
            stats: [
              { value: '11 am', label: 'Relaxed show with softer sound' },
              { value: '2 pm', label: 'Standard afternoon show' },
              { value: '5 pm', label: 'Final performance of the day' },
            ],
          },
        },
        {
          id: 'access',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'Access',
            title: 'A seat with a view',
            paragraphs: [
              {
                text: 'A level route leads from the river entrance to the middle row of the dome. Wheelchair spaces have companion seats alongside them. Ask the host for a large-print guide or a listening receiver.',
              },
              {
                text: 'The 11 am performance keeps the aisle lights low and allows visitors to leave and return. A quiet room beside the desk is open throughout the day.',
              },
            ],
          },
        },
        {
          id: 'lights',
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'Inside the theatre',
            title: 'Before the lights fade',
            paragraphs: [
              {
                text: 'Switch off bright screens and tuck bags under your seat. During the 36-minute show the view sometimes moves across the whole ceiling. Look down at the fixed seat backs if you need a break.',
              },
              {
                text: 'The presenter takes questions for ten minutes afterwards. You can also bring a question to the display table in the foyer.',
              },
            ],
          },
        },
      ],
    },
  ],
}
