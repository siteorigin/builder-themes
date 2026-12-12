/**
 * Purlin's examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. They are written for kinds of business other than the theme's own house sample (a plumber), and
 * every one is plain and carries no invented proof: no reviews, ratings, prices, licences or years in business.
 */
import type { AiExample } from '@catalogue/pack';

export type { AiExample };

const NO_IMAGE = { assetId: null, alt: '' };

export const PURLIN_EXAMPLES: AiExample[] = [
  {
    id: 'hero-split-service-area',
    componentId: 'hero.split',
    keywords: ['home', 'homepage', 'hero', 'landing', 'trade', 'service', 'electrician', 'plumber', 'local', 'quote'],
    description: 'Home page opening for a local trade: the service and the area, a quote action and a call',
    props: { eyebrow: 'Electrician in Fernhill', heading: 'Rewires, repairs and new circuits, done tidily', lead: 'We cover Fernhill, Ashgrove and Riverside. Tell us what you need and we will come back with a clear quote.', primaryLabel: 'Request a quote', primaryLink: '/contact/', secondaryLabel: 'See our services', secondaryLink: '/services/', image: NO_IMAGE, services: [{ label: 'Fault finding', note: 'Tripping circuits, dead sockets', link: '/services/' }, { label: 'Lighting', note: 'Indoors and in the garden', link: '/services/' }, { label: 'Rewires', note: 'One room or the whole house', link: '/services/' }] }
  },
  {
    id: 'hero-split-booking-request',
    componentId: 'hero.split',
    keywords: ['hero', 'booking', 'garage', 'workshop', 'car', 'mot', 'service', 'groomer', 'dog', 'appointment'],
    description: 'Opening for a business that takes booking requests rather than confirmed bookings',
    props: { eyebrow: 'Car servicing and repairs', heading: 'Servicing and repairs for the cars on your street', lead: 'Send us the details and a preferred day. We will reply to confirm, or to suggest another time.', primaryLabel: 'Request a booking', primaryLink: '/book/', secondaryLabel: 'Location and hours', secondaryLink: '/contact/', image: NO_IMAGE }
  },
  {
    id: 'hero-centered-notice',
    componentId: 'hero.centered',
    keywords: ['hero', 'closed', 'notice', 'holiday', 'announcement', 'seasonal', 'banner'],
    description: 'A plain page opening for an announcement, such as holiday hours or a service change',
    variant: 'muted',
    props: { eyebrow: 'Holiday hours', heading: 'We are closed over the holiday', lead: 'The phone line and the enquiry form are checked again on the first working day.', primaryLabel: 'Send an enquiry', primaryLink: '/contact/' }
  },
  {
    id: 'features-grid-services',
    componentId: 'features.grid',
    keywords: ['services', 'what we do', 'features', 'trade', 'list', 'offer', 'repair', 'installation'],
    description: 'The main services as ruled rows, each with a one-line description and a link to its page',
    props: {
      eyebrow: 'What we do',
      heading: 'Our services',
      items: [
        { icon: 'wrench', title: 'Repairs', description: 'Faults found, explained and fixed, with the cost agreed first.', linkLabel: 'Repairs', link: '/services/' },
        { icon: 'package', title: 'Installation', description: 'New fittings and systems, fitted to suit the building.', linkLabel: 'Installation', link: '/services/' },
        { icon: 'calendar', title: 'Servicing', description: 'Regular checks that catch problems before they cost more.', linkLabel: 'Servicing', link: '/services/' }
      ]
    }
  },
  {
    id: 'content-steps-job',
    componentId: 'content.steps',
    keywords: ['process', 'steps', 'how it works', 'what happens next', 'job', 'quote', 'booking'],
    description: 'Three steps from the first enquiry to the finished job',
    variant: 'muted',
    props: {
      eyebrow: 'How a job runs',
      heading: 'From your first message to finished work',
      steps: [
        { icon: 'message-square', title: 'Tell us what you need', description: 'Call or send the form with a few details and, if it helps, a photo.' },
        { icon: 'clipboard', title: 'We quote the job', description: 'We look at the work and send a written quote before anything starts.' },
        { icon: 'check', title: 'We do the work and tidy up', description: 'The job is done on the day we agreed, and the area left clean.' }
      ]
    }
  },
  {
    id: 'faq-list-trade',
    componentId: 'faq.list',
    keywords: ['faq', 'questions', 'answers', 'help', 'before you book'],
    description: 'Questions a customer asks before booking, answered plainly',
    props: {
      eyebrow: 'Before you book',
      heading: 'Common questions',
      items: [
        { question: 'Do you give a quote first?', answer: 'Yes. We agree the work and the cost with you before we start.' },
        { question: 'Which areas do you cover?', answer: 'The areas listed on our service area section. If you are close to the edge, ask.' },
        { question: 'Can I send a photo?', answer: 'Yes. A photo of the problem helps us suggest what to bring.' }
      ]
    }
  },
  {
    id: 'contact-details-hours',
    componentId: 'contact.details',
    keywords: ['contact', 'phone', 'hours', 'opening hours', 'address', 'call', 'email', 'location'],
    description: 'How to reach the business: phone first, then hours and the area served',
    props: {
      heading: 'Call or visit',
      items: [
        { icon: 'phone', label: 'Phone', value: '(555) 010-0100', link: 'tel:5550100100' },
        { icon: 'clock', label: 'Hours', value: 'Monday to Friday, 8:00 to 17:00' },
        { icon: 'map-pin', label: 'Area', value: 'Serving the town and the villages around it' }
      ]
    }
  },
  {
    id: 'contact-areas-board',
    componentId: 'contact.areas',
    keywords: ['service areas', 'areas', 'where we work', 'coverage', 'towns', 'suburbs', 'villages', 'locations', 'do you cover'],
    description: 'A service areas page or section: each town named with what is covered there, the base marked, and what to do if your place is not listed',
    props: {
      eyebrow: 'Service areas',
      heading: 'Where we clean',
      lead: 'Homes and small offices in three towns. Find yours below, or ask if you are close to one.',
      areas: [
        { name: 'Brightwater', base: true, note: 'The town centre and the streets around it.' },
        { name: 'Old Mill', note: 'The older terraces and flats near the river.' },
        { name: 'Seaview', note: 'The coast road, with its flats and small guest rooms.' }
      ],
      edgeHeading: 'Not on the list?',
      edgeText: 'Call or put your town in the form and we will confirm whether we can come.'
    },
    variants: { layout: 'board' }
  },
  {
    id: 'content-routes-garage',
    componentId: 'content.routes',
    keywords: ['two kinds of job', 'urgent or planned', 'routes', 'choose', 'which service', 'repair or service', 'homes or businesses', 'get started', 'fork'],
    description: 'Straight after the hero: the two ways customers arrive, each with the signs it is theirs, what happens first and one action',
    props: {
      eyebrow: 'Get started',
      heading: 'Something wrong, or due a service?',
      lead: '',
      routes: [
        {
          tag: 'Something wrong', icon: 'wrench', title: 'A fault or a warning light',
          summary: 'The car is doing something it should not.',
          signs: [{ type: 'check', items: [[{ text: 'A warning light has come on' }], [{ text: 'A new noise, a pull or a smell' }]] }],
          start: 'Call and describe it; we tell you whether to drive it in.',
          linkLabel: 'Call the workshop', link: 'tel:5550100100', note: ''
        },
        {
          tag: 'Planned', icon: 'calendar', title: 'A service or a check',
          summary: 'Routine work on a car that is running well.',
          signs: [{ type: 'check', items: [[{ text: 'A service is due by date or mileage' }], [{ text: 'You can choose the day' }]] }],
          start: 'Send the car and the work, and we reply with a day.',
          linkLabel: 'Request a booking', link: '/book/', note: ''
        }
      ]
    },
    variants: { emphasis: 'lead' }
  },
  {
    id: 'contact-areas-board',
    componentId: 'contact.areas',
    keywords: ['service area', 'areas', 'suburbs', 'coverage', 'where we work', 'towns', 'hours'],
    description: 'The places the business works, as a ruled list with the base marked, beside the phone and hours',
    props: {
      eyebrow: 'Where we work',
      heading: 'The areas we cover',
      lead: 'Just outside them? Call and we will check.',
      areas: [
        { name: 'Town centre', base: true, note: 'Where we are based.' },
        { name: 'North side', note: 'The streets north of the river.' }
      ],
      facts: [
        { icon: 'phone', label: 'Phone', value: '(555) 010-0100', link: 'tel:5550100100' },
        { icon: 'clock', label: 'Hours', value: 'Monday to Friday, 8:00 to 17:00' }
      ]
    }
  },
  {
    id: 'pricing-menu-grooming',
    componentId: 'pricing.menu',
    keywords: ['prices', 'price list', 'packages', 'grooming', 'menu', 'rates', 'sizes'],
    description: 'A price list by size, written as the owner supplies it',
    props: {
      eyebrow: 'Prices',
      heading: 'Grooming packages',
      lead: 'Prices depend on size and coat. The owner fills these in.',
      items: [
        { category: 'Wash and tidy', name: 'Small dog', price: '', description: 'Bath, dry, brush and a neat tidy.', tags: '' },
        { category: 'Wash and tidy', name: 'Medium dog', price: '', description: 'Bath, dry, brush and a neat tidy.', tags: '' },
        { category: 'Full groom', name: 'Large dog', price: '', description: 'Bath, dry, brush, trim and nails.', tags: '' }
      ]
    }
  },
  {
    id: 'cta-banner-quote',
    componentId: 'cta.banner',
    keywords: ['cta', 'call to action', 'quote', 'contact', 'get in touch', 'closing', 'footer'],
    description: 'A closing banner asking for the next step',
    props: { eyebrow: 'Next step', heading: 'Tell us about the job', lead: 'Send a few details or call. We will come back with a clear quote.', primaryLabel: 'Request a quote', primaryLink: '/contact/', secondaryLabel: 'Call us', secondaryLink: 'tel:5550100100' }
  }
];
