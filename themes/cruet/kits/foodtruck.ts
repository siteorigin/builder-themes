/**
 * The Rolling Ember kit: a food truck. Home opens on the next stop, then the proposition, the short menu, the week's
 * schedule, pictures of the truck and the private-event offer. The stops are a plain-text schedule the owner edits;
 * with none, the schedule says so (the schedule section's own empty state) instead of showing a stale list. The
 * Builder's date filters run when the site is built, so a stop's passing is reflected at the next publish: the
 * owner's routine is to edit the stops, then rebuild. Nothing on the site claims the truck is open now or where it is
 * right now. Pages: Home `/`, Menu `/menu/`, Find us `/find-us/`, Event catering `/event-catering/`, About `/about/`,
 * Contact `/contact/`.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { choices, dark, faqs, field, inSection, intro, muted } from './shared';

/** The five stops of a usual week: days, not dates, so the schedule never shows a day that has passed. */
const STOPS = [
  { day: 'Tuesday', time: '11:30 am to 2 pm', title: 'Dockside lunch', details: 'By the east gate. Lunch for the offices around the harbour.', place: 'Harbour Street, east gate' },
  { day: 'Wednesday', time: '11:30 am to 2 pm', title: 'Hall Square', details: 'On the square beside the market stalls.', place: 'Hall Square' },
  { day: 'Thursday', time: '5 pm to 9 pm', title: 'Pier Market, evening', details: 'The weekly evening market, beside the fountain.', place: 'Pier Market, Quay Street car park' },
  { day: 'Friday', time: '5 pm to 9:30 pm', title: 'Brewery yard', details: 'In the yard behind the brewery taproom.', place: 'Brewery yard, Mill Lane' },
  { day: 'Saturday', time: '11 am to 3 pm', title: 'Saturday market', details: 'At the top of the market. Last orders at 2:30 pm.', place: 'Old Market, north end' }
];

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
    description: 'A food truck: where it is next, a short menu, the week as plain text and an enquiry for hiring it, with a fallback for weeks with no stops yet.',
    siteTypes: ['hospitality', 'business'],
    tags: ['food truck', 'street food', 'mobile', 'catering', 'market', 'schedule'],
    siteDescription: '{siteName} is a food truck. See where we are next, the menu and how to book us for an event.',
    variation: 'terracotta-kitchen',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: where the truck is next, what is on the menu and how to book it.' }, (b) => [
        // 1. The next stop, first: the page's one headline. A stop of the usual week, named as one.
        b.place('visit.strip', {
          eyebrow: 'Flatbreads from the hatch · our usual Tuesday',
          heading: 'Tuesday, Dockside lunch, from 11:30 am',
          headingLevel: 'h1',
          addressHeading: 'Where',
          address: 'Harbour Street, east gate',
          addressNote: 'By the gate, facing the office blocks.',
          addressLabel: '',
          addressLink: { type: 'none', target: '' },
          hoursHeading: 'Serving',
          hours: [{ days: 'Tuesday', time: '11:30 am to 2 pm' }, { days: 'Last orders', time: '1:45 pm' }],
          hoursNote: 'Times are local. Any change is posted on the find-us page first.',
          contactHeading: 'The rest of the week',
          contactText: 'Five stops, Tuesday to Saturday, with times and the street to look for.',
          primaryLabel: 'See all five stops',
          primaryLink: pageLink('find-us')
        }, { variant: { layout: 'stop' } }),
        // 2. The proposition, under the stop: what the hatch serves, beside the truck.
        b.place('content.media', {
          eyebrow: 'Street food, made to order',
          heading: 'Charred flatbreads from a truck with a hatch',
          note: '',
          body: ['A short menu cooked on a hot plate: chicken, pork, halloumi and falafel in flatbread, with crisp potatoes on the side. The menu is the same at every stop.'],
          points: [{ text: 'Four flatbreads, two of them vegetarian' }, { text: 'Crisp potatoes and charred corn on the side' }, { text: 'Cooked to order at the hatch' }],
          image: sampleImage('truck-street', 'A rust-red food truck with a cream awning beside two picnic tables at dusk'),
          actionLabel: '',
          actionLink: { type: 'none', target: '' },
          linkLabel: '',
          link: { type: 'none', target: '' }
        }, { variant: { layout: 'media-end', tone: 'muted' } }),
        // 3. The menu, in brief.
        b.place('pricing.menu', { eyebrow: 'The menu', heading: 'Ten things, all cooked to order', lead: 'The same menu at every stop.', items: MENU, note: MENU_NOTE }),
        // 4. The schedule.
        b.place('content.schedule', {
          eyebrow: 'The week',
          heading: 'Where we stop each week',
          lead: 'The usual week. We post any change here before we post it anywhere else.',
          items: STOPS,
          actionLabel: 'Weather and changes',
          actionLink: pageLink('find-us')
        }, muted),
        // 5. Story imagery.
        b.place('media.gallery', {
          eyebrow: 'The truck',
          heading: 'A look at the hatch',
          lead: 'From the grill to the picnic table.',
          images: [
            { image: sampleImage('truck-grill', 'Charred vegetables and flatbreads cooking on a flat-top grill'), caption: 'Charred on the flat-top, to order', action: 'image' },
            { image: sampleImage('street-dish', 'A flatbread wrap with pickled onions and crisp potatoes in a paper tray'), caption: 'Flatbread and crisp potatoes', action: 'image' },
            { image: sampleImage('truck-window', 'A wrapped flatbread being passed through the truck window'), caption: 'Wrapped hot and handed through the hatch', action: 'image' }
          ]
        }),
        // 6. The private-event offer.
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
        // 7. Contact and social.
        b.place('cta.banner', { eyebrow: 'Say hello', heading: 'Questions before you come?', lead: 'Message us the morning of; we answer as soon as the truck is parked.', primaryLabel: 'Contact us', primaryLink: pageLink('contact'), secondaryLabel: '' }, dark)
      ]),
      kitPage({ key: 'menu', title: 'Menu', route: '/menu/', description: 'The menu from the {siteName} truck, with prices.' }, (b) => [
        intro(b, { eyebrow: 'The menu', lead: 'Ten things, the same at every stop, each cooked to order.' }),
        b.place('pricing.menu', { eyebrow: '', heading: '', lead: '', items: MENU, note: MENU_NOTE }),
        b.place('cta.banner', { eyebrow: '', heading: 'Where to find us', lead: 'The week’s stops are on one page.', primaryLabel: 'See the week’s stops', primaryLink: pageLink('find-us'), secondaryLabel: '' }, muted)
      ]),
      kitPage({ key: 'find-us', title: 'Find us', route: '/find-us/', description: 'Where the {siteName} truck stops each week.' }, (b) => [
        intro(b, { eyebrow: 'Find us', lead: 'The usual week, in plain text. Changes are posted here first.' }),
        b.place('content.schedule', { eyebrow: '', heading: 'Our week at the hatch', lead: 'Stops, times and the street to look for.', items: STOPS }),
        inSection(b, b.place('block.facts', {
          heading: 'Before you set out',
          items: [
            { label: 'Weather', value: 'We serve in light rain. In strong wind or storms we may cancel a stop, and say so here before we leave the kitchen.' },
            { label: 'Cancellations', value: 'If we cannot make a stop, we post it on this page as early as we can.' },
            { label: 'Last orders', value: 'The last order is taken 15 minutes before the end time.' },
            { label: 'No stops listed?', value: 'If the schedule reads "Schedule to be announced", the next stops are not set yet. Ask us on the contact page.' }
          ]
        }), 'muted'),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions',
          items: faqs(
            ['Is the schedule always right?', 'It is the plan. We update it when it changes, but check it before you set out, especially in bad weather.'],
            ['Do you take cards?', 'Yes, by card or cash at the hatch.'],
            ['Can I order ahead?', 'Not at the moment. Come to the hatch; the queue moves quickly.'],
            ['Do you have vegetarian and vegan food?', 'Yes. The halloumi and falafel flatbreads, and most sides, are meat-free. Ask about allergies at the hatch.'],
            ['Can you come to my event?', 'Yes, see the event catering page.']
          )
        })
      ]),
      kitPage({ key: 'event-catering', title: 'Event catering', route: '/event-catering/', description: 'Hire the {siteName} truck for a party, a wedding or a works lunch.' }, (b) => [
        intro(b, { eyebrow: 'Event catering', lead: 'The truck, at your place, serving your guests from the hatch.' }),
        b.place('features.grid', { eyebrow: 'What we do', heading: 'Three ways to book the truck', lead: 'Tell us the day and the numbers; we reply with what is possible.', items: EVENT_SERVICES }, { variant: { layout: 'default' } }),
        inSection(b, b.place('block.facts', {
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
        }, muted)
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The truck and the people behind {siteName}.' }, (b) => [
        intro(b, { eyebrow: 'About', lead: 'A truck, a flat-top and a short menu.' }),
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
        intro(b, { eyebrow: 'Contact', lead: 'The quickest way to reach us is a message; we reply when the truck is parked.' }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Get in touch',
          lead: 'For events, use the event catering page; for anything else, write here.',
          items: [
            { icon: 'mail', label: 'Email', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
            { icon: 'phone', label: 'Phone', value: '+1 555 0188', link: { type: 'tel', target: '+15550188' } },
            { icon: 'calendar', label: 'Each week', value: 'Where the truck stops: the Find us page', link: { type: 'page', target: '@page:find-us' } }
          ]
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
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'The week’s stops', ctaLink: pageLink('find-us') })],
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
