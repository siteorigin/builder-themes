/**
 * Cruet's examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. They cover kinds of business other than a restaurant too (a bakery, a caterer, a food truck) and
 * carry no invented proof: no awards, ratings, certifications or customers, and no claim a dish is free of anything.
 */
import type { AiExample } from '@catalogue/pack';

export type { AiExample };

const NO_IMAGE = { assetId: null, alt: '' };

export const CRUET_EXAMPLES: AiExample[] = [
  {
    id: 'hero-split-restaurant',
    componentId: 'hero.split',
    keywords: ['home', 'homepage', 'hero', 'restaurant', 'dinner', 'reserve', 'table', 'bistro', 'landing'],
    description: 'Restaurant home page opening: one dish with its price, the way to ask for a table, and the hours. Picture: that dish on a fork from the side',
    variant: 'forkful',
    props: { eyebrow: '', heading: 'Fresh pasta and grilled fish', dishName: 'Mushroom tagliatelle', dishPrice: '$19', lead: 'Brown butter, thyme and parmesan.', primaryLabel: 'Request a table', primaryLink: '/reservations/', secondaryLabel: 'Menus', secondaryLink: '/menus/', note: '', links: [], facts: [{ label: 'Dinner', text: 'Wednesday to Sunday, from 6 pm', link: '/visit/' }], image: NO_IMAGE }
  },
  {
    id: 'hero-split-caterer',
    componentId: 'hero.split',
    keywords: ['home', 'homepage', 'hero', 'caterer', 'catering', 'events', 'wedding', 'weddings', 'quote', 'landing'],
    description: 'Caterer home page opening: who it cooks for, a quote request and sample menus. Picture: a laid table from above, bare in the middle',
    variants: { tone: 'inverse', layout: 'banquet' },
    props: { banquetBackdrop: 'cloth', eyebrow: '', heading: 'Catering for weddings and office lunches', lead: 'Cooked in our kitchen and served where you are.', primaryLabel: 'Request a quote', primaryLink: '/quote/', secondaryLabel: '', note: 'Menus to start from', links: [{ linkLabel: 'A garden lunch', link: '/menus/' }, { linkLabel: 'A standing supper', link: '/menus/' }], facts: [], image: NO_IMAGE, phoneImage: NO_IMAGE }
  },
  {
    id: 'hero-screenshot-bakery',
    componentId: 'hero.screenshot',
    keywords: ['hero', 'bakery', 'cafe', 'coffee', 'bread', 'pastry', 'breakfast', 'home'],
    description: 'Café or bakery opening: what is baked, the hours and the menu over a wide bread picture',
    variants: { layout: 'centered', frame: 'plain' },
    props: { eyebrow: '', heading: 'Loaves, tarts and coffee, baked here each morning', lead: '', primaryLabel: 'See the menu', primaryLink: '/menu/', secondaryLabel: '', note: '', facts: [{ label: 'Open', text: 'Wednesday to Sunday, from 8 am', link: '/visit/' }], image: NO_IMAGE, frameTitle: '', caption: '' }
  },
  {
    id: 'hero-centered-tea-room',
    componentId: 'hero.centered',
    keywords: ['hero', 'tea', 'simple', 'text', 'words', 'type'],
    description: 'An opening in words alone, for a small place with no picture to show yet',
    props: { eyebrow: '', heading: 'Tea, toast and cake by the slice', lead: 'A short menu, and a pot that stays warm while you read.', primaryLabel: 'See the menu', primaryLink: '/menu/', secondaryLabel: 'Visit us', secondaryLink: '/visit/', note: 'Closed on Mondays.' }
  },
  {
    id: 'visit-strip-hours',
    componentId: 'visit.strip',
    keywords: ['visit', 'hours', 'opening hours', 'address', 'location', 'find us', 'directions', 'contact', 'closed'],
    description: 'Address, opening hours and one next step in a band, with closed days written out',
    props: {
      eyebrow: 'Visit us',
      heading: 'Find us on Juniper Lane',
      addressHeading: 'Find us',
      address: '14 Juniper Lane\nHarbour Quarter',
      addressNote: 'Entrance on the side street.',
      hoursHeading: 'Opening hours',
      hours: [{ days: 'Tuesday to Thursday', time: '5 pm to 10 pm' }, { days: 'Friday and Saturday', time: '5 pm to 11 pm' }, { days: 'Monday', time: 'Closed' }],
      hoursNote: 'Times are local. Holiday hours are posted a week ahead.',
      contactHeading: 'Reserve a table',
      contactText: 'Walk-ins welcome when there is room.',
      primaryLabel: 'Request a table',
      primaryLink: '/reservations/'
    }
  },
  {
    id: 'visit-strip-next-stop',
    componentId: 'visit.strip',
    keywords: ['next stop', 'food truck', 'schedule', 'where', 'today', 'market', 'location'],
    description: 'A food truck’s next stop as the headline, with where, when and who to ask about events',
    variant: 'stop',
    props: { eyebrow: 'Next stop', heading: 'Saturday, Pier Market, from 11 am', address: 'Pier Market, Quay Street car park', addressNote: 'Changes are posted here first.', hoursHeading: 'Serving', hours: [{ days: 'Saturday', time: '11 am to 3 pm' }], contactHeading: 'Hire the truck', contactText: 'Parties, weddings and works lunches.', primaryLabel: 'Ask about an event', primaryLink: '/event-catering/' }
  },
  {
    id: 'pricing-menu-dinner',
    componentId: 'pricing.menu',
    keywords: ['menu', 'dinner', 'food', 'dishes', 'prices', 'starters', 'mains', 'dessert', 'restaurant'],
    description: 'A menu in categories with the price on each line and visible dietary words',
    props: {
      eyebrow: 'Dinner',
      heading: 'Dinner menu',
      lead: 'Tuesday to Sunday from 5 pm.',
      items: [
        { category: 'Small plates', name: 'Whipped ricotta on grilled bread', price: '$11', description: 'Local honey and black pepper.', tags: 'Vegetarian' },
        { category: 'Mains', name: 'Handmade pappardelle', price: '$22', description: 'Slow-cooked tomato and fennel ragù.', tags: '' },
        { category: 'Mains', name: 'Catch of the day', price: 'Market price, ask your server', description: 'Grilled with lemon and capers.', tags: '' },
        { category: 'Sweets', name: 'Olive oil cake', price: '$9', description: 'Candied citrus.', tags: '' }
      ],
      note: 'Please tell your server about any allergy before you order.'
    }
  },
  {
    id: 'pricing-menu-excerpt',
    componentId: 'pricing.menu',
    keywords: ['home', 'homepage', 'menu', 'excerpt', 'highlights', 'from the menu', 'prices', 'dishes', 'teaser'],
    description: 'A few dishes from each menu on the home page, priced as the menu prices them, and an optional plate beside them. Its links lead to the site’s own menu pages, so the example sets none',
    variant: 'excerpt',
    props: {
      eyebrow: 'From the menus',
      heading: 'What the kitchen is cooking',
      lead: 'A few plates from each menu, with their prices.',
      linkLabel: '',
      secondaryLinkLabel: '',
      items: [
        { category: 'Dinner, from 5 pm', name: 'Handmade pappardelle', price: '$22', description: 'Slow-cooked tomato and fennel ragù.', tags: '' },
        { category: 'Dinner, from 5 pm', name: 'Catch of the day', price: 'Market price', description: 'Grilled with lemon and capers.', tags: '' },
        { category: 'Weekend lunch, from noon', name: 'Fish sandwich', price: '$15', description: 'Pickled onion and tartare on a soft roll.', tags: '' }
      ],
      note: 'Please tell your server about any allergy before you order.',
      image: NO_IMAGE
    }
  },
  {
    id: 'content-media-rail',
    componentId: 'content.media',
    keywords: ['story', 'about', 'our kitchen', 'kitchen', 'short story', 'who we are', 'philosophy', 'no picture'],
    description: 'A short story about the kitchen set without a picture: the heading in a rail, a paragraph and a link to the rest beside it',
    variant: 'rail',
    props: { eyebrow: 'Our kitchen', heading: 'A small kitchen with a short list', body: ['We cook what the market has and change the menu when it changes. When something is not good that week, it comes off the list.'], note: '', points: [], image: NO_IMAGE, actionLabel: '', linkLabel: 'Read about the kitchen', link: '/about/' }
  },
  {
    id: 'pricing-menu-bakery',
    componentId: 'pricing.menu',
    keywords: ['menu', 'bakery', 'cafe', 'coffee', 'pastry', 'bread', 'breakfast'],
    description: 'A short café menu of coffee, bakes and a little lunch',
    variant: 'columns',
    props: {
      eyebrow: 'The short menu',
      heading: 'Coffee, bakes and a little lunch',
      items: [
        { category: 'Coffee and tea', name: 'Flat white', price: '$4.50', description: '', tags: '' },
        { category: 'Coffee and tea', name: 'Filter coffee', price: '$3.50', description: '', tags: '' },
        { category: 'Bakes', name: 'Butter croissant', price: '$4', description: 'Baked from 6 am.', tags: '' },
        { category: 'Bakes', name: 'Cardamom bun', price: '$4.50', description: 'Weekends only.', tags: 'Seasonal' }
      ],
      note: 'Tell us about any allergy before you order.'
    }
  },
  {
    id: 'schedule-truck-week',
    componentId: 'content.schedule',
    keywords: ['schedule', 'food truck', 'stops', 'week', 'locations', 'find us', 'times'],
    description: 'A food truck’s week as plain text: day, time, venue and place',
    props: {
      eyebrow: 'The week',
      heading: 'Where we are this week',
      lead: 'The usual week. Changes are posted here first.',
      items: [
        { day: 'Tuesday', time: '11:30 am to 2 pm', title: 'Dockside lunch', details: 'By the east gate.', place: 'Harbour Street, east gate' },
        { day: 'Saturday', time: '11 am to 3 pm', title: 'Saturday market', details: 'Last orders at 2:30 pm.', place: 'Old Market, north end' }
      ]
    }
  },
  {
    id: 'schedule-truck-painted',
    componentId: 'content.schedule',
    keywords: ['food', 'truck', 'home', 'opening', 'hero', 'where', 'week', 'stops'],
    description: 'A food truck’s home page opening: the truck, cut out from the side, standing on its week, one line per day, with a way to ask when none are set',
    variant: 'painted',
    props: {
      eyebrow: '',
      heading: 'Find the truck',
      headingLevel: 'h1',
      lead: 'Our usual week. If a stop changes, we post it here first.',
      linkLabel: 'See the menu',
      link: '/menu/',
      items: [
        { day: 'Thursday', time: '11:30 am to 2 pm', title: 'Station lunch', details: '', place: 'Mill Road, station yard' },
        { day: 'Saturday', time: '10 am to 2 pm', title: 'Saturday market', details: '', place: 'Corn Square, south side' }
      ],
      image: NO_IMAGE,
      vehicle: NO_IMAGE,
      emptyActionLabel: 'Ask us where we will be',
      emptyActionLink: '/contact/',
      actionLabel: 'Weather and changes',
      actionLink: '/find-us/'
    }
  },
  {
    id: 'features-grid-dishes',
    componentId: 'features.grid',
    keywords: ['dishes', 'signature', 'specials', 'products', 'features', 'food', 'event types', 'grid'],
    description: 'Three signature dishes or products, each with a short description and an optional link',
    props: {
      eyebrow: 'Signature plates',
      heading: 'From the kitchen this week',
      items: [
        { icon: 'utensils', title: 'Handmade pappardelle', description: 'Slow-cooked fennel and tomato ragù.' },
        { icon: 'utensils', title: 'Roasted honeynut squash', description: 'Browned butter and sage.', linkLabel: 'See the menu', link: '/menu/' },
        { icon: 'utensils', title: 'Plum and almond tart', description: 'A seasonal sweet, while the plums last.' }
      ]
    }
  },
  {
    id: 'content-steps-catering',
    componentId: 'content.steps',
    keywords: ['steps', 'process', 'how it works', 'catering', 'events', 'order', 'enquiry'],
    description: 'A four-step catering process from the brief to the clear-down',
    props: {
      eyebrow: 'How it works',
      heading: 'From first message to the last plate',
      steps: [
        { title: 'Tell us about the day', description: 'The date, the number of guests and where it is.' },
        { title: 'We reply with a quote', timing: 'Within two working days', description: 'A menu suggestion, the service and the price, in writing.' },
        { title: 'We plan it with you', timing: 'Two weeks before', description: 'Numbers, dietary needs and timings.' },
        { title: 'We cook, serve and clear', timing: 'On the day', description: 'The team arrives early and leaves the room as we found it.' }
      ],
      actionLabel: 'Request a quote',
      actionLink: '/quote/'
    }
  },
  {
    id: 'pricing-plans-service-formats',
    componentId: 'pricing.plans',
    keywords: ['packages', 'service', 'catering', 'set menu', 'prices', 'formats', 'drop-off', 'buffet'],
    description: 'Three ways a catering job can be served, priced per guest after a quote',
    props: {
      eyebrow: 'Service formats',
      heading: 'How it is served',
      plans: [
        { name: 'Drop-off', price: 'Priced per guest', priceNote: 'Delivered and set out', description: 'Food arrives ready to serve.', actionLabel: 'Request a quote', actionLink: '/quote/' },
        { name: 'Buffet', price: 'Priced per guest', priceNote: 'With a team', description: 'Our team sets up, serves and clears.', actionLabel: 'Request a quote', actionLink: '/quote/' }
      ]
    }
  },
  {
    id: 'faq-list-visit',
    componentId: 'faq.list',
    keywords: ['faq', 'questions', 'before you come', 'reservations', 'allergies', 'access', 'children'],
    description: 'Questions guests ask before they visit, answered plainly',
    props: {
      eyebrow: 'Before you come',
      heading: 'Questions guests ask',
      items: [
        { question: 'Do I need to reserve?', answer: 'Walk-ins are welcome when there is a table. At weekends it is wise to ask ahead.' },
        { question: 'Can you cook for allergies?', answer: 'Tell us when you ask for a table. The kitchen will say honestly what it can do.' },
        { question: 'Is there step-free access?', answer: 'The side entrance is step-free from the pavement.' }
      ]
    }
  },
  {
    id: 'media-gallery-kitchen',
    componentId: 'media.gallery',
    keywords: ['gallery', 'photos', 'pictures', 'food', 'room', 'kitchen', 'events'],
    description: 'A short gallery of the food and the room, each picture with a caption',
    props: { eyebrow: 'The room', heading: 'A look around', images: [{ image: NO_IMAGE, caption: 'The dining room, late afternoon' }, { image: NO_IMAGE, caption: 'Bread and oil on the table' }] }
  },
  {
    id: 'cta-banner-reserve',
    componentId: 'cta.banner',
    keywords: ['cta', 'reserve', 'book', 'banner', 'closing', 'order', 'quote'],
    description: 'A closing call to ask for a table, with a link to the menu',
    variant: 'inverse',
    props: { eyebrow: 'Dinner Tuesday to Sunday', heading: 'A table by the window is waiting for a request', lead: 'Tell us the day, the time and how many. We reply to confirm.', primaryLabel: 'Request a table', primaryLink: '/reservations/', secondaryLabel: 'Read the menu', secondaryLink: '/menu/' }
  },
  {
    id: 'contact-details-visit',
    componentId: 'contact.details',
    keywords: ['contact', 'phone', 'email', 'address', 'hours', 'reach us'],
    description: 'The ways to reach a restaurant or café, each as a link',
    props: { heading: 'Come in, or ring ahead', lead: 'We answer the phone during opening hours.', items: [{ icon: 'phone', label: 'Phone', value: '+1 555 0142', link: '/contact/' }, { icon: 'map-pin', label: 'Address', value: '14 Juniper Lane, Harbour Quarter' }] }
  }
];
