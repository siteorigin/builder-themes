/**
 * The Gather Catering kit: an event and corporate caterer. Home opens on a split masthead (who it caters for, how many
 * and how far, and the quote) over a wide picture of an event table, then qualifies the event: the kinds of event
 * compared on guests, service and notice (`services.compare`, with a link to the structured collection at `/events/`,
 * which gives each kind its own page), a sample menu set in full with the way to the other two, a gallery, the process, the
 * service area, questions and an event brief. Pages: Home `/`, Menus `/menus/`, Gallery `/gallery/`, Process
 * `/process/`, Request a quote `/quote/` (reached from the header's action and the brief, so it stays out of the
 * menus); the event types are the collection at `/events/` (its index is the "Event types" page and each type has its
 * own page), so no kit page uses that address. */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { choices, dark, faqs, field, inSection, intro, muted } from './shared';

/** The sample menus are set as printed set menus: one centred column, no prices. */
const setMenu = { variant: { layout: 'set' } };
const setMenuMuted = { variant: { layout: 'set', tone: 'muted' } };

const EVENTS = '@collection:event-types';

const FIELDS = {
  guests: { type: 'string', label: 'Usual size', default: '' },
  service: { type: 'string', label: 'How it is served', default: '' },
  notice: { type: 'string', label: 'Notice we need', default: '' }
};

/**
 * The four kinds of event, written once: the home page's comparison and the collection's entries both read these, so
 * the guest numbers, service and notice say the same thing in both places when the site is made. An entry's excerpt
 * is its summary alone: its numbers are its fields, which its page and the index show beside it. Each entry keeps a
 * short fixed address (its slug).
 */
const EVENT_TYPES = [
  {
    slug: 'weddings',
    title: 'Weddings and celebrations',
    summary: 'Long tables and family-style food.',
    guests: '40 to 200 guests',
    service: 'Family-style, buffet or plated',
    notice: 'Ideally three months',
    publishedAt: '2026-10-04',
    featuredImage: 'dessert-table',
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
    featuredImage: 'canapes',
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
    featuredImage: 'prep-kitchen',
    body: 'For a birthday or an anniversary, a chef and a server come to your kitchen, cook the courses and clear up. We ask about your kitchen first, since we cook in it.'
  }
];

/** The first sample menu, set in full on the home page and on the menus page. */
const GARDEN_TABLE = [
  { category: 'To start', name: 'Flatbreads with whipped feta', price: '', description: 'Herbs, chilli oil and lemon.', tags: 'Vegetarian' },
  { category: 'To start', name: 'Charred courgette, mint and almonds', price: '', description: '', tags: 'Vegan' },
  { category: 'Mains', name: 'Slow-roasted lamb shoulder', price: '', description: 'Pomegranate and parsley, with its cooking juices.', tags: '' },
  { category: 'Mains', name: 'Whole roasted cauliflower', price: '', description: 'Tahini, dukkah and herbs.', tags: 'Vegan' },
  { category: 'Mains', name: 'Grain salad with roasted vegetables', price: '', description: '', tags: 'Vegan' },
  { category: 'To finish', name: 'Peach and almond tart', price: '', description: 'With cream or yoghurt.', tags: '' }
];

