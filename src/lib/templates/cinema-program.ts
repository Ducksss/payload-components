import type { TemplateShowcase } from './types'

/* A fixed seven-day programme keeps the date selector and the editable week
 * sheet in sync, including the two quieter screenings and the film club. */
export const kestrelDays = [
  'Fri 8',
  'Sat 9',
  'Sun 10',
  'Mon 11',
  'Tue 12',
  'Wed 13',
  'Thu 14',
] as const

type Film = {
  id: string
  title: string
  director: string
  genre: string
  language: string
  runtime: number
  screen: 1 | 2
  synopsis: string
  note: string
  times: Record<(typeof kestrelDays)[number], readonly string[]>
}

export const kestrelFilms: readonly Film[] = [
  {
    id: 'salt',
    title: 'Salt Index',
    director: 'Mara Avel',
    genre: 'Drama',
    language: 'English',
    runtime: 102,
    screen: 1,
    synopsis:
      'An open-water swimmer returns to the bay where her mother measured the tides. Someone has kept the notebooks going in her absence.',
    note: 'Watch the horizon. Avel holds it level for almost the entire film, until the precise moment the two sisters stop speaking.',
    times: {
      'Fri 8': ['14:10', '18:35'],
      'Sat 9': ['13:45', '18:00'],
      'Sun 10': ['11:00', '15:30'],
      'Mon 11': ['16:00'],
      'Tue 12': ['14:20', '18:40'],
      'Wed 13': ['15:10', '19:25'],
      'Thu 14': ['13:30', '17:50'],
    },
  },
  {
    id: 'moth',
    title: 'Moth Opera',
    director: 'Lio Finch',
    genre: 'Animation',
    language: 'No dialogue',
    runtime: 81,
    screen: 2,
    synopsis:
      'A moth takes a wrong turn at a stage light and finds an opera company the size of a matchbox. A cut-paper adventure for the whole family.',
    note: 'Finch built the theatre inside a sewing basket. The brass buttons you see behind the orchestra become the moons above the stage.',
    times: {
      'Fri 8': ['13:20', '17:40'],
      'Sat 9': ['10:30', '14:30'],
      'Sun 10': ['10:45', '14:55'],
      'Mon 11': ['13:30'],
      'Tue 12': ['12:45', '17:10'],
      'Wed 13': ['14:35'],
      'Thu 14': ['12:30', '16:45'],
    },
  },
  {
    id: 'cab',
    title: 'Radio Cab',
    director: 'Tao Linh',
    genre: 'Thriller',
    language: 'Cantonese with English subtitles',
    runtime: 106,
    screen: 1,
    synopsis:
      'Every night at the same junction a taxi radio picks up a message from tomorrow. A driver has one shift to find the voice behind it.',
    note: 'The radio messages came first. Linh recorded them with night workers, then planned the route around the sound of each voice.',
    times: {
      'Fri 8': ['16:25', '20:50'],
      'Sat 9': ['15:50', '20:30'],
      'Sun 10': ['13:10', '17:50'],
      'Mon 11': ['18:20'],
      'Tue 12': ['16:30', '20:50'],
      'Wed 13': ['17:20', '21:40'],
      'Thu 14': ['15:40', '20:10'],
    },
  },
  {
    id: 'orange',
    title: 'Orange Parade',
    director: 'Inés Solé',
    genre: 'Comedy',
    language: 'Spanish with English subtitles',
    runtime: 93,
    screen: 2,
    synopsis:
      'The village brass band needs a rehearsal room. Its youngest player offers her grandmother’s courtyard without asking her first.',
    note: 'The parade was filmed in a single afternoon. Listen for the upstairs neighbour tapping out a second rhythm on a watering can.',
    times: {
      'Fri 8': ['15:30', '19:50'],
      'Sat 9': ['12:20', '16:30'],
      'Sun 10': ['12:40', '17:00'],
      'Mon 11': ['15:25', '19:30'],
      'Tue 12': ['14:55', '19:05'],
      'Wed 13': ['16:25', '20:10'],
      'Thu 14': ['14:25', '18:40'],
    },
  },
]

