/**
 * Morrow Cycle Co., a bike shop with a workshop and Saturday rides, in Spoke. Three routes from one Home: bikes to buy,
 * a service to book and a ride to join. The opening is the shop with a wheel on the repair stand, and that wheel being
 * trued brought close on its edge; the
 * workshop's prices are a plain list; the rides are dated rows. A visitor's first job is to book a service; the
 * second is to find Saturday's ride.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, siteKit } from '@catalogue/content-dsl';
import { faqs, field, footer, header, intro, muted, pageLink, para, sampleImage, visitorPages, direct, pairedPicture } from './shared';
import { connectList, MENU_ROW, offerCollection, SERVICE_FIELDS } from './offers';

const EMAIL = 'shop@morrowcycles.example';
const PHONE = { label: '+1 555 0163', link: { type: 'tel', target: '+15550163' } };
const NONE = { type: 'none', target: '' };
const NO_IMAGE = { assetId: null, alt: '' };
/** What a list of offers says with none published: where to ask instead. */
const EMPTY = 'No prices are listed just now. Ring or write to the shop from the Visit page and we’ll quote the work.';

/*
 * The three routes from Home. Each row says what the visitor decides there and sends them on; the prices, the time a
 * job takes and the ride times are on the pages they lead to, never repeated here (app review A1-01, A1-09).
 */
const ROUTES = [
  { title: 'Bikes', note: 'Town, touring and gravel', fact: '', image: sampleImage('morrow-hub', 'A polished wheel hub with its spokes'), description: 'Compare riding positions and prices, then try a size in the shop.', linkLabel: 'See the bikes', link: pageLink('bikes') },
  { title: 'Workshop', note: 'Drop-off and collection', fact: '', image: sampleImage('morrow-workshop', 'A mechanic truing a wheel'), description: 'Compare labour charges and turnaround, then ask for a day.', linkLabel: 'Plan a repair', link: pageLink('workshop') },
  { title: 'Saturday rides', note: 'Free, every week', fact: '', image: NO_IMAGE, description: 'Check the meeting time and any changes before setting out.', linkLabel: 'Rides and dates', link: pageLink('rides') }
].map((item, i) => ({ id: `route-${i + 1}`, icon: 'bike', ...item }));

/**
 * What has a date of its own, on Rides alone, under the weekly rides: a ride that replaces a week's, or an evening. A
 * week that runs as usual is not listed again, so a weekly time is written once (app review A1-01).
 */
const EVENTS = [
  { id: 'e3', title: 'New Year gravel ride', date: '2 January 2027', time: '10 am', place: 'From the shop', group: 'Rides', summary: 'In place of that Saturday’s social ride: slower, on the canal path and forest tracks.', image: NO_IMAGE, cost: 'Free', actionLabel: '', actionLink: NONE },
  { id: 'e2', title: 'Fix a puncture evening', date: '7 January 2027', time: '7 pm', place: 'The workshop', group: 'Workshop', summary: 'Bring your bike and learn to change a tube in an hour.', image: NO_IMAGE, cost: '$10', actionLabel: '', actionLink: NONE }
];

/**
 * The workshop's services and repairs, kept once in the Services collection: the price menu on Home and on Workshop
 * lists them, and each has its own page with its price and the way to book it, so a price changed once changes
 * everywhere. Each page adds the one thing the menu leaves out: what to bring, or how long it takes.
 */
/*
 * Each job's time is its own (app review A1-09): the menu shows it beside the price, and its page says it under the
 * name and explains it. Only the jobs that are ready the same day say so.
 */
