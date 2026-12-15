/**
 * Juniper Table opens on a forkful of pasta, then the menus, a place laid for the visitor and three questions.
 * Dinner and lunch share one page. The bar keeps a separate list by measure. Short letters from the kitchen
 * follow the story of the room, and each has a page of its own. The table and private room forms are requests.
 */
import type { SiteKit } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { choices, dark, faqs, field, footerLinks, hours, intro, muted, privacyNotice, visitorPages, visitorTools } from './shared';

const PHONE = { phone: '+1 555 0142', phoneLink: { type: 'tel', target: '+15550142' } };
const ADDRESS = '14 Juniper Lane\nHarbour Quarter';

/** The week at the table, one row to a day, the closed day written out. */
const WEEK = hours(['Monday', 'Closed'], ['Tuesday', '5 pm to 10 pm'], ['Wednesday', '5 pm to 10 pm'], ['Thursday', '5 pm to 10 pm'], ['Friday', '5 pm to 11 pm'], ['Saturday', '12 noon to 3 pm, 5 pm to 11 pm'], ['Sunday', '12 noon to 3 pm, 5 pm to 8 pm']);
/** The same week, folded for the home page. */
const WEEK_SHORT = hours(['Tuesday to Thursday', '5 pm to 10 pm'], ['Friday and Saturday', '5 pm to 11 pm'], ['Sunday', '5 pm to 8 pm'], ['Weekend lunch', '12 noon to 3 pm'], ['Monday', 'Closed']);
const HOURS_NOTE = 'Times are local. Holiday hours are posted on this page a week ahead.';

