/**
 * Worked examples use the kits’ fictional businesses. The editor matches individual words and takes at most one
 * example per component. Supply the details that would otherwise inherit the plumbing sample, even without pictures.
 */
import type { AiExample } from '@catalogue/pack';
import { AREAS, HOURS, PHONE, TEL } from './kits/harbour-details';
import { PRIVACY } from './kits/request-page';

export type { AiExample };

const NO_IMAGE = { assetId: null, alt: '' };
const CALL = `tel:${TEL.target}`;
const office = [
  { icon: 'phone', label: 'Call the office', value: PHONE, link: CALL },
  { icon: 'clock', label: 'Hours', value: HOURS }
];
const paragraph = (text: string) => [{ type: 'p', spans: [{ text }] }];

export const PURLIN_EXAMPLES: AiExample[] = [
  {
    id: 'hero-split-service-area',
    componentId: 'hero.split',
    keywords: ['home', 'homepage', 'hero', 'landing', 'trade', 'electrician', 'plumber', 'local'],
    description: 'Open a trade homepage with a service, a town and a row of working links',
    variants: { layout: 'wall' },
    props: {
      eyebrow: 'Fernhill and the surrounding towns',
      heading: 'Electrical work in homes and shops',
      lead: 'From a socket that’s stopped working to a new shop fit-out, tell us what needs doing.',
      primaryLabel: 'Request a quote', primaryLink: '/contact/',
      secondaryLabel: 'Call (555) 010-0188', secondaryLink: 'tel:+15550100188', image: NO_IMAGE,
      services: [
        { label: 'At home', note: 'Sockets and fault finding', link: '/residential/' },
        { label: 'At work', note: 'Offices and shop fit-outs', link: '/commercial/' },
        { label: 'Lighting', note: 'Indoors and out', link: '/lighting/' }
      ]
    }
  },
  {
    id: 'hero-split-booking-request',
    componentId: 'hero.split',
    keywords: ['hero', 'booking', 'garage', 'workshop', 'car', 'appointment'],
    description: 'Open a workshop page with a booking request and directions',
    variants: { layout: 'under' },
    props: {
      eyebrow: 'Westside', heading: 'Servicing and repairs for your car',
      lead: 'Tell us what you’ve noticed and suggest a day. We’ll call to arrange a time.',
      primaryLabel: 'Request a booking', primaryLink: '/request-a-booking/',
      secondaryLabel: 'Location and hours', secondaryLink: '/location-and-hours/', image: NO_IMAGE,
      services: [
        { label: 'Workshop', note: 'Meet the team', link: '/workshop/' },
        { label: 'Services', note: 'What we check', link: '/services/' },
        { label: 'Drop-off', note: 'Keys and collection', link: '/drop-off/' }
      ]
    }
  },
  {
    id: 'hero-centered-notice',
    componentId: 'hero.centered',
    keywords: ['hero', 'closed', 'notice', 'holiday', 'announcement', 'seasonal'],
    description: 'Announce a change to opening hours and give a way to get in touch',
    variant: 'muted',
    props: {
      eyebrow: 'Holiday hours', heading: 'The workshop is closed for the holidays',
      lead: 'You can still leave a booking request. We’ll pick up messages when we reopen.',
      primaryLabel: 'Request a booking', primaryLink: '/request-a-booking/', note: ''
    }
  },
  {
    id: 'features-grid-services',
    componentId: 'features.grid',
    keywords: ['services', 'features', 'trade', 'list', 'offer', 'servicing', 'installation', 'hvac'],
    description: 'List each service with a one-line description and a link to its page',
    props: {
      eyebrow: 'Heating and cooling', heading: 'Help with your system', lead: '',
      items: [
        { icon: 'wrench', title: 'Repairs', description: 'A cold room or a new noise? Tell us what’s changed.', linkLabel: 'Report a fault', link: '/repairs-and-maintenance/' },
        { icon: 'house', title: 'Installation', description: 'We measure the rooms and look at how you heat them now.', linkLabel: 'Plan a new system', link: '/installation/' },
        { icon: 'calendar', title: 'Aftercare', description: 'Keep the handover notes and plan the first service.', linkLabel: 'After the installation', link: '/aftercare/' }
      ]
    }
  },
  {
    id: 'content-steps-job',
    componentId: 'content.steps',
    keywords: ['process', 'steps', 'works', 'happens', 'next', 'job', 'quote', 'booking'],
    description: 'Show what happens between the first enquiry and the repair',
    variant: 'muted',
    props: {
      eyebrow: 'How it works', heading: 'From your call to the repair', lead: '',
      steps: [
        { icon: 'message-square', title: 'Describe the problem', description: 'Tell us where the leak is and when you first noticed it.' },
        { icon: 'clipboard-check', title: 'Check the quote', description: 'We look at the pipework and explain what the price covers.' },
        { icon: 'check', title: 'Agree a time', description: 'Once you’re happy with the quote, we arrange a time to do the work.' }
      ]
    }
  },
  {
    id: 'faq-list-trade',
    componentId: 'faq.list',
    keywords: ['faq', 'faqs', 'questions', 'answers', 'help', 'accordion'],
    description: 'Answer the first booking question on arrival with a link to the next step',
    variants: { layout: 'stacked' },
    props: {
      eyebrow: 'Before you book', heading: 'Common questions', lead: '', openFirst: true,
      items: [
        { question: 'Will I get a quote first?', answer: 'Yes. We agree the work and the cost with you before we start.' },
        { question: 'Which areas do you cover?', answer: `We work in ${AREAS}. Call to check a nearby address.` },
        { question: 'What should I have ready?', answer: 'Tell us your street, where the problem is and when you first noticed it.' }
      ],
      actionLabel: 'Request a quote', actionLink: '/request-a-quote/'
    }
  },
  {
    id: 'contact-details-hours',
    componentId: 'contact.details',
    keywords: ['contact', 'phone', 'hours', 'address', 'call', 'email', 'location', 'salon'],
    description: 'Give the salon phone number, address and opening days',
    variants: { layout: 'sign' },
    props: {
      heading: 'Call or visit the salon', lead: 'Tell us about your dog’s coat when you call.',
      items: [
        { icon: 'phone', label: 'Phone', value: '(555) 010-0178', link: 'tel:+15550100178' },
        { icon: 'map-pin', label: 'Salon', value: '6 Alder Row, Birchfield' },
        { icon: 'clock', label: 'Hours', value: 'Tue to Sat, 9:00 to 17:00' }
      ]
    }
  },
  {
    id: 'contact-areas-map',
    componentId: 'contact.areas',
    keywords: ['service', 'area', 'areas', 'coverage', 'towns', 'suburbs', 'villages', 'locations', 'cover', 'lookup', 'finder', 'postcode', 'map'],
    description: 'Help visitors find a town or local name on a schematic service map',
    variants: { layout: 'map' },
    props: {
      eyebrow: 'Plumbing visits', heading: 'Find your town', lead: 'Search by town or neighbourhood.',
      showLookup: true, facts: office,
      areas: [
        { name: 'Harbour Bay', base: true, aliases: 'Town centre, Harbour front', note: 'The harbour and the streets behind it.' },
        { name: 'Millbrook', direction: 'west', aliases: 'Hill terraces', note: 'Along the brook and up the hill.' },
        { name: 'Eastside', direction: 'east', aliases: 'East Road', note: 'The estates and the shops on East Road.' },
        { name: 'North Quay', direction: 'north', aliases: 'Quayside', note: 'The flats and the lanes above the water.' }
      ],
      edgeHeading: 'Just outside?', edgeText: 'Call to check your address.', edgeLinkLabel: PHONE, edgeLink: CALL
    }
  },
  {
    id: 'content-routes-garage',
    componentId: 'content.routes',
    keywords: ['routes', 'select', 'service', 'urgent', 'planned', 'choice', 'fault', 'options', 'repairs', 'repair', 'exception', 'call-out'],
    description: 'Guide two kinds of enquiry to different actions after the opening section, with an exception that applies to one of them in its note under its action',
    variants: { emphasis: 'lead' },
    props: {
      eyebrow: 'Get started', heading: 'Something wrong, or due a service?', lead: '',
      routes: [
        {
          tag: 'Something wrong', icon: 'wrench', title: 'A fault or a warning light',
          summary: 'The car is behaving differently.',
          signs: [{ type: 'check', items: [[{ text: 'A warning light has come on' }], [{ text: 'A new noise, a pull or a smell' }]] }],
          start: 'Call and describe what’s changed.',
          linkLabel: 'Call the workshop', link: 'tel:+15550100136',
          note: 'If the car can’t be driven, say so when you call: collection is arranged and quoted separately.'
        },
        {
          tag: 'Planned', icon: 'calendar', title: 'A service or a check',
          summary: 'Routine work on a car that is running well.',
          signs: [{ type: 'check', items: [[{ text: 'A service is due by date or mileage' }], [{ text: 'You can choose the day' }]] }],
          start: 'Send the car details and a preferred day. We’ll reply to agree a time.',
          linkLabel: 'Request a booking', link: '/request-a-booking/'
        }
      ]
    }
  },
  {
    id: 'contact-areas-board',
    componentId: 'contact.areas',
    keywords: ['cleaning', 'cleaner', 'areas', 'suburbs', 'coverage', 'towns', 'hours', 'board'],
    description: 'Name the places a cleaning service visits beside its phone number and hours',
    variants: { layout: 'board' },
    props: {
      eyebrow: 'Where we work', heading: 'The towns we clean in', lead: 'Homes and small workplaces in four towns.',
      areas: [{ name: 'Brightwater', base: true }, { name: 'Old Mill' }, { name: 'Cranmore' }, { name: 'Seaview' }],
      facts: [
        { icon: 'phone', label: 'Phone', value: '(555) 010-0157', link: 'tel:+15550100157' },
        { icon: 'clock', label: 'Hours', value: 'Mon to Sat, 8:00 to 17:00' }
      ],
      edgeHeading: 'Near one of these towns?', edgeText: 'Send your area with the job so we can check the route.',
      edgeLinkLabel: 'Ask about a clean', edgeLink: '/request-a-quote/'
    }
  },
  {
    id: 'pricing-menu-grooming',
    componentId: 'pricing.menu',
    keywords: ['prices', 'price', 'packages', 'grooming', 'menu', 'rates', 'sizes', 'dog'],
    description: 'Group grooming services by coat and leave the price blank until supplied',
    variants: { layout: 'groups' },
    props: {
      eyebrow: 'Dog grooming', heading: 'Choose a groom', lead: 'Tell us your dog’s size and coat so we can quote.',
      items: [
        { category: 'Any coat', name: 'Bath and brush', price: '', description: 'Bath, blow-dry and brush-out.' },
        { category: 'Any coat', name: 'Nails and tidy-up', price: '', description: 'A trim between grooms.' },
        { category: 'Long or curly coat', name: 'Full groom', price: '', description: 'A bath, a trim and a finish.' }
      ]
    }
  },
  {
    id: 'cta-banner-quote',
    componentId: 'cta.banner',
    keywords: ['cta', 'banner', 'action', 'quote', 'contact', 'touch', 'closing', 'footer'],
    description: 'Close the page with a quote request and a call link',
    variant: 'accent',
    props: {
      eyebrow: 'Next step', heading: 'Tell us about the job',
      lead: 'Send a few details or call. We’ll get in touch to arrange a visit.',
      primaryLabel: 'Request a quote', primaryLink: '/request-a-quote/', secondaryLabel: `Call ${PHONE}`, secondaryLink: CALL
    }
  },
  {
    id: 'contact-callout-repairs',
    componentId: 'contact.callout',
    keywords: ['urgent', 'emergency', 'callout', 'repair', 'call', 'helpline', 'telephone', 'leak', 'plumber'],
    description: 'Offer a direct repair line with hours and a separate path for planned work',
    variants: { layout: 'sign', tone: 'brand' },
    props: {
      eyebrow: 'Repair visits', heading: 'Need a plumber?', lead: 'Tell us where the leak is and how to reach you.',
      phone: PHONE, phoneLink: CALL, hours: HOURS, area: AREAS, note: 'Call to check availability and the visit fee.',
      actionLabel: 'Plan a repair', actionLink: '/repair-visits/'
    }
  },
  {
    id: 'contact-form-quote',
    componentId: 'contact.form',
    keywords: ['form', 'enquiry', 'message', 'request', 'quote', 'privacy', 'fields', 'callback'],
    description: 'Request a quote with a brief privacy notice and a phone link until the form is connected',
    variants: { frame: 'valves' },
    props: {
      eyebrow: 'Plumbing', heading: 'Ask for a quote', lead: 'Tell us where the job is and we’ll call to discuss a visit.',
      fields: [
        { name: 'name', label: 'Your name', type: 'text', required: true },
        { name: 'phone', label: 'Phone number', type: 'tel', required: true },
        { name: 'area', label: 'Town or suburb', type: 'text', required: true },
        { name: 'message', label: 'What needs doing?', type: 'textarea', required: true }
      ],
      submitLabel: 'Request a quote', privacyNotice: paragraph(PRIVACY),
      fallbackLabel: `Call ${PHONE}`, fallbackLink: CALL
    }
  },
  {
    id: 'content-schedule-workshop',
    componentId: 'content.schedule',
    keywords: ['opening', 'hours', 'schedule', 'times', 'weekend', 'weekdays', 'timetable'],
    description: 'Show workshop opening hours including closed days',
    variants: { layout: 'hours' },
    props: {
      eyebrow: 'Westside', heading: 'Opening hours', lead: 'Arrange a time before bringing the car in.',
      items: [
        { day: 'Monday to Friday', time: '7:30–17:30', title: 'Call the workshop', link: 'tel:+15550100136' },
        { day: 'Saturday', time: '8:00–12:00', title: 'Morning only' },
        { day: 'Sunday', time: 'Closed', title: 'Request a booking online', link: '/request-a-booking/' }
      ],
      actionLabel: 'Dropping off the car', actionLink: '/drop-off/'
    }
  },
  {
    id: 'content-scope-heating',
    componentId: 'content.scope',
    keywords: ['scope', 'includes', 'included', 'exclusions', 'excluded', 'covers', 'maintenance', 'heating'],
    description: 'Separate routine servicing from work quoted on its own',
    variants: { layout: 'warmth' },
    props: {
      eyebrow: 'Heating and cooling', heading: 'What a service covers',
      included: [{ text: 'Check the controls' }, { text: 'Test the system' }, { text: 'Record the service' }],
      excludedHeading: 'Quoted separately', excluded: [{ text: 'Replacement parts and repairs' }],
      note: 'If we find a fault, we’ll explain it and agree the cost with you.',
      actionLabel: 'Ask about a service', actionLink: '/request-a-quote/'
    }
  },
  {
    id: 'content-checklist-first-clean',
    componentId: 'content.checklist',
    keywords: ['prepare', 'preparation', 'visit', 'checklist', 'tasks', 'tick', 'progress', 'cleaning'],
    description: 'Give customers a printable checklist before the first clean',
    props: {
      eyebrow: 'First clean', heading: 'Getting the house ready', lead: 'Tick each job as you go.', progressStyle: 'window',
      items: [
        { title: 'Arrange access', detail: 'Let us know who will be there to open the door.' },
        { title: 'Clear the surfaces', detail: 'Put away papers and small valuables.' },
        { title: 'List the priorities', detail: 'Show us the rooms you want us to tackle first.' }
      ],
      note: 'The ticks stay on this page. Reloading clears them.'
    }
  },
  {
    id: 'media-jobs-gardens',
    componentId: 'media.jobs',
    keywords: ['jobs', 'work', 'portfolio', 'gallery', 'projects', 'gardener', 'filter', 'completed'],
    description: 'Group garden projects by trade with a place and short scope for each job',
    variants: { layout: 'rows' },
    props: {
      eyebrow: 'Local work', heading: 'Three garden projects', showFilters: true,
      items: [
        { title: 'A spot for a bench', place: 'Meadowvale', group: 'Stonework', scope: 'Sandstone and gravel', image: NO_IMAGE },
        { title: 'A border beside the hedge', place: 'Southfield', group: 'Planting', scope: 'Perennials and grasses', image: NO_IMAGE },
        { title: 'A low garden wall', place: 'Corbin Heath', group: 'Stonework', scope: 'Stone and planting', image: NO_IMAGE }
      ],
      actionLabel: 'Plan a first visit', actionLink: '/first-visit/'
    }
  },
  {
    id: 'media-before-after-kitchen',
    componentId: 'media.before-after',
    keywords: ['before', 'after', 'comparison', 'renovation', 'refit', 'transformation', 'reveal'],
    description: 'Describe both stages of a kitchen refit, ready for the owner’s paired photographs',
    variants: { layout: 'pair' },
    props: {
      eyebrow: 'Westmere', heading: 'A kitchen in the same footprint',
      before: NO_IMAGE, beforeNote: 'The layout worked, but the doors and floor were worn.',
      after: NO_IMAGE, afterNote: 'Oak fronts and a pale worktop brighten the corner by the window.',
      actionLabel: 'See the projects', actionLink: '/projects/'
    }
  },
  {
    id: 'media-annotated-walk',
    componentId: 'media.annotated',
    keywords: ['diagram', 'labels', 'labelled', 'notes', 'annotations', 'pins', 'annotated', 'plan', 'garden'],
    description: 'Key numbered notes to a garden view, adjusting each pin to the actual photo',
    props: {
      eyebrow: 'First visit', heading: 'A walk round the garden', lead: 'Show us how you use the space.', image: NO_IMAGE,
      items: [
        { title: 'Back door', x: 6, y: 34, description: 'Measure the step and the width of the door.' },
        { title: 'Planting', x: 53, y: 34, description: 'Point out the plants you’d like to keep.' },
        { title: 'Seating', x: 22, y: 67, description: 'Check the space for chairs around a table.' }
      ]
    }
  },
  {
    id: 'tabs-showcase-lighting',
    componentId: 'tabs.showcase',
    keywords: ['lighting', 'switches', 'tabs', 'electrician', 'rooms', 'options', 'switch'],
    description: 'Let visitors switch between lighting options for the house and garden',
    variants: { layout: 'switches' },
    props: {
      eyebrow: 'Lighting', heading: 'Where do you need light?', lead: '',
      tabs: [
        { label: 'Kitchen', heading: 'Light along the worktop', copy: paragraph('We position lights where you chop and wash up.'), image: NO_IMAGE },
        { label: 'Garden', heading: 'A path after dark', copy: paragraph('We mark each step and bend on the way to the gate.'), image: NO_IMAGE }
      ]
    }
  }
];