const WORK = [
  ['Services', 'Safety check', '$25', 'While you wait', 'Brakes, gears, tyres and bolts checked and adjusted.', 'About half an hour, so you can wait for it. If something needs replacing we tell you the price first.'],
  ['Services', 'Standard service', '$45', 'Same day Tue–Fri', 'Gears and brakes adjusted, wheels trued, everything cleaned and lubricated.', 'For same-day work, drop off by 10 am and collect after 5 pm before closing. For Saturday, check collection arrangements on the request form. We check with you before replacing worn parts.'],
  ['Services', 'Full service', '$110', 'Two days', 'The bike stripped, cleaned and rebuilt, with bearings serviced.', 'We ring you once the bike is stripped, with a price for any parts it needs.'],
  ['Repairs', 'Puncture', '$12', 'While you wait', 'Inner tube fitted, plus the tube.', 'No need to arrange a day: bring the bike in while the shop is open.'],
  ['Repairs', 'Brake pads', '$15', 'Same day', 'A pair fitted and bedded in, plus the pads.', 'Bring the bike, or just the wheel and the make of brake if you know it, so we fit the right pads.'],
  ['Wheels', 'Wheel build', '$60', 'About a week', 'A wheel laced and trued by hand, plus the parts.', 'Bring your hub, or choose rim, spokes and hub with us. The parts are priced before we order them, and the week starts when they arrive. Tell us what the wheel is for when you ask for a day.']
].map(([category, name, price, time, description, more]) => ({ id: `en_${name.toLowerCase().replace(/[^a-z]/g, '')}`, slug: name.toLowerCase().replace(/ /g, '-'), category, name, price, time, description, more }));

/** The rows a disconnected menu shows: each service, its time beside its price, its name leading to its page. */
const PRICES = WORK.map((w, i) => ({ id: `price-${i + 1}`, category: w.category, name: w.name, price: w.price, description: w.description, tags: w.time, actionLabel: '', actionLink: { type: 'entry', target: w.id } }));

/** Where every workshop action leads: the request form on the Workshop page. */
const BOOK = { ...pageLink('workshop'), anchor: 'book' };

const SERVICES = offerCollection({
  key: 'services',
  name: 'Workshop services',
  singularName: 'Service',
  route: '/workshop/',
  kind: 'service',
  description: 'The workshop’s services, repairs and wheel building, each with its price for labour.',
  entries: WORK.map((w) => ({
    entryId: w.id,
    title: w.name,
    slug: w.slug,
    draft: false,
    excerpt: w.description,
    values: { note: w.category, fact: w.time, price: w.price, carry: true, next: BOOK, nextLabel: 'Arrange a service' },
    body: [w.more]
  }))
});

SERVICES.settings.fields = {
  ...SERVICE_FIELDS,
  next: { ...SERVICE_FIELDS.next, description: 'Choose Workshop, then the Arrange a service section to go straight to the form. Pass the title to suggest this job.' }
} as typeof SERVICES.settings.fields;

