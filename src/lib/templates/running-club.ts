import type { TemplateShowcase } from './types'

/* The same distances, meet points and pace bands recur in the short home
 * listing and the longer field notes. All locations and runners are fictional. */
const week = [
  {
    title: 'Tue / 18:30',
    description:
      'Bridge Five · 5 km from Pier Four. Meet the walk-run group at the yellow bench ten minutes early.',
  },
  {
    title: 'Thu / 19:00',
    description:
      'West Oval · 45 minutes on the track. Come through the pool gate and meet by the high jump mats.',
  },
  {
    title: 'Sun / 08:00',
    description:
      'Locks Ten · 10 km from Pier Four. Take the footbridge for the shorter 6 km route.',
  },
]

const routes = [
  {
    title: 'Bridge Five',
    description:
      '5 km · Flat riverside paths. Leave Pier Four by the west ramp, cross at Market Bridge and follow the far bank to the old tram crossing.',
  },
  {
    title: 'West Oval',
    description:
      '400 m · A lap in the inside lane. The water tap and public lockers are just inside the pool gate. Every repeat starts at the white line.',
  },
  {
    title: 'Locks Ten',
    description:
      '10 km · Follow the canal past the first two locks. Turn at the footbridge for 6 km or stay with the group to the red crane and return on the opposite bank.',
  },
]

const groups = [
  {
    title: 'Cruise',
    description:
      '7:00–7:30 per km. A relaxed group for a good catch-up. Mae leads from the yellow bench.',
  },
  {
    title: 'Rhythm',
    description:
      '6:00–6:30 per km. Steady from the first turn to the last. Find Jo beside the drinking fountain.',
  },
  {
    title: 'Tempo',
    description:
      '5:15–5:45 per km. A quicker loop with a regroup at each crossing. Ari holds the blue flag.',
  },
]

