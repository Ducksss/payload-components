import type { TemplateShowcase } from './types'

export const danceDays = ['All days', 'Tuesday', 'Thursday', 'Saturday'] as const
export const danceLevels = ['All levels', 'Beginner', 'Open', 'Intermediate'] as const

// One timetable feeds the live filters, class anchors and editable week sheet.
export const danceClasses = [
  {
    id: 'weight-shift',
    name: 'Weight Shift',
    day: 'Tuesday',
    time: '18:00–19:00',
    level: 'Open',
    room: 'A',
    teacher: 'Ira Vale',
    description:
      'Pass your weight from one foot to the other, then carry the same swing across the room. Ira offers a standing and a seated version of the opening sequence.',
    bring: 'Bring a soft layer for the floor and wear socks or bare feet.',
  },
  {
    id: 'crossing-lines',
    name: 'Crossing Lines',
    day: 'Tuesday',
    time: '19:30–21:00',
    level: 'Intermediate',
    room: 'A',
    teacher: 'Len Park',
    description:
      'Learn a travelling phrase in three directions. Partners cross at different speeds and take turns changing the timing of the last eight counts.',
    bring: 'Come ready to pick up a short phrase by watching. Wear clean indoor trainers.',
  },
  {
    id: 'first-steps',
    name: 'First Steps',
    day: 'Thursday',
    time: '18:00–19:00',
    level: 'Beginner',
    room: 'B',
    teacher: 'Mika Roy',
    description:
      'Start with a walk, add a pause and turn it into your first eight counts. Mika breaks down every change of direction before the group tries it together.',
    bring: 'Wear clothes you can move in and clean indoor trainers. No previous training needed.',
  },
  {
    id: 'floor-patterns',
    name: 'Floor Patterns',
    day: 'Thursday',
    time: '19:30–20:45',
    level: 'Open',
    room: 'A',
    teacher: 'Ira Vale',
    description:
      'Draw a circle with one hand and follow it with the rest of your body. Work in pairs to link the circles into a continuous path along the floor.',
    bring: 'Bring long trousers and a top that covers your shoulders. Socks are useful here.',
  },
  {
    id: 'turning-point',
    name: 'Turning Point',
    day: 'Saturday',
    time: '10:00–11:00',
    level: 'Beginner',
    room: 'A',
    teacher: 'Mika Roy',
    description:
      'Walk a square, turn a corner and find the same point on the wall each time. Build up from quarter turns to a short group dance.',
    bring: 'Bring clean indoor trainers. You can join without taking First Steps.',
  },
  {
    id: 'phrase-lab',
    name: 'Phrase Lab',
    day: 'Saturday',
    time: '11:30–13:00',
    level: 'Intermediate',
    room: 'B',
    teacher: 'Len Park',
    description:
      'Take a phrase apart and put it back together in a different order. The last twenty minutes are for making and sharing a variation in small groups.',
    bring: 'Bring socks and a notebook. Familiarity with contemporary floorwork is useful.',
  },
] as const satisfies readonly {
  id: string
  name: string
  day: Exclude<(typeof danceDays)[number], 'All days'>
  time: string
  level: Exclude<(typeof danceLevels)[number], 'All levels'>
  room: string
  teacher: string
  description: string
  bring: string
}[]

const levels = [
  {
    title: 'Beginner',
    description:
      'Start here if you’re new to dance. We teach each part from the beginning and practise it together.',
  },
  {
    title: 'Open',
    description:
      'Different versions of the same movement let first-timers and regulars share the room.',
  },
  {
    title: 'Intermediate',
    description:
      'For dancers who can learn a short sequence by watching and repeat it without counting aloud.',
  },
]

