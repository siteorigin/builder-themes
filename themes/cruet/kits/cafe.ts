/**
 * The Morning Crumb kit: a neighbourhood café and bakery. Home opens on a centred headline and the opening facts over
 * bread across the whole width, then the signature bakes, a short menu, the story, the visit, the latest
 * notes and the advance-order invitation. Past it: the menu is a dark board from the first line; the story is a title page
 * over the oven; the visit stands beside the counter; orders open on a boxed cake and bagged loaves across the
 * window, with the notice, the collection and the delivery in a line under them. Seasonal notes are an editorial collection with two sample entries. Pages: Home `/`, Menu `/menu/`, Our story `/our-story/`,
 * Location and hours `/visit/`, Catering and orders `/orders/`, and the notes collection at `/notes/` (an index and
 * a page for each note). Every address is a kit page or the collection, never both.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { choices, dark, faqs, field, hours, intro, muted } from './shared';

const NOTES = '@collection:notes';
const PHONE = { phone: '+1 555 0177', phoneLink: { type: 'tel', target: '+15550177' } };

export const CAFE_WEEK = hours(['Monday', 'Closed'], ['Tuesday to Friday', '7 am to 3 pm'], ['Saturday', '8 am to 3 pm'], ['Sunday', '8 am to 2 pm']);
const HOURS_NOTE = 'Times are local. The cabinet fills as we open; order a loaf ahead to be sure of one.';

export const CAFE_MENU = [
  { category: 'Coffee and tea', name: 'Flat white', price: '$4.50', description: 'Two shots of our house espresso with steamed milk.', tags: '' },
  { category: 'Coffee and tea', name: 'Filter coffee', price: '$3.50', description: 'Brewed to order; ask what is in the pot.', tags: '' },
  { category: 'Coffee and tea', name: 'Cardamom latte', price: '$5.50', description: 'Espresso, steamed milk and a pinch of ground cardamom.', tags: 'Seasonal' },
  { category: 'Coffee and tea', name: 'Loose-leaf tea', price: '$4', description: 'By the pot, with a second water.', tags: '' },
  { category: 'Bakes', name: 'Butter croissant', price: '$4', description: 'Folded over two days. Baked from 6 am.', tags: '' },
  { category: 'Bakes', name: 'Cardamom bun', price: '$4.50', description: 'Glazed and warm from the oven on Saturdays and Sundays.', tags: 'Seasonal' },
  { category: 'Bakes', name: 'Almond croissant', price: '$5', description: 'Filled with almond cream and baked twice.', tags: '' },
  { category: 'Bakes', name: 'Fruit tart', price: '$6', description: 'Seasonal fruit on almond cream, in a crisp case.', tags: '' },
  { category: 'Bakes', name: 'Sourdough loaf', price: '$9', description: 'Our long-fermented house loaf. Order two days ahead for a whole one.', tags: '' },
  { category: 'Savoury', name: 'Cheese and chive scone', price: '$4.50', description: 'Best eaten warm.', tags: 'Vegetarian' },
  { category: 'Savoury', name: 'Toast with ricotta and honey', price: '$8', description: 'Thick slices of sourdough, whipped ricotta and local honey.', tags: 'Vegetarian' },
  { category: 'Savoury', name: 'Ham and gruyère toastie', price: '$10', description: 'On sourdough, with a small pickle.', tags: '' },
  { category: 'Cold', name: 'Fresh orange juice', price: '$5', description: 'Squeezed to order.', tags: '' },
  { category: 'Cold', name: 'Iced coffee', price: '$4.50', description: 'Poured over ice, with milk on the side if you like.', tags: '' },
  { category: 'Cold', name: 'Sparkling water', price: '$3', description: '', tags: '' }
];

/** What the counter is known for, a picture to each. */
export const COUNTER = [
  { image: sampleImage('sourdough', 'A sourdough loaf cut open to show its crumb'), title: 'Long-ferment sourdough', description: 'A slow, open-crumbed loaf with a dark crust.', linkLabel: '', link: { type: 'none', target: '' } },
  { image: sampleImage('coffee-croissant', 'A cup of coffee beside a croissant on a marble table'), title: 'Coffee to go with it', description: 'Beans from a small roaster nearby, as a flat white or a filter.', linkLabel: '', link: { type: 'none', target: '' } },
  { image: sampleImage('croissant-tray', 'Butter croissants on a dark baking tray, one broken open'), title: 'Butter croissants', description: 'Folded over two days, baked from 6 am.', linkLabel: '', link: { type: 'none', target: '' } },
  { image: sampleImage('pastry-case', 'Fruit tarts and almond croissants in the pastry case'), title: 'Tarts and almond croissants', description: 'Seasonal fruit, almond cream and a crisp case.', linkLabel: '', link: { type: 'none', target: '' } }
];

