/**
 * The Juniper Table kit: an independent restaurant. Home runs masthead (its eyebrow names the street and the days, so
 * where and when are on the first screen), menu routes, signature plates, the story, hours and location, private
 * dining, questions and a way to reserve; the menus are text, in categories, and a reservation is
 * a request the restaurant answers. Pages: Home `/`, Menus `/menus/`, About `/about/`, Private dining
 * `/private-dining/`, Location and hours `/visit/`, Reservations `/reservations/`. Every address is a kit page.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { choices, dark, faqs, field, hours, inSection, intro, muted, requestNote } from './shared';

const PHONE = { phone: '+1 555 0142', phoneLink: { type: 'tel', target: '+15550142' } };
const ADDRESS = '14 Juniper Lane\nHarbour Quarter';

/** The week at the table, one row to a day, the closed day written out. */
const WEEK = hours(['Monday', 'Closed'], ['Tuesday', '5 pm to 10 pm'], ['Wednesday', '5 pm to 10 pm'], ['Thursday', '5 pm to 10 pm'], ['Friday', '5 pm to 11 pm'], ['Saturday', '12 noon to 3 pm, 5 pm to 11 pm'], ['Sunday', '12 noon to 8 pm']);
/** The same week, folded for the home page. */
const WEEK_SHORT = hours(['Tuesday to Thursday', '5 pm to 10 pm'], ['Friday and Saturday', '5 pm to 11 pm'], ['Saturday lunch', '12 noon to 3 pm'], ['Sunday', '12 noon to 8 pm'], ['Monday', 'Closed']);
const HOURS_NOTE = 'Times are local. Holiday hours are posted on this page a week ahead.';

const DINNER = [
  { category: 'Small plates', name: 'Warm olives with orange peel', price: '$6', description: 'Green and black olives, thyme and a little chilli.', tags: 'Shareable' },
  { category: 'Small plates', name: 'Whipped ricotta on grilled bread', price: '$11', description: 'Local honey, black pepper and lemon zest.', tags: 'Seasonal, Vegetarian' },
  { category: 'Small plates', name: 'Roasted honeynut squash', price: '$13', description: 'Browned butter, toasted seeds and sage.', tags: 'Seasonal, Vegetarian' },
  { category: 'Mains', name: 'Handmade pappardelle', price: '$22', description: 'Slow-cooked fennel and tomato ragù, parmesan and torn basil.', tags: '' },
  { category: 'Mains', name: 'Pan-roasted hake', price: '$29', description: 'Crisp skin, braised greens and lemon.', tags: '' },
  { category: 'Mains', name: 'Slow-roasted heritage pork shoulder with fennel pollen, pickled quince and burnt-honey jus', price: '$32', description: 'Served for two to share when the kitchen has it, with the cooking juices in a jug.', tags: 'Shareable' },
  { category: 'Mains', name: 'Catch of the day', price: 'Market price', description: 'Whatever came in this morning, grilled with lemon and capers. Ask your server for today’s price.', tags: '' },
  { category: 'Sides', name: 'Charred greens with garlic', price: '$7', description: '', tags: 'Vegetarian' },
  { category: 'Sides', name: 'Crisp potatoes with rosemary', price: '$7', description: '', tags: 'Vegetarian' },
  { category: 'Sweets', name: 'Plum and almond tart', price: '$10', description: 'Softly whipped cream.', tags: 'Seasonal' },
  { category: 'Sweets', name: 'Olive oil cake', price: '$9', description: 'Candied citrus and a spoon of crème fraîche.', tags: '' },
  { category: 'Sweets', name: 'Dark chocolate pot', price: '$9', description: 'Flaky salt and olive oil.', tags: '' }
];
const LUNCH = [
  { category: 'Weekend lunch', name: 'Soup of the day with bread', price: '$9', description: 'Ask what is on; always with the day’s bread.', tags: '' },
  { category: 'Weekend lunch', name: 'Grilled flatbread with greens', price: '$14', description: 'Whipped feta, herbs and chilli oil.', tags: 'Vegetarian' },
  { category: 'Weekend lunch', name: 'Fish sandwich', price: '$15', description: 'Pan-fried white fish, pickled onion and tartare on a soft roll.', tags: '' },
  { category: 'Weekend lunch', name: 'Pappardelle, small', price: '$16', description: 'The dinner pasta in a lunch-sized bowl.', tags: '' }
];
const MENU_NOTE = 'Please tell your server about any allergy before you order. Prices are in dollars; the dishes marked Seasonal change with the market.';

