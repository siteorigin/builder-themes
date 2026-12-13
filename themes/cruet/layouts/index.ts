/**
 * Cruet's page layouts: whole pages of its sections, offered when a page is added. Each placement gives only what
 * differs from the component's own defaults (its sample copy stays the component's), `{pageTitle}` is the new page's
 * title, and `pageLink('<key>')` reaches the project's page at `/<key>/` (`home`: Home), or no link when there is none.
 *
 * The first six keep their IDs: the Builder's Add page, its assistant and the posts importer ask for them by name.
 */
import type { PageLayout } from '@catalogue/content';
import { pageLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { defaultItems } from '../defaults';
import { CAFE_SHORT_MENU, CAFE_WEEK, COUNTER } from '../kits/cafe';
import { EVENT_TYPES, RUNNING_ORDER } from '../kits/caterer';
import { TRUCK_FLATBREADS, TRUCK_STOPS } from '../kits/foodtruck';
import { choices, faqs, field } from '../kits/shared';

/** A page's own title over its introduction, on the opening ground the header stands on, in the layout that suits it. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}, layout = 'default', tone = 'default') =>
  b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props }, { variant: { tone, layout } });

const muted = { variant: { tone: 'muted' } };
const dark = { variant: { tone: 'inverse' } };

/**
 * The sections' buttons. A component starts with none (a button needs a destination, which only the site knows), so
 * content gives each its label and its natural page; a site without that page gets no link and no label.
 */
const heroLinks = { primaryLabel: 'Reserve a table', primaryLink: pageLink('reservations'), secondaryLabel: 'See the menu', secondaryLink: pageLink('menu') };
const ctaLinks = { primaryLabel: 'Reserve a table', primaryLink: pageLink('reservations'), secondaryLabel: 'See the menu', secondaryLink: pageLink('menu') };
const visitLinks = { primaryLabel: 'Reserve a table', primaryLink: pageLink('reservations') };
/** A visit strip with no heading of its own sits under the page's title: its column titles are the next level down. */
export const bareVisit = { eyebrow: '', heading: '', labelLevel: 'h2' };
/** A café's or bakery's opening, in its own words: the components' sample copy is a restaurant's. */
export const counterHero = {
  eyebrow: 'Bakery and café',
  heading: 'Bread, buns and coffee, baked here every morning',
  lead: 'Sourdough, butter pastries and coffee to go with them, from the first tray until the counter is empty.',
  note: ''
};
/** A food truck's stop, in its own words: the visit strip's sample address and hours are a restaurant's. */
export const truckStop = {
  eyebrow: 'Next stop',
  heading: 'Where to find us next',
  addressHeading: 'Where',
  address: 'Old Market, north end',
  addressNote: 'Any change to a stop is posted here first.',
  hoursHeading: 'Serving',
  hours: [{ days: 'Saturday', time: '11 am to 3 pm' }],
  hoursNote: 'Times are local.',
  contactHeading: 'Questions?',
  contactText: 'Message us before you set out.'
};
/** Plates from the kitchen, a picture to each, where a section's sample entries have none. */
const plates = () => ({
  eyebrow: '',
  showIcons: false,
  items: [
    ['dish-pasta', 'Ribbons of hand-rolled pasta with a slow tomato and fennel sauce in a shallow bowl', 'Handmade pappardelle', 'Rolled this morning, in a slow-cooked ragù.'],
    ['dish-fish', 'A crisp-skinned white fish fillet on braised greens with a lemon wedge', 'Pan-roasted hake', 'Crisp skin, braised greens and lemon.'],
    ['dish-squash', 'Roasted squash with sage and pumpkin seeds on a plate', 'Roasted squash', 'Browned butter, toasted seeds and sage.'],
    ['dish-tart', 'A plum and almond tart with one slice cut, on a stoneware plate with cream', 'Plum and almond tart', 'Softly whipped cream on the side.']
  ].map(([media, alt, title, description]) => ({ image: sampleImage(media, alt), title, description, linkLabel: '', link: { type: 'none', target: '' } }))
});
/** Questions a caterer is asked, and the ones a truck is: the section's own are a restaurant's. */
const eventQuestions = () => ({
  eyebrow: '',
  heading: 'Questions before you ask',
  lead: 'If yours is not here, put it in your message and we will answer it.',
  items: faqs(
    ['What do you need from me first?', 'The date, a guest number, the place and the kind of event. The more we know, the closer the first quote.'],
    ['How do you handle allergies and dietary needs?', 'Tell us when you write. We plan the menu around them and label each dish at the table.'],
    ['Can I change the numbers?', 'Yes, up to a deadline that is written in your quote.'],
    ['When is the date confirmed?', 'When we have agreed the menu and the price with you. Until then nothing is booked.']
  )
});
const priceQuestions = () => ({
  eyebrow: '',
  heading: 'Questions about pricing',
  lead: 'If yours is not here, ask and we will answer it with your quote.',
  items: faqs(
    ['What does the price per guest include?', 'The food, its preparation and everything listed under the package. Anything else is written in your quote before you agree to it.'],
    ['Is delivery included?', 'Within 15 miles, yes. Further away there is a delivery fee, which your quote will show.'],
    ['Do you bring staff, plates and glasses?', 'With a seated dinner or a large event, yes. With lunch boxes we can add them.'],
    ['What if someone cannot eat a dish?', 'Tell us when you write and we will plan their plate with the rest of the menu.']
  )
});
const truckQuestions = () => ({
  eyebrow: '',
  heading: 'Before you set out',
  lead: 'If yours is not here, ask at the hatch or message us.',
  items: faqs(
    ['Is the schedule always right?', 'It is the plan. We update it when it changes, so check it before you set out, especially in bad weather.'],
    ['Do you take cards?', 'Yes, by card or cash at the hatch.'],
    ['Do you have vegetarian food?', 'Yes. Ask at the hatch, and tell us about any allergy before you order.'],
    ['Can you come to my event?', 'Often, yes. Tell us the date, the place and how many are coming.']
  )
});
/** A table request: the day, time and party first, then who is asking. */
const tableFields = [
  field('Day', 'date', 'date', { required: true, group: 'Your table' }),
  field('Time', 'time', 'select', { required: true, options: choices('12 noon', '1 pm', '6 pm', '7 pm', '8 pm'), placeholder: 'Choose a time' }),
  field('Number of guests', 'guests', 'number', { required: true, minNumber: '1' }),
  field('Your name', 'name', 'text', { required: true, group: 'About you' }),
  field('Email', 'email', 'email', { required: true }),
  field('Phone', 'phone', 'tel'),
  field('Allergies or anything else we should know', 'message', 'textarea')
];
/** The packages' buttons, which start as an email to an example address, go to the quote request. */
const plans = () => ({ plans: defaultItems('pricing.plans', 'plans', () => ({ actionLabel: 'Request a quote', actionLink: pageLink('quote') })) });

/** A policy's text, as the rich text blocks it is stored in. */
const heading = (text: string) => ({ type: 'h3', spans: [{ text }] });
const paragraph = (text: string) => ({ type: 'p', spans: [{ text }] });
/** The gallery's pictures, each with its caption. */
const pictures = (...shots: Array<[media: string, alt: string, caption: string]>) => ({
  images: shots.map(([media, alt, caption]) => ({ image: sampleImage(media, alt), caption, action: 'image', link: { type: 'none', target: '' } }))
});
/** What a caterer cooks for, compared on what decides it. */
const occasions = () => ({
  lead: '',
  nameLabel: 'Event',
  labelOne: 'Guests',
  labelTwo: 'Service',
  labelThree: 'Notice',
  items: EVENT_TYPES.map((e) => ({ title: e.title, summary: e.summary, one: e.guests, two: e.service, three: e.notice })),
  note: 'The numbers are a guide. If yours sits outside them, ask.',
  linkLabel: '',
  actionLabel: ''
});
/** The job as a running order: when, what happens, what comes of it. */
const runningOrder = () => ({ eyebrow: '', heading: 'The running order', lead: '', items: RUNNING_ORDER, emptyText: '', actionLabel: 'Request a quote', actionLink: pageLink('quote') });
const roomPictures = () =>
  pictures(
    ['sourdough', 'A sourdough loaf cut open to show its crumb', 'The loaf, cut once it has cooled'],
    ['dining-room', 'Wooden tables set with linen napkins beside a tall window', 'The corner table by the window'],
    ['dish-squash', 'Roasted squash with sage and pumpkin seeds on a plate', 'Roasted squash, while it lasts'],
    ['dough-hands', 'Hands shaping dough on a floured bench', 'Shaping, the night before'],
    ['coffee-croissant', 'A cup of coffee beside a croissant on a marble table', 'Coffee and something warm'],
    ['prep-kitchen', 'Starters being plated on a stainless steel counter', 'Plating up before service']
  );
const truckPictures = () =>
  pictures(
    ['truck-street', 'A rust-red food truck at dusk', 'Open at dusk'],
    ['truck-grill', 'Charred vegetables and flatbreads cooking on a flat-top grill', 'Everything off the grill'],
    ['street-dish', 'A charred flatbread wrap in a paper tray', 'To eat standing up'],
    ['truck-cook', 'A cook turning charred flatbreads with tongs on a smoking flat-top inside the truck', 'Turned by hand'],
    ['hatch-flatbread', 'A charred flatbread filled with chicken, herbs and pickled onion held out from the hatch', 'Flatbread, folded to order'],
    ['truck-market', 'The truck lit by string lights at an evening market', 'At the evening market']
  );
const eventPictures = () =>
  pictures(
    ['garden-platters', 'Hands passing a platter of roasted vegetables across a garden table', 'Platters, down the middle'],
    ['canapes', 'A slate tray of small tartlets and skewers', 'Canapés, passed by hand'],
    ['dessert-table', 'A tiered stand of small cakes, tarts and macarons', 'Something sweet to finish'],
    ['buffet', 'A buffet of roasted vegetables and grain salads', 'The buffet, just before the doors'],
    ['lunch-boxes', 'Kraft boxes of grain salad, chicken and fruit', 'Office lunches, every dish labelled'],
    ['tray-service', 'A server in a green apron carrying a round tray of canapés at a garden party', 'Service, all evening']
  );
/** The pairing the story section's sample words describe. */
const breadPicture = () => sampleImage('dough-hands', 'Hands shaping dough on a floured bench');

export const CRUET_LAYOUTS: PageLayout[] = [
  // The page starters every theme offers by name: the same sections, in the same order.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'What we do', description: 'An introduction, a grid of what you cook or offer and a passage of text on a soft background.', category: 'services', tags: ['services', 'what we do', 'offer', 'dishes'] }, (b) => [
    intro(b, { image: sampleImage('kitchen-pass', 'Plated dishes on the pass under a warm lamp') }, 'split'),
    b.place('features.grid', plates(), { variant: { layout: 'four-columns' } }),
    b.place('content.text', {}, muted)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, the story beside a picture and the values behind the food.', category: 'about', tags: ['about', 'story', 'who we are', 'kitchen'] }, (b) => [
    intro(b, { image: sampleImage('dining-room', 'Wooden tables set with linen napkins beside a tall window') }, 'step'),
    b.place('content.media', { note: 'Baked on the day, in small batches.', image: breadPicture(), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('content.text', { eyebrow: '', heading: 'How we cook' }, muted)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, the ways to reach you and a contact form.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry'] }, (b) => [
    intro(b, { lead: 'Ring, write or use the form. We answer every message ourselves.', image: sampleImage('table-bread', 'Torn bread, olive oil and a glass of red wine') }, 'split'),
    b.place('contact.details', { eyebrow: '' }),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', {
      eyebrow: '',
      heading: 'Send us a message',
      lead: 'For a question, a compliment or something we should put right.',
      fields: [field('Your name', 'name', 'text', { required: true }), field('Email', 'email', 'email', { required: true }), field('Message', 'message', 'textarea', { required: true })],
      endpoint: '',
      accessKey: ''
    }, muted)
  ]),
  pageLayout({ id: 'pricing', name: 'Packages and prices', description: 'An introduction, set menus or packages side by side and the questions people ask about them.', category: 'pricing', tags: ['pricing', 'packages', 'set menu', 'prices'] }, (b) => [
    intro(b, { lead: 'What is included, and what it costs per guest.', image: sampleImage('garden-platters', 'Hands passing a platter of roasted vegetables across a garden table') }, 'split-start'),
    b.place('pricing.plans', { eyebrow: '', ...plans() }),
    b.place('faq.list', priceQuestions(), muted)
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'An introduction, a list of questions with their answers and how to ask one that is missing.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [
    intro(b, {}, 'centered', 'brand'),
    b.place('faq.list', { eyebrow: '' }),
    b.place('contact.details', { eyebrow: '', heading: 'Ask us yourself' }, muted)
  ]),

  // Menus and visiting.
  pageLayout({ id: 'menu', name: 'Menu', description: 'An introduction, the menu in categories with links to each, and a closing call to book.', category: 'services', tags: ['menu', 'food', 'dishes', 'drinks', 'prices'] }, (b) => [
    intro(b, { lead: 'What we are cooking now.' }, 'centered'),
    b.place('pricing.menu', { eyebrow: '', heading: '', lead: '' }),
    // The page is the menu: its closing call goes to the table, or to whoever answers.
    b.place('cta.banner', { ...ctaLinks, secondaryLabel: 'Contact us', secondaryLink: pageLink('contact') }, muted)
  ]),
  pageLayout({ id: 'visit', name: 'Visit: hours and location', description: 'Where you are, when you are open and how to get there, with a map and the questions guests ask before they come.', category: 'contact', tags: ['visit', 'hours', 'location', 'opening hours', 'find us', 'directions'] }, (b) => [
    intro(b, { lead: 'Where we are, when we are open and how to reach us.', image: sampleImage('dining-room', 'Wooden tables set with linen napkins beside a tall window') }, 'step'),
    b.place('visit.strip', { ...bareVisit, ...visitLinks, phone: '+1 555 0134', phoneLink: { type: 'tel', target: '+15550134' } }),
    b.place('media.map', { eyebrow: '', heading: 'On the map' }, muted),
    b.place('faq.list', { eyebrow: '', heading: 'Before you come' })
  ]),
  pageLayout({ id: 'reservations', name: 'Reservations', description: 'An introduction, how a table is held, and a request form. A request is an enquiry until you reply.', category: 'contact', tags: ['reservations', 'book a table', 'booking', 'table', 'enquiry'] }, (b) => [
    intro(b, { lead: 'Tell us when and how many. We confirm every request by email or phone.', image: sampleImage('table-evening', 'A table for two laid with linen, wine glasses, bread and a candle beside a dark window') }, 'split'),
    b.place('contact.form', { eyebrow: '', heading: 'Request a table', lead: 'Tell us the day, the time and how many. We reply to confirm.', fields: tableFields, submitLabel: 'Send request', endpoint: '', accessKey: '' }, { variant: { layout: 'reservation' } }),
    b.place('contact.details', { eyebrow: '', heading: 'Prefer to call?' }, muted)
  ]),
  pageLayout({ id: 'process', name: 'How we work', description: 'An introduction, the steps from first message to the last plate and the questions people ask.', category: 'services', tags: ['process', 'how it works', 'steps', 'catering'] }, (b) => [
    intro(b, { image: sampleImage('garden-table', 'A long banquet table laid under trees') }, 'split'),
    b.place('content.schedule', runningOrder()),
    b.place('faq.list', eventQuestions(), muted)
  ]),
  pageLayout({ id: 'quote', name: 'Request a quote', description: 'An introduction and a grouped brief for an event: what, when, how many, where and how it is served.', category: 'contact', tags: ['quote', 'catering', 'event', 'enquiry', 'brief'] }, (b) => [
    intro(b, { lead: 'The more you tell us, the closer our first quote will be.', image: sampleImage('table-setting', 'Hands setting a plate and a folded napkin at the head of a long linen-covered table in a garden') }, 'split'),
    b.place('contact.form', { eyebrow: '', heading: 'The brief', endpoint: '', accessKey: '' }, { variant: { layout: 'brief' } })
  ]),
  pageLayout({ id: 'gallery', name: 'Gallery', description: 'An introduction, a gallery of the food, the room and the work, and a call to book.', category: 'portfolio', tags: ['gallery', 'photos', 'food', 'events'] }, (b) => [
    intro(b, {}, 'centered'),
    b.place('media.gallery', { eyebrow: '', ...roomPictures() }),
    b.place('cta.banner', ctaLinks, muted)
  ]),
  pageLayout({ id: 'schedule', name: 'Where we are this week', description: 'The stops of the week as the page’s opening, beside a picture, and what to know before you come.', category: 'contact', tags: ['schedule', 'food truck', 'find us', 'stops', 'locations'] }, (b) => [
    b.place('content.schedule', { eyebrow: '', heading: '{pageTitle}', headingLevel: 'h1', lead: 'Stops can change with the weather. When one does, we post the change here first.', items: TRUCK_STOPS, image: sampleImage('hatch-flatbread', 'A charred flatbread filled with chicken, herbs and pickled onion held out from the truck’s hatch') }, { variant: { layout: 'masthead' } }),
    b.place('faq.list', truckQuestions(), muted)
  ]),

  // Home pages.
  pageLayout({ id: 'home-restaurant', name: 'Home: restaurant', description: 'A masthead hero, the visit strip, signature plates, the story beside a picture, questions and a call to book.', category: 'home', tags: ['home', 'restaurant', 'dinner', 'bistro'] }, (b) => [
    b.place('hero.split', { ...heroLinks, image: sampleImage('dining-room', 'Wooden tables set with linen napkins beside a tall window') }, { variant: { layout: 'masthead' } }),
    b.place('visit.strip', { ...visitLinks, ...bareVisit }),
    b.place('features.grid', plates(), { variant: { layout: 'four-columns', tone: 'muted' } }),
    b.place('content.media', { eyebrow: 'Our kitchen', heading: 'The pass is open, so you can watch', note: '', points: [], body: ['We cook what the market has and change the menu when it changes. When something is not good that week, it comes off the list.'], image: sampleImage('kitchen-pass', 'Plated dishes on the pass under a warm lamp'), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('faq.list', {}, muted),
    b.place('cta.banner', ctaLinks, dark)
  ]),
  pageLayout({ id: 'home-cafe', name: 'Home: café or bakery', description: 'A centred masthead hero, today at the counter, products in four columns, a short menu, the story and the visit.', category: 'home', tags: ['home', 'cafe', 'bakery', 'coffee', 'breakfast'] }, (b) => [
    b.place('hero.centered', { ...counterHero, primaryLabel: 'See the menu', primaryLink: pageLink('menu'), secondaryLabel: 'Visit us', secondaryLink: pageLink('visit') }),
    b.place('visit.strip', { ...bareVisit, address: '9 Cooper Street\nOld Market', addressNote: 'A counter and eight seats.', hours: CAFE_WEEK, hoursNote: 'Times are local.', contactHeading: 'Order ahead', contactText: 'Cakes and loaves by the day before.' }),
    b.place('features.grid', { eyebrow: '', heading: 'From the counter', lead: 'What is in the cabinet changes by the day. These are there most mornings.', showIcons: false, items: COUNTER }, { variant: { layout: 'four-columns' } }),
    b.place('pricing.menu', { eyebrow: '', heading: 'The short menu', lead: 'A few things from the menu.', note: 'Please tell us about any allergy before you order.', items: CAFE_SHORT_MENU }, { variant: { layout: 'excerpt', tone: 'muted' } }),
    b.place('content.media', { note: 'Baked on the day, in small batches.', image: breadPicture(), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('cta.banner', { eyebrow: '', heading: 'Come while the trays are full', lead: 'The counter is fullest in the first hour. For a cake or a few loaves, ask us the day before.', primaryLabel: 'Visit us', primaryLink: pageLink('visit'), secondaryLabel: '' }, dark)
  ]),
  pageLayout({ id: 'home-caterer', name: 'Home: caterer', description: 'An event-table hero, the kinds of event you cater, sample menus, a gallery, the process and a call to ask for a quote.', category: 'home', tags: ['home', 'caterer', 'catering', 'events'] }, (b) => [
    b.place('hero.split', {
      eyebrow: 'Catering for 8 guests to 300',
      heading: 'Long tables, good food and a team that stays out of your way',
      lead: 'Weddings, office lunches and celebrations, cooked fresh and served by people who care how the day goes.',
      primaryLabel: 'Request a quote',
      primaryLink: pageLink('quote'),
      secondaryLabel: 'See sample menus',
      secondaryLink: pageLink('menus'),
      image: sampleImage('linen-table', 'Hands passing a platter of roasted vegetables across a linen-covered table, with salad, bread and white flowers')
    }, { variant: { layout: 'tablecloth' }, overrides: { container: { base: { 'var:copyShare': 6 } } } }),
    b.place('services.compare', { eyebrow: 'Events we cater', heading: 'Whatever the occasion', ...occasions() }),
    b.place('pricing.plans', { eyebrow: '', ...plans() }, muted),
    b.place('media.gallery', { eyebrow: '', heading: 'On the table', lead: 'Platters, trays and lunch boxes, as they reach your guests.', ...eventPictures() }),
    b.place('content.schedule', runningOrder()),
    b.place('faq.list', eventQuestions()),
    b.place('cta.banner', { eyebrow: '', heading: 'Tell us about your day', lead: 'The date, the place and how many are coming is enough to start. We will reply with a menu and a price.', primaryLabel: 'Request a quote', primaryLink: pageLink('quote'), secondaryLabel: '' }, dark)
  ]),
  pageLayout({ id: 'home-foodtruck', name: 'Home: food truck', description: 'The next stop first, the week as a schedule, a short menu, the truck in pictures and a private-event offer.', category: 'home', tags: ['home', 'food truck', 'street food', 'mobile'] }, (b) => [
    b.place('visit.strip', { ...truckStop, headingLevel: 'h1' }, { variant: { layout: 'stop' } }),
    b.place('content.schedule', { eyebrow: '', heading: 'This week', items: TRUCK_STOPS }, muted),
    b.place('pricing.menu', { eyebrow: '', heading: 'Hot off the flat-top', lead: 'The same menu at every stop, each one cooked to order.', showNav: false, note: 'Please tell us about any allergy before you order.', items: TRUCK_FLATBREADS }),
    b.place('media.gallery', { eyebrow: '', heading: 'At the truck', lead: 'The grill, the window and what comes out of it.', ...truckPictures() }, muted),
    b.place('cta.banner', { eyebrow: 'Private events', heading: 'Bring the truck to your event', lead: 'Tell us the date, the place and how many are coming, and we will reply with a menu.', primaryLabel: 'Ask about an event', primaryLink: pageLink('contact'), secondaryLabel: '' }, dark)
  ]),

  // Other kinds of page.
  pageLayout({ id: 'legal', name: 'Policy', description: 'A plain page for a privacy policy, terms or another policy: the title and a starting text in one reading column, to check against what your site does.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal', 'cookies'] }, (b) => [
    intro(b),
    b.place('content.text', {
      eyebrow: '',
      heading: 'What we do with your details',
      standfirst: false,
      body: [
        heading('Who we are'),
        paragraph('This policy covers this website and the messages sent through it. Write to us at the address on our contact page with any question about it.'),
        heading('What we collect'),
        paragraph('When you send a reservation or an enquiry, we receive the details you type into the form. We use them to reply to you and to look after your booking.'),
        heading('How long we keep it'),
        paragraph('We keep a message for as long as we need it to answer you and to look after your booking. Ask us to remove your details and we will.')
      ]
    }, { variant: { layout: 'stacked' } })
  ]),
  pageLayout({ id: 'blog', name: 'Notes', description: "An introduction, then the latest notes in a grid: seasonal news and what is new in the kitchen.", category: 'blog', tags: ['blog', 'news', 'notes', 'journal', 'seasonal'] }, (b) => [
    intro(b, {}, 'centered'),
    b.place('blog.posts', { heading: '', count: 6 })
  ])
];
