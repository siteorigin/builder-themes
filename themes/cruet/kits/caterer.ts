/**
 * The Gather Catering kit: an event and corporate caterer. Home opens on someone serving, the picture to the window's
 * edge, with the three sample menus as lines to follow beside it, then qualifies the event: the kinds of event compared
 * on guests, service and notice (`services.compare`, with a link to the structured collection at `/events/`, which gives
 * each kind its own page), a gallery, one sample menu in full, questions and an event brief. Past it:
 * the three menus side by side and the three ways to serve them; a gallery that opens on one long table and tells a
 * garden lunch in order; the process beside the kitchen and as a running order; the quote as a plum title page. Pages: Home `/`, Menus `/menus/`, Gallery `/gallery/`, Process
 * `/process/`, Request a quote `/quote/` (reached from the header's action and the brief, so it stays out of the
 * menus); the event types are the collection at `/events/` (its index is the "Event types" page and each type has its
 * own page), so no kit page uses that address. */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { PIECE_FIELD } from '../collections/serving-piece';
import { choices, dark, faqs, field, inSection, intro, muted } from './shared';

/** The sample menus are set as printed set menus: one centred column, no prices. */

const EVENTS = '@collection:event-types';

const FIELDS = {
  guests: { type: 'string', label: 'Usual size', default: '' },
  service: { type: 'string', label: 'How it is served', default: '' },
  notice: { type: 'string', label: 'Notice we need', default: '' },
  piece: PIECE_FIELD
};

/**
 * The four kinds of event, written once: the home page's comparison and the collection's entries both read these, so
 * the guest numbers, service and notice say the same thing in both places when the site is made. An entry's excerpt
 * is its summary alone: its numbers are its fields, which its page and the index show beside it. Each entry keeps a
 * short fixed address (its slug).
 */
export const EVENT_TYPES = [
  {
    slug: 'weddings',
    title: 'Weddings and celebrations',
    summary: 'Long tables and family-style food.',
    guests: '40 to 200 guests',
    service: 'Family-style, buffet or plated',
    notice: 'Ideally three months',
    publishedAt: '2026-10-04',
    featuredImage: 'wedding-service',
    piece: 'platter',
    body: ['We cook in our own kitchen and serve at your venue. A wedding menu is built around the season and your guests, usually a few dishes to share at each table, with something sweet to finish.', 'Tell us about the venue, the numbers and anyone who cannot eat certain foods, and we will write a menu and a quote.'].join('\n\n')
  },
  {
    slug: 'office-lunches',
    title: 'Office lunches and meetings',
    summary: 'Boxes or platters, every dish labelled.',
    guests: '15 to 150 guests',
    service: 'Drop-off or buffet',
    notice: 'Two weeks, or one for repeat orders',
    publishedAt: '2026-10-03',
    featuredImage: 'lunch-boxes',
    piece: 'box',
    body: ['For team days and board lunches we deliver boxes or platters at the time you give us, labelled for dietary needs, with napkins and serving ware.', 'Recurring orders get a standing menu you can adjust week by week.'].join('\n\n')
  },
  {
    slug: 'receptions',
    title: 'Receptions and cocktail parties',
    summary: 'Canapés passed by staff, and a table to share.',
    guests: '30 to 300 guests',
    service: 'Passed canapés and stations',
    notice: 'Six weeks',
    publishedAt: '2026-10-02',
    featuredImage: 'tray-service',
    piece: 'tray',
    body: 'Cocktail parties are planned around how long people will stand and how much they will eat. We cook the canapés fresh and pass them with staff, with a grazing table for anyone who wants to linger.'
  },
  {
    slug: 'private-dinners',
    title: 'Private dinners at home',
    summary: 'A seated meal in your own dining room.',
    guests: '8 to 24 guests',
    service: 'Plated, in courses',
    notice: 'Four weeks',
    publishedAt: '2026-10-01',
    featuredImage: 'private-dinner',
    piece: 'plate',
    body: 'For a birthday or an anniversary, a chef and a server come to your kitchen, cook the courses and clear up. We ask about your kitchen first, since we cook in it.'
  }
];

