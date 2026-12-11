/**
 * The Morning Crumb kit: a neighbourhood café and bakery. Home opens on the name and the day's offer, centred over a
 * wide picture of the counter (the restaurant's split masthead is not repeated here), then the address
 * and hours, signature products, a short menu, the story, how to visit and the advance-order enquiry. Seasonal notes
 * are an editorial collection with two sample entries. Pages: Home `/`, Menu `/menu/`, Our story `/our-story/`,
 * Locations and hours `/visit/`, Catering and orders `/orders/`, and the notes collection at `/notes/` (an index and
 * a page for each note). Every address is a kit page or the collection, never both.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { choices, dark, faqs, field, hours, inSection, intro, muted } from './shared';

const NOTES = '@collection:notes';
const PHONE = { phone: '+1 555 0177', phoneLink: { type: 'tel', target: '+15550177' } };

const WEEK = hours(['Monday', 'Closed'], ['Tuesday to Friday', '7 am to 3 pm'], ['Saturday', '8 am to 3 pm'], ['Sunday', '8 am to 2 pm']);
const HOURS_NOTE = 'Times are local. The cabinet fills as we open; order a loaf ahead to be sure of one.';

const MENU = [
  { category: 'Coffee and tea', name: 'Flat white', price: '$4.50', description: 'Two shots of our house espresso with steamed milk.', tags: '' },
  { category: 'Coffee and tea', name: 'Filter coffee', price: '$3.50', description: 'Brewed to order; ask what is in the pot.', tags: '' },
  { category: 'Coffee and tea', name: 'Cardamom latte', price: '$5.50', description: 'Espresso, steamed milk and a pinch of ground cardamom.', tags: 'Seasonal' },
  { category: 'Coffee and tea', name: 'Loose-leaf tea', price: '$4', description: 'By the pot, with a second water.', tags: '' },
  { category: 'Bakes', name: 'Butter croissant', price: '$4', description: 'Folded over two days. Baked from 6 am.', tags: '' },
  { category: 'Bakes', name: 'Cardamom bun', price: '$4.50', description: 'Glazed and warm from the oven on Saturdays and Sundays.', tags: 'Seasonal' },
  { category: 'Bakes', name: 'Almond croissant', price: '$5', description: 'Filled with almond cream and baked twice.', tags: '' },
  { category: 'Bakes', name: 'Sourdough loaf', price: '$9', description: 'The long-fermented house loaf; order a day ahead to be sure.', tags: '' },
  { category: 'Savoury', name: 'Cheese and chive scone', price: '$4.50', description: 'Best eaten warm.', tags: 'Vegetarian' },
  { category: 'Savoury', name: 'Toast with ricotta and honey', price: '$8', description: 'Thick slices of sourdough, whipped ricotta and local honey.', tags: 'Vegetarian' },
  { category: 'Savoury', name: 'Ham and gruyère toastie', price: '$10', description: 'On sourdough, with a small pickle.', tags: '' },
  { category: 'Cold', name: 'Fresh orange juice', price: '$5', description: 'Squeezed to order.', tags: '' },
  { category: 'Cold', name: 'Iced coffee', price: '$4.50', description: 'Poured over ice, with milk on the side if you like.', tags: '' },
  { category: 'Cold', name: 'Sparkling water', price: '$3', description: '', tags: '' }
];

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
          eyebrow: 'Bakery and café on Cooper Street',
          heading: 'Bread, buns and coffee, baked here every morning',
          lead: 'Sourdough from a long ferment, butter pastries folded over two days and coffee to go with them.',
          primaryLabel: 'See the menu',
          primaryLink: pageLink('menu'),
          secondaryLabel: 'Hours and directions',
          secondaryLink: pageLink('visit'),
          note: '9 Cooper Street. Tuesday to Friday from 7 am, weekends from 8 am.',
          image: sampleImage('bakery-counter', 'A glass counter of croissants, buns and sourdough loaves in morning light'),
          frameTitle: 'The cabinet, most mornings',
          caption: 'What the counter usually holds at opening: sourdough, buns and butter pastries.'
          // The picture's bread is in its lower part: anchoring the crop there puts the pastries, not the wall above
          // them, in a laptop's first screen.
        }, { overrides: { media: { base: { objectPosition: '50% 100%' } } } }),
        // 2. Address and the week's hours.
        b.place('visit.strip', {
          eyebrow: 'Come by',
          heading: 'On Cooper Street, six days a week',
          address: '9 Cooper Street\nOld Market',
          addressNote: 'Next to the flower stall. Step-free entrance.',
          addressLabel: 'Hours and directions',
          addressLink: pageLink('visit'),
          hours: WEEK,
          hoursNote: HOURS_NOTE,
          contactHeading: 'Ordering a cake or loaves?',
          contactText: 'Tell us the day and what you need; we reply to confirm.',
          ...PHONE,
          primaryLabel: 'Order ahead',
          primaryLink: pageLink('orders')
        }, muted),
        // 3. Signature products. Icons off: without pictures each bake opens on its name, never on four identical
        //    utensils.
        b.place('features.grid', {
          eyebrow: 'Baked today',
          heading: 'What the counter is known for',
          lead: 'What is in the cabinet changes by the day. These are the ones we bake most mornings.',
          items: [
            { image: sampleImage('sourdough', 'A sourdough loaf cut open to show its crumb'), title: 'Long-ferment sourdough', description: 'A slow, open-crumbed loaf with a dark crust.', linkLabel: '', link: { type: 'none', target: '' } },
            { image: sampleImage('buns', 'A tray of glazed cardamom buns'), title: 'Cardamom buns', description: 'Glazed and warm, on Saturdays and Sundays.', linkLabel: '', link: { type: 'none', target: '' } },
            { image: sampleImage('coffee-croissant', 'A flat white and a croissant on a marble table'), title: 'Butter croissants', description: 'Folded over two days, baked from 6 am.', linkLabel: '', link: { type: 'none', target: '' } },
            { image: sampleImage('pastry-case', 'Fruit tarts and almond croissants in the pastry case'), title: 'Tarts and almond croissants', description: 'Seasonal fruit, almond cream and a crisp case.', linkLabel: '', link: { type: 'none', target: '' } }
          ],
          showIcons: false
        }, { variant: { layout: 'four-columns' } }),
        // 4. The menu in brief.
        b.place('pricing.menu', {
          eyebrow: 'The short menu',
          heading: 'Coffee, bakes and a little lunch',
          lead: 'A few things from each part of the menu, with their prices.',
          linkLabel: 'See the whole menu',
          link: pageLink('menu'),
          items: ['Flat white', 'Cardamom latte', 'Butter croissant', 'Sourdough loaf', 'Toast with ricotta and honey', 'Ham and gruyère toastie'].map((name) => {
            const item = MENU.find((entry) => entry.name === name);
            if (!item) throw new Error(`No item called ${name} on the menu.`);
            return item;
          }),
          note: 'Please tell us about any allergy before you order. Seasonal items change through the year.'
          // No picture: the counter's bakes are pictured just above, and the seasonal notes below use the room, so
          // the short menu stands as a printed card.
        }, { variant: { layout: 'excerpt', tone: 'muted' } }),
        // 5. The story.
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
        // 6. Seasonal notes, from the collection.
        b.place('blog.posts', { collection: NOTES, eyebrow: 'Seasonal notes', heading: 'This season at the counter', lead: '', count: 2, columns: '2', showAuthor: false, showCategories: false, showReadMore: true, readMoreLabel: 'Read the note' }, { variant: { layout: 'grid' } }),
        // 7. Visit information.
        b.place('contact.details', {
          eyebrow: 'Visit',
          heading: 'Come in, or ring ahead',
          lead: 'We are a counter and eight seats. Dogs welcome on the pavement benches.',
          items: [
            { icon: 'map-pin', label: 'Address', value: '9 Cooper Street, Old Market', link: { type: 'page', target: '@page:visit' } },
            { icon: 'clock', label: 'Hours', value: 'Tuesday to Friday from 7 am, Saturday and Sunday from 8 am', link: { type: 'page', target: '@page:visit' } },
            { icon: 'phone', label: 'Phone', value: '+1 555 0177', link: { type: 'tel', target: '+15550177' } }
          ],
          actionLabel: ''
        }, muted),
        // 8. The enquiry.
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
        intro(b, { eyebrow: 'The menu', lead: 'Coffee from opening, the cabinet from the oven, and a little lunch until we close.' }),
        b.place('pricing.menu', { eyebrow: '', heading: '', lead: '', items: MENU, note: 'Please tell us about any allergy before you order. Seasonal items change through the year; order ahead if you need a loaf on a set day.' }),
        b.place('cta.banner', { eyebrow: '', heading: 'Need a loaf or a cake for a day?', lead: 'Two days of notice for loaves and boxes, a week for a celebration cake.', primaryLabel: 'Order ahead', primaryLink: pageLink('orders'), secondaryLabel: '' }, muted)
      ]),
      kitPage({ key: 'our-story', title: 'Our story', route: '/our-story/', description: 'How {siteName} bakes and why.' }, (b) => [
        intro(b, { eyebrow: 'Our story', lead: 'A small bakery that wanted to be the one on the corner.' }),
        b.place('content.media', {
          eyebrow: 'The bakery',
          heading: 'Slow dough, short list',
          note: 'Made here, every morning.',
          body: ['The bakery is a long room with a big oven and a counter at the front. We mix the sourdough the afternoon before and let it rise overnight, and the pastry is folded by hand across two days.', 'We keep the list short so that everything on it is good: a few breads, a few pastries, coffee and a little lunch.'],
          points: [{ text: 'Sourdough mixed the day before' }, { text: 'Pastry folded over two days' }, { text: 'Coffee roasted by a small roaster nearby' }],
          image: sampleImage('dough-hands', 'Hands shaping dough on a floured wooden bench'),
          actionLabel: '',
          linkLabel: ''
        }, { variant: { layout: 'media-end' } }),
        b.place('media.gallery', {
          eyebrow: 'The room',
          heading: 'A morning at the bakery',
          lead: 'The oven, the counter and the room before it fills.',
          images: [
            { image: sampleImage('cafe-interior', 'A small café with window seating and a long counter'), caption: 'Eight seats and a long counter', action: 'image' },
            { image: sampleImage('buns', 'A tray of glazed cardamom buns'), caption: 'Cardamom buns out of the oven', action: 'image' },
            { image: sampleImage('sourdough', 'A sourdough loaf cut open'), caption: 'Long-ferment sourdough, open-crumbed', action: 'image' }
          ]
        }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'Come by for breakfast', lead: 'Open Tuesday to Sunday: from 7 am on weekdays, 8 am at the weekend.', primaryLabel: 'Hours and directions', primaryLink: pageLink('visit'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'visit', title: 'Locations and hours', route: '/visit/', description: 'Where {siteName} is and when it is open.' }, (b) => [
        intro(b, { eyebrow: 'Visit', lead: 'One counter, eight seats and a bench outside.' }),
        b.place('visit.strip', {
          eyebrow: '',
          heading: '',
          labelLevel: 'h2',
          addressHeading: 'Our location',
          address: '9 Cooper Street\nOld Market',
          addressNote: 'Next to the flower stall. Step-free entrance and a low counter at one end.',
          hours: WEEK,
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
            ['Can I bring my dog?', 'Dogs are welcome at the benches on the pavement. Water bowls are by the door.'],
            ['Do you have oat or other plant milks?', 'We stock oat milk. Ask at the counter if you need something else.'],
            ['Is there step-free access?', 'Yes. The door is level with the pavement, and one end of the counter is lower.'],
            ['Can I pay by card?', 'Yes, by card or cash.']
          )
        })
      ]),
      // The header's action leads here on every page, so the page stays out of the menus (as Gather's quote page does).
      kitPage({ key: 'orders', title: 'Catering and orders', route: '/orders/', description: 'Order cakes, loaves and boxes ahead from {siteName}.', inMenu: false }, (b) => [
        intro(b, { eyebrow: 'Advance orders', lead: 'Order ahead for loaves, cakes and boxes. We ask for at least two days of notice and reply to confirm.' }),
        // What to know before asking: notice, collection and what is confirmed.
        inSection(b, b.place('block.facts', {
          heading: 'Before you order',
          headingLevel: 'h2',
          items: [
            { label: 'Notice', value: 'Two days for loaves and boxes; a week for a celebration cake' },
            { label: 'Collection', value: 'From the counter at 9 Cooper Street, in our opening hours' },
            { label: 'Confirmation', value: 'We reply to confirm what we can bake and the price; nothing is ordered until then' },
            { label: 'Allergies', value: 'Tell us in the enquiry; we cannot promise a kitchen free of any allergen' }
          ]
        })),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Order enquiry',
          lead: 'Start with the day you need it. Orders are collected from the counter; delivery is by arrangement, so ask. This is an enquiry: nothing is ordered until we confirm it with you.',
          fields: [
            field('Day you need it', 'date', 'date', { required: true, group: 'Your order' }),
            field('What you need', 'order', 'textarea', { required: true, placeholder: 'For example: one carrot cake for 10, and four sourdough loaves' }),
            field('Number of people', 'people', 'number', { minNumber: '1' }),
            field('Collection or delivery', 'fulfilment', 'select', { options: choices('Collect from the bakery', 'Ask about delivery') }),
            field('Your name', 'name', 'text', { required: true, group: 'About you' }),
            field('Email', 'email', 'email', { required: true }),
            field('Phone', 'phone', 'tel'),
            field('Allergies or dietary needs', 'dietary', 'textarea', { group: 'Anything else' })
          ],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send enquiry'
        }),
        b.place('content.steps', {
          eyebrow: 'How it works',
          heading: 'From your message to the box',
          lead: 'Two days of notice is usually enough; for a big order or a celebration cake, give us a week.',
          steps: [
            { title: 'Tell us what you need', description: 'The day, what and how many, and anything you cannot eat.' },
            { title: 'We reply to confirm', description: 'We confirm what we can bake, the price and when to collect.' },
            { title: 'Collect it at the counter', description: 'Your order is boxed and labelled with your name.' }
          ],
          actionLabel: '',
          actionLink: { type: 'none', target: '' }
        }, muted)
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
            body: ['Cardamom buns come out of the oven at eight on Saturdays and Sundays through the cold months.', 'If you want some kept for you, add them to an advance order.'].join('\n\n')
          },
          {
            title: 'A small change to our Sunday hours',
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
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Order ahead', ctaLink: pageLink('orders'), ctaStyle: 'secondary' })],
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
      })
    ]
  }
);

