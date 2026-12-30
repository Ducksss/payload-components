import type { TemplateShowcase } from './types'

/* Pale Meridian is a fictional band on its own label, Laundrette Tapes. Keep
 * the eleven dates aligned with the marquee and the two tour tables. The
 * stage stills and sleeves belong to the preview, never the installed data.
 * No real venue, act, publication or streaming service is endorsed here. */

export const musicArtistTemplate: TemplateShowcase = {
  assets: [
    {
      alt: 'Silhouette at a keyboard beneath a red stage light',
      height: 2240,
      license: 'Unsplash License',
      path: '/templates/music-artist/stage.webp',
      provenance:
        'Ilona K. · https://unsplash.com/photos/musician-playing-instruments-on-a-dimly-lit-stage-ymxgWl4iIVc',
      width: 1680,
    },
    {
      alt: 'An audience silhouetted against a red concert stage',
      height: 1120,
      license: 'Unsplash License',
      path: '/templates/music-artist/hall.webp',
      provenance:
        'David Magalhães · https://unsplash.com/photos/concert-stage-with-red-lights-and-silhouetted-crowd-hunYJNQZAio',
      width: 1680,
    },
    {
      alt: 'A singer against a halo of orange stage lights',
      height: 1500,
      license: 'Unsplash License',
      path: '/templates/music-artist/spot.webp',
      provenance:
        'Karsten Winegeart · https://unsplash.com/photos/a-silhouette-sings-on-stage-amidst-light-dXflF0hACpI',
      width: 1000,
    },
    {
      alt: 'A singer with a fist raised under amber lights',
      height: 1536,
      license: 'Unsplash License',
      path: '/templates/music-artist/encore.webp',
      provenance:
        'Олег Мороз · https://unsplash.com/photos/man-singing-on-the-stage-photograph-nZ8FYTjsv_E',
      width: 1024,
    },
    {
      alt: 'A keytar player standing in the haze',
      height: 1020,
      license: 'Unsplash License',
      path: '/templates/music-artist/keys.webp',
      provenance:
        'Romain Gal · https://unsplash.com/photos/a-silhouetted-musician-plays-a-keytar-on-a-smoky-stage-bKkaGcirLKw',
      width: 680,
    },
    {
      alt: 'A guitarist under purple stage lights',
      height: 907,
      license: 'Unsplash License',
      path: '/templates/music-artist/guitar.webp',
      provenance:
        'Kay Liedl · https://unsplash.com/photos/silhouette-of-a-person-playing-guitar-on-stage--rTYGKl2Oww',
      width: 680,
    },
    {
      alt: 'A singer at the microphone under a blue light',
      height: 1209,
      license: 'Unsplash License',
      path: '/templates/music-artist/voice.webp',
      provenance:
        'Porus Nagare · https://unsplash.com/photos/silhouette-of-a-singer-performing-on-stage-UG8ThdtTTRA',
      width: 680,
    },
  ],
  category: 'music',
  description:
    'A gig poster for Pale Meridian, a fictional four-piece from Fennworth. Stage photographs and condensed lettering introduce Sodium Lights. The tour pages pair dates with venues, and the music archive collects every sleeve from the band’s own label.',
  navigation: [
    { label: 'Home', path: '' },
    { label: 'Tour', path: 'tour' },
    { label: 'Music', path: 'music' },
    { label: 'About', path: 'about' },
    { label: 'Contact', path: 'contact' },
  ],
  pages: [
    {
      description:
        'The poster wall: the new record, the next four nights, one zine clipping, a letter from the band, and the list — everything they would staple to a lamppost.',
      label: 'Home',
      path: '',
      sections: [
        {
          componentSlug: 'hero-kinetic',
          content: {
            description:
              'Our fourth record is out on Laundrette Tapes. We’re taking it to eleven rooms this autumn.',
            eyebrow: 'Out now / LP 04',
            imageCaption: 'Pale Meridian live / Autumn tour',
            links: [
              { link: { appearance: 'default', label: 'See the tour dates' } },
              { link: { appearance: 'outline', label: 'Hear the record' } },
            ],
            marqueeItems: [
              { label: 'Harbourfield' },
              { label: 'Millbrook' },
              { label: 'Doverline' },
              { label: 'Cranner’s Cross' },
              { label: 'Ostergate' },
              { label: 'Fennworth' },
              { label: 'Bellcaster' },
              { label: 'Marrowgate' },
              { label: 'Thurnbridge' },
              { label: 'Aldenholt' },
              { label: 'Grayswick' },
            ],
            proofItems: [{ label: '11 tracks' }, { label: '33⅓ RPM' }, { label: 'Stereo' }],
            title: 'Sodium Lights',
          },
          id: 'marquee-hero',
        },
        {
          componentSlug: 'content-image-lead',
          content: {
            eyebrow: 'The record',
            links: [{ link: { appearance: 'default', label: 'Hear the record' } }],
            paragraphs: [
              {
                text: 'Sodium Lights was recorded in eleven nights in the room above the laundrette, mostly live, with the tumble driers going under everything — listen for them under the third song, because they are there.',
              },
              {
                text: 'It is the first one Kit produced, the first with strings, and the last, Vesper says, about the street. Eleven songs. The vinyl is at the shows and on the shelf at the label.',
              },
            ],
            title: 'Eleven songs, eleven nights.',
          },
          id: 'the-record',
          tone: 'contrast',
        },
        {
          componentSlug: 'content-rows',
          content: {
            eyebrow: 'Next up',
            paragraphs: [
              {
                text: 'The next four nights of the autumn tour. Tickets come from each venue’s own box office — the full run is on the tour page.',
              },
            ],
            rows: [
              {
                description: 'Friday 3 October — The Corn Store, with Old Casino opening.',
                title: 'Harbourfield',
              },
              {
                description: 'Saturday 4 October — Yardhouse. The one with the pipe organ.',
                title: 'Millbrook',
              },
              {
                description:
                  'Tuesday 7 October — The Lantern Rooms, seated night, strings with us.',
                title: 'Doverline',
              },
              {
                description:
                  'Thursday 9 October — Kessler’s Yard, under the arches, outdoors if it holds.',
                title: 'Cranner’s Cross',
              },
            ],
            title: 'The next four nights.',
          },
          id: 'dates-soon',
        },
        {
          componentSlug: 'testimonials-quote',
          content: {
            testimonial: {
              author: 'The Night Bus',
              quote:
                'Somewhere in the second half of Sodium Lights the band stop performing the songs and start living in them, driers and all. The best thing they have done, and the first one that sounds like the room it was made in.',
              role: 'Issue 44, a fictional zine',
            },
          },
          id: 'press',
          tone: 'muted',
        },
        {
          componentSlug: 'content-quote',
          content: {
            citation: 'Vesper Lindqvist, from letter eighty-four',
            eyebrow: 'The letters',
            paragraphs: [
              {
                text: 'The letters are the band’s own channel — where we are playing, what we are listening to, and the early versions before anyone else hears them. Written at the same table the label is run from, and answered, slowly, by Vesper.',
              },
            ],
            quote:
              'The van has a new door and Juno has a new snare, and only one of those was planned. Doverline — we are bringing the strings, so wear whatever you can sit still in.',
            title: 'Typed above the laundrette, once a month.',
          },
          id: 'the-letters',
        },
        {
          componentSlug: 'call-to-action-signup',
          content: {
            action: '/mailing-list',
            description:
              'One letter a month from Vesper, typed above the laundrette: where we are playing, what we are listening to, and the songs before anyone else hears them. No noise in between.',
            emailPlaceholder: 'you@thenightbus.example',
            submitLabel: 'Join the list',
            title: 'Get the letters.',
          },
          id: 'mailing-list',
          tone: 'contrast',
        },
      ],
      title: 'Pale Meridian — Sodium Lights, out now',
    },
    {
      description:
        'The working heart of the site: every night of the autumn run as a date table, the road ledger, and the questions people ask before doors.',
      label: 'Tour',
      path: 'tour',
      sections: [
        {
          componentSlug: 'hero-basic',
          content: {
            description:
              'Eleven nights behind Sodium Lights, small rooms on purpose. Tickets come from each venue’s own box office, never from us — if a page asks you for more than the venue does, it is not ours.',
            eyebrow: 'Autumn tour',
            links: [
              { link: { appearance: 'default', label: 'Join the mailing list' } },
              { link: { appearance: 'outline', label: 'Hear the record' } },
            ],
            proofItems: [
              { label: 'Eleven nights' },
              { label: 'Old Casino opens most of them' },
              { label: 'Strings on the seated nights' },
            ],
            title: 'On the road this autumn.',
          },
          id: 'hero',
        },
        {
          componentSlug: 'content-rows',
          content: {
            eyebrow: 'October',
            paragraphs: [
              {
                text: 'The first leg. Doors at eight except where the venue says otherwise; Old Casino open every night this month.',
              },
            ],
            rows: [
              { description: 'Fri 3 — The Corn Store. With Old Casino.', title: 'Harbourfield' },
              { description: 'Sat 4 — Yardhouse. The pipe-organ room.', title: 'Millbrook' },
              {
                description: 'Tue 7 — The Lantern Rooms. Seated, with strings.',
                title: 'Doverline',
              },
              {
                description: 'Thu 9 — Kessler’s Yard. Under the arches.',
                title: 'Cranner’s Cross',
              },
              {
                description: 'Fri 10 — The Bathing House. Sold out, returns only.',
                title: 'Ostergate',
              },
              { description: 'Sat 11 — Trades Hall. The hometown one.', title: 'Fennworth' },
            ],
            title: 'The October leg.',
          },
          id: 'october-leg',
        },
        {
          componentSlug: 'content-rows',
          content: {
            eyebrow: 'November',
            paragraphs: [
              {
                text: 'The second leg, colder and further north. Two seated nights with the string quartet; bring whoever you bring to the quiet ones.',
              },
            ],
            rows: [
              { description: 'Thu 6 — The Old Meal Market.', title: 'Bellcaster' },
              { description: 'Fri 7 — Wintergarden. Seated, with strings.', title: 'Marrowgate' },
              { description: 'Sat 8 — The Glassworks. With Old Casino.', title: 'Thurnbridge' },
              { description: 'Wed 12 — Cooper’s Hall. Seated, with strings.', title: 'Aldenholt' },
              {
                description: 'Fri 14 — The Boiler Yard. Last night, long setlist.',
                title: 'Grayswick',
              },
            ],
            title: 'The November leg.',
          },
          id: 'november-leg',
          tone: 'muted',
        },
        {
          componentSlug: 'stats-proof',
          content: {
            author: 'Mabel Finch',
            body: 'The van is the same van. The rooms stay small because the songs are small, and the setlist changes because Juno gets bored. None of this is strategy; it is just how the band works.',
            description:
              'Nine years of touring, counted from the van. The numbers are illustrative, like everything else here, but the shape of them is true.',
            eyebrow: 'The road ledger',
            logoLabel: 'LAUNDRETTE TAPES',
            metrics: [
              { label: 'nights this autumn', value: '11' },
              { label: 'different songs played last tour', value: '41' },
              { label: 'years in the same van', value: '9' },
              { label: 'setlists repeated, ever', value: '0' },
            ],
            quote:
              'I have managed them nine years and I still cannot tell you what they will open with. What I can tell you is the van leaves on time, the support gets a proper soundcheck, and nobody has ever been turned away for a coat.',
            role: 'Manager, Pale Meridian',
            title: 'Small rooms, long nights.',
          },
          id: 'road-ledger',
          tone: 'contrast',
        },
        {
          componentSlug: 'faq-card',
          content: {
            description: 'Asked before doors, most nights.',
            eyebrow: 'Show questions',
            items: [
              {
                answer:
                  'From each venue’s own box office, in person or on their page. We list the venue, you take it from there — we never sell tickets ourselves.',
                question: 'Where do tickets come from?',
              },
              {
                answer:
                  'Doors at eight, Old Casino at half past, us around half nine, done by eleven except the last night of a leg, which historically gets away from us.',
                question: 'What time does everything happen?',
              },
              {
                answer:
                  'The seated nights — Doverline, Marrowgate, Aldenholt — are the quiet ones with the string quartet. Everything else is standing and loud. Both are the real band.',
                question: 'What are the seated nights?',
              },
              {
                answer:
                  'Yes — earplugs free at the merch table every night, and the seated shows are the gentler pick. Kids are welcome wherever the venue says they are.',
                question: 'Anything for quieter ears?',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'Ask us anything' } }],
            title: 'Before doors',
          },
          id: 'show-questions',
        },
        {
          componentSlug: 'call-to-action-centered',
          content: {
            description:
              'Dates change the way weather changes. The list hears first — venue swaps, added nights, and the returns line for the sold-out rooms.',
            links: [
              { link: { appearance: 'default', label: 'Join the mailing list' } },
              { link: { appearance: 'outline', label: 'Hear the record' } },
            ],
            title: 'The list hears first.',
          },
          id: 'list-cta',
        },
      ],
      title: 'Pale Meridian — Tour dates',
    },
    {
      description:
        'The discography: four records in order as painted sleeves, the liner-note story of the new one, and where each of them lives.',
      label: 'Music',
      path: 'music',
      sections: [
        {
          componentSlug: 'hero-basic',
          content: {
            description:
              'Four records in nine years, all on Laundrette Tapes, all recorded within a mile of the laundrette. The songs got quieter as the amps got better, which nobody predicted.',
            eyebrow: 'The records',
            links: [
              { link: { appearance: 'default', label: 'Join the mailing list' } },
              { link: { appearance: 'outline', label: 'See the tour dates' } },
            ],
            proofItems: [
              { label: 'Four records' },
              { label: 'One label, our own' },
              { label: 'All recorded off Meridian Street' },
            ],
            title: 'The records.',
          },
          id: 'hero',
        },
        {
          componentSlug: 'content-rows',
          content: {
            eyebrow: 'Discography',
            paragraphs: [
              {
                text: 'Oldest first, because that is the order the street heard them. The vinyl for all four is at the shows and on the shelf at the label.',
              },
            ],
            rows: [
              {
                description:
                  'The first one: nine songs recorded in six days, drums in the stairwell. Rough, hopeful, and still the loudest thing we have made.',
                title: 'Meridian Street (their first)',
              },
              {
                description:
                  'The one written in the van. Ten songs about other people’s towns, with the first of Kit’s tape loops holding the seams together.',
                title: 'Passing Places',
              },
              {
                description:
                  'The quiet one. Made in a winter when nobody was sure the band would keep going; it is why the band kept going.',
                title: 'The Slow Hours',
              },
              {
                description:
                  'The new one: eleven songs, strings, the driers underneath. The first record that sounds like the room it was made in.',
                title: 'Sodium Lights (the new one)',
              },
            ],
            title: 'Four records, nine years.',
          },
          id: 'the-records',
        },
        {
          componentSlug: 'content-quote',
          content: {
            citation: 'Vesper Lindqvist, from the liner notes',
            eyebrow: 'Liner notes',
            paragraphs: [
              {
                text: 'The title track was cut once, live, at four in the morning, with the streetlight doing through the blind exactly what it does on the cover. Nobody would let anybody fix the bass note in the second verse. It is the band’s favourite mistake to date.',
              },
            ],
            quote:
              'We kept trying to record the songs somewhere better, and the songs kept sounding worse. So we carried everything back up the stairs, put the microphones where the damp had been, and got it in one take with the driers going. Home won.',
            title: 'The room won.',
          },
          id: 'liner-notes',
          tone: 'contrast',
        },
        {
          componentSlug: 'integration-cluster',
          content: {
            heading: 'Wherever you listen, we are there.',
            links: [{ link: { appearance: 'outline', label: 'Join the mailing list' } }],
            subtext:
              'All four records live on the listening services you already use, and the vinyl lives at the shows. The letters carry the early versions nothing else gets.',
          },
          id: 'listen',
          tone: 'muted',
        },
        {
          componentSlug: 'testimonials-wall',
          content: {
            description:
              'What the zines and the late shows said — every publication here is as invented as the band.',
            eyebrow: 'Clippings',
            items: [
              {
                author: 'The Night Bus',
                quote:
                  'The best thing they have done, and the first one that sounds like the room it was made in. The driers deserve a credit.',
                role: 'Issue 44',
              },
              {
                author: 'Corrugated',
                quote:
                  'Four records in and Pale Meridian still write like the last bus is coming. Sodium Lights is the sound of deciding not to run for it.',
                role: 'Autumn print edition',
              },
              {
                author: 'The Small Hours, community radio',
                quote:
                  'We played the title track three nights running and the phone lines did the rest. A record for everyone who has ever loved a street.',
                role: 'Presenter’s pick',
              },
              {
                author: 'Margin Notes',
                quote:
                  'The Slow Hours was the sound of a band saving itself. Sodium Lights is what it saved. The strings on the seated nights will take your knees.',
                role: 'Live review, The Lantern Rooms',
              },
              {
                author: 'Flyover',
                quote:
                  'Juno Marsh remains the most interesting drummer in this scene — playing the songs, not the kit, and grinning about it.',
                role: 'Scene report',
              },
              {
                author: 'The Kettle Pages',
                quote:
                  'Passing Places turned five this year and still smells of the van. That is a compliment. It has always been a compliment.',
                role: 'Anniversary piece',
              },
            ],
            title: 'What got written.',
          },
          id: 'clippings',
        },
        {
          componentSlug: 'call-to-action-signup',
          content: {
            action: '/mailing-list',
            description:
              'Demos, early versions, and the songs that never make the records go to the list first — usually with a note from whoever wrote them explaining what went wrong.',
            emailPlaceholder: 'you@thenightbus.example',
            submitLabel: 'Join the list',
            title: 'Hear the early versions.',
          },
          id: 'mailing-list',
          tone: 'contrast',
        },
      ],
      title: 'Pale Meridian — The records',
    },
    {
      description:
        'The band above the laundrette: who the four of them are, how nine years happened, and the street the whole thing is named after.',
      label: 'About',
      path: 'about',
      sections: [
        {
          componentSlug: 'hero-basic',
          content: {
            description:
              'Pale Meridian formed nine years ago in the practice room above the laundrette on Meridian Street, and never really left it. Four people, four records, one van, and a label run off the same kitchen table.',
            eyebrow: 'About',
            links: [
              { link: { appearance: 'default', label: 'See the tour dates' } },
              { link: { appearance: 'outline', label: 'Hear the records' } },
            ],
            proofItems: [
              { label: 'Formed nine years ago' },
              { label: 'Above the laundrette' },
              { label: 'Label of our own' },
            ],
            title: 'Above the laundrette.',
          },
          id: 'hero',
        },
        {
          componentSlug: 'content-columns',
          content: {
            eyebrow: 'The story',
            links: [{ link: { appearance: 'outline', label: 'Ask us anything' } }],
            paragraphs: [
              {
                text: 'The room came first. Row found it — above the laundrette, cheap because of the noise, perfect because of the noise — and the band assembled around it the way bands do: a flatmate, a flatmate’s cousin, and the drummer from the pub quiz team.',
              },
              {
                text: 'Nine years later the rent has tripled and nobody will move. The driers are on every record. The laundrette’s owner, Mrs Okonkwo, has heard every song first for nine years and remains the only critic the band is afraid of.',
              },
            ],
            title: 'The room came first.',
          },
          id: 'the-story',
        },
        {
          componentSlug: 'team-grid',
          content: {
            description:
              'The four of us, plus the two people without whom the four of us would still be arguing in a stairwell.',
            eyebrow: 'The band',
            members: [
              { name: 'Vesper Lindqvist', role: 'Voice, guitar, the letters' },
              { name: 'Row Okafor', role: 'Bass, the van' },
              { name: 'Juno Marsh', role: 'Drums, the setlist' },
              { name: 'Kit Aldercott', role: 'Keys, tape loops, production' },
              { name: 'Mabel Finch', role: 'Manager, Laundrette Tapes' },
              { name: 'Dot Szabó', role: 'Front of house, every night' },
            ],
            title: 'Four, plus the two that matter.',
          },
          id: 'the-band',
          tone: 'muted',
        },
        {
          componentSlug: 'content-image-frame',
          content: {
            eyebrow: 'The wall',
            paragraphs: [
              {
                text: 'The practice-room wall is nine years of tour laminates, water-damaged setlists, and photographs nobody remembers taking. When a record is finished, one object from the sessions goes on the wall and never comes down.',
              },
              {
                text: 'For Sodium Lights it was the blind from the window on the cover. The room is darker now, which everybody agrees is somehow correct.',
              },
            ],
            title: 'Nine years on one wall.',
          },
          id: 'the-wall',
        },
        {
          componentSlug: 'content-community',
          content: {
            avatars: [
              { name: 'Vesper Lindqvist' },
              { name: 'Row Okafor' },
              { name: 'Juno Marsh' },
              { name: 'Kit Aldercott' },
              { name: 'Mabel Finch' },
            ],
            eyebrow: 'The scene',
            paragraphs: [
              {
                text: 'Nobody does this alone. Old Casino open most of our nights because they should be headlining their own; the zines wrote about us when nobody else would; and the list — the letters — is the nearest thing the band has to a hometown that travels.',
              },
            ],
            title: 'The scene is the point.',
          },
          id: 'the-scene',
        },
        {
          componentSlug: 'call-to-action-boxed',
          content: {
            description:
              'Booking, press, and the label all go through Mabel — one email, read every morning, answered in the order it deserves rather than the order it arrived.',
            links: [
              { link: { appearance: 'default', label: 'Booking & press' } },
              { link: { appearance: 'outline', label: 'See the tour dates' } },
            ],
            title: 'Want the band for something?',
          },
          id: 'booking-cta',
          tone: 'contrast',
        },
      ],
      title: 'Pale Meridian — About the band',
    },
    {
      description:
        'Booking, press, the label, and the letters — four channels, each read by an actual person, and a form for whatever does not fit.',
      label: 'Contact',
      path: 'contact',
      sections: [
        {
          componentSlug: 'hero-basic',
          content: {
            description:
              'Everything reaches a person. Mabel reads booking and press over breakfast, the label post gets opened on Fridays, and Vesper answers the letters — slowly, but always.',
            eyebrow: 'Contact',
            links: [{ link: { appearance: 'outline', label: 'See the tour dates' } }],
            proofItems: [
              { label: 'Read by people, not queues' },
              { label: 'Booking via Mabel' },
              { label: 'Letters answered, slowly' },
            ],
            title: 'Write to the band.',
          },
          id: 'hero',
        },
        {
          componentSlug: 'contact-routing-form',
          content: {
            channels: [
              {
                description:
                  'Shows, festivals, and the seated-night string configuration. Tell Mabel the room, the date, and what the night is — she answers within the week.',
                label: 'Booking',
                value: 'mabel@laundrettetapes.example',
              },
              {
                description:
                  'Interviews, photographs, and the press notes for Sodium Lights. Zines get answered first; that is policy, not accident.',
                label: 'Press',
                value: 'press@laundrettetapes.example',
              },
              {
                description:
                  'The label: vinyl for shops, trades with other small labels, and demos — yes, we listen to all of them, on Fridays, in the van.',
                label: 'Laundrette Tapes',
                value: 'shelf@laundrettetapes.example',
              },
              {
                description:
                  'Anything else — song questions, the driers, whether the coat on stage at Harbourfield was yours. It goes to the whole band.',
                label: 'The band',
                value: 'hello@palemeridian.example',
              },
            ],
            description:
              'Pick the channel and it reaches the right person first try. If none of them fit, the form below goes to Mabel, who has seen everything and is surprised by nothing.',
            eyebrow: 'Contact',
            formConfigured: true,
            formDescription:
              'Say who you are, what it is about, and — if it is a show — the room and the date. Mabel replies within the week; the band replies when the van has wifi.',
            formLabels: [
              'Your name',
              'Email',
              'What is this about?',
              'If it is a show: the room',
              'The details',
            ],
            formTitle: 'Or use the form',
            submitLabel: 'Send it up the stairs',
            title: 'Four channels, all human.',
          },
          id: 'booking',
        },
        {
          componentSlug: 'faq-split',
          content: {
            description: 'Asked often enough to write down.',
            eyebrow: 'Practical',
            items: [
              {
                answer:
                  'Yes, if the room is right — we still love the tiny ones, and the strings travel lighter than you would think. Tell Mabel the capacity and the neighbours’ tolerance and she will be straight with you.',
                question: 'Will you play our venue or festival?',
              },
              {
                answer:
                  'Send them to the label address. Everything gets listened to in the van on Fridays, and if we love it we say so out loud — two of the bands on Laundrette Tapes arrived exactly this way.',
                question: 'Can I send you our demos?',
              },
              {
                answer:
                  'For films and suchlike, ask Mabel with the scene attached — the answer depends entirely on what the song would be doing in it. We have said yes to strange things and no to sensible ones.',
                question: 'Can we use a song in something?',
              },
              {
                answer:
                  'The letters. One a month, typed above the laundrette, with the early versions attached. It is the only place the band talks first — everything else, including this page, hears it second.',
                question: 'What is the best way to follow the band?',
              },
            ],
            links: [{ link: { appearance: 'outline', label: 'Hear the records' } }],
            title: 'Before you write',
          },
          id: 'practical',
          tone: 'muted',
        },
        {
          componentSlug: 'call-to-action-signup',
          content: {
            action: '/mailing-list',
            description:
              'One letter a month, no noise in between, and the early versions before anyone else. Leaving takes one click and no hard feelings — Vesper has said so in print.',
            emailPlaceholder: 'you@thenightbus.example',
            submitLabel: 'Join the list',
            title: 'Or just get the letters.',
          },
          id: 'mailing-list',
          tone: 'contrast',
        },
      ],
      title: 'Pale Meridian — Contact',
    },
  ],
  revision: 2,
  schemaVersion: 1,
  slug: 'music-artist',
  status: 'concept',
  summary:
    'A fictional four-piece on tour behind their fourth record — an autumn tour calendar, four record sleeves and letters from the road.',
  theme: {
    description:
      'Red stage lights, cream poster lettering and black vinyl. A strip of orange tour dates runs under the opening photograph.',
    id: 'music-artist',
    swatches: ['#110f0e', '#fff5dc', '#ff612b'],
  },
  title: 'Music Artist',
  visualTone: ['Nocturnal', 'Photographic', 'Analog'],
}
