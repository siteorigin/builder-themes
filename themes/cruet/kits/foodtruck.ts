/**
 * The Rolling Ember kit: a food truck. Home opens on the week itself (the schedule's masthead layout: every usual
 * stop, its time and its street in the first screen), then the flatbreads, the private-event offer and the grill. Past
 * it, the pages are posters: the week again as a street poster with directions, the menu, the truck across the page,
 * the grill on near-black, and a red contact page over the counter. The stops are a plain-text schedule the owner edits;
 * with none, the schedule says so (the schedule section's own empty state) instead of showing a stale list. The
 * Builder's date filters run when the site is built, so a stop's passing is reflected at the next publish: the
 * owner's routine is to edit the stops, then rebuild. Nothing on the site claims the truck is open now or where it is
 * right now. Pages: Home `/`, Menu `/menu/`, Find us `/find-us/`, Event catering `/event-catering/`, About `/about/`,
 * Contact `/contact/`.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { choices, dark, faqs, field, inSection, intro, muted } from './shared';

/** Saturday's last orders, earlier than the usual 15 minutes before closing: said on Home, on Find us and in its facts. */
const SATURDAY_LAST_ORDERS = '2:30 pm';

/** The five stops of a usual week: days, not dates, so the schedule never shows a day that has passed. */
export const TRUCK_STOPS = [
  { day: 'Tuesday', time: '11:30 am to 2 pm', title: 'Dockside lunch', details: 'Lunch for the offices around the harbour.', place: 'Harbour Street, east gate' },
  { day: 'Wednesday', time: '11:30 am to 2 pm', title: 'Market lunch', details: 'Beside the market stalls.', place: 'Hall Square' },
  { day: 'Thursday', time: '5 pm to 9 pm', title: 'Pier Market, evening', details: 'Beside the fountain, under the lights.', place: 'Quay Street car park' },
  { day: 'Friday', time: '5 pm to 9:30 pm', title: 'Brewery yard', details: 'Behind the taproom, with tables outside.', place: 'Mill Lane' },
  { day: 'Saturday', time: '11 am to 3 pm', title: 'Saturday market', details: `Beside the flower stalls. Last orders at ${SATURDAY_LAST_ORDERS}.`, place: 'Old Market, north end' },
  // The days off, written out, so nobody wonders whether Sunday's stop is missing.
  { day: 'Sun and Mon', time: '', title: 'Closed', details: '', place: '' }
];
/** The week on Home: the same stops, with only the detail that changes a plan (Saturday's earlier last orders). */
const HOME_STOPS = TRUCK_STOPS.map((stop) => ({ ...stop, details: stop.day === 'Saturday' ? `Last orders at ${SATURDAY_LAST_ORDERS}.` : '' }));

const MENU = [
  { category: 'Wraps', name: 'Charred chicken flatbread', price: '$12', description: 'Pickled onion, herbs and garlic yoghurt.', tags: '' },
  { category: 'Wraps', name: 'Halloumi and roast pepper flatbread', price: '$11', description: 'Harissa and mint.', tags: 'Vegetarian' },
  { category: 'Wraps', name: 'Slow pork flatbread', price: '$13', description: 'Slaw, hot sauce and pickles.', tags: 'Spicy' },
  { category: 'Wraps', name: 'Falafel flatbread', price: '$10', description: 'Tahini, pickles and salad.', tags: 'Vegan' },
  { category: 'Sides', name: 'Crisp potatoes with rosemary', price: '$5', description: '', tags: 'Vegan' },
  { category: 'Sides', name: 'Charred corn with lime', price: '$5', description: '', tags: 'Vegetarian' },
  { category: 'Sides', name: 'Slaw', price: '$4', description: '', tags: 'Vegan' },
  { category: 'Drinks and sweets', name: 'Lemonade', price: '$3.50', description: 'Made in the truck.', tags: '' },
  { category: 'Drinks and sweets', name: 'Sparkling water', price: '$2.50', description: '', tags: '' },
  { category: 'Drinks and sweets', name: 'Cardamom shortbread', price: '$3', description: 'Baked on Thursdays.', tags: 'Seasonal' }
];
/** The flatbreads alone, for Home. */
export const TRUCK_FLATBREADS = MENU.filter((item) => item.category === 'Wraps');
const MENU_NOTE = 'Please tell us about any allergy before you order; the truck is a small kitchen and shares surfaces.';

