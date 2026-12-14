/**
 * Kestrel Event Hire, staging, sound and lighting for halls and fields, in After Hours. The opening is the warehouse
 * stage under its truss of lamps, one lamp brought close on its edge; what they hire is a directory, the packages are rows with their
 * price on the edge, and the way a hire runs is four numbered steps. The visitor's first job is a quote for a date;
 * the second is to see what a package includes.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { bullets, faqs, field, footer, header, intro, muted, pageLink, sampleImage, visitorPages, direct } from './shared';
import { connectList, offerCollection, SERVICE_ROW } from './offers';

const EMAIL = 'bookings@kestrelhire.example';
const PHONE = { label: '+1 555 0177', link: { type: 'tel', target: '+15550177' } };
const NONE = { type: 'none', target: '' };
const NO_IMAGE = { assetId: null, alt: '' };
/** What a list of offers says with none published: where to ask instead. */
const EMPTY = 'Nothing is listed for hire just now. Tell us the date on the Check a date page and we’ll say what we can bring.';

/**
 * What Kestrel hires, kept once in the Hire collection: the directory on Home and on Hire lists it, and each item has
 * its own page with what comes with it, how it is priced and the way to check a date. The authored rows below are
 * what a disconnected list shows.
 */
const ITEMS = [
  {
    id: 'en_staging', slug: 'staging', title: 'Staging', note: 'Decks from 2 by 1 m', fact: '', price: 'Priced by the deck, a day', image: 'kestrel-staging', alt: 'Two crew carrying aluminium truss across a field',
    excerpt: 'Level, skirted stage decks with steps and handrails, built on any floor or field.',
    body: ['Decks are set at 40 or 60 cm with a black skirt, and built level on a sloping field as well as a hall floor.', 'The outdoor stage, 6 by 4 m and covered, is one of the packages.']
  },
  {
    id: 'en_sound', slug: 'sound', title: 'Sound', note: 'Up to 200 guests', fact: '', price: 'Priced by the day', image: 'kestrel-faders', alt: 'A finger on a fader of a mixing desk',
    excerpt: 'Speakers, microphones and a desk for speeches, a band or a DJ, set up and run by our engineer.',
    // The room it suits, said here and nowhere else, so a visitor with 200 guests knows before they ask (app review A1-08).
    body: ['Two sizes. A pair of speakers for a room of up to 100 guests, or four speakers and a sub for up to 200 seated. Both come with a desk, two radio microphones and an engineer who stays until the last song.', 'When you check a date, say “Sound” and how many guests, and we’ll bring the size that fits.']
  },
  {
    id: 'en_lighting', slug: 'lighting', title: 'Lighting', note: 'Warm or coloured', fact: '', price: 'Priced by the day', image: '', alt: '',
    excerpt: 'Festoon lights for a hall, wash lights for a stage, and a person to run them.',
    body: [] as string[]
  },
  {
    id: 'en_power', slug: 'power', title: 'Power', note: 'Quiet generators', fact: '6 kW', price: 'Priced by the day', image: '', alt: '',
    excerpt: 'For a field or a barn with no supply, with every cable run safely and taped down.',
    body: ['A quiet 6 kW generator, with the fuel for the event.']
  }
];

/** The rows a disconnected directory shows: each item, its name leading to its page. */
const HIRE = ITEMS.map((t, i) => ({
  id: `hire-${i + 1}`, icon: t.slug === 'lighting' ? 'lightbulb' : 'mic', title: t.title, note: t.note, fact: t.fact,
  image: t.image ? sampleImage(t.image, t.alt) : NO_IMAGE, description: t.excerpt, linkLabel: '', link: { type: 'entry', target: t.id }
}));

const HIRE_ITEMS = offerCollection({
  key: 'hire',
  name: 'Hire',
  singularName: 'Hire item',
  route: '/hire/',
  kind: 'service',
  description: 'What Kestrel hires, each with what comes with it and how it is priced.',
  entries: ITEMS.map((t) => ({
    entryId: t.id,
    title: t.title,
    slug: t.slug,
    draft: false,
    excerpt: t.excerpt,
    ...(t.image ? { featuredImage: sampleRef(t.image) } : {}),
    values: { note: t.note, fact: t.fact, ...(t.image ? { closeUp: sampleRef(t.image) } : {}), price: t.price, next: pageLink('quote'), nextLabel: 'Check a date' },
    body: t.body
  }))
});

