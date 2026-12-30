import type { TemplateShowcase } from './types'

/* A fictional quarterly. All the reporting, captions and interviews below
 * are original sample copy. Photo attribution lives in assets and the ledger. */
const paragraphs = (...lines: string[]) => lines.map((text) => ({ text }))

const essay = 'After the last showing'
const portfolio = 'Reading the street in neon'
const interview = 'The shape of a missing letter'

export const editorialMagazineTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'Red velvet curtains at the front of a cinema.',
      height: 900,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/curtain.webp',
      provenance:
        'Richard Heinen — https://unsplash.com/photos/an-empty-theater-with-red-curtains-and-seats-25OeoEKoNP8',
      width: 1200,
    },
    {
      alt: 'A pedestrian in front of a lit restaurant window.',
      height: 960,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/passing.webp',
      provenance:
        'mos design — https://unsplash.com/photos/a-person-walking-down-a-street-in-front-of-a-store-ild0babk0Q0',
      width: 1440,
    },
    {
      alt: 'A hand rolling ink over a forme of wooden letters.',
      height: 1530,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/roller.webp',
      provenance:
        'Nik — https://unsplash.com/photos/person-holding-a-letterpress-roller-tool-BpQx3Eec0NI',
      width: 1024,
    },
    {
      alt: 'A projector beside a desk lamp.',
      height: 1451,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/booth.webp',
      provenance:
        'Declan Sun — https://unsplash.com/photos/vintage-film-projector-with-reels-and-a-desk-lamp-TVMfKNggmMY',
      width: 1100,
    },
    {
      alt: 'A beam of light above rows of red seats.',
      height: 788,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/velvet.webp',
      provenance:
        'wong zihoo — https://unsplash.com/photos/an-empty-theater-with-red-seats-and-a-projector-screen-kRyJPPsLgbU',
      width: 1400,
    },
    {
      alt: 'Blue twilight and the first lit signs on a quiet city street.',
      height: 1260,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/blue-hour.webp',
      provenance:
        'mos design — https://unsplash.com/photos/neon-signs-illuminate-a-city-street-at-night-SfnOJ6c3ySw',
      width: 840,
    },
    {
      alt: 'Signs casting blue and orange light onto a corner shop.',
      height: 793,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/corner.webp',
      provenance:
        'mos design — https://unsplash.com/photos/a-city-street-at-night-with-neon-signs-ThYdTqvjfAM',
      width: 1190,
    },
    {
      alt: 'Pedestrians walking under several stories of illuminated signs.',
      height: 1260,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/street.webp',
      provenance:
        'Vincent Yap — https://unsplash.com/photos/people-walking-down-neon-tokyo-street-qVipbaG5X7c',
      width: 840,
    },
    {
      alt: 'The worn edges of wooden printing type.',
      height: 853,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/type.webp',
      provenance:
        'Egor Myznik — https://unsplash.com/photos/wooden-letterpress-type-blocks-IIeILbUe8Eo',
      width: 1280,
    },
    {
      alt: 'Small compartments of metal type in a dark wooden case.',
      height: 667,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/case.webp',
      provenance:
        'Fabian Kleiser — https://unsplash.com/photos/antique-printing-press-trays-filled-with-metal-type-Sxs2E3QYoJ4',
      width: 1000,
    },
    {
      alt: 'Two film reels in black and white.',
      height: 371,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/reels.webp',
      provenance:
        'Jason Dent — https://unsplash.com/photos/a-black-and-white-photo-of-a-movie-projector-SnXIF8_2oPw',
      width: 660,
    },
    {
      alt: 'A street of bright red and orange signs at night.',
      height: 590,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/glow.webp',
      provenance:
        'Lex Brogan — https://unsplash.com/photos/busy-street-with-neon-signs-at-night-in-tokyo-uGWcJfe174k',
      width: 500,
    },
    {
      alt: 'A gloved hand inking a printing plate.',
      height: 990,
      license: 'Unsplash License',
      path: '/templates/editorial-magazine/ink.webp',
      provenance:
        'Ernesto Samaniego — https://unsplash.com/photos/artist-applies-ink-to-printing-plate-with-gloved-hand-Y47w3a8uR94',
      width: 660,
    },
  ],
  category: 'editorial',
  description:
    'Afterhours is an independent print quarterly about the people working after dark. An illustrated contents page opens onto a cinema essay, a photographic walk, a studio interview and an archive of past issues.',
  navigation: [
    { label: 'Current issue', path: '' },
    { label: 'Essay', path: 'essay' },
    { label: 'Photo story', path: 'photo-story' },
    { label: 'Interview', path: 'interview' },
    { label: 'Archive', path: 'archive' },
  ],
  pages: [
    {
      label: 'Current issue',
      path: '',
      title: 'Afterhours — Issue 08, The second shift',
      description:
        'The autumn edition collects three stories about the work that goes on after the doors close.',
      // The three contents entries share their ids with their story routes.
      sections: [
        {
          componentSlug: 'content-image-lead',
          id: 'essay',
          content: {
            eyebrow: '01  /  Essay   ·   Mira Vale',
            title: essay,
            paragraphs: paragraphs(
              'When the audience goes home, a second performance begins. One night in the projection booth of the Oriole, a neighbourhood cinema with a single screen.',
            ),
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'photo-story',
          content: {
            eyebrow: '02  /  Photo story',
            title: portfolio,
            paragraphs: paragraphs('Four frames from a walk between dusk and the last train.'),
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'interview',
          content: {
            eyebrow: '03  /  Interview',
            title: interview,
            paragraphs: paragraphs(
              'Printer Kit Voss on the trouble with a drawer full of lowercase a’s.',
            ),
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'letter',
          tone: 'muted',
          content: {
            eyebrow: 'From the editor',
            title: 'The second shift',
            paragraphs: paragraphs(
              'It started with a strip of light under a door. I was leaving the cinema by the back stairs when I noticed it. Through the door came the sound of someone laughing, then the rattle of a teaspoon against a cup.',
              'Up there, the night was only halfway through. This issue follows that light into a booth, along a shopping street and finally into the print room where our own pages were still wet at sunrise.',
              'Leni March, editor',
            ),
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'imprint',
          content: {
            eyebrow: 'Colophon  /  08',
            title: 'In this edition',
            paragraphs: paragraphs(
              'Words by Mira Vale, Noa Reed and Leni March. Art direction by Ivo Bell. Proofs read at the shop table by June Winter.',
              'Autumn edition, 96 pages. Sewn in six sections on warm white stock, with a vermilion cover and a folded insert between pages 48 and 49.',
            ),
          },
        },
      ],
    },
    {
      label: 'Essay',
      path: 'essay',
      title: 'Afterhours — ' + essay,
      description:
        'Mira Vale stays for the changeover between the last film of the night and the first screening of the morning.',
      sections: [
        {
          componentSlug: 'content-image-frame',
          id: 'essay-opening',
          content: {
            eyebrow: 'Essay   /   Mira Vale   /   pp. 06–23',
            title: essay,
            paragraphs: paragraphs(
              'The Oriole has one screen, a red curtain and a small room upstairs where every film ends twice.',
            ),
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'curtain',
          content: {
            eyebrow: '22:46',
            title: 'A little more dark',
            paragraphs: paragraphs(
              'From row H you can hear the curtain coming before you see it. Somewhere behind the plaster a motor coughs, the gold braid at the bottom draws itself up half an inch, and then a great mass of red velvet travels across the names of the people who made the picture.',
              'Tonight it stops halfway. The dozen people left in the room take this as an invitation to sit a little longer. A woman in front of me goes back to the business of finding a glove. Then the man at the end of the row stands up and the glove, which he has been sitting on, falls at his feet.',
              'Upstairs, Sal can tell by the sound that the curtain has caught on a join in the track. She writes it down in a school exercise book. The facing page has a shopping list, a sketch of a pulley and three attempts at the spelling of a Hungarian surname.',
            ),
          },
        },
        {
          componentSlug: 'content-quote',
          id: 'projection',
          content: {
            eyebrow: '23:04',
            title: 'The second ending',
            paragraphs: paragraphs(
              'In the booth the film still has some distance to travel. The last curl of leader slaps against the reel until Sal catches it in her palm. On the bench, beneath a lamp with a green enamel shade, she checks the edges for damage and threads the tail through the rewind.',
              'In the little square window above her elbow I can see a man moving along row H with a broom. From this height, the empty cinema looks almost small enough to take home.',
            ),
            quote: '“You get to know a film by the marks people leave on the ends.”',
            citation: 'Sal Avery, projectionist',
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'house',
          content: {
            eyebrow: '00:18',
            title: 'A seat for the morning',
            paragraphs: paragraphs(
              'We carry the cans downstairs two at a time. Sal takes a stepladder from behind the screen and I hold it while she eases the curtain runner across the join with the handle of a fork. The room smells faintly of orange peel.',
              'Tomorrow a class of seven-year-olds is coming to see a silent comedy. On the way out, Sal folds a cushion onto the seat nearest the piano. The youngest of the class came last year with his brother and spent the entire film trying to see over the lid.',
              'She stands for a moment in the aisle, counting the rows from the front. Then she moves the cushion one seat to the left.',
            ),
          },
        },
      ],
    },
    {
      label: 'Photo story',
      path: 'photo-story',
      title: 'Afterhours — ' + portfolio,
      description:
        'Four photographs and short field notes follow a changing city street from blue hour to closing time.',
      sections: [
        {
          componentSlug: 'content-image-frame',
          id: 'crossing',
          content: {
            eyebrow: 'Photo story   /   Notes by Noa Reed   /   pp. 24–47',
            title: portfolio,
            paragraphs: paragraphs(
              'I took the same walk four times. On the last night I left the map at home and turned only where a sign changed the colour of the pavement.',
            ),
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'blue-hour',
          content: {
            eyebrow: 'Plate 01   /   18:16',
            title: 'The first light',
            paragraphs: paragraphs(
              'At this hour a sign barely holds its own against the sky. Below the blue ribbon of the street, the lamps over the doorways have started to make tiny, separate rooms.',
            ),
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'corner',
          content: {
            eyebrow: 'Plate 02   /   19:08',
            title: 'A room on the corner',
            paragraphs: paragraphs(
              'Two streets lend the same wall different colours. On the narrow side, warm light from a restaurant. Above the shutters, the cold white of a lamp left on for the delivery driver.',
            ),
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'street',
          content: {
            eyebrow: 'Plate 03   /   21:32',
            title: 'The vertical city',
            paragraphs: paragraphs(
              'Each floor has a name of its own. Read from the roof down and the building becomes a list of things you could do with an evening. The smallest sign belongs to the largest room.',
            ),
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'shopfront',
          content: {
            eyebrow: 'Plate 04   /   23:41',
            title: 'The last passer-by',
            paragraphs: paragraphs(
              'The picture at the beginning of this story came last. I waited for the pavement to clear. A man stepped into the frame, crossed in front of the restaurant and gave the photograph the one thing it had been missing. A measure of how quickly the light goes by.',
            ),
          },
        },
      ],
    },
    {
      label: 'Interview',
      path: 'interview',
      title: 'Afterhours — ' + interview,
      description:
        'A late conversation at the press with Kit Voss, who sets the lettering for the magazine by hand.',
      sections: [
        {
          componentSlug: 'content-image-frame',
          id: 'printer',
          content: {
            eyebrow: 'Interview   /   Leni March   /   pp. 48–65',
            title: interview,
            paragraphs: paragraphs(
              'In a former bicycle shop, Kit Voss prints the title pages of Afterhours. We spoke as the last sheets of this issue came off the press.',
            ),
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'first-proof',
          content: {
            eyebrow: 'Leni March',
            title: 'Why start at six in the evening?',
            paragraphs: paragraphs(
              'Kit Voss — Because at six the people upstairs go home. They cut cloth for coats. When the big cutting table is going, the floor moves just enough to make a second, very fine edge on every letter I print.',
              'For a year I blamed the packing on the press. Then I worked one Sunday and everything was sharp. I brought the proof upstairs on Monday and we stood there together watching a pencil roll back and forth across the floor.',
            ),
          },
        },
        {
          componentSlug: 'content-quote',
          id: 'letter-case',
          content: {
            eyebrow: 'Leni March',
            title: 'What happens when you run out of a letter?',
            paragraphs: paragraphs(
              'Kit Voss — There are seventeen lowercase a’s in this case. Sixteen are in good shape. The seventeenth has a nick in its foot. So if your title needs seventeen, we have a conversation about whether we can lose a word.',
              'Sometimes I put the damaged one somewhere you’ll see it. The first letter of a page is a good place. It gives you something to recognise when you come back.',
            ),
            quote:
              '“I can tell which copy was on top of the pile by the little white chip in the a.”',
            citation: 'Kit Voss, letterpress printer',
          },
        },
        {
          componentSlug: 'content-image-lead',
          id: 'proof',
          content: {
            eyebrow: 'Leni March',
            title: 'Do you keep the first sheet?',
            paragraphs: paragraphs(
              'Kit Voss — Always. I write the weather on it. A sheet of damp paper behaves differently from a dry one, and six months later I won’t remember that it rained all week.',
              'I used to write down the ink mix too. These days I just leave a thumbprint in the margin. That tells me more.',
            ),
          },
        },
      ],
    },
    {
      label: 'Archive',
      path: 'archive',
      title: 'Afterhours — Issue archive',
      description:
        'An illustrated index of the three previous print editions and an excerpt from the first issue.',
      sections: [
        {
          componentSlug: 'content-rows',
          id: 'back-issues',
          content: {
            eyebrow: 'The back shelf   /   2025–26',
            title: 'Issue archive',
            paragraphs: paragraphs(
              'Three recent editions from the reading room. Each issue takes a single subject and follows it through a season.',
            ),
            rows: [
              {
                title: '07   /   The long way home',
                description:
                  'Summer 2026. A night bus driver keeps a box of lost books. A sign painter returns to a street she last saw from the top of a ladder.',
              },
              {
                title: '06   /   In circulation',
                description:
                  'Spring 2026. A print of a forgotten western travels between island cinemas in a biscuit tin, collecting a new splice at each stop.',
              },
              {
                title: '05   /   First impressions',
                description:
                  'Winter 2025. The last day of a neighbourhood print shop, told through the test sheets pinned to the wall behind the press.',
              },
            ],
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'excerpt',
          tone: 'muted',
          content: {
            eyebrow: 'From issue 01   /   Winter 2024',
            title: 'A table by the window',
            paragraphs: paragraphs(
              'There were four of us at the table when the first edition arrived. We had agreed that no one would open a box until everyone was there. The fifth member of the magazine was on a train somewhere outside the city.',
              'For two hours we drank coffee and took turns sitting on the lid. By the time Jo walked in the door, we had worn a pale circle through the cardboard. She put her hand straight through it and pulled out the first copy.',
              'From “The first night” by Leni March',
            ),
          },
        },
        {
          componentSlug: 'content-columns',
          id: 'library',
          content: {
            eyebrow: 'The library',
            title: 'Inside the reading room',
            paragraphs: paragraphs(
              'Each issue has a place in the long cabinet below the studio windows. The marked proofs live in the bottom drawer, along with the envelopes, sketches and handwritten corrections that went into them.',
              'For a caption correction or a question about an issue, write to the editorial desk at letters@afterhours.example. Include the issue number and page so the editor can find the right copy.',
            ),
          },
        },
      ],
    },
  ],
  revision: 1,
  schemaVersion: 1,
  slug: 'editorial-magazine',
  status: 'concept',
  summary:
    'A print quarterly with a cinema essay, a night walk in photographs and a studio interview.',
  theme: {
    description:
      'A condensed masthead, red section numbers and fine black rules frame the issue. The front page pairs a wide lead photograph with two shorter stories. Inside, serif reading columns alternate with full spreads and portrait plates.',
    id: 'editorial-magazine',
    swatches: ['#f8f6ef', '#181815', '#b42b1d', '#e8e3d7'],
  },
  title: 'Editorial Magazine',
  visualTone: ['Print-led', 'Photographic', 'Literary'],
}