const EVENT_SERVICES = [
  { icon: 'party-popper', title: 'Private parties', description: 'Birthdays and gatherings: the truck parks at your place and serves your guests from the hatch.', linkLabel: '', link: { type: 'none', target: '' } },
  { icon: 'heart', title: 'Weddings and receptions', description: 'A relaxed supper from the truck, for an evening after the speeches or a late-night snack.', linkLabel: '', link: { type: 'none', target: '' } },
  { icon: 'briefcase', title: 'Works lunches and launches', description: 'A lunch for a team, a launch party or a day out, served from the hatch with no queue organising needed on your side.', linkLabel: '', link: { type: 'none', target: '' } }
];

export const FOODTRUCK_KIT: SiteKit = siteKit(
  {
    id: 'rolling-ember',
    name: 'Rolling Ember',
    description: 'For a food truck or street-food business: opens on the week of stops with times and streets, then the menu with prices, pictures of the truck and private hire. Includes a Find us page with weather and cancellation notes, an event catering enquiry for hiring the truck and a contact page.',
    siteTypes: ['hospitality', 'business'],
    tags: ['food truck', 'street food', 'food van', 'mobile catering', 'market', 'weekly schedule', 'event hire', 'menu'],
    siteDescription: '{siteName} is a food truck. See where we stop each week, the menu and how to book us for an event.',
    variation: 'street-corner',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: the truck’s usual weekly stops, what is on the menu and how to book it.' }, (b) => [
        // 1. The week first: the page's one headline is where to find the truck, every usual stop in one screen. It
        //    is the spec's "next stop" and "upcoming schedule" in one place, so the week is never typed twice on Home.
        b.place('content.schedule', {
          eyebrow: 'Flatbreads from the hatch',
          heading: 'Find the truck',
          headingLevel: 'h1',
          lead: 'Our usual week. If a stop changes, it goes on the Find us page first.',
          image: sampleImage('hatch-flatbread', 'A charred flatbread filled with chicken, herbs and pickled onion held out from the truck’s hatch'),
          linkLabel: 'See the menu',
          link: pageLink('menu'),
          items: HOME_STOPS,
          emptyText: 'Schedule to be announced. The next stops are not set yet.',
          emptyActionLabel: 'Ask us where we will be',
          emptyActionLink: pageLink('contact'),
          actionLabel: 'Weather and changes',
          actionLink: { ...pageLink('find-us'), anchor: 'this-week' }
        }, { variant: { layout: 'masthead' } }),
        // 2. The flatbreads, and the way to the whole menu.
        b.place('pricing.menu', { eyebrow: 'The menu', heading: 'Flatbreads, hot off the flat-top', lead: 'The same menu at every stop, each one cooked to order.', showNav: false, items: TRUCK_FLATBREADS, note: '', linkLabel: 'Sides, drinks and the rest', link: pageLink('menu') }, { ...dark, anchor: 'menu' }),
        // 3. The private-event offer.
        b.place('content.media', {
          eyebrow: 'Hire the truck',
          heading: 'Bring the truck to your party',
          note: 'Weddings, launches and works lunches.',
          body: ['The truck can park at your venue and serve your guests from the hatch. Tell us the date, the place and the numbers, and we reply with what is possible and a price.'],
          points: [{ text: 'We cook to order from the hatch' }, { text: 'Menu adjusted for your guests' }, { text: 'We need level ground and a place to park' }],
          image: sampleImage('truck-street', 'A rust-red food truck with a cream awning beside two picnic tables at dusk'),
          actionLabel: '',
          actionLink: { type: 'none', target: '' },
          linkLabel: 'Ask about an event',
          link: pageLink('event-catering')
        }, { variant: { layout: 'default', tone: 'muted' } }),
        // 4. The truck, in pictures: the flat-top, the hand-off and the truck itself. Each caption reads on its own.
        b.place('media.gallery', {
          eyebrow: 'The truck',
          heading: 'A look at the hatch',
          lead: 'What you see while you wait.',
          images: [
            { image: sampleImage('truck-grill', 'Charred vegetables and flatbreads cooking on a flat-top grill'), caption: 'Charred on the flat-top, to order', action: 'image' },
            { image: sampleImage('street-dish', 'A charred flatbread wrap with pickled onions and crisp potatoes in a paper tray'), caption: 'A flatbread and crisp potatoes, to eat outside', action: 'image' },
            { image: sampleImage('truck-window', 'A wrapped flatbread being passed across the counter of the truck'), caption: 'Handed over while it is hot', action: 'image' }
          ]
        }, { variant: { layout: 'lead' } }),
        // 5. Contact: the page's one filled action, the header's being outlined as on the other kits.
        b.place('cta.banner', { eyebrow: 'Say hello', heading: 'Questions before you come?', lead: 'Message us the morning of; we answer as soon as the truck is parked.', primaryLabel: 'Contact us', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { layout: 'band' } })
      ]),
      kitPage({ key: 'menu', title: 'Menu', route: '/menu/', description: 'The menu from the {siteName} truck, with prices.' }, (b) => [
        intro(b, {
          lead: 'Ten things, the same at every stop, each cooked to order.',
          image: sampleImage('street-dish', 'A charred flatbread wrap with pickled onions and crisp potatoes in a paper tray'),
          facts: [
            { label: 'This week', text: 'Where to find the truck', link: pageLink('find-us') },
            { label: 'Paying', text: 'Card or cash at the hatch', link: { type: 'none', target: '' } }
          ]
        }, { layout: 'poster' }),
        b.place('pricing.menu', { eyebrow: '', heading: '', lead: '', showNav: false, items: MENU, note: MENU_NOTE }, { variant: { layout: 'board' } }),
        // A text link: the header's action already goes to the week, so the page keeps one filled action.
        b.place('cta.banner', { eyebrow: '', heading: 'Where to find us', lead: 'The week’s stops are on one page.', primaryLabel: '', secondaryLabel: 'See the week’s stops', secondaryLink: pageLink('find-us') }, muted)
      ]),
      // The header's action leads here on every page, so the page stays out of the menus (as Gather's quote page does).
      kitPage({ key: 'find-us', title: 'Find us', route: '/find-us/', description: 'Where the {siteName} truck stops each week.', inMenu: false }, (b) => [
        // The week as a street poster, where changes are made first: a stop that moves or is cancelled is changed here,
        // in its own row. Home's "Weather and changes" lands here, with the weather and cancellation facts under it.
        b.place('content.schedule', { eyebrow: '', heading: '{pageTitle}', headingLevel: 'h1', lead: 'Five stops a week. If one moves or is cancelled, it changes here first.', items: TRUCK_STOPS }, { variant: { layout: 'poster', tone: 'brand' }, anchor: 'this-week' }),
        // Weather, cancellations and last orders, under the week.
        b.place('layout.section', {}, { variant: { tone: 'muted' }, anchor: 'before-you-set-out', slots: { content: [b.place('block.facts', {
          headingLevel: 'h2',
          heading: 'Before you set out',
          items: [
            { label: 'Weather', value: 'We serve in light rain. In strong wind or storms we may cancel a stop, and say so here before we leave the kitchen.' },
            { label: 'Cancellations', value: 'If we cannot make a stop, we post it on this page as early as we can.' },
            { label: 'Last orders', value: `15 minutes before closing, unless a stop says otherwise: on Saturdays, ${SATURDAY_LAST_ORDERS}.` },
            { label: 'Winter and holidays', value: 'When the truck takes a break, the week above says so and when we are back. Email or call us if you are not sure.' }
          ]
        })] } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions',
          lead: 'If yours is not here, ask at the hatch or message us.',
          items: faqs(
            ['Is the schedule always right?', 'It is the plan. We update it when it changes, but check it before you set out, especially in bad weather.'],
            ['Do you take cards?', 'Yes, by card or cash at the hatch.'],
            ['Can I order ahead?', 'Not at the moment. Come to the hatch; the queue moves quickly.'],
            ['Do you have vegetarian and vegan food?', 'Yes. The halloumi and falafel flatbreads, and all the sides, are meat-free. Ask about allergies at the hatch.'],
            ['Can you come to my event?', [{ type: 'p', spans: [{ text: 'Yes. Tell us about it on the ' }, { text: 'event catering page', link: pageLink('event-catering') }, { text: '.' }] }]]
          )
        })
      ]),
      kitPage({ key: 'event-catering', title: 'Event catering', route: '/event-catering/', description: 'Hire the {siteName} truck for a party, a wedding or a works lunch.' }, (b) => [
        intro(b, {
          eyebrow: '{pageTitle}',
          heading: 'The truck, at your place',
          lead: 'We park, light the grill and serve your guests from the hatch.',
          image: sampleImage('truck-market', 'The truck lit by string lights at an evening market')
        }, { layout: 'picture' }),
        b.place('features.grid', { eyebrow: 'What we do', heading: 'Three ways to book the truck', lead: 'Tell us the day and the numbers; we reply with what is possible.', items: EVENT_SERVICES }, { variant: { layout: 'default' } }),
        inSection(b, b.place('block.facts', {
          headingLevel: 'h2',
          heading: 'What we need from the venue',
          items: [
            { label: 'Parking', value: 'A level space for the truck, about 7 metres long, with a clear way in and out' },
            { label: 'Power', value: 'We run on our own generator; tell us if there are noise limits' },
            { label: 'Guests', value: 'From about 10; for larger numbers we bring a second server' },
            { label: 'Price', value: 'Quoted after your enquiry; nothing is charged by this form' }
          ]
        })),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Ask about an event',
          lead: 'Start with the kind of event, the date and the place. This is an enquiry; nothing is booked until we have confirmed it with you.',
          fields: [
            field('Kind of event', 'event-type', 'choice', { required: true, options: choices('Private party', 'Wedding or reception', 'Works lunch or launch', 'Something else'), group: 'The event' }),
            field('Date', 'date', 'date', { required: true, minDate: 'today' }),
            field('Where is it?', 'location', 'text', { required: true, placeholder: 'A venue name or a town' }),
            field('Number of guests', 'guests', 'number', { required: true, minNumber: '10' }),
            field('Your name', 'name', 'text', { required: true, group: 'About you' }),
            field('Email', 'email', 'email', { required: true }),
            field('Phone', 'phone', 'tel'),
            field('Anything else, including dietary needs', 'message', 'textarea')
          ],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send enquiry'
        }, { variant: { tone: 'muted', layout: 'poster' } }),
        // A way to ask that does not depend on the form.
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Rather talk it through?',
          lead: 'Call or email us with the date and the place, and we will tell you whether the truck is free.',
          items: [
            { icon: 'phone', label: 'Phone', value: '+1 555 0188', link: { type: 'tel', target: '+15550188' } },
            { icon: 'mail', label: 'Email', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } }
          ],
          actionLabel: ''
        })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The truck and the people behind {siteName}.' }, (b) => [
        intro(b, {
          heading: 'Hot flat-top. Short menu.',
          lead: 'The flatbreads are made every morning, the sauces in the truck kitchen and the vegetables charred to order.',
          image: sampleImage('truck-cook', 'A cook turning charred flatbreads with tongs on a smoking flat-top inside the truck')
        }, { tone: 'inverse', layout: 'poster' }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Around the truck',
          lead: '',
          images: [
            { image: sampleImage('hatch-flatbread', 'A charred flatbread filled with chicken, herbs and pickled onion held out from the truck’s hatch'), caption: 'Chicken, herbs and pickled onion', action: 'image' },
            { image: sampleImage('truck-market', 'The truck lit by string lights at an evening market'), caption: 'Pier Market, at dusk', action: 'image' }
          ]
        }, { variant: { tone: 'muted', layout: 'lead' } }),
        b.place('content.text', {
          eyebrow: 'Why a truck',
          heading: 'We go where people eat',
          body: ['We built the menu around one idea: a hot flat-top and a few good ingredients. Everything is cooked to order, from a kitchen you can see into.', 'We park where there are people who want lunch and tell you where, on this site.']
        }),
        b.place('cta.banner', { eyebrow: '', heading: 'Come and find us', lead: 'Five stops a week, each with its street and its hours.', primaryLabel: 'See the week’s stops', primaryLink: pageLink('find-us'), secondaryLabel: '' }, { variant: { layout: 'band' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        // A truck has no address to visit: the phone first, then the email, then where it is this week.
        intro(b, {
          lead: 'The truck moves, so there is no address to visit. Call or write, and we reply when it is parked.',
          image: sampleImage('truck-window', 'A wrapped flatbread being passed across the counter of the truck'),
          facts: [
            { label: 'Phone', text: '+1 555 0188', link: { type: 'tel', target: '+15550188' } },
            { label: 'Email', text: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
            { label: 'This week', text: 'The truck’s stops', link: pageLink('find-us') },
            { label: 'Events', text: 'Hire the truck', link: pageLink('event-catering') }
          ]
        }, { layout: 'board' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Send us a message',
          lead: 'We read every message and reply when we can.',
          fields: [field('Your name', 'name', 'text', { required: true }), field('Email', 'email', 'email', { required: true }), field('Message', 'message', 'textarea', { required: true })],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send message'
        }, { variant: { tone: 'muted', layout: 'poster' } })
      ])
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Find us', ctaLink: pageLink('find-us'), ctaStyle: 'secondary' })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Charred flatbreads from a truck with a hatch.',
        contactHeading: 'Get in touch',
        contact: [
          { label: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
          { label: '+1 555 0188', link: { type: 'tel', target: '+15550188' } }
        ],
        copyright: '© {year} {siteName}.'
      }, { variant: { tone: 'brand', layout: 'poster' } })
    ]
  }
);