/**
 * Where the package prices hold. The packages, their prices and these terms are on the Packages page alone; Home and
 * the hire pages send people there rather than repeat them (app review A1-02).
 */
const PRICES_APPLY = 'Each price is for one day’s hire with the crew, in its plainest version. Delivery is included within 30 miles of Harrowfield and quoted from 30 to 60 miles; we don’t travel further. Every event is quoted for its date and place.';

const PACKAGES = [
            { id: 'k1', name: 'Hall party', pricePrefix: 'from', price: '$650', period: 'a day', priceNote: '', description: 'For a birthday or a club night in a hall.', badge: '', features: bullets('Two speakers and a desk', 'Festoon lights', 'Set up and collected'), actionLabel: 'Check a date', actionLink: pageLink('quote') },
            { id: 'k2', name: 'Wedding reception', pricePrefix: 'from', price: '$1,200', period: 'a day', priceNote: '', description: 'Speeches, a first dance and a band or DJ.', badge: '', features: bullets('Sound for speeches and a band', 'Warm lighting for the room', 'An engineer all evening'), actionLabel: 'Check a date', actionLink: pageLink('quote') },
            { id: 'k3', name: 'Outdoor stage', pricePrefix: 'from', price: '$2,400', period: 'a day', priceNote: '', description: 'A stage in a field for a fair or a festival.', badge: '', features: bullets('A 6 by 4 m covered stage', 'Sound and lighting', 'Power and a crew of three'), actionLabel: 'Check a date', actionLink: pageLink('quote') }
];