/** The short menu: a few things from the menu, as the menu has them. */
export const CAFE_SHORT_MENU = ['Flat white', 'Cardamom latte', 'Butter croissant', 'Sourdough loaf', 'Toast with ricotta and honey', 'Ham and gruyère toastie'].map((name) => {
  const item = CAFE_MENU.find((entry) => entry.name === name);
  if (!item) throw new Error(`No item called ${name} on the menu.`);
  return item;
});

export const CAFE_KIT: SiteKit = siteKit(
  {
    id: 'morning-crumb',
    name: 'Morning Crumb',
    description: 'For a neighbourhood café or bakery: opens on what is baked each morning with the address and opening hours, then signature bakes, a short priced menu, the story and seasonal notes (a small blog). Includes a full café menu, a visit page with a map and an advance-order enquiry for cakes, loaves and boxes.',
    siteTypes: ['hospitality', 'shop', 'business'],
    tags: ['cafe', 'bakery', 'coffee shop', 'breakfast', 'pastry', 'sourdough', 'cake orders', 'seasonal notes'],
    siteDescription: '{siteName} is a neighbourhood bakery and café. See what is baked, find us and order ahead.',
    variation: 'neighbourhood-bakery',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: bread, buns and coffee from a neighbourhood bakery.' }, (b) => [
        // 1. The name and what is baked, centred over the counter.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'Bread, buns and coffee, baked here every morning',
          lead: '',
          primaryLabel: 'See the menu',
          primaryLink: pageLink('menu'),
          secondaryLabel: '',
          note: '',
          facts: [
            { label: 'Open', text: 'Tue to Fri 7 am, weekends 8 am', link: { ...pageLink('home'), anchor: 'hours' } },
            { label: 'Find us', text: '9 Cooper Street', link: pageLink('visit') },
            { label: 'Call', text: PHONE.phone, link: PHONE.phoneLink }
          ],
          image: sampleImage('crumb-counter', 'A laminated bun torn open between slices of sourdough and glazed buns in low morning light'),
          frameTitle: '',
          caption: ''
        }, { variant: { frame: 'plain' } }),
        // 2. Signature products. Icons off: without pictures each bake opens on its name, never on four identical
        //    utensils.
        b.place('features.grid', {
          eyebrow: 'Baked today',
          heading: 'What the counter is known for',
          lead: 'What is in the cabinet changes by the day. These are there most mornings.',
          items: COUNTER,
          showIcons: false
        }, { variant: { layout: 'four-columns' } }),
        // 3. The menu in brief.
        b.place('pricing.menu', {
          eyebrow: 'The short menu',
          heading: 'Coffee, bakes and a little lunch',
          lead: 'A few things from the menu, with their prices.',
          linkLabel: 'See the whole menu',
          link: pageLink('menu'),
          items: CAFE_SHORT_MENU,
          note: 'Please tell us about any allergy before you order. Seasonal items change through the year.'
          // No picture: the counter's bakes are pictured just above, and the seasonal notes below use the room, so
          // the short menu stands as a printed card.
        }, { variant: { layout: 'excerpt', tone: 'muted' } }),
        // 4. The story.
        b.place('content.media', {
          eyebrow: 'Our story',
          heading: 'Baked before the street is awake',
          note: 'Baked on the day, by hand.',
          body: ['The first bakers are in at four. By seven the cabinet is full and the first coffee is going out. What is left at closing goes to a neighbour’s freezer, not the bin.'],
          points: [{ text: 'Long-fermented sourdough' }, { text: 'Butter pastry, folded by hand' }, { text: 'Small batches, baked through the morning' }],
          image: sampleImage('dough-hands', 'Hands shaping dough on a floured wooden bench'),
          actionLabel: '',
          actionLink: { type: 'none', target: '' },
          linkLabel: 'Read our story',
          link: pageLink('our-story')
        }, { variant: { layout: 'media-end' } }),
        // 5. Address and the week's hours.
        b.place('visit.strip', {
          eyebrow: 'Come by',
          heading: 'On Cooper Street, six days a week',
          address: '9 Cooper Street\nOld Market',
          addressNote: 'Next to the flower stall. A counter and eight seats, with a step-free entrance.',
          addressLabel: 'Hours and directions',
          addressLink: pageLink('visit'),
          hours: CAFE_WEEK,
          hoursNote: HOURS_NOTE,
          contactHeading: 'Ordering a cake or loaves?',
          contactText: 'Tell us the day and what you need; we reply to confirm.',
          ...PHONE,
          primaryLabel: 'Order ahead',
          primaryLink: pageLink('orders')
        }, { ...muted, anchor: 'hours' }),
        // 6. Seasonal notes, from the collection.
        b.place('blog.posts', { collection: NOTES, eyebrow: 'Seasonal notes', heading: 'This season at the counter', lead: '', count: 2, columns: '2', showAuthor: false, showCategories: false, showReadMore: true, readMoreLabel: 'Read the note' }, { variant: { layout: 'grid' } }),
        // 7. The enquiry, last.
        b.place('cta.banner', {
          eyebrow: 'Advance orders',
          heading: 'Birthday cake, loaves for a party, a box for the office',
          lead: 'Tell us what you need and the day you need it. We reply to confirm, and we ask for two days of notice, or a week for a celebration cake.',
          primaryLabel: 'Order ahead',
          primaryLink: pageLink('orders'),
          secondaryLabel: ''
        }, dark)
      ]),
      kitPage({ key: 'menu', title: 'Menu', route: '/menu/', description: 'The menu at {siteName}: coffee, bakes, savoury and cold drinks, with prices.' }, (b) => [
        // No introduction: the counter board itself, its title over the first prices.
        b.place('pricing.menu', { eyebrow: '', heading: '{pageTitle}', headingLevel: 'h1', lead: 'Coffee from opening, the cabinet from the oven, and a little lunch until we close.', items: CAFE_MENU, note: 'Please tell us about any allergy before you order. Seasonal items change through the year; order ahead if you need a loaf on a set day.' }, { variant: { tone: 'inverse', layout: 'columns' }, overrides: { heading: { base: { textStyle: { token: 'text.display' } } } } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Order a loaf or a cake', lead: 'Two days of notice for loaves and boxes, a week for a celebration cake.', primaryLabel: 'Order ahead', primaryLink: pageLink('orders'), secondaryLabel: 'Read the seasonal notes', secondaryLink: collectionLink('notes') }, muted)
      ]),
      kitPage({ key: 'our-story', title: 'Our story', route: '/our-story/', description: 'How {siteName} bakes and why.' }, (b) => [
        intro(b, {
          heading: 'Slow dough, short list',
          lead: 'A bakery that wanted to be the one on the corner: a long room, a big oven and a counter at the front.',
          image: sampleImage('oven-loaves', 'Dark-crusted sourdough loaves and golden buns in front of a lit oven')
        }, { layout: 'centered' }),
        // The bakery's day, told by the clock, a picture to each part of it.
        b.place('features.alternating', {
          eyebrow: '',
          heading: 'A loaf takes two days',
          lead: '',
          items: [
            { eyebrow: 'The afternoon before', title: 'The dough is mixed and left alone', text: 'We mix the sourdough once the counter is quiet and let it rise overnight. The pastry is folded by hand, and that takes two days.', image: sampleImage('dough-hands', 'Hands shaping dough on a floured wooden bench'), side: 'start', linkLabel: '', link: { type: 'none', target: '' } },
            { eyebrow: 'From 6 am', title: 'The oven fills', text: 'Croissants first, then the buns at weekends, then the loaves, so the cabinet is full when the door opens.', image: sampleImage('croissant-tray', 'Butter croissants on a dark baking tray, one broken open'), side: 'end', linkLabel: '', link: { type: 'none', target: '' } },
            { eyebrow: 'Until we close', title: 'Coffee, and a little lunch', text: 'Eight seats, a long counter and coffee from a small roaster nearby. When the bread is gone, it is gone until morning.', image: sampleImage('cafe-interior', 'A small café with window seating and a long counter'), side: 'start', linkLabel: 'See the menu', link: pageLink('menu') }
          ]
        }),
        b.place('cta.banner', { eyebrow: '', heading: 'Come by for breakfast', lead: 'Open Tuesday to Sunday: from 7 am on weekdays, 8 am at the weekend.', primaryLabel: 'Hours and directions', primaryLink: pageLink('visit'), secondaryLabel: '' }, { variant: { layout: 'centered' } })
      ]),
      kitPage({ key: 'visit', title: 'Location and hours', route: '/visit/', description: 'Where {siteName} is and when it is open.' }, (b) => [
        intro(b, {
          lead: 'One counter, eight seats and a bench outside, next to the flower stall in the Old Market.',
          image: sampleImage('bakery-counter', 'The bakery counter with bread and pastries')
        }, { layout: 'split' }),
        b.place('visit.strip', {
          eyebrow: '',
          heading: '',
          labelLevel: 'h2',
          addressHeading: 'Our location',
          address: '9 Cooper Street\nOld Market',
          addressNote: 'Next to the flower stall. Step-free entrance and a low counter at one end.',
          hours: CAFE_WEEK,
          hoursNote: HOURS_NOTE,
          contactHeading: 'Call or order ahead',
          contactText: 'Ring during opening hours, or use the order page.',
          ...PHONE,
          primaryLabel: 'Order ahead',
          primaryLink: pageLink('orders')
        }),
        // The map finds the place from its written address (Google Maps, loaded only when asked for), so the one
        // address an owner edits moves the map and the directions with it; no sample coordinates to forget.
        b.place('media.map', { eyebrow: '', heading: 'On the map', lead: 'On Cooper Street in the Old Market, next to the flower stall.', provider: 'google', address: '9 Cooper Street, Old Market', latitude: '', longitude: '', title: 'Map showing 9 Cooper Street, Old Market' }, muted),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before you come',
          lead: 'If yours is not here, ask at the counter or ring us.',
          items: faqs(
            ['Do you take reservations?', 'No. We are a counter with a few tables, so it is first come, first served. For a group, order food ahead and we will have it ready.'],
            ['Can I bring my dog?', 'Dogs are welcome at the bench on the pavement. Water bowls are by the door.'],
            ['Do you have oat or other plant milks?', 'We stock oat milk. Ask at the counter if you need something else.'],
            ['Is there step-free access?', 'Yes. The door is level with the pavement, and one end of the counter is lower.'],
            ['Can I pay by card?', 'Yes, by card or cash.']
          )
        })
      ]),
      // The header's action leads here on every page, so the page stays out of the menus (as Gather's quote page does).
      kitPage({ key: 'orders', title: 'Catering and orders', route: '/orders/', description: 'Order cakes, loaves and boxes ahead from {siteName}.', inMenu: false }, (b) => [
        // What to know before asking (notice, collection and what is confirmed) opens the page in one line under its title.
        intro(b, {
          lead: 'Loaves, cakes and boxes, baked for the day you need them.',
          links: [{ label: 'Go to the order form', link: { ...pageLink('orders'), anchor: 'order' } }],
          image: sampleImage('pickup-shelf', 'A boxed celebration cake tied with ribbon beside bagged loaves on the collection shelf'),
          facts: [
            { label: 'Notice', text: 'Two days, or a week for a celebration cake', link: { type: 'none', target: '' } },
            { label: 'Collection', text: '9 Cooper Street, in opening hours', link: pageLink('visit') },
            { label: 'Delivery', text: 'Nearby, for larger orders', link: { type: 'none', target: '' } }
          ]
        }, { layout: 'picture' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Order enquiry',
          lead: 'Start with the day you need it. We reply with what we can bake and the price; nothing is ordered until then. In a hurry? Ring +1 555 0177.',
          fields: [
            field('Day you need it', 'date', 'date', { required: true, minDate: 'today', group: 'Your order' }),
            field('What you need', 'order', 'textarea', { required: true, placeholder: 'For example: one carrot cake for 10, and four sourdough loaves' }),
            field('Number of people', 'people', 'number', { minNumber: '1' }),
            field('Collection or delivery', 'fulfilment', 'select', { options: choices('Collect from the bakery', 'Ask about delivery'), placeholder: 'Choose one' }),
            field('Where to, if we deliver', 'delivery-area', 'text', { placeholder: 'A street or an area' }),
            field('Your name', 'name', 'text', { required: true, group: 'About you' }),
            field('Email', 'email', 'email', { required: true }),
            field('Phone', 'phone', 'tel'),
            field('Allergies or dietary needs', 'dietary', 'textarea', { group: 'Anything else', hint: 'We cannot promise a kitchen free of any allergen, but we will tell you what each bake contains.' })
          ],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send enquiry'
        }, { variant: { tone: 'muted', layout: 'order' }, anchor: 'order' })
      ])
    ],
    collections: [
      {
        key: 'notes',
        settings: {
          name: 'Seasonal notes',
          singularName: 'Note',
          route: '/notes/',
          kind: 'editorial',
          // Two short notices read best as a ruled list with their pictures beside them, not a lead card over a grid.
          archivePreset: { layout: 'image-left', show: { author: false } },
          taxonomies: { categories: { label: 'Categories', terms: { seasonal: { label: 'Seasonal' }, bakery: { label: 'In the bakery' } } } }
        },
        entryLayout: 'article',
        entries: [
          {
            title: 'Cardamom buns are back for the cold months',
            terms: { categories: ['seasonal'] },
            publishedAt: '2026-10-05',
            draft: false,
            excerpt: 'From this weekend, glazed cardamom buns on Saturdays and Sundays, until the weather turns.',
            featuredImage: sampleRef('buns'),
            body: ['They come out of the oven at eight, and a tray is usually gone by ten.', 'If you want some kept for you, add them to an [advance order](/orders/) by Thursday.'].join('\n\n')
          },
          {
            title: 'New Sunday hours',
            terms: { categories: ['bakery'] },
            publishedAt: '2026-09-14',
            draft: false,
            excerpt: 'Sundays now run from 8 am to 2 pm, so the ovens can rest in the afternoon.',
            featuredImage: sampleRef('cafe-interior'),
            body: 'We are open 8 am to 2 pm on Sundays. The hours on this site always show the current times.'
          }
        ]
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Order ahead', ctaLink: pageLink('orders'), ctaStyle: 'secondary', arrangement: 'centered' })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Bread, buns and coffee, baked here every morning.',
        contactHeading: 'Find us',
        contact: [
          { label: '9 Cooper Street, Old Market', link: { type: 'page', target: '@page:visit' } },
          { label: '+1 555 0177', link: { type: 'tel', target: '+15550177' } },
          { label: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } }
        ],
        copyright: '© {year} {siteName}.'
      }, { variant: { layout: 'centered' } })
    ]
  }
);