export const RESTAURANT_KIT: SiteKit = siteKit(
  {
    id: 'juniper-table',
    name: 'Juniper Table',
    description: 'An independent restaurant: a menu you can read, the hours and the way to reserve always close, and a quiet, warm table.',
    siteTypes: ['hospitality', 'business'],
    tags: ['restaurant', 'dinner', 'bistro', 'reservations', 'menu', 'private dining'],
    siteDescription: '{siteName} is a neighbourhood restaurant. See the menus, find us and ask for a table.',
    variation: 'terracotta-kitchen',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: seasonal plates, a long table by the window and a table for you.' }, (b) => [
        // 1. The masthead: what it is, where, when and the way to reserve.
        b.place('hero.split', {
          eyebrow: 'Juniper Lane · dinner Tuesday to Sunday',
          heading: 'Seasonal plates from an open kitchen',
          lead: 'A short menu that follows the market, a long table by the window and a kitchen you can see into.',
          primaryLabel: 'Request a table',
          primaryLink: pageLink('reservations'),
          note: 'Dinner from 5 pm, Tuesday to Sunday · lunch at weekends · 14 Juniper Lane',
          secondaryLabel: 'See the menus',
          secondaryLink: pageLink('menus'),
          image: sampleImage('dining-room', 'Wooden tables laid with linen and olive branches beside a tall window')
        }),
        // 2. The menu routes: each menu is its own way in.
        b.place('features.grid', {
          eyebrow: 'The menus',
          heading: 'Two ways to eat with us',
          lead: 'Both are written out in full on the menus page, with prices.',
          items: [
            { icon: 'utensils', title: 'Dinner', description: 'Tuesday to Sunday from 5 pm. Small plates from $6, mains from $22: hand-rolled pappardelle, pan-roasted hake, a slow pork shoulder.', linkLabel: 'Read the dinner menu', link: { ...pageLink('menus'), anchor: 'dinner' } },
            { icon: 'sun', title: 'Weekend lunch', description: 'Saturday and Sunday from noon. Four dishes, $9 to $16: soup with bread, a grilled flatbread, a fish sandwich and a small pasta.', linkLabel: 'Read the lunch menu', link: { ...pageLink('menus'), anchor: 'lunch' } }
          ]
        }, { variant: { layout: 'two-columns', tone: 'muted' } }),
        // 3. Signature plates, one without a picture to show the empty state is designed.
        b.place('features.grid', {
          eyebrow: 'Signature plates',
          heading: 'From the kitchen this week',
          lead: 'A few plates we cook most weeks, from whatever the market has that morning.',
          items: [
            { image: sampleImage('dish-pasta', 'Ribbons of hand-rolled pasta in a slow tomato and fennel sauce'), title: 'Handmade pappardelle', description: 'Slow-cooked fennel and tomato ragù, parmesan and torn basil.', linkLabel: '', link: { type: 'none', target: '' } },
            { image: sampleImage('dish-squash', 'Roasted honeynut squash with browned butter and sage'), title: 'Roasted honeynut squash', description: 'Browned butter, toasted seeds and sage.', linkLabel: '', link: { type: 'none', target: '' } },
            { image: sampleImage('dish-fish', 'A crisp-skinned white fish fillet on braised greens'), title: 'Pan-roasted hake', description: 'Crisp skin, braised greens and lemon.', linkLabel: '', link: { type: 'none', target: '' } },
            { image: { assetId: null, alt: '' }, title: 'Catch of the day', description: 'Whatever came in this morning, grilled with lemon and capers.', linkLabel: '', link: { type: 'none', target: '' } }
          ]
        }, { variant: { layout: 'four-columns' } }),
        // 4. The story, short.
        b.place('content.media', {
          eyebrow: 'Our kitchen',
          heading: 'A small kitchen with a short list',
          note: 'Fewer things, cooked properly.',
          body: [
            'We cook what the market has and change the menu when it changes. Most dishes are made from scratch in the room you are sitting in, and the pass is open so you can see it.',
            'We are a small team, and the list is short on purpose.'
          ],
          points: [{ text: 'Pasta rolled by hand each day' }, { text: 'A menu that changes with the market' }, { text: 'Water and bread on the table' }],
          image: sampleImage('kitchen-pass', 'Plated dishes on the kitchen pass under a warm lamp'),
          actionLabel: '',
          actionLink: { type: 'none', target: '' },
          linkLabel: 'More about us',
          link: pageLink('about')
        }, { variant: { layout: 'media-end', tone: 'muted' } }),
        // 5. Hours and location.
        b.place('visit.strip', {
          eyebrow: 'Hours and location',
          heading: 'Find us on Juniper Lane',
          address: ADDRESS,
          addressNote: 'Entrance on the side street. Step-free from the pavement.',
          addressLabel: 'Full details and the map',
          addressLink: pageLink('visit'),
          hours: WEEK_SHORT,
          hoursNote: HOURS_NOTE,
          contactHeading: 'Ask for a table',
          contactText: 'Walk-ins are welcome when there is room. We hold a table for 15 minutes.',
          ...PHONE,
          primaryLabel: 'Request a table',
          primaryLink: pageLink('reservations')
        }),
        // 6. Private dining.
        b.place('content.media', {
          eyebrow: 'Private dining',
          heading: 'The room at the back, for your table',
          note: 'Up to twelve at one table.',
          body: ['A long table for up to twelve seated, set with the same plates and cooked by the same kitchen. We plan the menu with you in advance.'],
          points: [{ text: 'Seated dinners and lunches for small groups' }, { text: 'Menu set with you beforehand' }, { text: 'Tell us about any allergies at the start' }],
          image: sampleImage('private-room', 'A long wooden table laid for ten in a small private room'),
          actionLabel: '',
          actionLink: { type: 'none', target: '' },
          linkLabel: 'Ask about the room',
          link: pageLink('private-dining')
        }, { variant: { layout: 'default', tone: 'muted' } }),
        // 7. Questions.
        b.place('faq.list', {
          eyebrow: 'Before you come',
          heading: 'Questions guests ask',
          items: faqs(
            ['Do I need to reserve?', 'Walk-ins are welcome when there is a table. At weekends it is wise to ask for one ahead of time; send a request from the reservations page and we reply to confirm.'],
            ['Can you cook for allergies and dietary needs?', 'Tell us when you ask for a table and again when you sit down. The kitchen will tell you honestly what it can and cannot do; we will not guess.'],
            ['Is there step-free access?', 'The entrance on the side street is step-free from the pavement. Tell us if you need anything else.'],
            ['Do you take large groups?', 'Groups of up to twelve can use the private room. For larger parties, send us the date and numbers and we will see what is possible.'],
            ['Can children come?', 'Yes. We have two high chairs, and the kitchen will make a small plate of pasta on request.'],
            ['Do you do takeaway?', 'Not at the moment. Please ask us in the restaurant if that changes.']
          )
        }),
        // 8. The way to book.
        b.place('cta.banner', {
          eyebrow: 'Dinner Tuesday to Sunday',
          heading: 'A table by the window is waiting for a request',
          lead: 'Tell us the day, the time and how many. We reply to confirm.',
          primaryLabel: 'Request a table',
          primaryLink: pageLink('reservations'),
          secondaryLabel: 'Read the menus',
          secondaryLink: pageLink('menus')
        }, dark)
      ]),
      kitPage({ key: 'menus', title: 'Menus', route: '/menus/', description: 'The dinner and weekend lunch menus at {siteName}, with prices.' }, (b) => [
        intro(b, { eyebrow: 'The menus', lead: 'Written out in full, and changed when the market changes. Dishes marked Seasonal come and go.' }),
        b.place('pricing.menu', { eyebrow: 'Dinner', heading: 'Dinner menu', lead: 'Tuesday to Sunday from 5 pm.', items: DINNER, note: MENU_NOTE }, { anchor: 'dinner' }),
        b.place('pricing.menu', { eyebrow: 'Saturday and Sunday', heading: 'Weekend lunch', lead: 'From 12 noon, until 3 pm on Saturday and 8 pm on Sunday.', items: LUNCH, note: 'Please tell your server about any allergy before you order.' }, { ...muted, anchor: 'lunch' }),
        b.place('cta.banner', { eyebrow: '', heading: 'Hungry already?', lead: 'Ask for a table and we will find you one.', primaryLabel: 'Request a table', primaryLink: pageLink('reservations'), secondaryLabel: 'Find us', secondaryLink: pageLink('visit') }, dark)
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The kitchen and the room behind {siteName}.' }, (b) => [
        intro(b, { eyebrow: 'About', lead: 'A neighbourhood restaurant with a short menu and a long table.' }),
        b.place('content.media', {
          eyebrow: 'The kitchen',
          heading: 'Cooking for the people down the road',
          note: 'A short menu and a long table.',
          body: ['We opened to cook the kind of dinner we wanted to eat on a Tuesday: a short menu, a good glass of something and no hurry.', 'The kitchen buys from nearby growers and a fishmonger we can call by first name, and rolls the pasta each morning. When something is not good that week, it comes off the menu.'],
          points: [{ text: 'A short menu that changes with the market' }, { text: 'Pasta and bread made here' }, { text: 'Open kitchen, so you see the work' }],
          image: sampleImage('kitchen-pass', 'Plated dishes on the kitchen pass under a warm lamp'),
          actionLabel: '',
          linkLabel: ''
        }, { variant: { layout: 'media-end' } }),
        b.place('media.gallery', {
          eyebrow: 'The room',
          heading: 'A look around',
          lead: 'Tables, plates and the kitchen as it is on an ordinary evening.',
          images: [
            { image: sampleImage('dining-room', 'Wooden tables laid with linen beside a tall window'), caption: 'Linen-laid tables by the window', action: 'image' },
            { image: sampleImage('table-bread', 'Torn bread, olive oil and a glass of red wine'), caption: 'Bread and oil on the table', action: 'image' },
            { image: sampleImage('dish-tart', 'A plum and almond tart with one slice cut'), caption: 'Plum and almond tart', action: 'image' }
          ]
        }, muted),
        b.place('cta.banner', { eyebrow: '', heading: 'Come and see for yourself', lead: 'Request a table, or call us on +1 555 0142.', primaryLabel: 'Request a table', primaryLink: pageLink('reservations'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'private-dining', title: 'Private dining', route: '/private-dining/', description: 'The private room at {siteName} for seated dinners and lunches.' }, (b) => [
        intro(b, { eyebrow: 'Private dining', lead: 'A long table in the room at the back, for up to twelve seated.' }),
        b.place('content.media', {
          eyebrow: 'The room',
          heading: 'Your own table, our kitchen',
          note: 'The menu is agreed in writing before the day.',
          body: ['The private room has its own door from the side street and a table for up to twelve. We write the menu with you, usually three or four courses served to the table, and plan it around anyone who has allergies or does not eat certain foods.'],
          points: [{ text: 'Seated dinners and lunches for up to twelve' }, { text: 'A set menu planned with you beforehand' }, { text: 'Menu and price agreed in writing before the day' }],
          image: sampleImage('private-room', 'A long wooden table laid for ten in a small private room'),
          actionLabel: '',
          linkLabel: ''
        }, { variant: { layout: 'media-end' } }),
        // What a host needs to know before asking, beside the form.
        inSection(b, b.place('block.facts', {
          heading: 'The room at a glance',
          items: [
            { label: 'Seats', value: 'Up to 12 at one table' },
            { label: 'Service', value: 'A set menu of three or four courses, served to the table' },
            { label: 'Menu', value: 'Written with you and agreed in writing before the day' },
            { label: 'Notice', value: 'Two weeks is comfortable; ask if your date is sooner' },
            { label: 'Price', value: 'Quoted per guest after your enquiry; nothing is charged by this form' }
          ]
        })),
        b.place('contact.form', {
          eyebrow: 'Ask about the room',
          heading: 'Tell us about your evening',
          lead: 'This is an enquiry. We reply within two working days to talk it through; nothing is held until we have confirmed it.',
          fields: [
            field('Your name', 'name', 'text', { required: true, group: 'About you' }),
            field('Email', 'email', 'email', { required: true }),
            field('Phone', 'phone', 'tel'),
            field('Date you have in mind', 'date', 'date', { required: true, group: 'Your table' }),
            field('Number of guests', 'guests', 'number', { required: true, minNumber: '2', maxNumber: '12' }),
            field('Meal', 'meal', 'select', { options: choices('Lunch', 'Dinner', 'Not sure yet') }),
            field('Allergies or dietary needs', 'dietary', 'textarea'),
            field('Anything else', 'message', 'textarea')
          ],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send enquiry'
        }, muted)
      ]),
      kitPage({ key: 'visit', title: 'Location and hours', route: '/visit/', description: 'Where {siteName} is, when it is open and how to get there.' }, (b) => [
        intro(b, { eyebrow: 'Visit', lead: 'Where we are, when we are open and how to reach us.' }),
        b.place('visit.strip', {
          eyebrow: '',
          heading: '',
          address: ADDRESS,
          addressNote: 'Entrance on the side street. Step-free from the pavement; ask us if you need anything else.',
          hours: WEEK,
          hoursNote: HOURS_NOTE,
          contactHeading: 'Questions or a table',
          contactText: 'Ring us during opening hours, or ask for a table online.',
          ...PHONE,
          primaryLabel: 'Request a table',
          primaryLink: pageLink('reservations')
        }),
        b.place('media.map', { eyebrow: '', heading: 'On the map', address: '14 Juniper Lane, Harbour Quarter', lead: 'Walking from the harbour, take the second lane on the left.' }, muted),
        inSection(b, b.place('block.facts', { heading: 'Getting here', items: [{ label: 'On foot', value: 'Five minutes from the harbour front' }, { label: 'By bike', value: 'Rails on the lane outside' }, { label: 'By car', value: 'Street parking after 6 pm; no car park of our own' }] }))
      ]),
      kitPage({ key: 'reservations', title: 'Reservations', route: '/reservations/', description: 'Ask for a table at {siteName}.' }, (b) => [
        intro(b, { eyebrow: 'Reservations', lead: requestNote }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Request a table',
          lead: 'Tell us the day, the time and how many. For parties above six, or for the private room, use the private dining page.',
          fields: [
            field('Your name', 'name', 'text', { required: true }),
            field('Email', 'email', 'email', { required: true }),
            field('Phone', 'phone', 'tel'),
            field('Day', 'date', 'date', { required: true }),
            field('Time', 'time', 'select', { required: true, options: choices('12 noon', '1 pm', '5 pm', '6 pm', '7 pm', '8 pm', '9 pm') }),
            field('Number of guests', 'guests', 'number', { required: true, minNumber: '1', maxNumber: '6' }),
            field('Allergies or anything else we should know', 'message', 'textarea')
          ],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send request'
        }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Prefer to call?',
          lead: 'We answer the phone during opening hours.',
          items: [
            { icon: 'phone', label: 'Phone', value: '+1 555 0142', link: { type: 'tel', target: '+15550142' } },
            { icon: 'mail', label: 'Email', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
            { icon: 'map-pin', label: 'Address', value: '14 Juniper Lane, Harbour Quarter', link: { type: 'page', target: '@page:visit' } }
          ]
        }, muted)
      ])
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Request a table', ctaLink: pageLink('reservations'), ctaStyle: 'secondary' })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Seasonal plates from an open kitchen.',
        contactHeading: 'Find us',
        contact: [
          { label: '14 Juniper Lane, Harbour Quarter', link: { type: 'page', target: '@page:visit' } },
          { label: '+1 555 0142', link: { type: 'tel', target: '+15550142' } },
          { label: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