export const runningClubTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'A runner in orange crossing a sunlit street',
      height: 1365,
      license: 'Unsplash License',
      path: '/templates/running-club/stride.webp',
      provenance: 'Felix yu · https://unsplash.com/photos/runner-in-motion-on-a-street-ZlwCocz11D8',
      width: 2048,
    },
    {
      alt: 'A small pack strides through the city in black and white',
      height: 1599,
      license: 'Unsplash License',
      path: '/templates/running-club/street.webp',
      provenance:
        'Kto.to. Radek · https://unsplash.com/photos/people-running-on-city-street-vU0qYqe65jY',
      width: 1200,
    },
    {
      alt: 'Racing flats and red socks on an outdoor track',
      height: 867,
      license: 'Unsplash License',
      path: '/templates/running-club/laps.webp',
      provenance:
        'Kenny Leys · https://unsplash.com/photos/runners-legs-in-motion-on-a-track-wfPCw0s6Jg4',
      width: 1300,
    },
    {
      alt: 'Runners in matching bright shoes on an asphalt road',
      height: 1200,
      license: 'Unsplash License',
      path: '/templates/running-club/pace.webp',
      provenance:
        'Miguel Sousa · https://unsplash.com/photos/runners-racing-on-asphalt-road-NbFhaM2ORBs',
      width: 900,
    },
    {
      alt: 'A pair of runners emerges from an underpass',
      height: 906,
      license: 'Unsplash License',
      path: '/templates/running-club/bridge.webp',
      provenance:
        'Sherise Van Dyk · https://unsplash.com/photos/group-of-people-running-on-street-cte82qQ2l1U',
      width: 1360,
    },
    {
      alt: 'A group of runners at an industrial building',
      height: 967,
      license: 'Unsplash License',
      path: '/templates/running-club/crew.webp',
      provenance:
        'Ben Stern · https://unsplash.com/photos/grayscale-photo-of-men-running-on-marathon-wQNHTxEhIr8',
      width: 1450,
    },
    {
      alt: 'Two runners in grey and orange moving side by side',
      height: 1620,
      license: 'Unsplash License',
      path: '/templates/running-club/partners.webp',
      provenance:
        'Pierre-Antoine FRANCK · https://unsplash.com/photos/runners-in-a-race-with-motion-blur-OpDIYfAb4WQ',
      width: 1080,
    },
    {
      path: '/templates/running-club/bridge-five.svg',
      alt: 'Bridge Five circuit over two crossings',
      license: 'MIT',
      provenance: 'Original Overpass Run Club course drawing by Payload Components',
      height: 420,
      width: 560,
    },
    {
      path: '/templates/running-club/oval.svg',
      alt: 'West Oval track with a single-lap route marked in lime',
      license: 'MIT',
      provenance: 'Original Overpass Run Club course drawing by Payload Components',
      height: 420,
      width: 560,
    },
    {
      path: '/templates/running-club/locks-ten.svg',
      alt: 'Locks Ten loop with the optional shorter footbridge return',
      license: 'MIT',
      provenance: 'Original Overpass Run Club course drawing by Payload Components',
      height: 420,
      width: 560,
    },
  ],
  category: 'fitness',
  description:
    'Overpass Run Club meets beside the river in the fictional city of Eastmere. Runners can compare three weekly sessions, study route diagrams, choose a pace group and find out exactly where to meet for a first run.',
  navigation: [
    { label: 'Home', path: '' },
    { label: 'Schedule', path: 'schedule' },
    { label: 'Routes', path: 'routes' },
    { label: 'Paces', path: 'paces' },
    { label: 'Join us', path: 'join' },
  ],
  pages: [
    {
      label: 'Home',
      path: '',
      title: 'Overpass Run Club — Group runs in Eastmere',
      description:
        'A look at the week ahead, the routes through Eastmere and the people who bring everyone back together.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'start-line',
          content: {
            title: 'Overpass Run Club',
            eyebrow: 'Eastmere / Est. 2018',
            description:
              'Three runs a week through the streets of Eastmere. Come for a lap or stay for the whole loop.',
            links: [],
            proofItems: [{ label: 'Tue 18:30' }, { label: 'Thu 19:00' }, { label: 'Sun 08:00' }],
          },
        },
        {
          componentSlug: 'feature-cards-media',
          id: 'week',
          content: {
            title: 'Pick a run.',
            eyebrow: 'Weekly schedule',
            description: 'We leave on time. Meet your group ten minutes before the start.',
            items: week,
            links: [{ link: { appearance: 'default', label: 'See the full schedule' } }],
          },
        },
        {
          componentSlug: 'content-feature-split',
          id: 'meet',
          tone: 'muted',
          content: {
            title: 'Find the yellow bench.',
            eyebrow: 'Your first Tuesday',
            paragraphs: [
              {
                text: 'Look under the railway bridge beside Pier Four. A volunteer in a lime vest will introduce you to the group before the first turn.',
              },
            ],
            features: [
              {
                title: '18:20 / Roll call',
                description: 'Tell Mae your name and how far you want to go.',
              },
              {
                title: '18:30 / Set off',
                description: 'Choose a steady 5 km or take walk breaks with the last pack.',
              },
            ],
          },
        },
        {
          componentSlug: 'content-rows',
          id: 'course-index',
          content: {
            title: 'Our loops.',
            eyebrow: 'Route book',
            paragraphs: [
              { text: 'Two river circuits and one track. All three finish where they start.' },
            ],
            rows: routes,
          },
        },
        {
          componentSlug: 'testimonials-quote',
          id: 'voice',
          tone: 'contrast',
          content: {
            testimonial: {
              author: 'Dev Morgan',
              role: 'Tuesday regular and volunteer',
              quote:
                'The first time I ran with Mae we stopped to watch a barge squeeze through the lock. That’s still my favourite bit of the loop.',
            },
          },
        },
        {
          componentSlug: 'call-to-action-centered',
          id: 'first-run',
          tone: 'muted',
          content: {
            title: 'See you Tuesday.',
            description:
              'Pier Four, under the railway bridge. Bring yourself and something to drink. The first coffee after the run is on us.',
            links: [{ link: { appearance: 'default', label: 'Join the club' } }],
          },
        },
      ],
    },
    {
      label: 'Schedule',
      path: 'schedule',
      title: 'Overpass Run Club — Weekly schedule',
      description:
        'Start times, meeting points, weather updates and a breakdown of each week’s three club runs.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'session-cover',
          content: {
            title: 'This week.',
            eyebrow: '01 / Schedule',
            description:
              'Two evenings and an early Sunday. Choose the session that fits your week. Every run is open to visitors.',
            links: [],
            proofItems: [
              { label: 'Tue / Bridge' },
              { label: 'Thu / Track' },
              { label: 'Sun / Locks' },
            ],
          },
        },
        {
          componentSlug: 'content-rows',
          id: 'sessions',
          content: {
            title: 'Meet the pack.',
            eyebrow: 'The regulars',
            paragraphs: [
              {
                text: 'The times below are departure times. Come ten minutes earlier to check in. Both riverside runs start at the yellow bench under the railway bridge.',
              },
            ],
            rows: week,
          },
        },
        {
          componentSlug: 'feature-steps',
          id: 'track-night',
          tone: 'muted',
          content: {
            title: 'Thursday at the oval.',
            eyebrow: 'Track night / 45 minutes',
            description: 'The session changes every month. Here’s the rhythm of our current block.',
            items: [
              {
                title: '19:00 / Easy laps',
                description:
                  'Start together in the outer lanes while Jo explains the evening’s session.',
              },
              {
                title: '19:10 / Repeats',
                description:
                  'Take turns leading a lap with a partner. Regroup at the white line before you go again.',
              },
              {
                title: '19:35 / Last lap',
                description:
                  'The last ten minutes are for a few easy laps, a headcount and collecting the cones.',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'Explore West Oval' } }],
          },
        },
        {
          componentSlug: 'faq-split',
          id: 'changes',
          content: {
            title: 'If plans change.',
            eyebrow: 'Before heading over',
            items: [
              {
                question: 'Where do you post cancellations?',
                answer:
                  'We email the club list at least an hour before the start. On short notice a volunteer also goes to the usual meeting point.',
              },
              {
                question: 'What if the towpath is closed?',
                answer:
                  'Sunday switches to two rounds of Bridge Five. One round is always an option. We still meet at the yellow bench.',
              },
              {
                question: 'Can I join halfway through?',
                answer:
                  'Please join at the start so the lead knows who is out with the group. At track night you can check in with the volunteer at the white line until 19:10.',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'Read the first-run guide' } }],
          },
        },
        {
          componentSlug: 'call-to-action-signup',
          id: 'schedule-mail',
          tone: 'contrast',
          content: {
            title: 'Plans in your inbox.',
            description:
              'One Monday email with the route, the session leaders and any changes to the week. Late cancellations travel separately.',
            action: '/club-updates',
            emailPlaceholder: 'you@example.com',
            submitLabel: 'Get updates',
          },
        },
      ],
    },
    {
      label: 'Routes',
      path: 'routes',
      title: 'Overpass Run Club — Routes and meeting points',
      description:
        'A field guide to Bridge Five, West Oval and Locks Ten with clear turnaround and regrouping points.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'route-cover',
          content: {
            title: 'Route book.',
            eyebrow: '02 / Routes',
            description:
              'Follow the water past the lock gates, cut across the old tram bridge or stay on the oval. These are the three courses we know by heart.',
            links: [],
            proofItems: [{ label: '5 km loop' }, { label: '400 m lap' }, { label: '6 or 10 km' }],
          },
        },
        {
          componentSlug: 'content-rows',
          id: 'course-index',
          content: {
            title: 'Know the turns.',
            eyebrow: 'Eastmere / Course notes',
            paragraphs: [
              {
                text: 'The white dot marks the start and finish. The sketches show the shape of the routes. A volunteer leads each group through the turns.',
              },
            ],
            rows: routes,
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'pier-four',
          tone: 'contrast',
          content: {
            title: 'Under the tracks.',
            eyebrow: 'Pier Four / Tuesday and Sunday',
            paragraphs: [
              {
                text: 'Leave River Street station by the south exit. Walk towards the water, turn left at the bakery and follow the brick arches to the yellow bench.',
              },
              {
                text: 'The ramp on the west side of the pier is step-free. Bike racks are beside the drinking fountain. Carry your belongings on the run.',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'See departure times' } }],
          },
        },
        {
          componentSlug: 'feature-split',
          id: 'regroup',
          content: {
            title: 'Places we pause.',
            eyebrow: 'Regrouping',
            description:
              'We count everyone back in before crossing a bridge or leaving the towpath.',
            items: [
              {
                title: 'Market Bridge',
                description:
                  'Wait on the wide paving beside the clock. Both Tuesday groups pass the clock on their way across.',
              },
              {
                title: 'The footbridge',
                description:
                  'On Sunday the short group crosses here with Mae. The longer group stays on the towpath.',
              },
              {
                title: 'The red crane',
                description:
                  'Jo counts the long group in at the turning point before the run back to Pier Four.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'call-to-action-boxed',
          id: 'route-pace',
          tone: 'muted',
          content: {
            title: 'Set your pace.',
            description:
              'Start with a group you can talk to. A volunteer stays at the back until everyone reaches the bench.',
            links: [{ link: { appearance: 'default', label: 'Compare pace groups' } }],
          },
        },
      ],
    },
    {
      label: 'Paces',
      path: 'paces',
      title: 'Overpass Run Club — Find a pace group',
      description:
        'A guide to the three riverside pace groups and Tuesday’s separate run-walk crew.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'pace-cover',
          content: {
            title: 'Your pace.',
            eyebrow: '03 / Groups',
            description:
              'Tell us the pace you like on an ordinary day. The group leaders will introduce themselves before we head out.',
            links: [],
            proofItems: [{ label: 'Three steady groups' }, { label: 'One walk-run crew' }],
          },
        },
        {
          componentSlug: 'content-stats',
          id: 'pace-board',
          content: {
            title: 'Three ways round.',
            eyebrow: 'Minutes per kilometre',
            paragraphs: [
              {
                text: 'The regular groups go out on Tuesday and Sunday. These are moving paces. Everyone pauses for crossings and regroups at the bridges.',
              },
            ],
            features: groups,
            stats: [
              { value: '35–38 min', label: 'Cruise over 5 km' },
              { value: '30–33 min', label: 'Rhythm over 5 km' },
              { value: '26–29 min', label: 'Tempo over 5 km' },
            ],
          },
        },
        {
          componentSlug: 'content-quote',
          id: 'run-walk',
          tone: 'contrast',
          content: {
            title: 'Walk the bridges.',
            eyebrow: 'Tuesday / Walk-run',
            paragraphs: [
              {
                text: 'Pat takes the same five kilometres at an easy shuffle with walking breaks. Meet at the yellow bench at 18:20. The crew walks both bridges and takes extra breaks whenever someone asks.',
              },
            ],
            citation: 'Pat Ellis, walk-run lead',
            quote:
              'If we can hear the bakery fan on the way back, we know the cinnamon rolls are still warm.',
          },
        },
        {
          componentSlug: 'faq-card',
          id: 'pace-faq',
          content: {
            title: 'No watch required.',
            eyebrow: 'Finding your group',
            items: [
              {
                question: 'How do I pick a group without tracking my runs?',
                answer:
                  'Start with Cruise or the Tuesday walk-run crew. Have a chat with Mae at the first regroup and decide what feels right.',
              },
              {
                question: 'Can I change groups on the way?',
                answer:
                  'Tell your lead at a regroup so they can introduce you to the other crew. We keep a count of everyone who goes out.',
              },
              {
                question: 'Does Thursday use the same groups?',
                answer:
                  'Thursday stays on one track, so runners pair up by the kind of session they want. Every pair starts and finishes at the same line.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'call-to-action-centered',
          id: 'try-a-group',
          tone: 'muted',
          content: {
            title: 'Try a lap with us.',
            description: 'Thursday at 19:00. Find Jo on the infield at West Oval.',
            links: [{ link: { appearance: 'default', label: 'See the schedule' } }],
          },
        },
      ],
    },
    {
      label: 'Join us',
      path: 'join',
      title: 'Overpass Run Club — Your first run',
      description:
        'Everything a new runner needs to come along, from finding a host to what to bring and where to leave a bike.',
      sections: [
        {
          componentSlug: 'hero-basic',
          id: 'join-cover',
          content: {
            title: 'Come along.',
            eyebrow: '04 / First run',
            description:
              'Meet us at the yellow bench. Tuesday has a dedicated host for first-timers and a walk-run group that waits for everyone.',
            links: [],
            proofItems: [
              { label: 'Tuesday 18:20' },
              { label: 'Pier Four' },
              { label: 'Free to join' },
            ],
          },
        },
        {
          componentSlug: 'feature-steps',
          id: 'arrival',
          content: {
            title: 'Your first ten minutes.',
            eyebrow: 'Tuesday / Before the start',
            items: [
              {
                title: 'Find the flag',
                description:
                  'Walk under the railway arches to Pier Four. Our blue flag stands next to the yellow bench.',
              },
              {
                title: 'Meet a host',
                description:
                  'Introduce yourself to the volunteer in a lime vest. Ask about the route, a pace group or a partner for your first lap.',
              },
              {
                title: 'Check in',
                description:
                  'Give the lead your first name. We count everyone out at 18:30 and back in at the same bench.',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'Choose a group' } }],
          },
        },
        {
          componentSlug: 'content-feature-split',
          id: 'kit',
          tone: 'muted',
          content: {
            title: 'Travel light.',
            eyebrow: 'What to bring',
            paragraphs: [
              {
                text: 'Come ready to run. Wear what you usually run in and bring your own water. Pier Four has a drinking fountain beside the cycle stands.',
              },
            ],
            features: [
              {
                title: 'On the road',
                description:
                  'There’s no bag drop at the river. A pocket for your key and travel card is enough.',
              },
              {
                title: 'At the track',
                description:
                  'The changing rooms and lockers at the pool are open during our Thursday session.',
              },
            ],
          },
        },
        {
          componentSlug: 'faq-accordion',
          id: 'membership',
          content: {
            title: 'Joining the club.',
            eyebrow: 'The basics',
            items: [
              {
                question: 'How do I become a member?',
                answer:
                  'Come along and check in with a host. Joining the email list is optional. There are no club dues.',
              },
              {
                question: 'Can I come on my own?',
                answer:
                  'Yes. Most first-timers do. The host will introduce you to someone heading out at the same pace.',
              },
              {
                question: 'Can I come for just one run?',
                answer:
                  'Visitors are welcome, even if you’re only in Eastmere for the weekend. Sunday has a shorter 6 km route.',
              },
              {
                question: 'Who can answer access questions?',
                answer:
                  'Email hello@overpass.example before your visit. Mae can talk through the ramp, meeting points and quieter times at the oval.',
              },
            ],
            links: [],
          },
        },
        {
          componentSlug: 'call-to-action-signup',
          id: 'join-mail',
          tone: 'contrast',
          content: {
            title: 'Keep in touch.',
            description:
              'Get the Monday run sheet and last-minute route changes. You can run with us without signing up.',
            action: '/club-updates',
            emailPlaceholder: 'you@example.com',
            submitLabel: 'Join the list',
          },
        },
      ],
    },
  ],
  revision: 1,
  schemaVersion: 1,
  slug: 'running-club',
  status: 'concept',
  summary:
    'A riverside run club with a weekly schedule, illustrated course maps and a guide to finding a pace group.',
  theme: {
    id: 'running-club',
    description:
      'Race bib lettering, electric lime and street photography in motion. Original course diagrams pick out the turns in blue and green.',
    swatches: ['#d2ff32', '#172820', '#234bdf'],
  },
  title: 'Running Club',
  visualTone: ['Athletic', 'High contrast', 'Community'],
}