const DINNER = [
  { category: 'Small plates', name: 'Warm olives with orange peel', price: '$6', description: 'Green and black olives, thyme and a little chilli.', tags: 'Shareable' },
  { category: 'Small plates', name: 'Whipped ricotta on grilled bread', price: '$11', description: 'Local honey, black pepper and lemon zest.', tags: 'Seasonal, Vegetarian' },
  { category: 'Small plates', name: 'Roasted honeynut squash', price: '$13', description: 'Browned butter, toasted seeds and sage.', tags: 'Seasonal, Vegetarian' },
  { category: 'Sides', name: 'Charred greens with garlic', price: '$7', description: 'Lemon and a little chilli oil.', tags: 'Vegetarian' },
  { category: 'Sides', name: 'Crisp potatoes with rosemary', price: '$7', description: 'Roasted twice, with sea salt.', tags: 'Vegetarian' },
  { category: 'Sides', name: 'Tomatoes with fennel seed', price: '$8', description: 'Sliced thick, with olive oil and torn basil.', tags: 'Vegan' },
  { category: 'Mains', name: 'Handmade pappardelle', price: '$22', description: 'Slow-cooked fennel and tomato ragù, parmesan and torn basil.', tags: '' },
  { category: 'Mains', name: 'Pan-roasted hake', price: '$29', description: 'Crisp skin, braised greens and lemon.', tags: '' },
  { category: 'Mains', name: 'Slow-roasted pork shoulder', price: '$32', description: 'For two to share: fennel pollen, pickled quince and burnt-honey jus, with the cooking juices in a jug.', tags: 'Shareable' },
  { category: 'Mains', name: 'Catch of the day', price: 'Market price', description: 'Whatever came in this morning, grilled with lemon and capers. Ask your server for today’s price.', tags: '' },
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
/**
 * Dishes from a menu by name, as the menu has them, so an excerpt starts out word for word as its menu. They are two
 * placements: a price changed on the menus page is changed on the home page's excerpt too, by hand.
 */
const pick = (menu: typeof DINNER, ...names: string[]) =>
  names.map((name) => {
    const dish = menu.find((item) => item.name === name);
    if (!dish) throw new Error(`No dish called ${name} on this menu.`);
    return dish;
  });
const MENU_NOTE = 'Please tell your server about any allergies before you order. Prices are in dollars.';

export const RESTAURANT_KIT: SiteKit = siteKit(
  {
    id: 'juniper-table',
    name: 'Juniper Table',
    description: 'A neighbourhood restaurant with dinner and lunch menus, a drinks list by measure and letters from the kitchen. Guests can check the week’s hours, get directions and request a table or a private room.',
    siteTypes: ['hospitality', 'business'],
    tags: ['restaurant', 'bistro', 'dinner', 'lunch', 'menu', 'reservations', 'private dining', 'wine list', 'kitchen journal'],
    sampleSiteName: 'Juniper Table',
    siteDescription: '{siteName} is a neighbourhood restaurant. See the menus, find us and ask for a table.',
    variation: 'terracotta-kitchen',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: seasonal plates, a long table by the window and a table for you.' }, (b) => [
        // 1. The menu laid open: the dish, large, and beside it the page it is on, with its price as large as a heading;
        //    under both the service times, the address, the phone and the way to reserve.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Hand-rolled pasta and harbour fish',
          dishName: 'Handmade pappardelle',
          dishPrice: '$22',
          lead: 'Slow-cooked fennel and tomato ragù, parmesan and torn basil.',
          primaryLabel: 'Request a table',
          primaryLink: pageLink('reservations'),
          secondaryLabel: 'Menus',
          secondaryLink: pageLink('menus'),
          note: '',
          links: [],
          facts: [
            { label: 'Dinner', text: 'Tuesday to Sunday, from 5 pm', link: { ...pageLink('home'), anchor: 'hours' } },
            { label: 'Find us', text: '14 Juniper Lane', link: pageLink('visit') },
            { label: 'Call', text: PHONE.phone, link: PHONE.phoneLink }
          ],
          image: sampleImage('forkful', 'A fork wound with broad ribbons of pappardelle in tomato and fennel ragù, two of them hanging loose')
        }, { variant: { layout: 'forkful' } }),
        // 2. The menus and the plates we are known for, in one: a few dishes from each menu as the menu sets them, with
        //    their prices, the way into each full menu and a plate beside them.
        b.place('pricing.menu', {
          eyebrow: '',
          heading: 'From the menu',
          lead: '',
          linkLabel: 'Dinner menu',
          link: { ...pageLink('menus'), anchor: 'dinner' },
          secondaryLinkLabel: 'Weekend lunch menu',
          secondaryLink: { ...pageLink('menus'), anchor: 'lunch' },
          items: [
            ...pick(DINNER, 'Pan-roasted hake', 'Whipped ricotta on grilled bread', 'Catch of the day').map((dish) => ({ ...dish, category: 'Dinner, from 5 pm' })),
            ...pick(LUNCH, 'Grilled flatbread with greens', 'Fish sandwich').map((dish) => ({ ...dish, category: 'Weekend lunch, from noon' }))
          ],
          note: 'Prices are in dollars. Please tell your server about any allergy before you order.',
          image: sampleImage('dish-fish', 'A crisp-skinned white fish fillet on braised greens with a lemon wedge')
        }, { variant: { layout: 'excerpt', tone: 'muted' }, overrides: { container: { base: { 'var:menuShare': 5 } } } }),
        // 3. A place laid for you: the linen hangs over the edge of the table and the invitation is read on it: the week,
        //    how to ask, the private room for a larger party, and the door. The masthead's "Hours and directions" jumps here.
        b.place('visit.strip', {
          eyebrow: '',
          heading: 'A plate or four courses',
          image: sampleImage('laid-linen', 'A hand setting down a fork on an ivory linen runner that hangs over the near edge of a dark table'),
          hoursHeading: '',
          hours: WEEK_SHORT,
          hoursNote: HOURS_NOTE,
          contactHeading: '',
          contactText: 'Walk in when there’s room. We hold tables for 15 minutes. Ask ahead for weekends and ring us for tonight.',
          ...PHONE,
          primaryLabel: 'Request a table',
          primaryLink: pageLink('reservations'),
          secondaryLabel: 'Seven to twelve? The private room',
          secondaryLink: pageLink('private-dining'),
          addressHeading: '',
          address: ADDRESS,
          addressNote: 'The entrance on the side street is step-free from the pavement.',
          addressLabel: 'Directions and the map',
          addressLink: pageLink('visit')
        }, { variant: { layout: 'linen', tone: 'inverse' }, anchor: 'hours' }),
        // 4. The three questions the invitation has not answered.
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Before you come',
          lead: '',
          items: faqs(
            ['Can you cook for allergies and dietary needs?', 'Tell us when you ask for a table and again when you sit down. The kitchen will tell you honestly what it can and cannot do; we will not guess.'],
            ['Can children come?', 'Yes. We have two high chairs, and the kitchen will make a small plate of pasta on request.'],
            ['Do you do takeaway?', 'Not at the moment. Please ask us in the restaurant if that changes.']
          )
        })
      ]),
      kitPage({ key: 'menus', title: 'Menus', route: '/menus/', description: 'The dinner and weekend lunch menus at {siteName}, with prices.' }, (b) => [
        intro(b, {
          lead: 'Dishes marked Seasonal change with the market. We serve the same drinks at lunch and dinner.',
          links: [
            { linkLabel: 'Dinner', link: { ...pageLink('menus'), anchor: 'dinner' } },
            { linkLabel: 'Weekend lunch', link: { ...pageLink('menus'), anchor: 'lunch' } },
            { linkLabel: 'Drinks', link: pageLink('drinks') }
          ]
        }, { tone: 'page', layout: 'centered' }),
        b.place('pricing.menu', { eyebrow: '', heading: 'Dinner', lead: 'Tuesday to Sunday, from 5 pm.', showNav: false, items: DINNER, note: MENU_NOTE }, { variant: { layout: 'folio' }, anchor: 'dinner', overrides: { root: { base: { paddingBlockStart: tok('space.xl') } } } }),
        b.place('pricing.menu', { eyebrow: 'Saturday and Sunday', heading: 'Weekend lunch', lead: 'From 12 noon to 3 pm, then the dinner menu from 5 pm.', items: LUNCH, note: 'Please tell your server about any allergy before you order.' }, { variant: { tone: 'muted', layout: 'folio' }, anchor: 'lunch' }),
        b.place('cta.banner', { eyebrow: '', heading: 'A table for dinner?', lead: 'For tonight, ring us. For another day, send us a request and we’ll check the book.', primaryLabel: 'Request a table', primaryLink: pageLink('reservations'), secondaryLabel: `Call ${PHONE.phone}`, secondaryLink: PHONE.phoneLink }, dark)
      ]),
      kitPage({ key: 'drinks', title: 'Drinks', route: '/drinks/', description: 'Wine by the glass, carafe or bottle and house drinks without alcohol at {siteName}.', inMenu: false }, (b) => [
        intro(b, {
          eyebrow: 'Lunch and dinner',
          heading: 'From the bar',
          lead: 'A short list of wines we like with the food we cook, and a trio of house drinks made with fruit and herbs.',
          links: [
            { linkLabel: 'Wine', link: { ...pageLink('drinks'), anchor: 'wine' } },
            { linkLabel: 'Without alcohol', link: { ...pageLink('drinks'), anchor: 'soft' } },
            { linkLabel: 'Food menus', link: pageLink('menus') }
          ],
          image: sampleImage('table-bread', 'A glass of red wine beside torn bread and a dish of olive oil')
        }, { layout: 'split-start' }),
        b.place('pricing.drinks', {
          eyebrow: '', heading: 'Wines', lead: 'A glass is 125 ml, a carafe 375 ml. Bottles are 750 ml.',
          items: [
            { group: 'White', name: 'Picpoul de Pinet', detail: 'Languedoc · Lemon, green apple and a salty finish. Try it with the hake.', first: '$9', second: '$24', third: '$44' },
            { name: 'Chenin blanc', detail: 'Swartland · Quince and pear, a little honey on the nose.', first: '$10', second: '$27', third: '$48' },
            { group: 'Rosé', name: 'Garnacha rosado', detail: 'Navarra · Pale pink, dry and bright with redcurrants.', first: '$9', second: '$24', third: '$44' },
            { group: 'Red', name: 'Dolcetto', detail: 'Piedmont · Black cherry and almond. Our pick with pappardelle.', first: '$11', second: '$30', third: '$54' },
            { name: 'Côtes du Rhône', detail: 'Southern Rhône · Pepper, plum and dried thyme.', first: '', second: '', third: '$52' }
          ],
          note: 'The open bottles change on Tuesdays. Ask us what we’re pouring.'
        }, { variant: { tone: 'muted', layout: 'rail' }, anchor: 'wine' }),
        b.place('pricing.drinks', {
          eyebrow: '', heading: 'Without alcohol', firstLabel: 'Glass', secondLabel: 'Jug for four', thirdLabel: '',
          items: [
            { name: 'Pear and bay', detail: 'Pressed pear, bay leaves and soda.', first: '$6', second: '$20' },
            { name: 'Bitter orange', detail: 'Orange peel and rosemary syrup, tonic, plenty of ice.', first: '$7', second: '$24' },
            { name: 'Black tea and plum', detail: 'Cold black tea and the juice from our roasted plums.', first: '$6', second: '$20' }
          ],
          actionLabel: 'Dinner and weekend lunch', actionLink: pageLink('menus')
        }, { variant: { layout: 'rail' }, anchor: 'soft' })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The kitchen and the room behind {siteName}.' }, (b) => [
        // One window on the lane, seen twice: the room in the afternoon, and the same corner after dark.
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'A window on Juniper Lane',
          headingLevel: 'h1',
          lead: 'We opened to cook the kind of dinner we wanted to eat on a Tuesday: a good plate, a glass of something and no hurry.',
          images: [
            { image: sampleImage('dining-room', 'Wooden tables set with linen napkins beside a tall window in the afternoon'), caption: 'By day: weekend lunch, from noon', action: 'none' },
            { image: sampleImage('table-evening', 'A table for two laid with linen, bread and a candle beside a dark window'), caption: 'After dark: dinner, from five', action: 'none' }
          ]
        }, { variant: { layout: 'window' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'Cooking for the people down the road',
          body: ['The kitchen buys from nearby growers and a fishmonger we can call by first name, and the pasta is rolled here each morning. When something is not good that week, it comes off the menu, and whatever is good goes on.', 'The pass is open to the room, so you can see the work from most tables. There are no set sittings: come for a plate at the window, or stay for four courses.']
        }),
        b.place('blog.posts', {
          collection: '@collection:kitchen', eyebrow: '', heading: 'Letters from the kitchen', lead: '',
          count: 3, columns: '3', imageShape: '3/2', showAuthor: false, showCategories: false
        }, { variant: { layout: 'grid', tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Come and see for yourself', lead: 'Ask for a table online, or ring us during opening hours.', primaryLabel: 'Request a table', primaryLink: pageLink('reservations'), secondaryLabel: 'All kitchen letters', secondaryLink: collectionLink('kitchen') })
      ]),
      kitPage({ key: 'private-dining', title: 'Private dining', route: '/private-dining/', description: 'The private room at {siteName} for seated dinners and lunches.' }, (b) => [
        // The company is at the table already, and one chair is pulled out.
        intro(b, {
          eyebrow: '',
          heading: 'The room at the back, all yours',
          lead: 'One long table for up to twelve, with a door of its own from the side street.',
          links: [{ linkLabel: 'Ask about a date', link: { ...pageLink('private-dining'), anchor: 'ask' } }],
          image: sampleImage('pulled-out-chair', 'Friends talking along the far side of a long table in a small room, and one empty chair pulled out on the near side')
        }, { layout: 'chair' }),
        // The room's one table: twelve chairs along it, and each question laid at a place with what a host needs to know.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Your own table, our kitchen',
          lead: 'Ask here, or ring +1 555 0142 during opening hours. We reply within two working days with a price for each guest; nothing is held or charged until we have confirmed it with you.',
          fields: [
            field('Date you have in mind', 'date', 'date', { required: true, minDate: 'today', group: 'Your table', hint: 'Two weeks is comfortable. Ask if yours is sooner.' }),
            field('Number of guests', 'guests', 'number', { required: true, minNumber: '2', maxNumber: '12', hint: 'Up to twelve at the one table.' }),
            field('Meal', 'meal', 'select', { options: choices('Lunch', 'Dinner', 'Not sure yet'), placeholder: 'Choose a meal', hint: 'A set menu of three or four courses.' }),
            field('Allergies or dietary needs', 'dietary', 'textarea', { hint: 'We write the menu with you, around anyone with an allergy, and agree it before the day.' }),
            field('Your name', 'name', 'text', { required: true, group: 'About you' }),
            field('Email', 'email', 'email', { required: true }),
            field('Phone', 'phone', 'tel'),
            field('Anything else', 'message', 'textarea')
          ],
          endpoint: '',
          accessKey: '',
          formName: 'private-dining',
          privacyNotice: privacyNotice('We use your details to plan the meal and send a price.'),
          successMessage: 'Thanks for asking about the private room. We’ll reply within two working days.',
          submitLabel: 'Send enquiry'
        }, { anchor: 'ask', variant: { tone: 'muted', layout: 'table' } })
      ]),
      kitPage({ key: 'visit', title: 'Location and hours', route: '/visit/', description: 'Where {siteName} is, when it is open and how to get there.' }, (b) => [
        // What a visitor will see on arriving: the address painted on the building, its corner carried on by the photograph,
        // with the way in round it. Then how to find it on foot, and the whole week beside that.
        intro(b, {
          eyebrow: '14',
          heading: 'Juniper Lane',
          lead: 'Five minutes’ walk from the harbour front, the second lane on the left. The door is round the corner, level with the pavement.',
          links: [{ linkLabel: 'Request a table', link: pageLink('reservations') }, { linkLabel: `Ring ${PHONE.phone}`, link: PHONE.phoneLink }],
          facts: [
            ...WEEK.map(({ days, time }) => ({ label: days, text: time.replace(', ', ',\n'), link: { type: 'none', target: '' } })),
            { label: 'Holidays', text: 'Posted here a week ahead', link: { type: 'none', target: '' } }
          ],
          image: sampleImage('street-corner', 'The corner of a worn red building on a wet street: an open door level with the pavement on its narrow side, two windows with set tables and two bicycle hoops on its long side')
        }, { tone: 'brand', layout: 'corner' }),
        // The map finds the place from its written address (Google Maps, loaded only when asked for), so the one
        // address an owner edits moves the map and the directions with it; no sample coordinates to forget.
        b.place('media.map', { eyebrow: '', heading: 'By bike or by car', provider: 'google', address: '14 Juniper Lane, Harbour Quarter', latitude: '', longitude: '', title: 'Map showing 14 Juniper Lane, Harbour Quarter', lead: 'There are rails for bikes on the lane outside. You can park on the street after 6 pm; we have no car park of our own.' }, { variant: { tone: 'muted', layout: 'row' } })
      ]),
      // The header's action leads here on every page, so the page stays out of the menus (as Gather's quote page does).
      kitPage({ key: 'reservations', title: 'Reservations', route: '/reservations/', description: 'Ask for a table at {siteName}.', inMenu: false }, (b) => [
        // The table's terms first (how many, when, and the private room for more), then the form.
        intro(b, {
          heading: 'Request a table',
          lead: 'We reply by email or phone to confirm. Until then nothing is booked.',
          links: [{ linkLabel: 'Go to the request form', link: { ...pageLink('reservations'), anchor: 'request' } }],
          image: sampleImage('table-bread', 'Torn bread, olive oil and a glass of red wine'),
          facts: [
            { label: 'At a table', text: 'One to six', link: { type: 'none', target: '' } },
            { label: 'Dinner', text: 'Tuesday to Sunday, from 5 pm', link: { type: 'none', target: '' } },
            { label: 'Lunch', text: 'Weekends, 12–3 pm', link: { type: 'none', target: '' } },
            { label: 'Seven to twelve', text: 'The private room', link: pageLink('private-dining') }
          ]
        }, { layout: 'split' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Your evening, or your lunch',
          lead: 'We are closed on Mondays. If the time you want is full, we will offer the nearest one we have. For tonight, ring +1 555 0142.',
          fields: [
            field('Day', 'date', 'date', { required: true, minDate: 'today', group: 'Your table' }),
            field('Time', 'time', 'select', { required: true, options: choices('12 noon', '1 pm', '5 pm', '6 pm', '7 pm', '8 pm', '9 pm'), placeholder: 'Choose a time', hint: 'Lunch at weekends. Dinner from 5 pm; the last table is at 7 pm on Sundays and 9 pm Tuesday to Saturday.' }),
            field('Number of guests', 'guests', 'number', { required: true, minNumber: '1', maxNumber: '6' }),
            field('Your name', 'name', 'text', { required: true, group: 'About you' }),
            field('Email', 'email', 'email', { required: true }),
            field('Phone', 'phone', 'tel'),
            field('Allergies or anything else we should know', 'message', 'textarea')
          ],
          endpoint: '',
          accessKey: '',
          formName: 'table-request',
          privacyNotice: privacyNotice('We use your details to check the time and reply about your table.'),
          // The times each day offers, from the hours above: the form steers a request away from Monday, weekday lunch and
          // a late Sunday table, and the owner keeps them with the hours.
          weeklyDate: 'date',
          weeklyChoice: 'time',
          weeklyTimes: ['Sat, Sun | 12 noon', 'Sat, Sun | 1 pm', 'Tue to Sun | 5 pm', 'Tue to Sun | 6 pm', 'Tue to Sun | 7 pm', 'Tue to Sat | 8 pm', 'Tue to Sat | 9 pm'].join('\n'),
          closedDayMessage: 'We are closed on Mondays. Please choose Tuesday to Sunday, or ring us.',
          unofferedTimeMessage: 'We don’t take tables at that time on the day you chose. That day, choose from: {times}.',
          successMessage: 'We’ve received your request. Please wait for our reply before making plans.',
          submitLabel: 'Send request'
        }, { variant: { layout: 'reservation' }, anchor: 'request' }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Prefer to call?',
          lead: 'We answer the phone during opening hours.',
          items: [
            { icon: 'phone', label: 'Phone', value: PHONE.phone, link: PHONE.phoneLink },
            { icon: 'mail', label: 'Email', value: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } },
            { icon: 'map-pin', label: 'Address', value: '14 Juniper Lane, Harbour Quarter', link: { type: 'page', target: '@page:visit' } },
            { icon: 'users', label: 'Parties above six', value: 'The private room, for up to twelve', link: { type: 'page', target: '@page:private-dining' } }
          ],
          actionLabel: ''
        }, muted)
      ]),
      ...visitorPages({
        search: 'Find a dish, check our hours or plan a dinner in the private room.',
        links: [['Dinner and lunch', pageLink('menus')], ['Drinks', pageLink('drinks')], ['Ask for a table', pageLink('reservations')], ['Private dining', pageLink('private-dining')], ['Location and hours', pageLink('visit')], ['Kitchen letters', collectionLink('kitchen')]],
        purpose: 'When you ask for a table, we use the date, time and party size to check the dining room. For private meals we also use your menu requests to work out a price.',
        email: 'hello@example.com'
      })
    ],
    collections: [
      {
        key: 'kitchen',
        settings: {
          name: 'Kitchen letters',
          singularName: 'Letter',
          route: '/kitchen/',
          kind: 'editorial',
          archivePreset: { layout: 'grid', show: { author: false } }
        },
        entryLayout: 'article',
        entries: [
          {
            title: 'The last minute of a pasta dish',
            slug: 'last-minute',
            publishedAt: '2026-10-16',
            draft: false,
            featuredImage: sampleRef('pasta-finish'),
            excerpt: 'The ribbons leave the water a little firm. Their last minute belongs to the ragù.',
            body: [
              'We tear the basil as the order comes in. By then the pan of fennel and tomato has been on the stove for most of the afternoon.',
              'A ladle of cloudy cooking water goes in with the pasta. For a few seconds the pan looks soupy. A few turns of the wrist and the sauce starts to cling to both sides of every ribbon.',
              'The same pasta comes in a smaller bowl at [weekend lunch](/menus/#lunch).'
            ].join('\n\n')
          },
          {
            title: 'A crate of small squash',
            slug: 'honeynut',
            publishedAt: '2026-09-25',
            draft: false,
            featuredImage: sampleRef('dish-squash'),
            excerpt: 'The honeynuts are small enough to hold in one hand. Two halves fit a bread plate.',
            body: [
              'The grower left us a crate at the side door on Tuesday. By five we had the first tray out of the oven and three people standing round it with spoons.',
              'We roast them cut side down until the edges catch. The seeds go back on top with sage and a spoonful of brown butter. Look for them among the [small plates](/menus/#dinner).'
            ].join('\n\n')
          },
          {
            title: 'The slice beside the window',
            slug: 'plum-tart',
            publishedAt: '2026-08-14',
            draft: false,
            featuredImage: sampleRef('dish-tart'),
            excerpt: 'Why we leave the plum tart to cool for an hour before the first slice.',
            body: [
              'The juice pools in little pockets under the plums. If we cut the tart straight from the oven, the first plate gets all the juice and the last one gets none.',
              'Left near the open window, the almond filling takes up the syrup. Just before dinner we move the tart to the pass and whip the cream by hand.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ...visitorTools(PHONE), ctaLabel: 'Request a table', ctaLink: pageLink('reservations'), ctaStyle: 'secondary' })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Seasonal plates from an open kitchen.',
        contactHeading: 'Find us',
        contact: [
          { label: '14 Juniper Lane, Harbour Quarter', link: { type: 'page', target: '@page:visit' } },
          { label: 'Dinner Tuesday to Sunday, from 5 pm', link: { type: 'none', target: '' } },
          { label: PHONE.phone, link: PHONE.phoneLink },
          { label: 'hello@example.com', link: { type: 'email', target: 'hello@example.com' } }
        ],
        legal: [{ label: 'Drinks', link: pageLink('drinks') }, { label: 'Kitchen letters', link: collectionLink('kitchen') }, ...footerLinks()],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
