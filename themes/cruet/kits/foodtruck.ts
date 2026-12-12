/**
 * The Rolling Ember kit: a food truck. Home opens on the week itself (the schedule's masthead layout: every usual
 * stop, its time and its street in the first screen), then a short proposition, the menu, pictures of the truck and
 * the private-event offer. The stops are a plain-text schedule the owner edits;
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
const STOPS = [
  { day: 'Tuesday', time: '11:30 am to 2 pm', title: 'Dockside lunch', details: 'By the east gate. Lunch for the offices around the harbour.', place: 'Harbour Street, east gate' },
  { day: 'Wednesday', time: '11:30 am to 2 pm', title: 'Market lunch', details: 'On the square beside the market stalls.', place: 'Hall Square' },
  { day: 'Thursday', time: '5 pm to 9 pm', title: 'Pier Market, evening', details: 'The weekly evening market, beside the fountain.', place: 'Pier Market, Quay Street car park' },
  { day: 'Friday', time: '5 pm to 9:30 pm', title: 'Brewery yard', details: 'In the yard behind the brewery taproom.', place: 'Brewery yard, Mill Lane' },
  { day: 'Saturday', time: '11 am to 3 pm', title: 'Saturday market', details: `At the top of the market. Last orders at ${SATURDAY_LAST_ORDERS}.`, place: 'Old Market, north end' },
  // The days off, written out, so nobody wonders whether Sunday's stop is missing.
  { day: 'Sunday and Monday', time: '', title: 'Closed', details: '', place: '' }
];
/** The week on Home: the same stops, with only the detail that changes a plan (Saturday's earlier last orders). */
const HOME_STOPS = STOPS.map((stop) => ({ ...stop, details: stop.day === 'Saturday' ? `Last orders at ${SATURDAY_LAST_ORDERS}.` : '' }));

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
const MENU_NOTE = 'Please tell us about any allergy before you order; the truck is a small kitchen and shares surfaces. The menu is the same at every stop.';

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
          link: { ...pageLink('home'), anchor: 'menu' },
          items: HOME_STOPS,
          emptyText: 'Schedule to be announced. The next stops are not set yet.',
          emptyActionLabel: 'Ask us where we will be',
          emptyActionLink: pageLink('contact'),
          actionLabel: 'Weather and changes',
          actionLink: { ...pageLink('find-us'), anchor: 'this-week' }
        }, { variant: { layout: 'masthead' } }),
        // 2. The proposition, short: what the hatch serves, beside a plate of it.
        b.place('content.media', {
          eyebrow: 'Street food, made to order',
          heading: 'Charred flatbreads from a truck with a hatch',
          note: '',
          body: ['Chicken, pork, halloumi or falafel in a flatbread from the hot plate, with crisp potatoes and charred corn on the side. The menu is the same at every stop.'],
          points: [],
          image: sampleImage('street-dish', 'A charred flatbread wrap with pickled onions and crisp potatoes in a paper tray'),
          actionLabel: '',
          actionLink: { type: 'none', target: '' },
          linkLabel: 'See the menu',
          link: { ...pageLink('home'), anchor: 'menu' }
        }, { variant: { layout: 'rail', tone: 'muted' } }),
        // 3. The menu, in full: ten things.
        b.place('pricing.menu', { eyebrow: 'The menu', heading: 'Ten things, all cooked to order', lead: 'The same menu at every stop.', items: MENU, note: MENU_NOTE }, { anchor: 'menu' }),
        // 4. The truck, in pictures: the truck itself, the flat-top and the hand-off. Each caption reads on its own.
        b.place('media.gallery', {
          eyebrow: 'The truck',
          heading: 'A look at the hatch',
          lead: 'From the grill to the picnic table.',
          images: [
            { image: sampleImage('truck-street', 'A rust-red food truck with a cream awning beside two picnic tables at dusk'), caption: 'The truck, with picnic tables set out beside it', action: 'image' },
            { image: sampleImage('truck-grill', 'Charred vegetables and flatbreads cooking on a flat-top grill'), caption: 'Charred on the flat-top, to order', action: 'image' },
            { image: sampleImage('truck-window', 'A wrapped flatbread being passed through the truck window'), caption: 'Wrapped hot and handed through the hatch', action: 'image' }
          ]
        }),
        // 5. The private-event offer.
        b.place('content.media', {
          eyebrow: 'Hire the truck',
          heading: 'Bring the truck to your party',
          note: 'Weddings, launches and works lunches.',
          body: ['The truck can park at your venue and serve your guests from the hatch. Tell us the date, the place and the numbers, and we reply with what is possible and a price.'],
          points: [{ text: 'We cook to order from the hatch' }, { text: 'Menu adjusted for your guests' }, { text: 'We need level ground and a place to park' }],
          image: sampleImage('truck-market', 'The truck lit by string lights at an evening market'),
          actionLabel: '',
          actionLink: { type: 'none', target: '' },
          linkLabel: 'Ask about an event',
          link: pageLink('event-catering')
        }, { variant: { layout: 'default', tone: 'muted' } }),
        // 6. Contact: the page's one filled action, the header's being outlined as on the other kits.
        b.place('cta.banner', { eyebrow: 'Say hello', heading: 'Questions before you come?', lead: 'Message us the morning of; we answer as soon as the truck is parked.', primaryLabel: 'Contact us', primaryLink: pageLink('contact'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'menu', title: 'Menu', route: '/menu/', description: 'The menu from the {siteName} truck, with prices.' }, (b) => [
        intro(b, { lead: 'Ten things, the same at every stop, each cooked to order.' }),
        b.place('pricing.menu', { eyebrow: '', heading: '', lead: '', items: MENU, note: MENU_NOTE }),
        // A text link: the header's action already goes to the week, so the page keeps one filled action.
        b.place('cta.banner', { eyebrow: '', heading: 'Where to find us', lead: 'The week’s stops are on one page.', primaryLabel: '', secondaryLabel: 'See the week’s stops', secondaryLink: pageLink('find-us') }, muted)
      ]),
      // The header's action leads here on every page, so the page stays out of the menus (as Gather's quote page does).
      kitPage({ key: 'find-us', title: 'Find us', route: '/find-us/', description: 'Where the {siteName} truck stops each week.', inMenu: false }, (b) => [
        intro(b, { lead: 'The usual week, in plain text. Changes are posted here first.' }),
        // The week, where changes are made first: a stop that moves or is cancelled is changed here, in its own row.
        // Home's "Weather and changes" lands here, with the weather and cancellation facts directly under it.
        b.place('content.schedule', { eyebrow: '', heading: 'Our week at the hatch', lead: 'Stops, times and the street to look for. We serve in light rain; in strong wind or a storm we may cancel a stop. If a stop moves or is cancelled, we change it here first, in its own row.', items: STOPS }, { anchor: 'this-week' }),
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
            ['Do you have vegetarian and vegan food?', 'Yes. The halloumi and falafel flatbreads, and most sides, are meat-free. Ask about allergies at the hatch.'],
            ['Can you come to my event?', [{ type: 'p', spans: [{ text: 'Yes. Tell us about it on the ' }, { text: 'event catering page', link: pageLink('event-catering') }, { text: '.' }] }]]
          )
        })
      ]),
      kitPage({ key: 'event-catering', title: 'Event catering', route: '/event-catering/', description: 'Hire the {siteName} truck for a party, a wedding or a works lunch.' }, (b) => [
        intro(b, { lead: 'The truck, at your place, serving your guests from the hatch.' }),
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
            field('Kind of event', 'event-type', 'select', { required: true, options: choices('Private party', 'Wedding or reception', 'Works lunch or launch', 'Something else'), group: 'The event' }),
            field('Date', 'date', 'date', { required: true }),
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
        }, muted),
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
        intro(b, { lead: 'A truck, a flat-top and a short menu.' }),
        b.place('content.media', {
          eyebrow: 'The truck',
          heading: 'Cooking to order, from a hatch',
          note: 'Charred, fresh and quick.',
          body: ['We built the menu around one idea: a hot flat-top and a few good ingredients. The flatbreads are made every morning, the sauces in the truck kitchen and the vegetables charred to order.', 'We park where there are people who are hungry and tell you where, on this site, as plainly as we can.'],
          points: [{ text: 'Flatbreads made fresh each morning' }, { text: 'Sauces made in the truck kitchen' }, { text: 'A short menu, all cooked to order' }],
          image: sampleImage('truck-grill', 'Charred vegetables and flatbreads cooking on a flat-top grill'),
          actionLabel: '',
          linkLabel: ''
        }, { variant: { layout: 'media-end' } }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Around the truck',
          lead: '',
          images: [
            { image: sampleImage('truck-street', 'A rust-red food truck at dusk'), caption: 'Picnic tables beside the truck', action: 'image' },
            { image: sampleImage('truck-window', 'A wrapped flatbread being passed through the truck window'), caption: 'Wrapped hot and handed through the hatch', action: 'image' },
            { image: sampleImage('street-dish', 'A charred flatbread wrap in a paper tray'), caption: 'A flatbread and crisp potatoes', action: 'image' }
          ]
        }, muted)
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Contact {siteName}.' }, (b) => [
        intro(b, { lead: 'The quickest way to reach us is a message; we reply when the truck is parked.' }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Get in touch',
          lead: 'Email or call for anything at all. The truck moves, so there is no address to visit: the week’s stops are on the Find us page.',
          items: [
            { icon: 'mail', label: 'Email', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
            { icon: 'phone', label: 'Phone', value: '+1 555 0188', link: { type: 'tel', target: '+15550188' } },
            { icon: 'calendar', label: 'Each week', value: 'Where the truck stops: the Find us page', link: { type: 'page', target: '@page:find-us' } },
            { icon: 'party-popper', label: 'Events', value: 'Hiring the truck: the Event catering page', link: { type: 'page', target: '@page:event-catering' } }
          ],
          actionLabel: ''
        }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Send us a message',
          lead: 'We read every message and reply when we can.',
          fields: [field('Your name', 'name', 'text', { required: true }), field('Email', 'email', 'email', { required: true }), field('Message', 'message', 'textarea', { required: true })],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send message'
        }, muted)
      ])
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'The week’s stops', ctaLink: pageLink('find-us'), ctaStyle: 'secondary' })],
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
      })
    ]
  }
);