export const CATERER_KIT: SiteKit = siteKit(
  {
    id: 'gather-catering',
    name: 'Gather Catering',
    description: 'For an event or corporate caterer: opens on who it caters for and a quote request, then the kinds of event compared by guests, service and notice, a sample menu, a gallery, the process, service area and questions. Includes a page for each event type, three sample set menus, service formats and a quote brief form.',
    siteTypes: ['hospitality', 'business'],
    tags: ['catering', 'caterer', 'event catering', 'wedding catering', 'corporate catering', 'office lunches', 'private dinners', 'quote'],
    siteDescription: '{siteName} caters weddings, office lunches and celebrations. See the event types and sample menus, then tell us about your day.',
    variation: 'garden-party',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: catering for weddings, office lunches and celebrations.' }, (b) => [
        // 1. The brief, then the event table: who we cater for, how many and how far, before any picture.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'Long tables, good food and no fuss on the day',
          lead: 'Weddings, office lunches and celebrations, cooked fresh in our Harbour Quarter kitchen and served by a team that stays out of your way.',
          primaryLabel: 'Request a quote',
          primaryLink: pageLink('quote'),
          secondaryLabel: 'Compare the events',
          secondaryLink: { ...pageLink('home'), anchor: 'events' },
          facts: [
            { label: 'Guests', text: '8 to 300', link: { type: 'none', target: '' } },
            { label: 'We travel', text: 'Up to 60 miles', link: { type: 'none', target: '' } },
            { label: 'Quotes', text: 'In two working days', link: { type: 'none', target: '' } }
          ],
          image: sampleImage('garden-platters', 'Hands passing a platter of roasted vegetables across a garden table with bread, salad and a plum tart'),
          frameTitle: '',
          caption: ''
        }, { variant: { layout: 'picture-first', frame: 'plain' }, overrides: { intro: { base: { 'var:headingShare': 8 } } } }),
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
          lead: 'Examples of the three ways we serve, with what each might hold.',
          images: [
            { image: sampleImage('canapes', 'A slate tray of small tartlets and skewers being passed at an event'), caption: 'Passed: tartlets and skewers at a reception', action: 'image' },
            { image: sampleImage('lunch-boxes', 'Kraft boxes of grain salad, chicken and fruit on a meeting-room table'), caption: 'Boxed: grain salad, chicken and fruit for a team meeting', action: 'image' },
            { image: sampleImage('dessert-table', 'A tiered stand of small cakes, tarts and macarons with flowers'), caption: 'Laid out: small cakes, tarts and macarons for a celebration', action: 'image' }
          ]
        }, muted),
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
        }, { variant: { layout: 'set' } }),
        // 5. Process.
        b.place('content.steps', { eyebrow: 'How it works', heading: 'From first message to the last plate', lead: 'Four steps, with the same person from the first call to the clear-down.', actionLabel: 'See the whole process', actionLink: pageLink('process') }, muted),
        // 6. Service area.
        inSection(b, b.place('block.facts', { headingLevel: 'h2', heading: 'Where we cater', items: [{ label: 'Based in', value: 'The Foundry kitchen, Harbour Quarter' }, { label: 'We travel', value: 'Up to 60 miles from the kitchen, with a delivery fee beyond 25 miles' }, { label: 'Venues', value: 'Your venue, a hired hall, an office or a garden: we need access to power and water, or we bring our own' }] })),
        // 7. Questions.
        b.place('faq.list', {
          eyebrow: 'Good to know',
          heading: 'Questions before you ask',
          lead: 'If yours is not here, put it in the brief and we will answer it with the quote.',
          items: faqs(
            ['How far ahead should I ask?', 'Ideally three months for a wedding, six weeks for a reception, four weeks for a dinner at home and two weeks for an office lunch, or one for a repeat order. Shorter notice is sometimes possible, so ask.'],
            ['How do you handle allergies and dietary needs?', 'Tell us in the brief. We plan the menu around them and label each dish at the table. We cannot promise a kitchen free of any allergen, and we will say so.'],
            ['Do you provide staff, plates and glasses?', 'Yes. Service formats range from drop-off to plated service with staff, and we can bring crockery, glassware and linen for a fee.'],
            ['Do you cater for small groups?', 'Yes: private dinners start at eight guests and office lunches at fifteen. For fewer, ask about a boxed lunch order.'],
            ['Can I taste the menu first?', 'For larger events we offer a tasting after a quote is agreed. Ask when you send the brief.'],
            ['What is the deposit and cancellation policy?', 'It is written in every quote before you agree to anything, so you can read it with the prices.']
          )
        }, muted),
        // 8. The event brief.
        b.place('cta.banner', { eyebrow: 'Tell us about your day', heading: 'Send the event brief', lead: 'Date, guest numbers and where. We reply with questions and a first quote within two working days.', primaryLabel: 'Request a quote', primaryLink: pageLink('quote'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'menus', title: 'Menus', route: '/menus/', description: 'Sample menus and service formats from {siteName}.' }, (b) => [
        intro(b, {
          lead: 'Three ways to put a meal together. Each one is rewritten around your date, numbers and guests.',
          links: [
            { label: 'A summer garden table', link: { ...pageLink('menus'), anchor: 'garden-table' } },
            { label: 'A working lunch', link: { ...pageLink('menus'), anchor: 'working-lunch' } },
            { label: 'A reception', link: { ...pageLink('menus'), anchor: 'reception' } }
          ]
        }),
        b.place('pricing.menu', {
          eyebrow: 'Sample menu one',
          heading: 'A summer garden table',
          lead: 'Served family-style to the table. Priced per guest; your quote has the number.',
          showNav: false,
          items: GARDEN_TABLE,
          note: 'This is a sample. Menus change with the season and with your guests; we label every dish at the table.'
        }, { ...setMenu, anchor: 'garden-table' }),
        b.place('pricing.menu', {
          eyebrow: 'Sample menu two',
          heading: 'A working lunch',
          lead: 'Boxed or on platters, delivered ready to eat.',
          showNav: false,
          items: [
            { category: 'Mains', name: 'Roast chicken, grain salad and herbs', price: '', description: '', tags: '' },
            { category: 'Mains', name: 'Chickpea, spinach and lemon salad', price: '', description: 'Toasted seeds and a tahini dressing.', tags: 'Vegan' },
            { category: 'Sides', name: 'Roasted seasonal vegetables', price: '', description: '', tags: 'Vegan' },
            { category: 'To finish', name: 'Seasonal fruit and a small sweet', price: '', description: '', tags: '' }
          ],
          note: 'A sample. Ask for your office’s own dietary needs to be written into the quote.'
        }, { ...setMenuMuted, anchor: 'working-lunch' }),
        b.place('pricing.menu', {
          eyebrow: 'Sample menu three',
          heading: 'A reception to stand and eat',
          lead: 'Passed by staff, eaten by hand, for an hour or two of mingling.',
          showNav: false,
          items: [
            { category: 'Passed canapés', name: 'Wild mushroom and thyme tartlets', price: '', description: '', tags: 'Vegetarian' },
            { category: 'Passed canapés', name: 'Smoked fish on rye with pickled cucumber', price: '', description: '', tags: '' },
            { category: 'Passed canapés', name: 'Goat’s cheese crostini with honey', price: '', description: '', tags: 'Vegetarian' },
            { category: 'To share', name: 'Cheese board with seasonal preserves', price: '', description: '', tags: 'Vegetarian' },
            { category: 'To finish', name: 'Small tarts and macarons', price: '', description: '', tags: '' }
          ],
          note: 'A sample reception menu. Quantities are planned from your guest numbers and the length of the party.'
        }, { ...setMenu, anchor: 'reception' }),
        b.place('pricing.plans', {
          eyebrow: 'Service formats',
          heading: 'How it is served',
          // Each format's large line says how the food arrives (the price slot): all three are priced per guest in the
          // quote, so the price is said once, quietly, and the page's one way to ask is the banner under them.
          lead: 'Three ways to run the day. The quote prices whichever you choose, per guest, and you can mix them.',
          plans: [
            { name: 'Drop-off', pricePrefix: '', price: 'Delivered', period: '', priceNote: 'Priced per guest', description: 'Food arrives ready to serve, in trays or boxes, with serving spoons and napkins.', badge: '', features: [{ type: 'check', items: [[{ text: 'Delivered at an agreed time' }], [{ text: 'Set out on your tables' }], [{ text: 'Collected the next day, or compostable' }]] }], actionLabel: '' },
            { name: 'Buffet or family-style', pricePrefix: '', price: 'Served', period: '', priceNote: 'Priced per guest', description: 'Our team sets up, serves and clears, with chafing dishes and platters.', badge: '', features: [{ type: 'check', items: [[{ text: 'A team to set up and serve' }], [{ text: 'Platters, chafing dishes and serving ware' }], [{ text: 'Clear-down at the end' }]] }], actionLabel: '' },
            { name: 'Plated service', pricePrefix: '', price: 'Plated', period: '', priceNote: 'Priced per guest', description: 'A seated meal in courses, served to the table with front-of-house staff.', badge: '', features: [{ type: 'check', items: [[{ text: 'Courses served to each guest' }], [{ text: 'Front-of-house staff' }], [{ text: 'Crockery, glassware and linen available' }]] }], actionLabel: '' }
          ]
        }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'Found a menu and a format?', lead: 'Tell us the date and the numbers, and which you liked.', primaryLabel: 'Request a quote', primaryLink: pageLink('quote'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'gallery', title: 'Gallery', route: '/gallery/', description: 'Examples of the food {siteName} serves, at celebrations and at work.' }, (b) => [
        intro(b, { lead: 'Examples of two kinds of table, and what each might hold.' }),
        b.place('media.gallery', {
          eyebrow: 'Celebrations',
          heading: 'Weddings and long tables',
          lead: 'Family-style food at the table and canapés on the lawn.',
          images: [
            { image: sampleImage('garden-table', 'A long banquet table laid under trees'), caption: 'A garden table, family-style', action: 'image' },
            { image: sampleImage('canapes', 'A slate tray of small tartlets and skewers'), caption: 'Passed tartlets and skewers', action: 'image' },
            { image: sampleImage('dessert-table', 'A tiered stand of small cakes, tarts and macarons'), caption: 'Small cakes, tarts and macarons', action: 'image' }
          ]
        }),
        b.place('media.gallery', {
          eyebrow: 'Corporate',
          heading: 'Offices and meetings',
          lead: 'Lunches that arrive on time and look like someone cared.',
          images: [
            { image: sampleImage('lunch-boxes', 'Kraft boxes of grain salad, chicken and fruit'), caption: 'Boxed lunches for a team day', action: 'image' },
            { image: sampleImage('buffet', 'A buffet of roasted vegetables and grain salads'), caption: 'A buffet for a conference lunch', action: 'image' },
            { image: sampleImage('prep-kitchen', 'Starters being plated on a stainless steel counter'), caption: 'Plated starters, finished in our kitchen', action: 'image' }
          ]
        }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'Planning an event?', lead: 'Tell us the date and the numbers.', primaryLabel: 'Request a quote', primaryLink: pageLink('quote'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'process', title: 'Process', route: '/process/', description: 'How {siteName} takes an event from the first message to the clear-down.' }, (b) => [
        intro(b, { lead: 'Four steps, with the same person at each one.' }),
        b.place('content.steps', {
          eyebrow: 'From first message to the last plate',
          heading: 'Four steps',
          lead: 'You hear from a real person within two working days.',
          steps: [
            { title: 'Tell us about the day', description: 'Send the brief: the date, the number of guests, where it is and what you have in mind. Say if anyone has allergies.' },
            { title: 'We reply with a menu and a quote', description: 'A written quote with a menu suggestion, the service, the staff and the price, and a deposit policy you can read first.' },
            { title: 'We plan it with you', description: 'We confirm the numbers, dietary needs and timings, and walk through the venue if it helps.' },
            { title: 'We cook, serve and clear', description: 'The team arrives early, serves on time and leaves the room as we found it.' }
          ],
          actionLabel: 'Request a quote',
          actionLink: pageLink('quote')
        }),
        b.place('faq.list', { eyebrow: '', heading: 'Questions about the process', lead: 'Anything else, ask in the brief or email us: the same person answers.', items: faqs(['What do you need from me first?', 'The date, a guest number, the place and the kind of event. The more we know, the closer the first quote.'], ['When do I pay?', 'A deposit confirms the date, and the rest is due before the event. The details are in your quote.'], ['Can I change the numbers?', 'Yes, up to a deadline that is written in your quote.']) }, muted)
      ]),
      kitPage({ key: 'quote', title: 'Request a quote', route: '/quote/', description: 'Tell {siteName} about your event.', inMenu: false }, (b) => [
        intro(b, { lead: 'Start with the event, then how to reach you. This is an enquiry; nothing is booked until we have agreed it with you.' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Your event',
          lead: 'We reply within two working days with questions and a first quote.',
          fields: [
            field('Kind of event', 'event-type', 'select', { required: true, options: choices(...EVENT_TYPES.map((e) => e.title), 'Something else'), group: 'The event' }),
            field('Date', 'date', 'date', { required: true }),
            field('Approximate number of guests', 'guests', 'number', { required: true, minNumber: '1' }),
            field('Where is it?', 'location', 'text', { required: true, placeholder: 'A venue name or a town' }),
            field('How would you like it served?', 'service', 'select', { options: choices('Drop-off', 'Buffet or family-style', 'Passed canapés and stations', 'Plated service', 'Not sure yet') }),
            field('Your name', 'name', 'text', { required: true, group: 'About you' }),
            field('Email', 'email', 'email', { required: true }),
            field('Phone', 'phone', 'tel'),
            field('Dietary needs or allergies (optional)', 'dietary', 'textarea', { group: 'Anything else' })
          ],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send the brief'
        }),
        // A way to ask that does not depend on the form.
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Rather talk it through?',
          lead: 'Call or email with the date and the numbers; we answer within two working days.',
          items: [
            { icon: 'phone', label: 'Phone', value: '+1 555 0163', link: { type: 'tel', target: '+15550163' } },
            { icon: 'mail', label: 'Email', value: 'events@example.com', link: { type: 'email', target: 'events@example.com' } }
          ],
          actionLabel: ''
        }, muted)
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
          // A ruled list, each type's picture beside its name, summary and facts.
          archivePreset: { layout: 'image-left' }
        },
        entryLayout: 'event-type',
        inMenu: true,
        entries: EVENT_TYPES.map((e) => ({
          title: e.title,
          slug: e.slug,
          publishedAt: e.publishedAt,
          draft: false,
          excerpt: e.summary,
          featuredImage: sampleRef(e.featuredImage),
          values: { guests: e.guests, service: e.service, notice: e.notice },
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
      })
    ]
  }
);
