/** The stage sets the scene. On Hire the mixing desk brings the work closer. */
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
    id: 'en_staging', slug: 'staging', title: 'Staging', note: 'Decks from 2 by 1 m', fact: '', price: 'Per deck, per day', pictureFit: 'contain', image: 'kestrel-staging', alt: 'Two crew carrying aluminium truss across a field',
    excerpt: 'Level, skirted stage decks with steps and handrails, built on any floor or field.',
    comparison: 'Footprint', option: 'Send the usable width and depth, allowing room for the steps and handrails.',
    bodyTitle: 'Stage height',
    body: ['Decks are set at 40 or 60 cm with a black skirt, and built level on a sloping field as well as a hall floor.']
  },
  {
    id: 'en_sound', slug: 'sound', title: 'Sound', note: 'Seated or standing', fact: '', price: 'Per day', image: 'kestrel-faders', alt: 'A finger on a fader of a mixing desk',
    excerpt: 'Two speakers for up to 100 guests, or four and a sub for up to 200 seated. Tell us the guest count and seating plan for a quote.',
    // The room it suits, said here and nowhere else, so a visitor with 200 guests knows before they ask (app review A1-08).
    comparison: 'For a band', option: 'Tell us which instruments need microphones and how much room there is beside the stage.',
    bodyTitle: 'With either rig',
    body: ['Both setups include a desk, two radio microphones and an engineer who stays until the last song.']
  },
  {
    id: 'en_lighting', slug: 'lighting', title: 'Lighting', note: 'Warm or coloured', fact: '', price: 'Per day', image: 'kestrel-hall', alt: 'A hall lit with festoon lights above long tables',
    excerpt: 'Festoon lights for a hall, wash lights for a stage, and a person to run them.',
    comparison: 'In the hall', option: 'Strings of warm bulbs trace the length of the tables. Send the room dimensions and a rough seating plan.',
    bodyTitle: 'On stage',
    body: ['A colour wash lights the band while the audience stays in the dark. Tell us the stage width and how many people will be performing.']
  },
  {
    id: 'en_power', slug: 'power', title: 'Power', note: 'Quiet generators', fact: '6 kW', price: 'Per day', image: '', alt: '',
    excerpt: 'For a field or a barn with no supply, with every cable run safely and taped down.',
    comparison: 'Included', option: 'A quiet generator, fuel for the event and cable runs to the equipment.',
    bodyTitle: 'What needs power?',
    body: ['Send the power requirements for the stage, lights and catering so the crew can plan the supply together.']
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
  description: 'Add one item here. Give the capacity in Excerpt and link to Check a date with title transfer on. Edit complete packages and delivery terms on Packages.',
  entries: ITEMS.map((t) => ({
    entryId: t.id,
    title: t.title,
    slug: t.slug,
    draft: false,
    excerpt: t.excerpt,
    ...(t.image ? { featuredImage: sampleRef(t.image) } : {}),
    values: { bodyTitle: t.bodyTitle, comparison: t.comparison, option: t.option, otherLabel: 'Compare packages', otherLink: pageLink('packages'), pictureFit: t.pictureFit ?? 'auto', note: t.note, fact: t.fact, price: t.price, carry: true, next: pageLink('quote'), nextLabel: 'Check a date' },
    body: t.body
  }))
});

/**
 * Where the package prices hold. The packages, their prices and these terms are on the Packages page alone; Home and
 * the hire pages send people there rather than repeat them (app review A1-02).
 */