/** The first sample menu, set in full on the home page and on the menus page. */
const GARDEN_TABLE = [
  { category: 'To start', name: 'Flatbreads with whipped feta', price: '', description: 'Herbs, chilli oil and lemon.', tags: 'Vegetarian' },
  { category: 'To start', name: 'Charred courgette, mint and almonds', price: '', description: '', tags: 'Vegan' },
  { category: 'Mains', name: 'Slow-roasted lamb shoulder', price: '', description: 'Pomegranate and parsley, with its cooking juices.', tags: '' },
  { category: 'Mains', name: 'Whole roasted cauliflower', price: '', description: 'Tahini, dukkah and herbs.', tags: 'Vegan' },
  { category: 'To finish', name: 'Peach and almond tart', price: '', description: 'With cream or yoghurt.', tags: 'Vegetarian' },
  { category: 'To finish', name: 'Strawberries with mint and lemon', price: '', description: '', tags: 'Vegan' }
];

/** The four steps, the same on the home page and on Process. */
export const RUNNING_ORDER = [
  { day: 'First', time: 'You write to us', title: 'The brief', details: 'The date, the number of guests, where it is and what you have in mind. Say if anyone has allergies.', place: '' },
  { day: 'In two working days', time: 'We reply', title: 'A menu and a quote', details: 'A menu suggestion, the service, the staff and the price, with a deposit policy you can read first.', place: '' },
  { day: 'Before the event', time: 'We talk', title: 'Numbers, timings, tastes', details: 'We confirm the numbers, dietary needs and timings, and offer a tasting for larger events.', place: '' },
  { day: 'On the day', time: 'We cook and serve', title: 'Set up, serve, clear', details: 'The team arrives early, serves on time and leaves the room as we found it.', place: '' }
];

/** The other two samples, on the menus page beside the first. */
const WORKING_LUNCH = [
  { name: 'Roast chicken, grain salad and herbs', price: '', description: 'Lemon and olive oil.', tags: '' },
  { name: 'Chickpea, spinach and lemon salad', price: '', description: 'Toasted seeds and a tahini dressing.', tags: 'Vegan' },
  { name: 'Roasted seasonal vegetables', price: '', description: 'Served warm or cold.', tags: 'Vegan' },
  { name: 'Green beans, mustard and shallots', price: '', description: '', tags: 'Vegan' },
  { name: 'Rosemary focaccia', price: '', description: 'Olive oil and sea salt.', tags: 'Vegan' },
  { name: 'Seasonal fruit and a small sweet', price: '', description: '', tags: '' }
];
const RECEPTION = [
  { name: 'Wild mushroom and thyme tartlets', price: '', description: '', tags: 'Vegetarian' },
  { name: 'Smoked fish on rye with pickled cucumber', price: '', description: '', tags: '' },
  { name: 'Goat’s cheese crostini with honey', price: '', description: '', tags: 'Vegetarian' },
  { name: 'Cucumber cups with herbed yoghurt', price: '', description: '', tags: 'Vegetarian' },
  { name: 'Cheese board with seasonal preserves', price: '', description: 'To share.', tags: 'Vegetarian' },
  { name: 'Small tarts and macarons', price: '', description: '', tags: '' }
];