export const MORROW_KIT: SiteKit = siteKit(
  {
    id: 'morrow-cycles',
    name: 'Morrow Cycle Co.',
    description: 'A bike shop with a workshop and weekly rides: a small range of bikes, the workshop’s prices and a booking form, the month’s rides and a page about the shop.',
    siteTypes: ['shop', 'business', 'community'],
    tags: ['bike shop', 'cycling', 'workshop', 'repairs', 'service booking', 'group rides', 'events', 'retail'],
    sampleSiteName: 'Morrow Cycle Co.',
    siteDescription: 'A bike shop on Ferry Road that sells, services and rides bikes.',
    variation: 'spoke',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Bikes, a workshop and Saturday rides on Ferry Road.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Bikes, built and mended.',
          turn: 'Ridden on Saturdays.',
          lead: 'Try a bike, plan a repair or join a ride from Ferry Road.',
          primaryLabel: 'Arrange a service',
          primaryLink: BOOK,
          secondaryLabel: 'Saturday’s ride',
          secondaryLink: pageLink('rides'),
          ...pairedPicture('morrow-horizon'),
          detail: sampleImage('morrow-truing'),
          // Shown only when the pictures are taken away: the weekly ride, which the rides page also lists.
          detailFact: 'Rides every Saturday',
          pictureFormat: 'horizon'
        }),
        b.place('features.grid', { eyebrow: '', heading: '', headingLevel: 'h1', lead: '', items: ROUTES, visual: 'none' }, { variant: { layout: 'three-columns' } }),
        // The workshop's first four jobs, each with its price and time, read from the jobs themselves. The ride calendar is
        // on Rides alone; the third row above leads there (app review A1-01).
        connectList(b, b.place('pricing.menu', { eyebrow: '', heading: 'Selected workshop prices', lead: '', items: PRICES.slice(0, 4), note: 'Prices are for labour. Parts are agreed with you first.' }, muted), 'services', MENU_ROW, { limit: 4, empty: EMPTY }),
        b.place('cta.banner', { eyebrow: '', heading: 'More workshop jobs.', turn: 'What needs doing?', lead: 'See the full list or describe the problem when you ask for a day.', primaryLabel: 'All workshop prices', primaryLink: pageLink('workshop'), secondaryLabel: 'Arrange a service', secondaryLink: BOOK })
      ]),
      kitPage({ key: 'bikes', title: 'Bikes', route: '/bikes/', description: 'The bikes we sell, and how we fit them.' }, (b) => [
        intro(b, { heading: 'Bikes we sell,', turn: 'fitted before you ride away.', lead: 'A small range we ride ourselves. Come in to try one; we’ll set it up to fit you.' }),
        b.place('features.grid', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { id: 'b1', icon: 'bike', image: NO_IMAGE, title: 'Town bikes', note: 'From $550', fact: '', description: 'Upright, with mudguards, a rack and lights that charge from the wheel.', linkLabel: '', link: NONE },
            { id: 'b2', icon: 'bike', image: NO_IMAGE, title: 'Touring bikes', note: 'From $1,100', fact: '', description: 'Steel frames with low gears and room for luggage, for a week away.', linkLabel: '', link: NONE },
            { id: 'b3', icon: 'bike', image: NO_IMAGE, title: 'Gravel bikes', note: 'From $1,400', fact: '', description: 'Wide tyres and drop bars, for lanes, tracks and the canal path.', linkLabel: '', link: NONE }
          ],
          // A row's circle is a picture or a deciding fact; the prices are in the names' notes, so no row needs one.
          visual: 'pictures'
        }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'Fitted before you ride away',
          body: [para('We measure you, set the saddle and the bars, and adjust everything after your first month of riding, free.')],
          marker: 'none',
          points: [],
          image: sampleImage('morrow-workshop'),
          caption: '',
          actionLabel: '',
          actionLink: NONE,
          linkLabel: 'Visit the shop',
          link: pageLink('contact')
        }, muted)
      ]),
      kitPage({ key: 'workshop', title: 'Workshop', route: '/workshop/', description: 'Ask the workshop about a repair, the labour charge and when to collect your bike.' }, (b) => [
        intro(b, { heading: 'The workshop.', turn: 'When do you need it back?', lead: 'Tell us what needs attention. We’ll confirm a drop-off day, a collection time and the cost of any parts before we start.', actionLabel: 'Arrange a service', actionLink: BOOK }),
        connectList(b, b.place('pricing.menu', { eyebrow: '', heading: 'Workshop jobs', lead: '', items: PRICES, note: 'Prices are for labour. Parts are extra.' }), 'services', MENU_ROW, { empty: EMPTY }),
        // A request, never a booking (BRIEF): the day is the shop's to confirm, by email.
        b.place('contact.form', {
          enquiryField: 'work',
          eyebrow: '',
          heading: 'Arrange a service',
          lead: 'Request a day below. We’ll confirm by email or offer another day. For Saturday collection, agree a time before you travel.',
          directHeading: 'Or ring or write to the shop',
          direct: direct(EMAIL, PHONE),
          fields: [
            field('Your name', 'name', 'text', { required: true }),
            field('Email', 'email', 'email', { required: true }),
            field('Day', 'date', 'date', { required: true }),
            field('What would you like done?', 'work', 'text', { required: true, hint: 'Describe the job in your own words or give the service name if you know it.' }),
            field('Anything we should know?', 'message', 'textarea', { hint: 'A noise, a wobble, a gear that slips, or the parts you have in mind.' })
          ],
          submitLabel: 'Ask for the day',
          successMessage: '',
          privacyNotice: [{ type: 'p', spans: [{ text: 'We use your details to arrange the service. ' }, { text: 'How we use your details', link: pageLink('privacy') }, { text: '.' }] }]
        }, { ...muted, anchor: 'book' })
      ]),
      kitPage({ key: 'rides', title: 'Rides', route: '/rides/', description: 'Saturday rides and workshop evenings from the shop on Ferry Road.' }, (b) => [
        // Every ride time is in the two lists below and nowhere else: the weekly rides, then the dates of their own.
        intro(b, { heading: 'Rides and evenings.', turn: 'Every week, from the shop.', lead: 'A chatty pace and a café stop. No one is left behind.' }),
        b.place('content.schedule', {
          eyebrow: '',
          heading: 'Every week',
          lead: '',
          items: [
            { id: 'r1', day: 'Saturday', time: '9 am', title: 'Social ride', details: 'About 30 miles, with a café stop.', place: 'From the shop' },
            { id: 'r2', day: 'Wednesday', time: '6.30 pm', title: 'Evening loop', details: 'An hour round the lanes, lights on.', place: 'From the shop' }
          ],
          actionLabel: '',
          actionLink: NONE
        }),
        b.place('content.events', { eyebrow: '', heading: 'Coming up', lead: 'Dates of their own, and the weeks a ride changes.', showFilters: false, showImages: false, events: EVENTS }, muted),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before your first ride',
          lead: '',
          items: faqs(
            ['Do I need a special bike?', 'No. Any bike that works is fine. We’ll check it over before we set off.'],
            ['How fast do you go?', 'At the pace of the slowest rider. We wait at the top of every hill.'],
            ['Is it free?', 'Yes. Bring money for the café.']
          )
        })
      ]),
      kitPage({ key: 'contact', title: 'Visit', route: '/visit/', description: 'Where the shop is and when it is open.' }, (b) => [
        intro(b, { heading: 'Visit the shop.', turn: '27 Ferry Road, by the bridge.', lead: 'Bike parking at the door. The opening hours are below.' }),
        b.place('contact.visit', {
          eyebrow: '',
          heading: 'Opening hours',
          lead: '',
          address: '27 Ferry Road\nby the bridge',
          directionsLabel: '',
          directionsLink: NONE,
          access: 'Step-free into the shop and the workshop.',
          hoursHeading: 'The shop',
          hours: [
            { id: 'h1', day: 'Tuesday to Friday', time: '8 am to 6 pm', note: '' },
            { id: 'h2', day: 'Saturday', time: '8 am to 4 pm', note: 'Collect workshop jobs by arrangement before closing.' },
            { id: 'h3', day: 'Sunday and Monday', time: 'Closed', note: '' }
          ],
          notice: '',
          actionLabel: 'Arrange a service',
          actionLink: BOOK
        })
      ]),
      ...visitorPages({ search: 'Search for a page or a repair by name. For individual events, see Rides.', purpose: 'When you ask for a service day we use your details to arrange it and tell you when the bike is ready.', email: EMAIL })
    ],
    collections: [SERVICES]
  },
  {
    header: header('Bikes, repairs and rides. 27 Ferry Road.', 'Arrange a service', 'workshop', 'book'),
    footer: footer({ tagline: 'Ridden on Saturdays.', contact: [{ label: '27 Ferry Road', link: { type: 'page', target: '@page:contact' } }, { label: EMAIL, link: { type: 'email', target: EMAIL } }, PHONE] })
  }
);