const PRICES_APPLY = 'Each price is for one day’s hire with the crew, in its plainest version. Delivery is included up to 30 miles from Harrowfield. Beyond that, ask for a delivery quote. We travel up to 60 miles. Every event is quoted for its date and place.';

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
    siteDescription: 'Event hire for halls and fields around Harrowfield, with a crew on site.',
    variation: 'after-hours',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Plan an event in a hall or field with a local crew.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Event hire and crew, Harrowfield.',
          heading: 'Your hall or field.',
          turn: 'Ready for guests.',
          lead: 'Event hire around Harrowfield. Our crew delivers, sets up and stays for the event.',
          primaryLabel: 'Check a date',
          primaryLink: pageLink('quote'),
          secondaryLabel: 'See the packages',
          secondaryLink: pageLink('packages'),
          image: sampleImage('kestrel-horizon'), titleSize: 'compact', framing: 'shallow'
        }),
        // The first choice straight under the opening, as Foldwell's: no heading or introduction of its own, so the first row
        // is in the first screen (app review A1-13). The rows are the page's second level, under the opening's title.
        connectList(b, b.place('features.grid', { eyebrow: '', heading: 'Hire', headingLevel: 'h2', lead: '', items: HIRE, visual: 'none', moreLabel: 'Compare packages', moreLink: pageLink('packages') }), 'hire', SERVICE_ROW, { empty: EMPTY }),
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
      kitPage({ key: 'hire', title: 'Hire', route: '/hire/', description: 'Plan your venue, audience and setup with our crew.' }, (b) => [
        intro(b, { eyebrow: 'Hire', detail: sampleImage('kestrel-faders'), heading: 'What we hire,', turn: 'and the crew to run it.', lead: 'How many guests, seated or standing? Give us the room size and we’ll suggest a setup and check the date.', actionLabel: 'Check a date', actionLink: pageLink('quote'), otherLabel: 'Compare packages and delivery', otherLink: pageLink('packages') }),
        connectList(b, b.place('features.grid', { eyebrow: '', heading: '', lead: '', items: HIRE, visual: 'none' }), 'hire', SERVICE_ROW, { empty: EMPTY }),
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
        b.place('pricing.plans', { eyebrow: '', heading: '', lead: PRICES_APPLY, carryTitle: true, plans: PACKAGES })
      ]),
      kitPage({ key: 'quote', title: 'Check a date', route: '/quote/', inMenu: false, description: 'Ask whether a date is free and what it costs.' }, (b) => [
        intro(b, { heading: 'Check a date.', turn: '', lead: 'Tell us about the event. Within two working days we’ll confirm availability and give you a price.', actionLabel: 'Check delivery limits', actionLink: pageLink('packages') }),
        b.place('contact.form', {
          brief: [
            { id: 'note-1', label: 'Venue', detail: 'Tell us the room size and how many people will sit or stand.' },
            { id: 'note-2', label: 'Crew', detail: 'Who’s speaking or playing? Tell us when the stage needs to be ready.' },
            { id: 'note-3', label: 'Delivery', detail: 'Include the postcode and any steps or narrow entrances along the way in.' }
          ],
          enquiryField: 'needs',
          eyebrow: '',
          heading: 'The event',
          lead: '',
          directHeading: 'Or give the crew your brief directly',
          direct: direct(EMAIL, PHONE),
          fields: [
            field('Your name', 'name', 'text', { required: true }),
            field('Email', 'email', 'email', { required: true }),
            field('Phone', 'phone', 'tel'),
            field('Date', 'date', 'date', { required: true }),
            field('Where is it?', 'venue', 'text', { required: true }),
            field('How many guests?', 'guests', 'number', { required: true }),
            field('What would you like?', 'needs', 'text', { hint: 'Describe the setup in your own words. Include an item or package name if you know it.' }),
            field('Tell us more', 'message', 'textarea', { hint: 'Seated or standing? Include the room size, access and what’s on stage.' })
          ],
          submitLabel: 'Check the date',
          successMessage: '',
          privacyNotice: [{ type: 'p', spans: [{ text: 'We use your details to reply about this event. ' }, { text: 'How we use your details', link: pageLink('privacy') }, { text: '.' }] }]
        })
      ]),
      ...visitorPages({ search: 'Search for equipment or a page by name. For whole events, see Packages.', browse: { label: 'Browse event packages', page: 'packages' }, purpose: 'When you check a date we use the event’s details to see whether we’re free and to price it.', email: EMAIL })
    ],
    collections: [HIRE_ITEMS]
  },
  {
    header: header('wing', 'Check a date', 'quote'),
    footer: footer({ mark: 'wing', tagline: 'Ready before your guests arrive.', contact: [{ label: EMAIL, link: { type: 'email', target: EMAIL } }, PHONE] })
  }
);
