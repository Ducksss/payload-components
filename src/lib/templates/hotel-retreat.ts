import type { TemplateShowcase } from './types'

/* Casa Nòria is a fictional guest house. Photography belongs to the preview.
 * Its enquiry form stays unconnected until an editor wires it. */
export const hotelRetreatTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'Straw parasols and a wooded bluff across the blue bay.',
      height: 1135,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/beach.webp',
      provenance:
        'Alexis Presa — https://unsplash.com/photos/boats-anchored-in-a-bay-with-palm-trees-and-buildings-N46bZr4krOo',
      width: 1650,
    },
    {
      alt: 'Turquoise water framed by limestone cliffs.',
      height: 900,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/cala.webp',
      provenance:
        'Calvin Craig — https://unsplash.com/photos/a-group-of-people-swimming-in-the-ocean-DI1DHyTNoWc',
      width: 1410,
    },
    {
      alt: 'Clear blue water below a sunlit rocky ledge.',
      height: 710,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/jetty.webp',
      provenance:
        'Reiseuhu — https://unsplash.com/photos/a-body-of-water-next-to-a-rocky-shore-58MWgP3SsmY',
      width: 750,
    },
    {
      alt: 'Stone buildings rising above the olive trees.',
      height: 680,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/hills.webp',
      provenance:
        'Kai Wei — https://unsplash.com/photos/stone-buildings-nestled-on-a-lush-green-hillside-p_gNOWgqRhs',
      width: 850,
    },
    {
      alt: 'A tile path through the courtyard beneath a white arch.',
      height: 915,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/courtyard.webp',
      provenance:
        'my nguyen — https://unsplash.com/photos/a-hallway-with-a-painting-of-a-woman-on-the-wall-kfGZgOf8yKk',
      width: 820,
    },
    {
      alt: 'Afternoon light on the pink plaster walls of the loggia.',
      height: 730,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/loggia.webp',
      provenance:
        'Maria Orlova — https://unsplash.com/photos/planters-with-plant-near-area-rug-inside-room-b37mDyPzdJM',
      width: 960,
    },
    {
      alt: 'A lounge chair beneath a tall window in the shade of a tree.',
      height: 825,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/lounge.webp',
      provenance:
        'Marcel Strauß — https://unsplash.com/photos/modern-bedroom-with-wooden-accents-and-natural-light-CMHgRFDANH8',
      width: 860,
    },
    {
      alt: 'A suite with a low bed and doors onto the terrace.',
      height: 740,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/suite.webp',
      provenance:
        'Roberto Nickson — https://unsplash.com/photos/white-mattress-beside-sectional-sofa-emqnSQwQQDo',
      width: 920,
    },
    {
      alt: 'A double room with white linen and a patterned rug.',
      height: 700,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/double.webp',
      provenance:
        'kadek wahyudi — https://unsplash.com/photos/luxurious-bedroom-with-a-large-window-and-artwork-An5G6_7hpOw',
      width: 880,
    },
    {
      alt: 'A pale bedroom with a sheer curtain and a timber headboard.',
      height: 660,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/courtyard-room.webp',
      provenance:
        'João Emanuel — https://unsplash.com/photos/modern-bedroom-with-a-large-bed-and-garden-view-0ppqZpWTkXE',
      width: 840,
    },
    {
      alt: 'Tables in the shade beside the beach.',
      height: 910,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/terrace.webp',
      provenance:
        'JP — https://unsplash.com/photos/a-beachside-restaurant-with-surfboards-and-beach-views-swrfOnwYsbU',
      width: 1160,
    },
    {
      alt: 'Coffee, juice and warm bread for two.',
      height: 620,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/breakfast.webp',
      provenance:
        'João Marcelo Martins — https://unsplash.com/photos/assorted-bread-with-coffee-and-drinks-pDC7vQrW-EM',
      width: 720,
    },
    {
      alt: 'A plate of grilled seafood by the sea.',
      height: 645,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/catch.webp',
      provenance:
        'blackieshoot — https://unsplash.com/photos/grilled-calamari-served-with-herbs-and-oil-by-the-sea-zgotbaQZvFo',
      width: 740,
    },
    {
      alt: 'A swimming pool in the shade of trees above the sea.',
      height: 760,
      license: 'Unsplash License',
      path: '/templates/hotel-retreat/pool.webp',
      provenance:
        'Sasha Kaunas — https://unsplash.com/photos/brown-wooden-table-and-chairs-on-brown-wooden-deck-near-body-of-water-during-daytime-TAgGZWz6Qg8',
      width: 1180,
    },
  ],
  category: 'hotel',
  description:
    'Casa Nòria is a fictional twelve-room hotel above Port de Sóller. Guests can compare rooms, see what the kitchen serves, choose a day out and ask the desk about dates.',
  navigation: [
    { label: 'The house', path: '' },
    { label: 'Rooms', path: 'rooms' },
    { label: 'The table', path: 'table' },
    { label: 'Island guide', path: 'island' },
    { label: 'Plan a stay', path: 'stay' },
  ],
  pages: [
    {
      title: 'Casa Nòria — A small hotel above the bay in Port de Sóller',
      description:
        'Meet the family, look inside the courtyard and see how the day unfolds on the west coast of Mallorca.',
      path: '',
      label: 'The house',
      sections: [
        {
          id: 'bay',
          componentSlug: 'hero-video',
          content: {
            title: 'Casa Nòria',
            eyebrow: 'Port de Sóller, Mallorca',
            description: 'Twelve rooms between the orange groves and the sea.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'courtyard',
          componentSlug: 'content-feature-split',
          content: {
            eyebrow: 'The house',
            title: 'Come in through the courtyard.',
            paragraphs: [
              {
                text: 'Before this was a hotel, the family packed oranges here. The old waterwheel gave the house its name. We kept the striped tiles, the deep windows and the long table under the vines.',
              },
              {
                text: 'A short lane leads down to the port. Come back by the same gate, where we hang the brass keys and a basket of clean beach towels.',
              },
            ],
            features: [
              {
                title: 'The season',
                description:
                  'We open at the end of March and close with the last boats in October.',
              },
              {
                title: 'The location',
                description:
                  'Seven minutes on foot from the harbour, up a lane with two flights of steps.',
              },
            ],
          },
        },
        {
          id: 'terraces',
          componentSlug: 'content-showcase',
          tone: 'muted',
          content: {
            eyebrow: 'A day at Nòria',
            title: 'Follow the shade.',
            paragraphs: [
              {
                text: 'Start with coffee on the eastern terrace. By noon the trees cast a patch of shade across the pool, and by evening everyone has drifted round to the other side of the house.',
              },
            ],
            features: [
              { title: '08.00', description: 'Hot bread, coffee and the first jug of juice.' },
              { title: '10.00', description: 'The pool opens. Help yourself to a striped towel.' },
              { title: '14.00', description: 'Lunch under the awning at the beach.' },
              {
                title: '19.30',
                description: 'Aperitifs on the west terrace as the boats come in.',
              },
            ],
          },
        },
        {
          id: 'windows',
          componentSlug: 'content-image-lead',
          content: {
            eyebrow: 'Upstairs',
            title: 'A different window in every room.',
            paragraphs: [
              {
                text: 'Six rooms face the courtyard, four look over the gardens and two have their own terrace. In the morning we bring a pot of coffee to whichever side of the house you wake up on.',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'Compare the rooms' } }],
          },
        },
        {
          id: 'guest-book',
          componentSlug: 'testimonials-quote',
          tone: 'contrast',
          content: {
            testimonial: {
              author: 'Iris Vidal',
              role: 'Guest in June',
              quote:
                'By the third morning the little blue pot was on our table before we got downstairs. I drew the view on a postcard and sent it home to myself.',
            },
          },
        },
        {
          id: 'dates',
          componentSlug: 'call-to-action-centered',
          content: {
            title: 'When can you come?',
            description:
              'Send your dates and tell us who is travelling. Clara will write back with the rooms that suit you.',
            links: [{ link: { appearance: 'default', label: 'Plan a stay' } }],
          },
        },
      ],
    },
    {
      title: 'Casa Nòria — Rooms and terraces',
      description:
        'Compare the rooms, the paths to each floor and the small things we put in each wardrobe.',
      path: 'rooms',
      label: 'Rooms',
      sections: [
        {
          id: 'room-cover',
          componentSlug: 'hero-basic',
          content: {
            title: 'Windows open to the garden.',
            eyebrow: 'Rooms & terraces',
            description:
              'Choose the quiet of the courtyard, a seat among the orange trees or a terrace with a view across the valley.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'room-list',
          componentSlug: 'content-rows',
          content: {
            eyebrow: 'The room book',
            title: 'Six, four and two.',
            paragraphs: [
              {
                text: 'All twelve rooms include breakfast, daily housekeeping and the use of the pool. Tell us if you need two beds or space for a cot when you write.',
              },
            ],
            rows: [
              {
                title: 'The Courtyard',
                description:
                  'Six doubles, 20 m² each. The coolest rooms in the house open onto a planted courtyard. Two have a level route from the side gate.',
              },
              {
                title: 'The Garden',
                description:
                  'Four rooms, 28 m² each. A window seat, a reading lamp and the scent of orange blossom in spring. We can make these up as doubles or twins.',
              },
              {
                title: 'The Terrace',
                description:
                  'Two suites, 42 m² each, at the top of the original stair. Each has a sitting room and space outside for breakfast, a drying line and a pair of sun beds.',
              },
            ],
          },
        },
        {
          id: 'linen',
          componentSlug: 'content-columns',
          tone: 'muted',
          content: {
            eyebrow: 'In the wardrobe',
            title: 'Leave the beach bag at home.',
            paragraphs: [
              {
                text: 'We keep a woven basket, two towels and a sun umbrella in each room. The little fridge holds cold water and an orange from the garden.',
              },
              {
                text: 'Every room has air conditioning, shutters, a safe and a hairdryer. Borrow a book from the landing and leave it by the bed when you go.',
              },
            ],
            links: [],
          },
        },
        {
          id: 'room-notes',
          componentSlug: 'faq-accordion',
          content: {
            eyebrow: 'Before you choose',
            title: 'A few room notes.',
            items: [
              {
                question: 'Can I ask for a particular room?',
                answer:
                  'Please do. We confirm your room type when you book and try to match requests for a favourite window or floor.',
              },
              {
                question: 'Are there steps?',
                answer:
                  'The original staircase is steep. Two Courtyard rooms have level access from the side gate. Ask the desk for door widths and photographs of the route.',
              },
              {
                question: 'Is there space for a cot?',
                answer:
                  'We can fit one in a Garden room or Terrace suite. Let us know when you send your dates so we can set it up before you arrive.',
              },
              {
                question: 'What time can I arrive?',
                answer:
                  'Rooms are ready at three. We can keep your bags from eight in the morning and lend you a towel while you wait.',
              },
            ],
            links: [],
          },
        },
        {
          id: 'room-enquiry',
          componentSlug: 'call-to-action-boxed',
          tone: 'contrast',
          content: {
            title: 'A room for your dates.',
            description:
              'Tell us which view you prefer and whether your dates can move by a night or two.',
            links: [{ link: { appearance: 'default', label: 'Ask the desk' } }],
          },
        },
      ],
    },
    {
      title: 'Casa Nòria — The table',
      description:
        'Find the breakfast hours, read a sample supper menu and follow the kitchen down to the beach for lunch.',
      path: 'table',
      label: 'The table',
      sections: [
        {
          id: 'table-cover',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'The table',
            title: 'A long lunch by the water.',
            description:
              'Breakfast is upstairs in the house. Lunch is seven minutes away, under a canvas roof at the edge of the sand.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'morning',
          componentSlug: 'content-quote',
          content: {
            eyebrow: '08.00 – 11.00',
            title: 'Coffee in the courtyard.',
            paragraphs: [
              {
                text: 'A baker brings the bread along the lane at half past seven. We set out tomatoes, a bowl of sea salt and olive oil from the next valley. Eggs come from the kitchen as you order them.',
              },
            ],
            quote:
              'The first person down gets to choose the record. We have been listening to the same side of a very good jazz album all summer.',
            citation: 'Inés, breakfast host',
          },
        },
        {
          id: 'supper',
          componentSlug: 'content-stats',
          tone: 'contrast',
          content: {
            eyebrow: 'Friday at the house',
            title: 'One table, three courses.',
            paragraphs: [
              {
                text: 'On Friday Inés puts two tables end to end under the vines. She writes the menu after the morning market. Here is what we ate last week.',
              },
            ],
            features: [
              { title: 'First', description: 'Chilled almond soup, grapes and toasted bread.' },
              { title: 'Then', description: 'Grilled cuttlefish, warm potatoes and parsley oil.' },
              { title: 'To finish', description: 'Orange sorbet with a spoonful of thick cream.' },
            ],
            stats: [
              { value: '18', label: 'places under the vines' },
              { value: '19.30', label: 'drinks in the courtyard' },
              { value: '20.00', label: 'supper at the long table' },
            ],
          },
        },
        {
          id: 'lunch',
          componentSlug: 'content-image-frame',
          content: {
            eyebrow: 'The beach kitchen',
            title: 'From the boats that morning.',
            paragraphs: [
              {
                text: 'The grill is hot from one until four, Wednesday to Sunday. Choose a fish at the counter and a table by the rail. A plate of tomatoes and a basket of bread will follow.',
              },
            ],
          },
        },
        {
          id: 'a-seat',
          componentSlug: 'call-to-action-centered',
          tone: 'muted',
          content: {
            title: 'A seat at the long table.',
            description:
              'Write to the kitchen by Thursday with your room number, party size and any dietary requirements.',
            links: [{ link: { appearance: 'default', label: 'Contact the kitchen' } }],
          },
        },
      ],
    },
    {
      title: 'Casa Nòria — An island guide',
      description:
        'Explore two swimming spots, read the family’s short guide to the valley and make a morning of the tram ride.',
      path: 'island',
      label: 'Island guide',
      sections: [
        {
          id: 'island-cover',
          componentSlug: 'hero-video',
          content: {
            eyebrow: 'The island guide',
            title: 'A morning in the west.',
            description: 'A few places we return to every summer, all within a day of the house.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'two-swims',
          componentSlug: 'content-rows',
          content: {
            title: 'Two ways to the water.',
            eyebrow: 'From the gate',
            paragraphs: [
              {
                text: 'Pack the basket from your room and take the footpath towards the port. The beach is straight ahead. Turn left at the promenade for the boats.',
              },
            ],
            rows: [
              {
                title: 'The early dip',
                description:
                  'Walk the curve of the bay before the parasols go up. On the way back, stop for coffee and an ensaïmada at the little bakery behind the seafront.',
              },
              {
                title: 'A cove by boat',
                description:
                  'Ask Clara about a boat from the harbour to the rocky coves beyond the point. Our local skipper picks the route each morning according to the wind.',
              },
            ],
          },
        },
        {
          id: 'groves',
          componentSlug: 'content-image-lead',
          tone: 'muted',
          content: {
            eyebrow: 'Up the valley',
            title: 'The road into the hills.',
            paragraphs: [
              {
                text: 'On a cloudy day we take the old lane above the orchards. Through the gaps in the olive trees you can see the roofs of the stone houses and the tram winding back towards the port.',
              },
            ],
            links: [],
          },
        },
        {
          id: 'morning-tram',
          componentSlug: 'feature-steps',
          content: {
            eyebrow: 'Clara’s half-day out',
            title: 'Take the wooden tram.',
            items: [
              {
                title: 'Start at the port',
                description:
                  'Pick up a timetable at the desk. Walk down to the seafront and take the tram towards Sóller.',
              },
              {
                title: 'Get lost in town',
                description:
                  'Walk past the church and follow the side streets, stopping at the fruit stalls for a paper bag of apricots.',
              },
              {
                title: 'Back for lunch',
                description:
                  'Catch the tram down through the orange groves. If you have time, take the long way back along the beach.',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'See the lunch menu' } }],
          },
        },
        {
          id: 'island-help',
          componentSlug: 'call-to-action-boxed',
          tone: 'contrast',
          content: {
            title: 'Borrow our map.',
            description:
              'Clara keeps a paper map at the desk. Tell her what you have in mind and she will mark a route.',
            links: [{ link: { appearance: 'default', label: 'Ask about a day out' } }],
          },
        },
      ],
    },
    {
      title: 'Casa Nòria — Plan a stay',
      description:
        'Send a room enquiry, check the opening dates and find the right gate for your arrival.',
      path: 'stay',
      label: 'Plan a stay',
      sections: [
        {
          id: 'stay-cover',
          componentSlug: 'hero-basic',
          content: {
            eyebrow: 'Reservations',
            title: 'A note to the house.',
            description:
              'The shutters are open from late March through October. Send us the dates you have in mind, even if they are still in pencil.',
            links: [],
            proofItems: [],
          },
        },
        {
          id: 'enquire',
          componentSlug: 'contact-routing-form',
          content: {
            title: 'Tell us about your stay.',
            channels: [
              {
                label: 'Rooms and arrivals',
                value: 'stay@casanoria.example',
                description: 'Clara handles availability, room requests and late arrivals.',
              },
              {
                label: 'At the table',
                value: 'table@casanoria.example',
                description: 'Write to Inés about Friday supper and dietary requests.',
              },
              {
                label: 'The front desk',
                value: 'Every day, 08.00 – 21.00',
                description: 'Local time in Mallorca, during the season.',
              },
            ],
            formConfigured: true,
            formTitle: 'Room enquiry',
            formDescription:
              'We will reply with availability and a written offer. Your dates are only confirmed once you accept it.',
            formLabels: [
              'Your name',
              'Email',
              'Arrival and departure',
              'Number of guests',
              'Room preference and any questions',
            ],
            submitLabel: 'Send enquiry',
          },
        },
        {
          id: 'arriving',
          componentSlug: 'content-columns',
          tone: 'muted',
          content: {
            title: 'Look for the green gate.',
            eyebrow: 'Port de Sóller',
            paragraphs: [
              {
                text: 'On foot, follow the lane behind the tram stop. At the first bend, take the steps on your right. The green gate opens into the courtyard.',
              },
              {
                text: 'Taxis can reach the side entrance above the house. We send the driver’s directions with your confirmation. Use this gate for level access to the two ground-floor Courtyard rooms.',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'Explore the island' } }],
          },
        },
        {
          id: 'arrival-notes',
          componentSlug: 'faq-split',
          content: {
            eyebrow: 'Your arrival',
            title: 'Before you set out.',
            items: [
              {
                question: 'When is the house open?',
                answer:
                  'We welcome guests from the end of March until the last day of October. During winter we still read room enquiries every week.',
              },
              {
                question: 'Can I leave my bags?',
                answer:
                  'Yes. Check-in is from three and check-out is by eleven. We can store your bags from eight in the morning until the desk closes at nine in the evening.',
              },
              {
                question: 'Can you arrange a transfer?',
                answer:
                  'Send your arrival details once your stay is confirmed. We will check with a local driver and write back with the arrangements.',
              },
              {
                question: 'What if my plans change?',
                answer:
                  'Reply to your confirmation email. Your written offer lists the change and cancellation terms for your dates.',
              },
            ],
            links: [{ link: { appearance: 'default', label: 'Compare the rooms' } }],
          },
        },
      ],
    },
  ],
  revision: 1,
  schemaVersion: 1,
  slug: 'hotel-retreat',
  status: 'concept',
  summary:
    'A small hotel in Mallorca with a room guide, seasonal menus, local excursions and a stay enquiry.',
  theme: {
    id: 'hotel-retreat',
    description:
      'Travel photography, open serif lettering and a hand-drawn sun mark on shell-white paper. Deep sea blue carries the guest book and footer.',
    swatches: ['#fbf8ef', '#103e49', '#a1472d'],
  },
  title: 'Hotel Retreat',
  visualTone: ['Coastal', 'Sunlit', 'Personal'],
}
