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
import { choices, field } from '../kits/shared';

/** A page's own title over its introduction, with nothing else said yet. */
const intro = (b: ContentBuilder, props: Record<string, unknown> = {}) => b.place('intro.page', { eyebrow: '', heading: '{pageTitle}', lead: '', ...props });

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
  lead: 'Sourdough, butter pastries and coffee to go with them. Say what is baked here and when the counter opens.',
  note: ''
};
/** A food truck's stop, in its own words: the visit strip's sample address and hours are a restaurant's. */
export const truckStop = {
  eyebrow: 'Next stop',
  heading: 'Where to find us next',
  addressHeading: 'Where',
  address: 'Market Square, by the east gate',
  addressNote: 'Any change to a stop is posted here first.',
  hoursHeading: 'Serving',
  hours: [{ days: 'Saturday', time: '11 am to 3 pm' }],
  hoursNote: 'Times are local.',
  contactHeading: 'Questions?',
  contactText: 'Message us before you set out.'
};
/** A table request: the day, time and party first, then who is asking. */
const tableFields = [
  field('Day', 'date', 'date', { required: true, group: 'Your table' }),
  field('Time', 'time', 'select', { required: true, options: choices('12 noon', '1 pm', '6 pm', '7 pm', '8 pm') }),
  field('Number of guests', 'guests', 'number', { required: true, minNumber: '1' }),
  field('Your name', 'name', 'text', { required: true, group: 'About you' }),
  field('Email', 'email', 'email', { required: true }),
  field('Phone', 'phone', 'tel'),
  field('Allergies or anything else we should know', 'message', 'textarea')
];
/** The packages' buttons, which start as an email to an example address, go to the quote request. */
const plans = () => ({ plans: defaultItems('pricing.plans', 'plans', () => ({ actionLabel: 'Request a quote', actionLink: pageLink('quote') })) });