export const CATERER_KIT: SiteKit = siteKit(
  {
    id: 'gather-catering',
    name: 'Gather Catering',
    description: 'For an event or corporate caterer: opens on who it caters for and a quote request, then the kinds of event compared by guests, service and notice, a gallery, a sample menu, the service area and questions. Includes a page for each event type, three sample set menus side by side, service formats in pictures, the process as a running order and a quote brief form.',
    siteTypes: ['hospitality', 'business'],
    tags: ['catering', 'caterer', 'event catering', 'wedding catering', 'corporate catering', 'office lunches', 'private dinners', 'quote'],
    siteDescription: '{siteName} caters weddings, office lunches and celebrations. See the event types and sample menus, then tell us about your day.',
    variation: 'garden-party',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: catering for weddings, office lunches and celebrations.' }, (b) => [
        // 1. The whole table, seen from above: dishes come in from every edge, and who we cook for, the way to ask and the
        //    three sample menus stand on the bare cloth in the middle.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Catering for weddings and working lunches',
          dishName: '',
          dishPrice: '',
          lead: 'From 8 guests to 300, cooked in our Harbour Quarter kitchen and served where you are.',
          primaryLabel: 'Request a quote',
          primaryLink: pageLink('quote'),
          secondaryLabel: '',
          secondaryLink: { type: 'none', target: '' },
          note: 'Three menus to start from',
          links: [
            { label: 'A summer garden table', link: pageLink('menus') },
            { label: 'A working lunch', link: pageLink('menus') },
            { label: 'A standing reception', link: pageLink('menus') }
          ],
          facts: [],
          image: sampleImage('feast-table', 'A table laid from edge to edge with roast vegetables, sliced lamb, peas, tomatoes and a plum tart, seen from above, two guests reaching in')
        }, { variant: { tone: 'inverse', layout: 'banquet' } }),
        // 2. Event types, compared: guests, service and notice in aligned columns, each name linking to its own page.
        b.place('services.compare', {
          eyebrow: 'Events we cater',
          heading: 'Four kinds of event',
          lead: '',
          nameLabel: 'Event',
          labelOne: 'Guests',
          labelTwo: 'Service',
          labelThree: 'Notice',
          // Kit content cannot name an entry's page (entries get their IDs when the site is made), so the comparison links
          // to the collection's index under its rows, and an owner can link each name to its own page.
          items: EVENT_TYPES.map((e) => ({ title: e.title, summary: e.summary, one: e.guests, two: e.service, three: e.notice })),
          note: 'The numbers are a guide. If yours sits outside them, ask: we will tell you plainly whether we can do it.',
          linkLabel: 'Browse event details',
          link: collectionLink('event-types'),
          actionLabel: 'Request a quote',
          actionLink: pageLink('quote')
        }, { anchor: 'events' }),
        // 3. Gallery: the food between the table of events and the sample menu.
        b.place('media.gallery', {
          eyebrow: 'How it goes out',
          heading: 'Passed, boxed or laid out',
          lead: 'Examples of three of the ways we serve, with what each might hold.',
          images: [
            { image: sampleImage('canapes', 'A slate tray of small tartlets and skewers being passed at an event'), caption: 'Passed: tartlets and skewers at a reception', action: 'image' },
            { image: sampleImage('lunch-boxes', 'Kraft boxes of grain salad, chicken and fruit on a meeting-room table'), caption: 'Boxed: grain salad, chicken and fruit for a team meeting', action: 'image' },
            { image: sampleImage('buffet', 'A buffet of roasted vegetables and grain salads'), caption: 'Laid out: roasted vegetables and grain salads to help yourself', action: 'image' }
          ]
        }, { variant: { tone: 'muted', layout: 'lead' } }),
        // 4. A sample menu, set in full, with the way to the other two.
        b.place('pricing.menu', {
          eyebrow: 'A sample menu',
          heading: 'A summer garden table',
          lead: 'Served family-style to the table. Priced per guest; your quote has the number.',
          showNav: false,
          items: GARDEN_TABLE,
          note: 'Every menu is rewritten around your season, numbers and guests.',
          linkLabel: 'Read all three sample menus',
          link: pageLink('menus')
        }, { variant: { layout: 'spread', tone: 'inverse' } }),
        // 5. Questions, the service area among them.
        b.place('faq.list', {
          eyebrow: 'Good to know',
          heading: 'Questions before you ask',
          lead: 'If yours is not here, put it in the brief and we will answer it with the quote.',
          items: faqs(
            ['How far ahead should I ask?', 'Ideally three months for a wedding, six weeks for a reception, four weeks for a dinner at home and two weeks for an office lunch, or one for a repeat order. Shorter notice is sometimes possible, so ask.'],
            ['How do you handle allergies and dietary needs?', 'Tell us in the brief. We plan the menu around them and label each dish at the table. We cannot promise a kitchen free of any allergen, and we will say so.'],
            ['Do you provide staff, plates and glasses?', 'Yes. Service formats range from drop-off to plated service with staff, and we can bring crockery, glassware and linen for a fee.'],
            ['Where do you cater?', 'Up to 60 miles from our Harbour Quarter kitchen, with a delivery fee beyond 25 miles: your venue, a hired hall, an office or a garden. We need access to power and water, or we bring our own.'],
            ['Do you cater for small groups?', 'Yes: private dinners start at eight guests and office lunches at fifteen. For fewer, ask about a boxed lunch order.'],
            ['Can I taste the menu first?', 'For larger events we offer a tasting after a quote is agreed. Ask when you send the brief.'],
            ['What is the deposit and cancellation policy?', 'It is written in every quote before you agree to anything, so you can read it with the prices.']
          )
        }, muted),
        // 6. The event brief.
        b.place('cta.banner', { eyebrow: 'Tell us about your day', heading: 'Send the event brief', lead: 'Date, guest numbers and where. We reply with questions and a first quote within two working days.', primaryLabel: 'Request a quote', primaryLink: pageLink('quote'), secondaryLabel: '' }, { variant: { layout: 'ruled' } })
      ]),
      kitPage({ key: 'menus', title: 'Menus', route: '/menus/', description: 'Sample menus and service formats from {siteName}.' }, (b) => [
        intro(b, {
          lead: 'Three samples to start from. Each is rewritten around your date, numbers and guests, and priced per guest in your quote.',
          image: sampleImage('garden-platters', 'Hands passing a platter of roasted vegetables across a garden table with bread, salad and a plum tart')
        }, { layout: 'split' }),
        // The three samples side by side on one sheet, so an event is matched to a menu at a glance.
        b.place('pricing.menu', {
          eyebrow: '',
          heading: '',
          lead: '',
          showNav: true,
          items: [
            ...GARDEN_TABLE.map((dish) => ({ ...dish, category: 'A summer garden table' })),
            ...WORKING_LUNCH.map((dish) => ({ ...dish, category: 'A working lunch' })),
            ...RECEPTION.map((dish) => ({ ...dish, category: 'A standing reception' }))
          ],
          note: 'These are samples. Menus change with the season and with your guests, and we label every dish at the table.'
        }, { variant: { layout: 'suite', tone: 'muted' } }),
        // The formats as they look on the day, a picture to each; the price basis is said once, in the lead.
        b.place('features.grid', {
          eyebrow: '',
          heading: 'Dropped off, shared or plated',
          lead: 'Most menus can be served in any of these three ways, priced per guest in your quote, and you can mix them.',
          showIcons: false,
          items: [
            { image: { assetId: null, alt: '' }, title: 'Drop-off', description: 'Trays or boxes, ready to serve, set out on your tables at an agreed time. We collect the next day, or everything is compostable.', linkLabel: '', link: { type: 'none', target: '' } },
            { image: { assetId: null, alt: '' }, title: 'Buffet or family-style', description: 'Our team sets up platters and chafing dishes, serves your guests and clears down at the end.', linkLabel: '', link: { type: 'none', target: '' } },
            { image: { assetId: null, alt: '' }, title: 'Plated service', description: 'A seated meal in courses, with front-of-house staff. Crockery, glassware and linen are available.', linkLabel: '', link: { type: 'none', target: '' } }
          ]
        }),
        b.place('cta.banner', { eyebrow: '', heading: 'Found a menu and a format?', lead: 'Tell us the date and the numbers, and which you liked.', primaryLabel: 'Request a quote', primaryLink: pageLink('quote'), secondaryLabel: '' }, { variant: { layout: 'ruled' } })
      ]),
      kitPage({ key: 'gallery', title: 'Gallery', route: '/gallery/', description: 'Examples of the food {siteName} serves, at celebrations and at work.' }, (b) => [
        // No band: one whole table across the window, then a garden lunch told in the order it happens. The story's words stand by themselves if its pictures go.
        intro(b, {
          heading: 'One long table, from linen to last plate',
          lead: 'What a garden meal looks like when we cook, carry and clear it.',
          image: sampleImage('evening-table', 'A long table with candles and plum-coloured leaves laid under garden trees at dusk')
        }, { tone: 'page', layout: 'picture' }),
        b.place('features.alternating', {
          eyebrow: '',
          heading: 'A garden lunch, in the order it happens',
          lead: '',
          items: [
            { eyebrow: 'Before anyone sits down', title: 'The table is laid', text: 'Linen, glasses and bread go out first, with flowers down the middle and the shade where people will want it.', image: sampleImage('garden-table', 'A long table laid under trees with bread, vegetables and wildflowers'), side: 'end', linkLabel: '', link: { type: 'none', target: '' } },
            { eyebrow: 'Once everyone has a glass', title: 'Platters are passed along', text: 'A roast, a big green salad and bread, put down in the middle so that people help each other.', image: sampleImage('wedding-service', 'A server setting down a platter of sliced roast meat beside a bowl of salad and white flowers'), side: 'start', linkLabel: '', link: { type: 'none', target: '' } },
            { eyebrow: 'When the plates are cleared', title: 'Something sweet, standing up', text: 'Small cakes, tarts and macarons on a table of their own, so the afternoon can carry on around it.', image: sampleImage('dessert-table', 'A tiered stand of small cakes, tarts and macarons'), side: 'end', linkLabel: '', link: { type: 'none', target: '' } }
          ]
        }),
        b.place('cta.banner', { eyebrow: '', heading: 'Planning an event?', lead: 'Tell us the date and the numbers.', primaryLabel: 'Request a quote', primaryLink: pageLink('quote'), secondaryLabel: '' }, { variant: { layout: 'ruled' } })
      ]),
      kitPage({ key: 'process', title: 'Process', route: '/process/', description: 'How {siteName} takes an event from the first message to the clear-down.' }, (b) => [
        // One plate across the join of two photographs, finished in the kitchen and laid in the garden; then the job told in four sentences.
        intro(b, {
          eyebrow: '',
          heading: 'One plate, two places',
          lead: 'We prepare in our Harbour Quarter kitchen and finish the food where you are. Whoever answers your first message writes the menu, and is there to see it served.',
          image: sampleImage('one-plate', 'One plate seen in two places: its left half being finished with herbs in the kitchen, its right half laid with a napkin on a garden table')
        }, { tone: 'page', layout: 'picture' }),
        b.place('content.schedule', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { day: 'First', time: '', title: 'you write to us', details: 'with the date, the number of guests, where it is and what you have in mind. Say if anyone has allergies.', place: '' },
            { day: 'In two working days', time: '', title: 'we reply', details: 'with a menu, the service, the staff and the price, and a deposit policy you can read first.', place: '' },
            { day: 'Before the event', time: '', title: 'we talk', details: 'to confirm the numbers, dietary needs and timings, and offer a tasting for larger events.', place: '' },
            { day: 'On the day', time: '', title: 'we come early,', details: 'dress the table and walk it with you before anyone sits down. We serve on time, and leave the room as we found it.', place: '' }
          ],
          emptyText: '',
          actionLabel: 'Request a quote',
          actionLink: pageLink('quote')
        }, { variant: { layout: 'story' } }),
        b.place('faq.list', { eyebrow: '', heading: 'Questions about the process', lead: 'Anything else, ask in the brief or email us: the same person answers.', items: faqs(['What do you need from me first?', 'The date, a guest number, the place and the kind of event. The more we know, the closer the first quote.'], ['When do I pay?', 'A deposit confirms the date, and the rest is due before the event. The details are in your quote.'], ['Can I change the numbers?', 'Yes, up to a deadline that is written in your quote.']) })
      ]),
      kitPage({ key: 'quote', title: 'Request a quote', route: '/quote/', description: 'Tell {siteName} about your event.', inMenu: false }, (b) => [
        // An invitation card: the title between its rules, and the other way to ask under it, for anyone who would rather talk than fill in a form.
        intro(b, {
          lead: 'Start with the event, then how to reach you. This is an enquiry; nothing is booked until we have agreed it with you.',
          facts: [
            { label: 'Phone', text: '+1 555 0163', link: { type: 'tel', target: '+15550163' } },
            { label: 'Email', text: 'events@example.com', link: { type: 'email', target: 'events@example.com' } },
            { label: 'A reply', text: 'Within two working days', link: { type: 'none', target: '' } }
          ]
        }, { tone: 'brand', layout: 'centered' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'The event brief',
          lead: 'We reply within two working days with questions and a first quote.',
          fields: [
            field('Kind of event', 'event-type', 'select', { required: true, options: choices(...EVENT_TYPES.map((e) => e.title), 'Something else'), placeholder: 'Choose an event', group: 'The event' }),
            field('Date', 'date', 'date', { required: true, minDate: 'today' }),
            field('Approximate number of guests', 'guests', 'number', { required: true, minNumber: '1' }),
            field('Where is it?', 'location', 'text', { required: true, placeholder: 'A venue name or a town' }),
            field('How would you like it served?', 'service', 'select', { options: choices('Drop-off', 'Buffet or family-style', 'Passed canapés and stations', 'Plated service', 'Not sure yet'), placeholder: 'Choose a service' }),
            field('A menu you liked', 'menu', 'select', { options: choices('A summer garden table', 'A working lunch', 'A standing reception', 'Something else'), placeholder: 'Choose a menu' }),
            field('Your name', 'name', 'text', { required: true, group: 'About you' }),
            field('Email', 'email', 'email', { required: true }),
            field('Phone', 'phone', 'tel'),
            field('What you have in mind, and any dietary needs or allergies', 'message', 'textarea', { group: 'Anything else' })
          ],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send the brief'
        }, { variant: { layout: 'brief' } })
      ])
    ],
    collections: [
      {
        key: 'event-types',
        settings: {
          name: 'Event types',
          singularName: 'Event type',
          route: '/events/',
          kind: 'structured',
          hasBody: true,
          pages: { detail: true, archive: true },
          fields: FIELDS,
          archivePreset: { layout: 'image-left' }
        },
        entryLayout: 'event-type',
        archiveLayout: 'event-types',
        inMenu: true,
        entries: EVENT_TYPES.map((e) => ({
          title: e.title,
          slug: e.slug,
          publishedAt: e.publishedAt,
          draft: false,
          excerpt: e.summary,
          featuredImage: sampleRef(e.featuredImage),
          values: { guests: e.guests, service: e.service, notice: e.notice, piece: e.piece },
          body: e.body
        }))
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Request a quote', ctaLink: pageLink('quote'), ctaStyle: 'secondary' })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Catering for weddings, offices and celebrations.',
        contactHeading: 'Get in touch',
        contact: [
          { label: 'events@example.com', link: { type: 'email', target: 'events@example.com' } },
          { label: '+1 555 0163', link: { type: 'tel', target: '+15550163' } },
          { label: 'The Foundry kitchen, Harbour Quarter', link: { type: 'none', target: '' } }
        ],
        copyright: '© {year} {siteName}.'
      }, { variant: { tone: 'light', layout: 'letter' } })
    ]
  }
);