export const danceStudioTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'A dancer jumping in a tightly folded shape, his shadow cast across the wall',
      height: 2206,
      license: 'Pexels License',
      path: '/templates/dance-studio/flight.webp',
      provenance:
        'Shivansh Sharma · https://www.pexels.com/photo/dynamic-black-and-white-male-dance-leap-31699702/',
      width: 1240,
    },
    {
      alt: 'A dancer leaping sideways in loose clothes',
      height: 1480,
      license: 'Pexels License',
      path: '/templates/dance-studio/leap.webp',
      provenance: 'Yogendra Singh · https://www.pexels.com/photo/man-doing-airborne-stunt-1701195/',
      width: 1480,
    },
    {
      alt: 'An arm sweep caught in a red trail of light',
      height: 1440,
      license: 'Pexels License',
      path: '/templates/dance-studio/trace.webp',
      provenance:
        'Konstantin Mishchenko · https://www.pexels.com/photo/dynamic-dance-motion-with-red-light-trail-33420088/',
      width: 960,
    },
    {
      alt: 'A dancer reaching in opposite directions in a concrete hall',
      height: 1440,
      license: 'Pexels License',
      path: '/templates/dance-studio/turn.webp',
      provenance:
        'Darina Belonogova · https://www.pexels.com/photo/woman-wearing-black-clothes-dancing-at-the-parking-lot-7505887/',
      width: 960,
    },
    {
      alt: 'A rehearsal reflected in the studio mirror',
      height: 961,
      license: 'Pexels License',
      path: '/templates/dance-studio/studio.webp',
      provenance:
        'Pavel Danilyuk · https://www.pexels.com/photo/group-of-dancers-practicing-together-6926599/',
      width: 1440,
    },
    {
      alt: 'Dancers passing one another across a rehearsal floor',
      height: 961,
      license: 'Pexels License',
      path: '/templates/dance-studio/group.webp',
      provenance:
        'Pavel Danilyuk · https://www.pexels.com/photo/group-of-people-dancing-together-6926541/',
      width: 1440,
    },
    {
      alt: 'A seated dancer stretching beside the studio mirror',
      height: 827,
      license: 'Pexels License',
      path: '/templates/dance-studio/mirror.webp',
      provenance:
        'Los Muertos Crew · https://www.pexels.com/photo/a-man-dancing-in-front-of-the-mirror-8853841/',
      width: 1240,
    },
  ],
  category: 'dance',
  description:
    'Floor Shift is a fictional adult dance studio in an old tram shed. A live timetable connects each day and level to a class guide, with teaching notes, a printable week sheet and directions for a first visit.',
  navigation: [
    { label: 'Home', path: '' },
    { label: 'Timetable', path: 'timetable' },
    { label: 'Classes', path: 'classes' },
    { label: 'Studio', path: 'studio' },
    { label: 'Visit', path: 'visit' },
  ],
  pages: [
    {
      label: 'Home',
      path: '',
      title: 'Floor Shift — Contemporary dance for adults',
      description:
        'Find a weekly class by day and level, meet the two rooms at Floor Shift and plan your first visit.',
      sections: [
        {
          componentSlug: 'content-image-lead',
          id: 'the-room',
          content: {
            title: 'Across the floor',
            eyebrow: 'Eastbank / The old tram shed',
            paragraphs: [
              {
                text: 'On Tuesday evenings we open the doors to two long rooms above a former tram depot. By Saturday lunchtime six different groups have crossed the same floor.',
              },
              {
                text: 'Some people come for their first hour of dance. Others bring a movement they have spent years trying to change.',
              },
            ],
          },
        },
        {
          componentSlug: 'feature-steps',
          id: 'starting-points',
          tone: 'muted',
          content: { title: 'Find your level', eyebrow: 'Three ways in', items: levels, links: [] },
        },
        {
          componentSlug: 'content-quote',
          id: 'open-session',
          tone: 'contrast',
          content: {
            title: 'Weight Shift',
            eyebrow: 'Tuesday / Open class',
            paragraphs: [{ text: danceClasses[0].description }],
            quote: 'I start with a walk because everyone in the room already has a different one.',
            citation: 'Ira Vale, open class teacher',
          },
        },
        {
          componentSlug: 'faq-split',
          id: 'first-questions',
          content: {
            title: 'New to dance?',
            items: [
              {
                question: 'Can I come alone?',
                answer:
                  'Yes. The teacher introduces everyone and organises the pairs for any shared exercises.',
              },
              {
                question: 'Do I need a full term?',
                answer:
                  'Each class has a beginning and an ending of its own. You can attend a single session.',
              },
              {
                question: 'Who can join?',
                answer:
                  'The weekly programme is for adults aged 18 and over. Our two beginner classes assume no dance experience.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'call-to-action-centered',
          id: 'home-visit',
          tone: 'muted',
          content: {
            title: 'Meet at the depot',
            description:
              'Our desk is up one level at 6 Foundry Yard, Eastbank. The lift is just inside the red doors.',
            links: [{ link: { appearance: 'default', label: 'Plan a visit' } }],
          },
        },
      ],
    },
    {
      label: 'Timetable',
      path: 'timetable',
      title: 'Floor Shift — Weekly timetable',
      description:
        'Filter six classes by weekday and level. Check the room, teacher and start time for each session.',
      sections: [
        {
          componentSlug: 'content-rows',
          id: 'week-sheet',
          content: {
            title: 'The full week',
            eyebrow: 'Tuesday / Thursday / Saturday',
            paragraphs: [
              {
                text: 'All times are local to Eastbank. The studio desk opens twenty minutes before the first class each day.',
              },
            ],
            rows: danceClasses.map((c) => ({
              title: c.name,
              description:
                c.day + ' · ' + c.time + ' · ' + c.level + ' · Room ' + c.room + ' · ' + c.teacher,
            })),
          },
        },
        {
          componentSlug: 'content-feature-split',
          id: 'between',
          tone: 'contrast',
          content: {
            title: 'Between classes',
            eyebrow: 'Thirty minutes',
            paragraphs: [
              {
                text: 'We leave half an hour between groups. Use the long bench outside Room A to change shoes and meet your teacher.',
              },
            ],
            features: [
              { title: 'Room A', description: 'The long floor on the yard side of the building.' },
              { title: 'Room B', description: 'The smaller space across from the lift.' },
            ],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'desk-hours',
          content: {
            title: 'At the desk',
            eyebrow: 'Opening times',
            paragraphs: [
              {
                text: 'Tuesday and Thursday from 17:40. Arrive ten minutes before your class to check in and find the room.',
              },
              { text: 'Saturday from 09:40. The desk closes when Phrase Lab starts at 11:30.' },
            ],
          },
        },
        {
          componentSlug: 'faq-card',
          id: 'time-faq',
          tone: 'muted',
          content: {
            title: 'Changing plans',
            items: [
              {
                question: 'Can I switch between evenings?',
                answer:
                  'Yes. Tell the desk which class you have in mind so they can check space and suggest the right level.',
              },
              {
                question: 'What if I arrive late?',
                answer:
                  'Stop at reception. The desk will check whether there is a suitable break to join the class.',
              },
              {
                question: 'Does the schedule repeat?',
                answer:
                  'The six sessions repeat weekly. Check the notice on the red doors for changes around public holidays.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'call-to-action-centered',
          id: 'time-next',
          content: {
            title: 'Pack for class',
            description:
              'Every class has its own notes on footwear, clothing and what to expect in the room.',
            links: [{ link: { appearance: 'default', label: 'Read class notes' } }],
          },
        },
      ],
    },
    {
      label: 'Classes',
      path: 'classes',
      title: 'Floor Shift — Class guide',
      description:
        'Read the movement plan, teaching approach and clothing notes for each of the studio’s six adult classes.',
      sections: [
        ...levels.map((level, index) => ({
          componentSlug: 'content-rows' as const,
          id: 'level-' + level.title.toLowerCase(),
          tone: index === 1 ? ('contrast' as const) : ('base' as const),
          content: {
            title: level.title,
            eyebrow: 'Level 0' + (index + 1),
            paragraphs: [{ text: level.description }],
            rows: danceClasses
              .filter((c) => c.level === level.title)
              .map((c) => ({ title: c.name, description: c.description + ' ' + c.bring })),
          },
        })),
        {
          componentSlug: 'feature-split',
          id: 'pairs',
          tone: 'muted',
          content: {
            title: 'Sharing the room',
            eyebrow: 'Working together',
            items: [
              {
                title: 'Before a duet',
                description:
                  'The teacher shows the exercise first. Ask for a solo version whenever you prefer to work on your own.',
              },
              {
                title: 'Watching a phrase',
                description:
                  'Describe the movement you saw. A useful observation might be the moment a hand slowed down or the direction a dancer turned.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'call-to-action-centered',
          id: 'classes-next',
          content: {
            title: 'Choose a day',
            description:
              'Two classes run each Tuesday, Thursday and Saturday. The weekly sheet includes both start and finish times.',
            links: [{ link: { appearance: 'default', label: 'Weekly timetable' } }],
          },
        },
      ],
    },
    {
      label: 'Studio',
      path: 'studio',
      title: 'Floor Shift — The studio and teachers',
      description:
        'Explore the converted tram shed and meet the three teachers who run the weekly adult programme.',
      sections: [
        {
          componentSlug: 'content-image-lead',
          id: 'depot',
          content: {
            title: 'The tram shed',
            eyebrow: 'Eastbank / Foundry Yard',
            paragraphs: [
              {
                text: 'The old depot has two traces of its first life. Steel rails run through the yard and a clock above the stairs still marks the end of each shift.',
              },
              {
                text: 'The upstairs stores became dance rooms when the last tram left. We kept the wide windows and the long shared landing.',
              },
            ],
          },
        },
        {
          componentSlug: 'feature-cards-media',
          id: 'rooms',
          tone: 'contrast',
          content: {
            title: 'Two floors',
            eyebrow: 'One landing',
            items: [
              {
                title: 'Room A',
                description:
                  'The full length of the old store, with mirrors on the long wall and room for a group to travel in two directions.',
              },
              {
                title: 'Room B',
                description:
                  'A quieter room facing the internal courtyard. We use it for small groups and the Saturday composition lab.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'feature-steps',
          id: 'teachers',
          content: {
            title: 'Who teaches',
            eyebrow: 'The weekly team',
            items: [
              {
                title: 'Mika Roy',
                description:
                  'Mika teaches First Steps and Turning Point, using familiar gestures to introduce timing and direction.',
              },
              {
                title: 'Ira Vale',
                description:
                  'Ira leads Weight Shift and Floor Patterns. A single swing of the arm often becomes the starting point for a class.',
              },
              {
                title: 'Len Park',
                description:
                  'Len brings material from ensemble rehearsals into Crossing Lines and Phrase Lab, then invites the class to change the ending.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-quote',
          id: 'light',
          tone: 'muted',
          content: {
            title: 'One more pass',
            eyebrow: 'An hour in Room B',
            paragraphs: [
              {
                text: 'The first exercise in Phrase Lab is a minute of watching. Each dancer notices one small detail to carry into the next run.',
              },
            ],
            quote: 'If one person finds another way into a turn, the whole phrase can change.',
            citation: 'Len Park, Saturday teacher',
          },
        },
        {
          componentSlug: 'call-to-action-centered',
          id: 'studio-next',
          content: {
            title: 'Find the red doors',
            description:
              'The public entrance is at the far end of Foundry Yard. A lift and stairs connect both rooms with the street.',
            links: [{ link: { appearance: 'default', label: 'Visit the studio' } }],
          },
        },
      ],
    },
    {
      label: 'Visit',
      path: 'visit',
      title: 'Floor Shift — First visit and access',
      description:
        'Find the studio entrance, check the step-free route and prepare for your first session at 6 Foundry Yard.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'visit-cover',
          tone: 'muted',
          content: {
            title: 'First visit',
            eyebrow: '6 Foundry Yard / Eastbank',
            description:
              'Walk to the end of the yard and look for the red double doors. The studio desk is upstairs on level one.',
            links: [],
            proofItems: [],
          },
        },
        {
          componentSlug: 'feature-split',
          id: 'directions',
          content: {
            title: 'Getting here',
            eyebrow: 'On the way',
            items: [
              {
                title: 'By tram',
                description:
                  'Leave at Eastbank Market. Cross the square and follow the old rails into Foundry Yard.',
              },
              {
                title: 'By bike',
                description:
                  'The covered racks are beside the clock tower. Leave space around the red entrance doors.',
              },
              {
                title: 'Step-free access',
                description:
                  'Use the level entrance from the yard. The lift opens opposite Room B and the accessible changing room.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-feature-split',
          id: 'arrival',
          tone: 'contrast',
          content: {
            title: 'First ten minutes',
            eyebrow: 'Arriving for class',
            paragraphs: [
              {
                text: 'Tell the desk your name and which class you have come for. The team will confirm space in the room and introduce you to the teacher.',
              },
            ],
            features: [
              {
                title: 'On the landing',
                description:
                  'Hang coats on the numbered hooks. There is a water refill point beside the bench.',
              },
              {
                title: 'In the room',
                description: 'Change out of outdoor shoes and put bags in the cubbies by the door.',
              },
            ],
          },
        },
        {
          componentSlug: 'faq-accordion',
          id: 'visit-faq',
          content: {
            title: 'Before you leave',
            items: [
              {
                question: 'Do I need special shoes?',
                answer:
                  'Check your class notes. Some sessions use socks or bare feet and others use clean indoor trainers.',
              },
              {
                question: 'Is there a changing room?',
                answer:
                  'Yes. The private changing room is on the landing between the lift and the water point.',
              },
              {
                question: 'Can I ask about access before I arrive?',
                answer:
                  'Contact the desk with the class name and the arrangements you would find useful. You can also visit before class to look around.',
              },
              {
                question: 'Can I film the class?',
                answer:
                  'Keep phones in the cubbies while the group works. The teacher leaves a few minutes at the end for written notes.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'visit-desk',
          tone: 'muted',
          content: {
            title: 'Ask the desk',
            eyebrow: 'Studio contact',
            paragraphs: [
              {
                text: 'Write to desk@floorshift.example with the class name and day. The team reads messages on teaching days.',
              },
              {
                text: 'For in-person questions, come by from 17:40 on Tuesday and Thursday or 09:40 on Saturday.',
              },
            ],
          },
        },
      ],
    },
  ],
  revision: 1,
  schemaVersion: 1,
  slug: 'dance-studio',
  status: 'concept',
  summary:
    'An adult dance studio with an illustrated timetable, class filters, individual movement notes and a first-visit guide.',
  title: 'Dance Studio',
  theme: {
    id: 'dance-studio',
    description:
      'An airborne dancer cuts across a vermilion theatre poster. Condensed lettering, open margins and rehearsal photography continue through the timetable and guide.',
    swatches: ['#ff542b', '#171612', '#f7f4e9'],
  },
  visualTone: ['Kinetic', 'Expressive', 'Vermilion'],
}