export const cinemaProgramTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'A solitary swimmer floating in a turquoise sea',
      height: 1100,
      license: 'Unsplash License',
      path: '/templates/cinema-program/salt.webp',
      provenance:
        'Jonny Clow · https://unsplash.com/photos/aerial-photo-of-person-swimming-on-body-of-water-during-daytime-g0n0FLM3UTg',
      width: 1650,
    },
    {
      alt: 'Oranges below a sunlit yellow house in Seville',
      height: 1920,
      license: 'Unsplash License',
      path: '/templates/cinema-program/orange.webp',
      provenance:
        'Andrea Huls Pareja · https://unsplash.com/photos/orange-tree-in-front-of-a-yellow-spanish-building-wG371xMOFZM',
      width: 1280,
    },
    {
      alt: 'A red taxi sweeping past bright signs at night',
      height: 987,
      license: 'Unsplash License',
      path: '/templates/cinema-program/cab.webp',
      provenance:
        'Willian Justen de Vasconcellos · https://unsplash.com/photos/red-taxi-blurred-with-neon-lights-at-night-nrO1MdlNelA',
      width: 1480,
    },
    {
      alt: 'Reflected light on a rain-soaked street',
      height: 853,
      license: 'Unsplash License',
      path: '/templates/cinema-program/rain.webp',
      provenance:
        'masahiro miyagi · https://unsplash.com/photos/a-car-driving-down-a-rain-soaked-street-at-night-LdLODS5eqa4',
      width: 1280,
    },
    {
      alt: 'Rows of velvet seats facing a projector',
      height: 810,
      license: 'Unsplash License',
      path: '/templates/cinema-program/screen.webp',
      provenance:
        'wong zihoo · https://unsplash.com/photos/an-empty-theater-with-red-seats-and-a-projector-screen-kRyJPPsLgbU',
      width: 1440,
    },
    {
      alt: 'An empty cinema with a red scalloped curtain',
      height: 1125,
      license: 'Unsplash License',
      path: '/templates/cinema-program/curtain.webp',
      provenance:
        'Richard Heinen · https://unsplash.com/photos/an-empty-theater-with-red-curtains-and-seats-25OeoEKoNP8',
      width: 1500,
    },
    {
      alt: 'Light strips guiding the way down an aisle',
      height: 1387,
      license: 'Unsplash License',
      path: '/templates/cinema-program/aisle.webp',
      provenance:
        'Josh Chiodo · https://unsplash.com/photos/a-theater-with-a-row-of-seats-and-a-projector-screen-rv1M8tf8u-I',
      width: 1040,
    },
    {
      path: '/templates/cinema-program/moth.svg',
      alt: 'A pink and ruby moth under twin moons on a purple ground',
      license: 'MIT',
      provenance: 'Original vector illustration for The Kestrel by Payload Components',
      height: 1020,
      width: 720,
    },
  ],
  category: 'cinema',
  description:
    'The Kestrel is a fictional two-screen cinema on Chapel Lane. Its programme pairs original posters and daily showtimes with a printable week sheet, film notes, special events, a visitor guide and a members’ film club.',
  navigation: [
    { label: 'What’s on', path: '' },
    { label: 'Films', path: 'films' },
    { label: 'Events', path: 'events' },
    { label: 'Visit', path: 'visit' },
    { label: 'Film club', path: 'club' },
  ],
  pages: [
    {
      label: 'What’s on',
      path: '',
      title: 'The Kestrel — Films and showtimes',
      description:
        'Four films at The Kestrel from Friday 8 to Thursday 14 October 2027, with a date picker and the complete week sheet.',
      sections: [
        {
          componentSlug: 'content-rows',
          id: 'week-sheet',
          content: {
            title: 'The week sheet',
            eyebrow: '8–14 October 2027',
            paragraphs: [
              {
                text: 'Doors open twenty minutes before the advertised time. The programme starts with a short introduction and the film follows straight away.',
              },
            ],
            rows: kestrelFilms.map((film) => ({
              title: film.title + ' · Screen ' + film.screen,
              description: kestrelDays
                .map((day) => day.padEnd(7) + '  ' + film.times[day].join('   '))
                .join('\n'),
            })),
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'pick',
          tone: 'contrast',
          content: {
            title: 'One last fare',
            eyebrow: 'Friday late show / 20:50',
            paragraphs: [
              {
                text: 'Our projectionist opens the weekend with Radio Cab, a neon thriller told from the back seat of a taxi. Stay for a conversation about the voices we hear on the night shift.',
              },
              { text: 'Screen One. The feature runs for 106 minutes and has English subtitles.' },
            ],
            links: [{ link: { appearance: 'default', label: 'Read the film notes' } }],
          },
        },
        {
          componentSlug: 'feature-split',
          id: 'specials',
          content: {
            title: 'In the house',
            eyebrow: 'Around the screenings',
            items: [
              {
                title: 'Saturday / 10:30',
                description:
                  'A relaxed screening of Moth Opera with lower sound and soft lighting.',
              },
              {
                title: 'Sunday / 11:00',
                description: 'A captioned screening of Salt Index followed by tea in the foyer.',
              },
              {
                title: 'Tuesday / 19:05',
                description:
                  'Our film club gathers after Orange Parade. Bring a friend or come on your own.',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'All events' } }],
          },
        },
        {
          componentSlug: 'faq-split',
          id: 'desk',
          content: {
            title: 'At the counter',
            eyebrow: 'Before the show',
            items: [
              {
                question: 'How do I get a seat?',
                answer:
                  'Choose a screening, then visit the box office on Chapel Lane. We issue tickets in person for all films on the week sheet.',
              },
              {
                question: 'Can I pick my seat?',
                answer:
                  'Seating is open. The front of each auditorium has spaces for wheelchairs and adjacent seats for companions.',
              },
              {
                question: 'Where can I find the running time?',
                answer:
                  'The running time is printed under each poster. Allow another five minutes for the introduction.',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'Plan a visit' } }],
          },
        },
        {
          componentSlug: 'call-to-action-signup',
          id: 'programme-mail',
          tone: 'muted',
          content: {
            title: 'The Friday list',
            description:
              'One email with next week’s showtimes, our pick of the programme and a note from the projection booth.',
            action: '/programme',
            emailPlaceholder: 'you@example.com',
            submitLabel: 'Get the list',
          },
        },
      ],
    },
    {
      label: 'Films',
      path: 'films',
      title: 'The Kestrel — Film notes',
      description:
        'A brief introduction to every feature in this week’s programme, with a viewing note from the cinema’s programmers.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'notes-cover',
          content: {
            title: 'Film notes',
            eyebrow: '8–14 October 2027',
            description:
              'Four films to spend an afternoon with. Our programmers picked one detail to look out for in each of them.',
            proofItems: [],
            links: [],
          },
        },
        ...kestrelFilms.map((film, index) => ({
          componentSlug: 'content-quote' as const,
          id: film.id,
          tone: index % 2 ? ('base' as const) : ('muted' as const),
          content: {
            title: film.title,
            eyebrow: film.genre + ' / ' + film.runtime + ' min',
            paragraphs: [
              { text: 'Directed by ' + film.director + ' · ' + film.language + '.' },
              { text: film.synopsis },
            ],
            quote: film.note,
            citation: 'The Kestrel programme desk',
          },
        })),
        {
          componentSlug: 'call-to-action-centered',
          id: 'see-shows',
          tone: 'contrast',
          content: {
            title: 'Find your screening',
            description:
              'We publish a new week sheet every Friday. Pick a day to compare the two screens.',
            links: [{ link: { appearance: 'default', label: 'See showtimes' } }],
          },
        },
      ],
    },
    {
      label: 'Events',
      path: 'events',
      title: 'The Kestrel — Special screenings',
      description:
        'A late-night discussion, two accessible weekend screenings and the Tuesday film club.',
      sections: [
        {
          componentSlug: 'content-image-lead',
          id: 'events-cover',
          content: {
            title: 'After the credits',
            eyebrow: 'Special screenings',
            paragraphs: [
              {
                text: 'Every Friday we leave the lights low after the last show in Screen One. This week’s conversation starts with the sound of a taxi radio.',
              },
              {
                text: 'Radio Cab · Friday 8 October at 20:50. Join the discussion in your seat or slip out quietly when the credits end.',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'Read about Radio Cab' } }],
          },
        },
        {
          componentSlug: 'feature-cards-media',
          id: 'matinees',
          tone: 'muted',
          content: {
            title: 'Weekend matinées',
            eyebrow: 'Saturday and Sunday',
            items: [
              {
                title: 'Moth Opera',
                description:
                  'Saturday 9 October at 10:30 in Screen Two. The lights stay low, the volume comes down and you’re welcome to move around.',
              },
              {
                title: 'Salt Index',
                description:
                  'Sunday 10 October at 11:00 in Screen One. English captions include dialogue and sound cues. Tea follows in the foyer.',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'Access and seating' } }],
          },
        },
        {
          componentSlug: 'content-feature-split',
          id: 'encore',
          content: {
            title: 'A courtyard concert',
            eyebrow: 'Film club / Tuesday 12 October',
            paragraphs: [
              {
                text: 'We’re watching Orange Parade, a comedy about a family courtyard and a brass band that has nowhere else to go. Our monthly conversation follows the screening.',
              },
            ],
            features: [
              {
                title: '19:05 / Screen Two',
                description: 'A short welcome and the 93-minute film, with English subtitles.',
              },
              {
                title: '20:50 / Foyer',
                description: 'Meet host Alba at the round table. Visitors are welcome.',
              },
            ],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'events-hosts',
          tone: 'contrast',
          content: {
            title: 'Bring a question',
            eyebrow: 'How the talks work',
            paragraphs: [
              {
                text: 'Our host starts with one question about the film. We leave time for audience questions and finish after twenty minutes.',
              },
              {
                text: 'Write a question on a card at the counter if you’d prefer the host to read it aloud.',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'Meet the film club' } }],
          },
        },
        {
          componentSlug: 'call-to-action-centered',
          id: 'events-info',
          content: {
            title: 'Make an evening of it',
            description:
              'The foyer opens half an hour before the first screening. Come in through the blue door on Chapel Lane.',
            links: [{ link: { appearance: 'default', label: 'Find the cinema' } }],
          },
        },
      ],
    },
    {
      label: 'Visit',
      path: 'visit',
      title: 'The Kestrel — Visiting the cinema',
      description:
        'Directions to 14 Chapel Lane, box office hours, step-free routes and access information for both screens.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'visit-cover',
          content: {
            title: 'Find the blue door',
            eyebrow: '14 Chapel Lane / Mereford',
            description:
              'The Kestrel is two doors down from the covered market. The box office is inside the foyer, just past the poster cases.',
            proofItems: [],
            links: [],
          },
        },
        {
          componentSlug: 'feature-steps',
          id: 'arrival',
          content: {
            title: 'Getting here',
            eyebrow: 'On the way',
            items: [
              {
                title: 'By train',
                description:
                  'Leave Mereford station through the market exit. Follow the arcade for five minutes and turn left into Chapel Lane.',
              },
              {
                title: 'By bike',
                description:
                  'Covered racks stand opposite the cinema beside the newsagent. Bring your own lock.',
              },
              {
                title: 'By car',
                description:
                  'Use the Market Square car park. The drop-off bay outside the cinema has a level kerb.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-feature-split',
          id: 'seating',
          tone: 'muted',
          content: {
            title: 'Inside the screens',
            eyebrow: 'Seats and access',
            paragraphs: [
              {
                text: 'The entrance, box office, both auditoriums and accessible toilet are on one level. Let the counter team know if you’d like help finding a seat.',
              },
            ],
            features: [
              {
                title: 'Screen One',
                description: '112 seats, two wheelchair spaces and a hearing loop.',
              },
              {
                title: 'Screen Two',
                description: '54 seats, two wheelchair spaces and low-level aisle lighting.',
              },
            ],
          },
        },
        {
          componentSlug: 'faq-accordion',
          id: 'visit-faq',
          content: {
            title: 'Before you set off',
            items: [
              {
                question: 'When does the box office open?',
                answer:
                  'The counter and foyer open thirty minutes before the first film. The counter closes when the last film starts.',
              },
              {
                question: 'Can I buy a ticket for a later day?',
                answer:
                  'Yes. Ask for any screening listed on the current week sheet. The team will confirm the date and time before printing your ticket.',
              },
              {
                question: 'Which films have English subtitles?',
                answer:
                  'Radio Cab and Orange Parade have English subtitles throughout the week. Salt Index also has a captioned screening on Sunday morning.',
              },
              {
                question: 'Where can I ask about access?',
                answer:
                  'Speak to the counter team or write to access@kestrel.example. We can arrange an auditorium visit before the doors open.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'call-to-action-centered',
          id: 'visit-week',
          tone: 'contrast',
          content: {
            title: 'Choose a day',
            description: 'Check the week sheet for starting times and special screenings.',
            links: [{ link: { appearance: 'default', label: 'What’s on' } }],
          },
        },
      ],
    },
    {
      label: 'Film club',
      path: 'club',
      title: 'The Kestrel — Tuesday film club',
      description:
        'The Tuesday film club meets once a month in the foyer to discuss the film and vote on a future selection.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'club-cover',
          content: {
            title: 'Tuesday film club',
            eyebrow: 'Once a month / All welcome',
            description:
              'One screening, a long table in the foyer and twenty minutes to say what you saw. Join us for one film or make it a monthly habit.',
            links: [],
            proofItems: [],
          },
        },
        {
          componentSlug: 'content-quote',
          id: 'club-pick',
          content: {
            title: 'Orange Parade',
            eyebrow: '12 October / 19:05 / Screen Two',
            paragraphs: [
              { text: kestrelFilms[3].synopsis },
              {
                text: 'Meet at the round table at 20:50. We’ll have tea, pencils and voting cards ready.',
              },
            ],
            quote: 'I want to know who you think owns that courtyard by the end of the film.',
            citation: 'Alba Ivo, film club host',
          },
        },
        {
          componentSlug: 'feature-steps',
          id: 'vote',
          tone: 'muted',
          content: {
            title: 'Have a say',
            eyebrow: 'Choosing the next film',
            items: [
              {
                title: 'Suggest',
                description:
                  'Write the title of a film you’d love to see with an audience. Leave a sentence about why you chose it.',
              },
              {
                title: 'Vote',
                description:
                  'The host reads three suggestions from the previous meeting. Mark your favourite on the back of the card.',
              },
              {
                title: 'Return',
                description:
                  'The programme team checks the rights and print availability, then announces the next selection in the Friday list.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'faq-card',
          id: 'club-faq',
          content: {
            title: 'Your first meeting',
            items: [
              {
                question: 'Do I need to sign up?',
                answer:
                  'No. Buy a ticket for the monthly film at the counter and meet the group in the foyer afterwards.',
              },
              {
                question: 'Can I come alone?',
                answer:
                  'Of course. Find Alba near the round table and she’ll introduce you to the group.',
              },
              {
                question: 'Can I just listen?',
                answer:
                  'Yes. The vote is open to everyone at the table, including those who listen quietly.',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'Plan your visit' } }],
          },
        },
        {
          componentSlug: 'call-to-action-signup',
          id: 'club-mail',
          tone: 'contrast',
          content: {
            title: 'Next month’s pick',
            description:
              'The Friday list includes the film club selection, screening dates and notes from the host.',
            action: '/programme',
            emailPlaceholder: 'you@example.com',
            submitLabel: 'Get the list',
          },
        },
      ],
    },
  ],
  revision: 1,
  schemaVersion: 1,
  slug: 'cinema-program',
  status: 'concept',
  summary:
    'An independent picturehouse with daily showtimes, illustrated film posters and a monthly film club.',
  theme: {
    id: 'cinema-program',
    description:
      'A cream programme printed in burgundy ink. Four custom film posters share the page with a date selector and screening details.',
    swatches: ['#fff9eb', '#481728', '#f96944'],
  },
  title: 'Cinema Program',
  visualTone: ['Cinematic', 'Playful', 'Printed'],
}
