import type { TemplateSection, TemplateShowcase } from './types'

function story(
  componentSlug: 'content-columns' | 'content-image-lead' | 'content-image-frame',
  id: string,
  eyebrow: string,
  title: string,
  ...copy: string[]
): TemplateSection {
  return {
    componentSlug,
    id,
    content: { eyebrow, title, paragraphs: copy.map((text) => ({ text })) },
  }
}

export const surfSchoolTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'A surfer turns above the white water on a yellow board.',
      height: 1230,
      license: 'Unsplash License',
      path: '/templates/surf-school/rider.webp',
      provenance:
        'Griffin Wooldridge — https://unsplash.com/photos/surfer-riding-a-wave-with-water-splashing-Vmc01n9eyFw',
      width: 1740,
    },
    {
      alt: 'A turquoise wave builds beside a group of surfers.',
      height: 1020,
      license: 'Unsplash License',
      path: '/templates/surf-school/lineup.webp',
      provenance:
        'Bernd 📷 Dittrich — https://unsplash.com/photos/surfers-ride-a-large-breaking-wave-in-the-turquoise-ocean-HfyVYk92YoY',
      width: 1360,
    },
    {
      alt: 'Two surfers cross the sand with boards under their arms.',
      height: 1440,
      license: 'Unsplash License',
      path: '/templates/surf-school/beach.webp',
      provenance:
        'Tim Mossholder — https://unsplash.com/photos/two-surfers-walking-on-the-beach-with-their-boards-WHPl1hvWsnw',
      width: 960,
    },
    {
      alt: 'Three friends carry their boards along the cliffs.',
      height: 733,
      license: 'Unsplash License',
      path: '/templates/surf-school/crew.webp',
      provenance:
        'Sarah Sheedy — https://unsplash.com/photos/a-group-of-surfers-walking-along-the-beach-4T-CdVnEy0E',
      width: 1100,
    },
    {
      alt: 'Soft boards in a row on the grass, from orange to blue.',
      height: 767,
      license: 'Unsplash License',
      path: '/templates/surf-school/boards.webp',
      provenance:
        'Miguel A Amutio — https://unsplash.com/photos/multiple-colorful-surfboards-lined-up-on-grass-7EVwumrADNo',
      width: 1150,
    },
    {
      alt: 'A small surf hut at the edge of the beach.',
      height: 1280,
      license: 'Unsplash License',
      path: '/templates/surf-school/hut.webp',
      provenance:
        'Sergey Chuprin — https://unsplash.com/photos/assorted-color-surfboards-MdKJ0JNiy-k',
      width: 960,
    },
    {
      alt: 'Surfers paddle out into the evening light.',
      height: 1000,
      license: 'Unsplash License',
      path: '/templates/surf-school/dusk.webp',
      provenance:
        'Josh Withers — https://unsplash.com/photos/a-group-of-surfers-in-the-ocean-LMbjfCHBDvc',
      width: 1400,
    },
    {
      alt: 'A surfer leaves a white trail across the face of a wave.',
      height: 1440,
      license: 'Unsplash License',
      path: '/templates/surf-school/turn.webp',
      provenance:
        'Beth Smith — https://unsplash.com/photos/a-man-riding-a-wave-on-top-of-a-surfboard-jzPxXNZfhrE',
      width: 960,
    },
    {
      alt: 'A surfer sits on a board between sets.',
      height: 731,
      license: 'Unsplash License',
      path: '/templates/surf-school/waiting.webp',
      provenance:
        'Tim Marshall — https://unsplash.com/photos/person-sitting-on-surfboard-surrounded-by-blue-ocean-during-daytime-LPbLMl3CamA',
      width: 1300,
    },
  ],
  category: 'surf',
  description:
    'Sunfish is a small surf school at Pelican Point. A three-way lesson finder leads to first lessons, coaching and weekend sessions. Each has its own class plan, meeting time and notes from the beach crew.',
  navigation: [
    { path: '', label: 'Home' },
    { path: 'lessons', label: 'Lessons' },
    { path: 'coaching', label: 'Coaching' },
    { path: 'weekends', label: 'Weekends' },
    { path: 'visit', label: 'Visit' },
  ],
  pages: [
    {
      path: '',
      label: 'Home',
      title: 'Sunfish — Surf school at Pelican Point',
      description:
        'Start with your experience in the water and find the right group at Pelican Point.',
      sections: [
        story(
          'content-image-lead',
          'welcome',
          'Pelican Point Surf School',
          'Come surf with us.',
          'Small groups, friendly coaches and a board with your name on it. Join us down at the south end of the beach.',
        ),
        {
          id: 'classes',
          componentSlug: 'content-rows',
          content: {
            eyebrow: 'On the water',
            title: 'Three ways to surf.',
            paragraphs: [
              {
                text: 'We meet at the blue door under the palms. Every session starts with a board and a chat about your last swim.',
              },
            ],
            rows: [
              {
                title: 'First wave',
                description:
                  'Try a soft board with three other new surfers. Spend a morning getting to know the shallows.',
              },
              {
                title: 'Next set',
                description:
                  'Bring a friend or meet a partner here. Work on one part of your ride with the same coach all morning.',
              },
              {
                title: 'Dawn club',
                description:
                  'Spend two early mornings with the regulars. Stay for sandy toast and a look through the photos.',
              },
            ],
          },
        },
        {
          id: 'founder',
          componentSlug: 'content-quote',
          content: {
            eyebrow: 'Meet Sunfish',
            title: 'Two boards and a borrowed shed.',
            paragraphs: [
              {
                text: 'Kit and Lu started teaching their neighbours to surf in 2008. There are forty boards in the shed these days, including the two old yellow ones that started it all.',
              },
            ],
            quote:
              'We still take them out on our birthdays. They’re heavy, they squeak and they catch absolutely everything.',
            citation: 'Lu Reed, co-founder',
          },
        },
        story(
          'content-columns',
          'arrival',
          'Meet at the hut',
          'Look for the yellow flags.',
          'Take the boardwalk past the pie shop and turn left at the last bench. The hut opens at 7 each morning from Tuesday to Sunday.',
        ),
      ],
    },
    {
      path: 'lessons',
      label: 'Lessons',
      title: 'Sunfish — First wave lessons',
      description:
        'Meet the four-person beginner group, pick up your first board and see how the morning runs.',
      sections: [
        story(
          'content-image-lead',
          'first',
          'First wave · Beginner lessons',
          'Your first wave.',
          'Never picked up a board? You’re in good company. Four new surfers and one coach share an easy morning at the point.',
        ),
        story(
          'content-columns',
          'times',
          'Tuesday to Friday · 9–11 am',
          'A little room to wobble.',
          'Meet at 8.45 so there’s time to find a suit that fits. Everybody gets a board of their own, so you can go at your own pace.',
          'We start on the sand with a few practice runs. The rest of the session is for trying things out with your coach in the white water.',
        ),
        story(
          'content-image-frame',
          'rack',
          'Included in your lesson',
          'Pick a colour.',
          'Your soft board, suit and a spot in the changing room are all included. Bring swimwear, a towel and dry clothes for the walk home.',
        ),
        story(
          'content-columns',
          'together',
          'Getting here together',
          'Save a spot for a friend.',
          'Tell the desk who you’re travelling with when you stop by. We’ll check the paper roster together and find a morning that works for the whole group.',
        ),
      ],
    },
    {
      path: 'coaching',
      label: 'Coaching',
      title: 'Sunfish — Next set coaching',
      description: 'Plan a paired session with an individual goal and a film review at the hut.',
      sections: [
        story(
          'content-image-lead',
          'pairs',
          'Next set · Paired coaching',
          'Make the turn.',
          'You can stand up and ride straight. Now you’re wondering where to go next. Spend a morning chasing a longer ride with a coach and one other surfer.',
        ),
        story(
          'content-columns',
          'film',
          'Wednesday & Friday · 7–9 am',
          'One thing at a time.',
          'Meet on the deck at 6.50. Pick a single thing to look at together, from timing a start to finding room for a turn. We match partners by the kind of ride they’re after.',
        ),
        {
          id: 'feedback',
          componentSlug: 'content-quote',
          content: {
            eyebrow: 'Back on the deck',
            title: 'Run that one back.',
            paragraphs: [
              {
                text: 'If you both want a film review, a second coach will take short clips from the beach. We watch them together over tea and erase them at the end of the session.',
              },
            ],
            quote:
              'My favourite bit is when someone sees that tiny turn on the screen and realises they did it twice.',
            citation: 'Ivy Bell, coach',
          },
        },
        story(
          'content-columns',
          'familiar',
          'Your board or ours',
          'Bring an old favourite.',
          'Most people bring the board they know best. If yours won’t fit on the bus, let the desk know when you arrange your session and we’ll put one aside.',
        ),
      ],
    },
    {
      path: 'weekends',
      label: 'Weekends',
      title: 'Sunfish — Dawn club weekends',
      description:
        'Spend two mornings with the early crew, from the opening coffee to Sunday’s photo exchange.',
      sections: [
        story(
          'content-image-lead',
          'dawn',
          'Dawn club · Weekends',
          'Up with the sun.',
          'A weekend for independent surfers who’d like some company. Six regulars, two mornings and first dibs on the warm loaves from the bakery.',
        ),
        story(
          'content-columns',
          'saturday',
          'Saturday · 7–10 am',
          'First pot at seven.',
          'Meet on the deck with your board. Kit puts the coffee on, introduces the group and hands out coloured ties for the board rack.',
          'After the morning surf we head back for toast and apricot jam. Leave your board in the rack overnight if you’re coming back by bike.',
        ),
        story(
          'content-image-frame',
          'sunday',
          'Sunday · 7–10 am',
          'The Sunday swap.',
          'The second morning ends with a small swap on the deck. Bring along an old fin, a beach photograph or a magazine to trade with the other surfers.',
        ),
        story(
          'content-columns',
          'club',
          'Joining the crew',
          'Is this your group?',
          'Dawn club is for people who already surf on their own. If you’d like a coach alongside you in the water, ask about our paired Next set sessions.',
        ),
      ],
    },
    {
      path: 'visit',
      label: 'Visit',
      title: 'Sunfish — Visit the beach hut',
      description:
        'Find the school from the boardwalk, check opening hours and plan for a change of weather.',
      sections: [
        story(
          'content-image-lead',
          'door',
          'South boardwalk · Pelican Point',
          'Find the hut.',
          'We’re the little place with the yellow flags, just past the pie shop. Follow the boardwalk all the way to the last bench and look left.',
        ),
        story(
          'content-columns',
          'hours',
          'Tuesday to Sunday · 7 am–4 pm',
          'Come by for a chat.',
          'A coach is at the desk all day to talk through classes and write your name in the paper diary. We close on Mondays to mend boards and wash suits.',
          'The step-free entrance faces the boardwalk. There’s a wide changing room by the desk and a bike rack on the shady side of the hut.',
        ),
        story(
          'content-image-frame',
          'shore',
          'Getting to the beach',
          'Take the slow bus.',
          'Get off at South Parade, cross the little footbridge and follow the timber path to the beach. Allow ten minutes from the stop to the hut.',
        ),
        story(
          'content-columns',
          'weather',
          'A change of plans',
          'When the flags stay down.',
          'If the crew calls off a session, we’ll put a note on the board by the door. Come inside and choose another morning with the desk team.',
        ),
      ],
    },
  ],
  revision: 1,
  schemaVersion: 1,
  slug: 'surf-school',
  status: 'concept',
  summary: 'A coastal surf school with a lesson finder, coaching sessions and a weekend surf club.',
  theme: {
    id: 'surf-school',
    description:
      'Hand-lettered beach signs, deep blue ink and a warm cream ground frame turquoise water and a sunlit board rack.',
    swatches: ['#073e65', '#fff8e7', '#8bdfd1', '#ffac32', '#f36a36'],
  },
  title: 'Surf School',
  visualTone: ['Hand-lettered', 'Sunlit', 'Coastal'],
}