export const CRUET_LAYOUTS: PageLayout[] = [
  // The page starters every theme offers by name: the same sections, in the same order.
  pageLayout({ id: 'intro', name: 'Page introduction', description: 'The page title on its own, ready for the sections you add.', category: 'other', tags: ['blank', 'simple', 'title'] }, (b) => [intro(b)]),
  pageLayout({ id: 'services', name: 'What we do', description: 'An introduction, a grid of what you cook or offer and a passage of text on a soft background.', category: 'services', tags: ['services', 'what we do', 'offer', 'dishes'] }, (b) => [
    intro(b),
    b.place('features.grid', { eyebrow: '' }),
    b.place('content.text', {}, muted)
  ]),
  pageLayout({ id: 'about', name: 'About', description: 'An introduction, the story beside a picture and the values behind the food.', category: 'about', tags: ['about', 'story', 'who we are', 'kitchen'] }, (b) => [
    intro(b),
    b.place('content.media', { image: sampleImage('kitchen-pass', 'Plated dishes on the pass under a warm lamp'), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('content.text', { eyebrow: '', heading: 'How we cook' }, muted)
  ]),
  pageLayout({ id: 'contact', name: 'Contact', description: 'An introduction, the ways to reach you and a contact form.', category: 'contact', tags: ['contact', 'get in touch', 'form', 'enquiry'] }, (b) => [
    intro(b),
    b.place('contact.details', { eyebrow: '' }),
    // Not connected to any form service until the author connects it.
    b.place('contact.form', { eyebrow: '', endpoint: '', accessKey: '' }, muted)
  ]),
  pageLayout({ id: 'pricing', name: 'Packages and prices', description: 'An introduction, set menus or packages side by side and the questions people ask about them.', category: 'pricing', tags: ['pricing', 'packages', 'set menu', 'prices'] }, (b) => [
    intro(b),
    b.place('pricing.plans', { eyebrow: '', ...plans() }),
    b.place('faq.list', { eyebrow: '', heading: 'Questions about pricing' }, muted)
  ]),
  pageLayout({ id: 'faq', name: 'Questions', description: 'An introduction and a list of questions with their answers.', category: 'faq', tags: ['faq', 'questions', 'answers', 'help'] }, (b) => [intro(b), b.place('faq.list', { eyebrow: '' })]),

  // Menus and visiting.
  pageLayout({ id: 'menu', name: 'Menu', description: 'An introduction, the menu in categories with links to each, and a closing call to book.', category: 'services', tags: ['menu', 'food', 'dishes', 'drinks', 'prices'] }, (b) => [
    intro(b, { lead: 'What we are cooking now.' }),
    b.place('pricing.menu', { eyebrow: '', heading: '' }),
    b.place('cta.banner', ctaLinks, muted)
  ]),
  pageLayout({ id: 'visit', name: 'Visit: hours and location', description: 'Where you are, when you are open and how to get there, with a map and the questions guests ask before they come.', category: 'contact', tags: ['visit', 'hours', 'location', 'opening hours', 'find us', 'directions'] }, (b) => [
    intro(b, { lead: 'Where we are, when we are open and how to reach us.' }),
    b.place('visit.strip', { ...bareVisit, ...visitLinks }),
    b.place('media.map', { eyebrow: '', heading: 'On the map' }, muted),
    b.place('faq.list', { eyebrow: '', heading: 'Before you come' })
  ]),
  pageLayout({ id: 'reservations', name: 'Reservations', description: 'An introduction, how a table is held, and a request form. A request is an enquiry until you reply.', category: 'contact', tags: ['reservations', 'book a table', 'booking', 'table', 'enquiry'] }, (b) => [
    intro(b, { lead: 'Tell us when and how many. We confirm every request by email or phone.' }),
    b.place('contact.form', { eyebrow: '', heading: 'Request a table', lead: 'Tell us the day, the time and how many. We reply to confirm.', fields: tableFields, submitLabel: 'Send request', endpoint: '', accessKey: '' }),
    b.place('contact.details', { eyebrow: '', heading: 'Prefer to call?' }, muted)
  ]),
  pageLayout({ id: 'process', name: 'How we work', description: 'An introduction, the steps from first message to the last plate and the questions people ask.', category: 'services', tags: ['process', 'how it works', 'steps', 'catering'] }, (b) => [
    intro(b),
    b.place('content.steps', { actionLabel: 'Request a quote', actionLink: pageLink('quote') }),
    b.place('faq.list', {}, muted)
  ]),
  pageLayout({ id: 'quote', name: 'Request a quote', description: 'An introduction and a grouped brief for an event: what, when, how many, where and how it is served.', category: 'contact', tags: ['quote', 'catering', 'event', 'enquiry', 'brief'] }, (b) => [
    intro(b, { lead: 'The more you tell us, the closer our first quote will be.' }),
    b.place('contact.form', { eyebrow: '', heading: 'Your event', endpoint: '', accessKey: '' })
  ]),
  pageLayout({ id: 'gallery', name: 'Gallery', description: 'An introduction, a gallery of the food, the room and the work, and a call to book.', category: 'portfolio', tags: ['gallery', 'photos', 'food', 'events'] }, (b) => [
    intro(b),
    b.place('media.gallery', { eyebrow: '' }),
    b.place('cta.banner', ctaLinks, muted)
  ]),
  pageLayout({ id: 'schedule', name: 'Where we are this week', description: 'An introduction, the stops of the week as a schedule and what to know before you come.', category: 'contact', tags: ['schedule', 'food truck', 'find us', 'stops', 'locations'] }, (b) => [
    intro(b),
    b.place('content.schedule', { eyebrow: '' }),
    b.place('faq.list', { eyebrow: '', heading: 'Before you come' }, muted)
  ]),

  // Home pages.
  pageLayout({ id: 'home-restaurant', name: 'Home: restaurant', description: 'A masthead hero, the visit strip, signature plates, the story beside a picture, questions and a call to book.', category: 'home', tags: ['home', 'restaurant', 'dinner', 'bistro'] }, (b) => [
    b.place('hero.split', { ...heroLinks, image: sampleImage('dining-room', 'Wooden tables laid with linen beside a tall window') }),
    b.place('visit.strip', { ...visitLinks, ...bareVisit }),
    b.place('features.grid', {}, muted),
    b.place('content.media', { image: sampleImage('kitchen-pass', 'Plated dishes on the pass'), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('faq.list', {}, muted),
    b.place('cta.banner', ctaLinks, dark)
  ]),
  pageLayout({ id: 'home-cafe', name: 'Home: café or bakery', description: 'A centred masthead hero, today at the counter, products in four columns, a short menu, the story and the visit.', category: 'home', tags: ['home', 'cafe', 'bakery', 'coffee', 'breakfast'] }, (b) => [
    b.place('hero.centered', { ...counterHero, primaryLabel: 'See the menu', primaryLink: pageLink('menu'), secondaryLabel: 'Visit us', secondaryLink: pageLink('visit') }),
    b.place('visit.strip', { ...bareVisit, contactHeading: 'Order ahead', contactText: 'Cakes and loaves by the day before.' }),
    b.place('features.grid', { eyebrow: 'Baked today', heading: 'From the counter' }, { variant: { layout: 'four-columns' } }),
    b.place('pricing.menu', { eyebrow: '', heading: 'The short menu' }, muted),
    b.place('content.media', { image: sampleImage('dough-hands', 'Hands shaping dough on a floured bench'), actionLabel: '', linkLabel: '' }, { variant: { layout: 'media-end' } }),
    b.place('cta.banner', { primaryLabel: 'Visit us', primaryLink: pageLink('visit'), secondaryLabel: '' }, dark)
  ]),
  pageLayout({ id: 'home-caterer', name: 'Home: caterer', description: 'An event-table hero, the kinds of event you cater, sample menus, a gallery, the process and a call to ask for a quote.', category: 'home', tags: ['home', 'caterer', 'catering', 'events'] }, (b) => [
    b.place('hero.split', {
      eyebrow: 'Catering for events of 20 to 300',
      heading: 'Long tables, good food and a team that stays out of your way',
      lead: 'Weddings, office lunches and celebrations, cooked fresh and served by people who care how the day goes.',
      primaryLabel: 'Request a quote',
      primaryLink: pageLink('quote'),
      secondaryLabel: 'See sample menus',
      secondaryLink: pageLink('menus'),
      image: sampleImage('garden-table', 'A long banquet table laid under trees')
    }),
    b.place('features.grid', { eyebrow: 'Events we cater', heading: 'Whatever the occasion' }, { variant: { layout: 'four-columns' } }),
    b.place('pricing.plans', { eyebrow: '', ...plans() }, muted),
    b.place('media.gallery', { eyebrow: '' }),
    b.place('content.steps', { actionLabel: 'Request a quote', actionLink: pageLink('quote') }, muted),
    b.place('faq.list'),
    b.place('cta.banner', { primaryLabel: 'Request a quote', primaryLink: pageLink('quote'), secondaryLabel: '' }, dark)
  ]),
  pageLayout({ id: 'home-foodtruck', name: 'Home: food truck', description: 'The next stop first, a short menu, the week as a schedule, the truck in pictures and a private-event offer.', category: 'home', tags: ['home', 'food truck', 'street food', 'mobile'] }, (b) => [
    b.place('visit.strip', { ...truckStop, headingLevel: 'h1' }, { variant: { layout: 'stop' } }),
    b.place('pricing.menu', { eyebrow: '', heading: 'The short menu' }, muted),
    b.place('content.schedule', { eyebrow: '', heading: 'This week' }),
    b.place('media.gallery', { eyebrow: '' }, muted),
    b.place('cta.banner', { primaryLabel: 'Ask about an event', primaryLink: pageLink('contact'), secondaryLabel: '' }, dark)
  ]),

  // Other kinds of page.
  pageLayout({ id: 'legal', name: 'Policy', description: 'A plain page for a privacy policy, terms or another policy: the title and the text in one reading column.', category: 'legal', tags: ['privacy', 'terms', 'policy', 'legal', 'cookies'] }, (b) => [
    intro(b),
    b.place('content.text', {
      eyebrow: '',
      heading: '',
      body: [
        '## Who we are',
        'Say who runs this website and how to reach you about this policy.',
        '## What we collect',
        'List what the site collects (reservation and enquiry forms, for example) and why.',
        '## How long we keep it',
        'Say how long you keep each kind of information, and how someone can ask you to remove theirs.'
      ].join('\n\n')
    }, { variant: { layout: 'stacked' } })
  ]),
  pageLayout({ id: 'blog', name: 'Notes', description: "An introduction, then the latest notes in a grid: seasonal news and what is new in the kitchen.", category: 'blog', tags: ['blog', 'news', 'notes', 'journal', 'seasonal'] }, (b) => [
    intro(b),
    b.place('blog.posts', { heading: '', count: 6 })
  ])
];