export const KESTREL_KIT: SiteKit = siteKit(
  {
    id: 'kestrel-hire',
    name: 'Kestrel Event Hire',
    description: 'Staging, sound, lighting and power for hire, with packages for a hall party, a wedding and an outdoor stage, how a hire runs, the questions people ask and a quote form.',
    siteTypes: ['business', 'hospitality'],
    tags: ['event hire', 'staging', 'sound', 'lighting', 'av', 'weddings', 'events', 'equipment hire', 'quote'],
    sampleSiteName: 'Kestrel Event Hire',
    siteDescription: 'Staging, sound and lighting hire for halls and fields, set up and run by our own crew.',
    variation: 'after-hours',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Staging, sound and lighting for halls and fields, set up and run by our crew.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Stage, sound and light.',
          turn: 'Set up by nine.',
          lead: 'For village halls, marquees and fields around Harrowfield: built before your guests arrive, taken away when they’ve gone.',
          primaryLabel: 'Check a date',
          primaryLink: pageLink('quote'),
          secondaryLabel: 'See the packages',
          secondaryLink: pageLink('packages'),
          image: sampleImage('kestrel-horizon'),
          detail: sampleImage('kestrel-lamp'),
          // Shown only when the pictures are taken away: what every hire includes.
          detailFact: 'Crew included',
          pictureFormat: 'horizon'
        }),
        // The first choice straight under the opening, as Foldwell's: no heading or introduction of its own, so the first row
        // is in the first screen (app review A1-13). The rows are the page's second level, under the opening's title.
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', headingLevel: 'h1', lead: '', items: HIRE, visual: 'pictures' }), 'hire', SERVICE_ROW, { empty: EMPTY }),
        // The packages are decided on their own page: a short decision and the way there, not a second copy of the prices.
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'A whole evening, one price?',
          turn: 'Start from a package.',
          lead: 'Each package puts sound, light and crew together for one kind of occasion, and says what it includes and where its price holds.',
          primaryLabel: 'Compare packages',
          primaryLink: pageLink('packages'),
          secondaryLabel: '',
          secondaryLink: NONE
        }, muted),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'How a hire runs',
          lead: '',
          markerStyle: 'number',
          steps: [
            { id: 's1', icon: 'calendar', title: 'Tell us the date', description: 'And the place, the number of guests and what is happening.', timing: '', linkLabel: '', link: NONE },
            { id: 's2', icon: 'map', title: 'We visit', description: 'For anything outdoors, we walk the site with you first.', timing: '', linkLabel: '', link: NONE },
            { id: 's3', icon: 'truck', title: 'We build', description: 'Arriving early enough to test everything before your guests.', timing: '', linkLabel: '', link: NONE },
            { id: 's4', icon: 'moon', title: 'We clear', description: 'The same night, or first thing in the morning.', timing: '', linkLabel: '', link: NONE }
          ],
          actionLabel: '',
          actionLink: NONE
        }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Got a date and a place?',
          turn: 'We’ll tell you what it needs.',
          lead: 'Tell us the date and the place, and we’ll say what it needs and what it costs, with a call if the site needs a look first.',
          primaryLabel: 'Check a date',
          primaryLink: pageLink('quote'),
          secondaryLabel: '',
          secondaryLink: NONE
        })
      ]),
      kitPage({ key: 'hire', title: 'Hire', route: '/hire/', description: 'Staging, sound, lighting and power for hire, with the crew to run them.' }, (b) => [
        intro(b, { heading: 'What we hire,', turn: 'and the crew to run it.', lead: 'Every item is delivered, set up and collected by our crew. Choose one, or check your date first.', actionLabel: 'Check a date', actionLink: pageLink('quote') }),
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', lead: '', items: HIRE, visual: 'pictures' }), 'hire', SERVICE_ROW, { empty: EMPTY }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before you book',
          lead: '',
          items: [
            // How far, and where delivery is free, are the packages' terms: said there, and linked from here.
            { question: 'How far do you travel?', answer: [{ type: 'p', spans: [{ text: 'Where delivery is included, and how far we go, is set out with the ' }, { text: 'packages', link: pageLink('packages') }, { text: '.' }] }] },
            ...faqs(
            ['What if it rains?', 'Our outdoor stage is covered and our cables are rated for outdoor use. We’ll talk through the plan for wet weather when we visit.'],
            ['Do you need power at the venue?', 'For a hall, a normal socket is enough for sound and lighting. For a field we bring a quiet generator.']
            )
          ]
        }, muted)
      ]),
      kitPage({ key: 'packages', title: 'Packages', route: '/packages/', description: 'Hire packages by occasion, with what each includes and where its price holds.' }, (b) => [
        intro(b, { heading: 'Packages.', turn: 'Quoted for your date and place.', lead: 'Starting points by occasion. Tell us the room and the guests, and we’ll fit the kit to them.' }),
        b.place('pricing.plans', { eyebrow: '', heading: '', lead: PRICES_APPLY, plans: PACKAGES })
      ]),
      kitPage({ key: 'quote', title: 'Check a date', route: '/quote/', inMenu: false, description: 'Ask whether a date is free and what it costs.' }, (b) => [
        intro(b, { heading: 'Check a date.', turn: 'Free or not, and a price.', lead: 'Tell us about the event and we’ll reply with both within two working days.' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'The event',
          lead: '',
          directHeading: 'Or ring or write with the date, the place and what you need',
          direct: direct(EMAIL, PHONE),
          fields: [
            field('Your name', 'name', 'text', { required: true }),
            field('Email', 'email', 'email', { required: true }),
            field('Phone', 'phone', 'tel'),
            field('Date', 'date', 'date', { required: true }),
            field('Where is it?', 'venue', 'text', { required: true }),
            field('How many guests?', 'guests', 'number', { required: true }),
            // A package or an item in words, as the site names it: a fixed list here would go on offering a package that has
            // been renamed or withdrawn, and could not offer an item added to the hire list (app review A1-17).
            field('What would you like?', 'needs', 'text', { hint: 'A package or items from the hire list, as they are named there, such as Hall party or Sound.' }),
            field('Tell us more', 'message', 'textarea', { hint: 'A band or a DJ, indoors or out, and anything about the room.' })
          ],
          submitLabel: 'Check the date',
          successMessage: 'Thank you. We’ll reply by email.',
          privacyNotice: [{ type: 'p', spans: [{ text: 'We use your details to reply about this event. ' }, { text: 'How we use your details', link: pageLink('privacy') }, { text: '.' }] }]
        })
      ]),
      ...visitorPages({ search: 'Find a piece of kit, a package or an answer.', purpose: 'When you check a date we use the event’s details to see whether we’re free and to price it.', email: EMAIL })
    ],
    collections: [HIRE_ITEMS]
  },
  {
    header: header('Staging, sound and lighting hire from Harrowfield, set up and run by our crew.', 'Check a date', 'quote'),
    footer: footer({ tagline: 'Set up by nine.', contact: [{ label: EMAIL, link: { type: 'email', target: EMAIL } }, PHONE] })
  }
);
