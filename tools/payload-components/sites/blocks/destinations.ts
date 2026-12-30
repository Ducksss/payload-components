import type { SiteContext } from '../types'

// Catalog links only have labels. Choose the actual destination for each
// call to action once, at generation time. In the installed app these are
// ordinary editable Payload links, independent of the button copy.
const destinations: Record<string, Record<string, string[]>> = {
  'agency-studio': {
    '/work': ['See the work', 'See it in the work'],
    '/about': ['Read about the studio'],
    '/contact#section-routes': [
      'Start a project',
      'Ask about availability',
      'Book a first conversation',
      'Ask us directly',
      'Introduce yourself',
    ],
  },
  'architecture-office': {
    '/office': ['Inside the office'],
    '/projects': ['See the buildings'],
    '/contact': ['Plan a visit'],
    '/contact#section-enquiries': ['Discuss a site'],
  },
  'cinema-program': {
    '/': ['See showtimes', 'What’s on'],
    '/films': ['Read the film notes'],
    '/films#section-cab': ['Read about Radio Cab'],
    '/events': ['All events'],
    '/visit': ['Plan a visit', 'Find the cinema', 'Plan your visit'],
    '/visit#section-seating': ['Access and seating'],
    '/club': ['Meet the film club'],
  },
  'civic-council': {
    '/report': ['Report a problem'],
    '/report#section-report-form': ['Start a report'],
    '/report#section-what-happens': ['What happens next'],
    '/services': ['Find a service', 'All services'],
    '/contact': ['Contact us', 'Contact the clerk'],
    '/council': ['The council'],
    '/council#section-meetings': ['Attend a meeting', 'See the meetings'],
  },
  'commerce-brand': {
    '/collection': ['Browse the coffees', 'See the coffees'],
    '/story': ['Read our story'],
    '/contact': ['Visit the roastery', 'Find the roastery'],
    '/contact#section-contact': [
      'Ask about the cellar',
      'Write to the bench',
      'Ask about wholesale',
      'Ask us anything',
    ],
    '/journal': ['Read the journal', 'Read the field notes'],
    '/journal#section-guides': ['Read the brewing notes'],
  },
  'dance-studio': {
    '/visit': ['Plan a visit', 'Visit the studio'],
    '/classes': ['Read class notes'],
    '/timetable': ['Weekly timetable'],
  },
  'education-course': {
    '/curriculum': ['Read the curriculum'],
    '/instructors': ['Meet the instructors'],
    '/enroll#section-cta': ['Enroll'],
  },
  'event-conference': {
    '/schedule': ['Read the schedule'],
    '/speakers': ['See the lineup'],
    '/venue': ['Find the venue'],
    '/tickets#section-cta': ['Get your ticket', 'Applications open'],
    '/tickets#section-faq': ['Wave one closed'],
  },
  'fashion-label': {
    '/collection': ['View collection', 'Return to the collection'],
    '/collection#section-evening': ['Explore the evening pieces'],
    '/trench': ['Study the Arcade trench'],
    '/care#section-enquiry': [
      'Request a fitting',
      'Write to client care',
      'Enquire about this piece',
      'Ask for measurements',
      'Arrange a visit',
    ],
  },
  'fintech-trust': {
    '/product': ['See the platform'],
    '/security': ['Read the security posture'],
    '/security#section-controls': ['See the security controls'],
    '/pricing': ['See pricing'],
    '/contact': [
      'Talk to an engineer',
      'Start an evaluation',
      'Contact the desk',
      'Talk to the desk',
      'Talk to the security desk',
    ],
  },
  'healthcare-clinic': {
    '/book': ['Book an appointment'],
    '/visiting': ['Visiting us'],
    '/services': ['See all services'],
  },
  'hotel-retreat': {
    '/rooms': ['Compare the rooms'],
    '/stay': ['Plan a stay'],
    '/stay#section-enquire': ['Ask the desk', 'Contact the kitchen', 'Ask about a day out'],
    '/table#section-lunch': ['See the lunch menu'],
    '/island': ['Explore the island'],
  },
  'marketplace-wholesale': {
    '/buyers': ['For shops', 'How buying works'],
    '/buyers#section-open-account': ['Open a shop account'],
    '/suppliers': ['For makers', 'How selling works'],
    '/suppliers#section-apply': ['Apply to sell'],
    '/how-it-works': ['How it works', 'See how it works'],
    '/how-it-works#section-the-detail': ['The questions, grouped'],
    '/contact': ['Talk to Dolly', 'Ask for the full list'],
  },
  'music-artist': {
    '/tour': ['See the tour dates'],
    '/music': ['Hear the record', 'Hear the records'],
    '/#section-mailing-list': ['Join the mailing list'],
    '/contact': ['Ask us anything', 'Booking & press'],
  },
  'nonprofit-cause': {
    '/donate': ['Donate'],
    '/work': ['See our work'],
    '/involved': ['Get involved'],
    '/impact': ['See the impact'],
  },
  'portfolio-solo': {
    '/work': ['See the work', 'See it in the work'],
    '/about': ['Read about me'],
    '/contact': ['Say hello'],
  },
  'real-estate-listing': {
    '/properties': ['Homes for sale', 'See every home'],
    '/properties#section-register': ['Register your search'],
    '/selling': ['More on selling'],
    '/#section-the-record': ['See the record'],
    '/contact': ['Book a valuation', 'Ask for particulars', 'Talk to the office'],
  },
  'restaurant-bistro': {
    '/menu': ['Tonight’s menu', 'Read the menu', 'See the menu'],
    '/visit#section-getting-here': ['Find us'],
    '/visit#section-book': [
      'Book a table',
      'Book the early sitting',
      'Ask for the counter menu',
      'Book Sunday lunch',
    ],
    '/private-dining': ['Private dining'],
    '/private-dining#section-enquire': ['Send an enquiry'],
    '/story#section-the-suppliers': ['Meet the suppliers'],
  },
  'running-club': {
    '/schedule': ['See the full schedule', 'See departure times', 'See the schedule'],
    '/join': ['Join the club', 'Read the first-run guide'],
    '/routes': ['Explore West Oval'],
    '/paces': ['Compare pace groups', 'Choose a group'],
  },
  'saas-launch': {
    '/product': ['See the product', 'Explore the product', 'See how Relay works'],
    '/product#section-integrations': ['See all integrations'],
    '/product#section-workflows': ['See every workflow'],
    '/product#section-capabilities': ['See the metric registry'],
    '/pricing': ['View pricing'],
    '/contact#section-contact': [
      'Start free',
      'Start 30-day trial',
      'Start free trial',
      'Start onboarding',
      'Talk to sales',
      'Talk to the team',
      'Book a walkthrough',
      'Get in touch',
      'Contact the team',
    ],
  },
  'trade-service': {
    '/services': ['See what we fix'],
    '/areas': ['Areas we cover'],
    '/reviews': ['Read the reviews'],
    '/contact': ['Get in touch', 'Tell us what is wrong'],
  },
  'type-foundry': {
    '/glyphs': ['See the glyphs'],
    '/': ['Open the tester'],
    '/credits': ['Read the credits'],
  },
}

export function templateLinks({ pages, slug }: SiteContext['template']) {
  const links = new Map<string, string>()
  const routes = new Set(
    pages.flatMap(({ path, sections }) => [
      '/' + path,
      ...sections.map(({ id }) => '/' + path + '#section-' + id),
    ]),
  )
  for (const [url, labels] of Object.entries(destinations[slug] ?? {})) {
    if (!routes.has(url)) throw new Error(`Unknown destination "${url}" in "${slug}".`)
    for (const label of labels) {
      if (links.has(label)) throw new Error(`Ambiguous destination for "${label}" in "${slug}".`)
      links.set(label, url)
    }
  }
  return links
}
