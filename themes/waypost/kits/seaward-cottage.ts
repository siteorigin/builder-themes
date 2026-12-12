/**
 * The Seaward Cottage kit: one holiday cottage by the sea (fictional), sold on its facts. Home leads with the cottage
 * and a fact bar that matches the room breakdown exactly; Accommodation is the cottage record and its spaces bed by
 * bed; Amenities are grouped; the Area guide gives owner-supplied distances; FAQs answer the policies; Book is an
 * enquiry, never a confirmed reservation. There is no calendar: availability is asked for, not shown.
 *
 * Route plan: / · /cottage/ the cottage record (its collection's one entry) · /accommodation/ spaces and beds ·
 * /gallery/ · /amenities/ · /area-guide/ · /faqs/ · /book/ (every enquiry button goes there).
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { listing, listingFields, table, contactFields } from './shared';

const NONE = { type: 'none', target: '' };
const g = (id: string, caption: string) => ({ id: `g-${id}`, image: sampleImage(id), caption, action: 'image', link: NONE });

const COTTAGE = listing(
  {
    title: 'Seaward Cottage',
    slug: 'seaward-cottage',
    kicker: 'Holiday cottage by the sea',
    excerpt: 'A whitewashed stone cottage above a pebble bay: three bedrooms, a wood stove and a terrace that faces the water.',
    image: 'sw-living',
    card: ['Sleeps 5', '3 bedrooms', '1 bathroom'],
    price: 'Quoted for your dates',
    priceNote: 'The owner replies with the price',
    status: '',
    facts: [['Sleeps', '5 guests'], ['Bedrooms', '3'], ['Bathrooms', '1'], ['Dogs', 'Up to two'], ['Parking', 'One car']],
    gallery: [
      ['sw-living', 'The living room, with the wood stove'],
      ['sw-kitchen', 'The kitchen'],
      ['sw-dining', 'The dining table, which seats six'],
      ['sw-bedroom-main', 'The main bedroom'],
      ['sw-bedroom-twin', 'The twin bedroom'],
      ['sw-bedroom-attic', 'The attic bedroom'],
      ['sw-bathroom', 'The bathroom, with its roll-top bath']
    ],
    particulars: [
      ['Who sleeps where', 'Main bedroom', 'A double bed: sleeps 2'],
      ['Who sleeps where', 'Twin bedroom', 'Two single beds: sleeps 2'],
      ['Who sleeps where', 'Attic bedroom', 'A single bed under the eaves: sleeps 1'],
      ['Who sleeps where', 'Bathroom', 'One, with a roll-top bath'],
      ['What is provided', 'Beds made, towels', 'A bath towel each; bring beach towels'],
      ['What is provided', 'Wood stove', 'With a basket of logs'],
      ['What is provided', 'Kitchen', 'Oven, hob and dishwasher'],
      ['What is provided', 'Wi-Fi', 'The phone signal is patchy'],
      ['Arriving', 'Check-in from 4pm', 'Check-out by 10am'],
      ['Arriving', 'Key safe', 'The owner sends the code before you travel'],
      ['Arriving', 'Dogs', 'Up to two, not upstairs or on the furniture'],
      ['Arriving', 'Steps', 'At the front door, and a steep stair to the attic']
    ],
    body: [
      'Seaward Cottage sits on a grassy headland, a few minutes’ walk from a pebble bay. The front door opens onto a living room with a wood stove, and the kitchen, dining table and terrace all face the sea.',
      'The three bedrooms sleep five: a double, a twin and a single under the eaves. There is one bathroom, with a roll-top bath.'
    ]
  },
  0
);

export const SEAWARD_COTTAGE_KIT: SiteKit = siteKit(
  {
    id: 'seaward-cottage',
    name: 'Seaward Cottage',
    description: 'For one holiday cottage, villa or self-catering rental: it leads with the cottage and who it sleeps, then the rooms bed by bed, grouped amenities, a gallery, an area guide, FAQs and an enquire-about-dates page (no live calendar).',
    siteTypes: ['hospitality'],
    tags: ['holiday cottage', 'holiday rental', 'holiday let', 'self-catering', 'vacation rental', 'short-term rental', 'villa', 'beach house'],
    siteDescription: '{siteName} is a holiday cottage above a pebble bay. See the rooms, what it has and how to ask about dates.',
    variation: 'coastal',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('hero.panorama', {
          eyebrow: 'A holiday cottage above a pebble bay',
          heading: 'Wake to the sound of the sea',
          headingLevel: 'h1',
          lead: 'A whitewashed cottage near the beach, with a wood stove for the evenings.',
          image: sampleImage('sw-hero'),
          // The header's own action asks about dates on every screen, so the opening leads to the rooms and the pictures.
          primaryLabel: 'See the rooms',
          primaryLink: pageLink('accommodation'),
          secondaryLabel: 'Look around',
          secondaryLink: pageLink('gallery'),
          note: 'Dates are by enquiry. The owner replies with what is free and the price.',
          factsLabel: 'The cottage at a glance',
          facts: [
            { id: 'a1', label: 'Sleeps', value: '5' },
            { id: 'a2', label: 'Bedrooms', value: '3' },
            { id: 'a3', label: 'Bathrooms', value: '1' },
            { id: 'a4', label: 'Dogs', value: 'Up to two' }
          ]
        // One cottage, not a catalogue: the picture (the bay's horizon, the teal door) beside the sheet that says whether it fits.
        }, { variant: { layout: 'panel-beside' } }),
        b.place('content.media', {
          eyebrow: 'The cottage',
          heading: 'Small rooms, big windows, and the sea in all of them',
          body: ['The cottage is old and the rooms are small, which is much of its charm. Every window frames the garden, the headland or the water.', 'The living room has a wood stove and a window seat. The kitchen is compact and well equipped, and the terrace is sheltered from the wind.'],
          points: [{ text: 'Sleeps five in three bedrooms' }, { text: 'Wood stove, logs provided' }, { text: 'Two dogs welcome' }],
          image: sampleImage('sw-living'), actionLabel: 'See every room', actionLink: pageLink('accommodation'), linkLabel: '', link: NONE
        }, { variant: { layout: 'media-end' } }),
        b.place('data.table', {
          eyebrow: 'Who sleeps where', heading: 'Three bedrooms, sleeps five', headingLevel: 'h2', lead: '', caption: 'Beds in each room',
          table: table(['Room', 'Beds'], [['Main', '1 double, sleeps 2'], ['Twin', '2 singles, sleeps 2'], ['Attic', '1 single, sleeps 1'], ['In all', 'Sleeps 5']]),
          rowHeaders: true
        }, { variant: { tone: 'muted' } }),
        b.place('media.gallery', { eyebrow: '', heading: 'A look around', lead: '', images: [g('sw-bedroom-main', 'The main bedroom'), g('sw-kitchen', 'The kitchen'), g('sw-garden', 'The garden')] }),
        b.place('area.guide', {
          eyebrow: 'Nearby', heading: 'From the front door', headingLevel: 'h2', lead: '',
          items: [
            { id: 'n1', name: 'The pebble bay', kind: 'Beach', distance: '3 min walk', text: 'A sheltered bay with a stream running onto the pebbles.', link: NONE },
            { id: 'n2', name: 'The harbour village', kind: 'Food', distance: '15 min walk', text: 'A pub, a bakery and a fish counter near the quay.', link: NONE },
            { id: 'n3', name: 'The market town', kind: 'Town', distance: '25 min by car', text: 'A supermarket, a pharmacy and a station.', link: NONE }
          ],
          note: 'Times are approximate, from the front door.'
        }, { variant: { tone: 'muted' } }),
        b.place('faq.list', {
          eyebrow: 'Practical', heading: 'Arriving and staying', headingLevel: 'h2',
          lead: 'Arrive from 4pm and leave by 10am. There are steps at the front door and a steep stair to the attic bedroom.',
          items: [
            { id: 'q1', question: 'How do we get in?', answer: ['The key is in a key safe by the door. The owner sends you the code before you travel.'] },
            { id: 'q2', question: 'Are dogs welcome?', answer: ['Up to two well-behaved dogs are welcome. They are not allowed upstairs or on the furniture.'] },
            { id: 'q3', question: 'Is there parking?', answer: ['There is room for one car beside the cottage and more in the lane.'] }
          ],
          structuredData: false
        }),
        b.place('booking.panel', {
          eyebrow: 'Stay here',
          heading: 'Ask the owner about your dates',
          lead: 'Write with the dates you have in mind, who is coming and any dogs.',
          primaryLabel: 'Ask about dates', primaryLink: pageLink('book'), secondaryLabel: '',
          details: [{ id: 'd1', label: 'The owner replies', value: 'With what is free and the price for those dates' }, { id: 'd2', label: 'Booked', value: 'Only once you have both agreed the terms' }],
          phone: '+44 1632 960245', email: 'owner@seawardcottage.example', note: 'An enquiry is not a reservation.'
        })
      ]),
      kitPage({ key: 'accommodation', title: 'Accommodation', route: '/accommodation/', description: 'The rooms at {siteName}, bed by bed.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Accommodation', heading: 'Three bedrooms, one bathroom', headingLevel: 'h1', lead: 'Here is every room and every bed, so you can see who sleeps where.', showBreadcrumbs: false }),
        b.place('features.grid', {
          eyebrow: '', heading: 'The spaces', headingLevel: 'h2', lead: '',
          items: [
            { id: 's1', icon: 'sofa', image: sampleImage('sw-living'), group: '', title: 'Living room', description: 'Wood stove, a linen sofa and a window seat looking at the sea.', linkLabel: '', link: NONE },
            { id: 's2', icon: 'utensils', image: sampleImage('sw-kitchen'), group: '', title: 'Kitchen', description: 'Oven, hob, dishwasher, fridge-freezer and a farmhouse sink.', linkLabel: '', link: NONE },
            { id: 's3', icon: 'utensils', image: sampleImage('sw-dining'), group: '', title: 'Dining table', description: 'A round pine table that seats six.', linkLabel: '', link: NONE },
            { id: 's4', icon: 'bed', image: sampleImage('sw-bedroom-main'), group: '', title: 'Main bedroom', description: 'A double bed under a sloping beamed ceiling.', linkLabel: '', link: NONE },
            { id: 's5', icon: 'bed', image: sampleImage('sw-bedroom-twin'), group: '', title: 'Twin bedroom', description: 'Two single beds with a shared bedside table.', linkLabel: '', link: NONE },
            { id: 's6', icon: 'bed', image: sampleImage('sw-bedroom-attic'), group: '', title: 'Attic bedroom', description: 'A single bed under the eaves, with a roof window over it and a glazed door out to the garden path. The ceiling slopes low on one side.', linkLabel: '', link: NONE }
          ]
        }, { variant: { layout: 'two-columns' } }),
        b.place('data.table', {
          eyebrow: '', heading: 'Sleeping arrangements', headingLevel: 'h2', lead: '', caption: 'Beds in each room',
          table: table(['Room', 'Beds', '>Sleeps'], [['Main bedroom', '1 double', '2'], ['Twin bedroom', '2 singles', '2'], ['Attic bedroom', '1 single', '1'], ['Total', '', '5']]),
          rowHeaders: true
        }, { variant: { tone: 'muted' } }),
        b.place('booking.panel', { eyebrow: '', heading: 'Tell the owner your dates', lead: 'Write with the dates you have in mind. The owner replies with what is free and the price.', primaryLabel: 'Ask about dates', primaryLink: pageLink('book'), secondaryLabel: 'See every photograph', secondaryLink: pageLink('gallery'), details: [{ id: 'd1', label: 'Sleeps', value: '5 in three bedrooms' }, { id: 'd2', label: 'Check-in', value: 'From 4pm' }, { id: 'd3', label: 'Check-out', value: 'By 10am' }], phone: '+44 1632 960245', email: 'owner@seawardcottage.example', note: 'An enquiry is not a reservation.' }, { variant: { tone: 'sand' } })
      ]),
      kitPage({ key: 'gallery', title: 'Gallery', route: '/gallery/', description: 'Pictures of {siteName}, inside and out.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Gallery', heading: 'Inside and out', headingLevel: 'h1', lead: 'The cottage and the headland, every room, and the garden.', showBreadcrumbs: false }),
        b.place('media.gallery', {
          eyebrow: '', heading: '', lead: '',
          images: [g('sw-hero', 'The cottage from the headland'), g('sw-exterior', 'The front door'), g('sw-living', 'The living room'), g('sw-kitchen', 'The kitchen'), g('sw-dining', 'The dining table'), g('sw-bedroom-main', 'Main bedroom'), g('sw-bedroom-twin', 'Twin bedroom'), g('sw-bedroom-attic', 'Attic bedroom'), g('sw-bathroom', 'The bathroom'), g('sw-garden', 'The garden'), g('sw-view', 'The headland path')]
        }),
        b.place('booking.panel', { eyebrow: '', heading: 'Tell the owner your dates', lead: 'Write with the dates you have in mind, who is coming and any dogs. The owner replies with what is free and the price.', primaryLabel: 'Ask about dates', primaryLink: pageLink('book'), secondaryLabel: 'See every room', secondaryLink: pageLink('accommodation'), details: [{ id: 'd1', label: 'Sleeps', value: '5 in three bedrooms' }, { id: 'd2', label: 'Check-in', value: 'From 4pm' }, { id: 'd3', label: 'Check-out', value: 'By 10am' }], phone: '+44 1632 960245', email: 'owner@seawardcottage.example', note: 'An enquiry is not a reservation.' }, { variant: { tone: 'sand' } })
      ]),
      kitPage({ key: 'amenities', title: 'Amenities', route: '/amenities/', description: 'What {siteName} has, grouped by room and by need.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Amenities', heading: 'What the cottage has', headingLevel: 'h1', lead: 'Grouped so you can find what matters to you. If something you need is not listed, ask.', showBreadcrumbs: false }),
        b.place('features.grid', {
          eyebrow: '', heading: '', headingLevel: 'h2', lead: '',
          items: [
            { id: 'm1', icon: 'chef-hat', image: { assetId: null, alt: '' }, group: 'Kitchen and dining', title: 'Oven and hob', description: '', linkLabel: '', link: NONE },
            { id: 'm2', icon: 'sparkles', image: { assetId: null, alt: '' }, group: 'Kitchen and dining', title: 'Dishwasher', description: '', linkLabel: '', link: NONE },
            { id: 'm3', icon: 'snowflake', image: { assetId: null, alt: '' }, group: 'Kitchen and dining', title: 'Fridge-freezer', description: '', linkLabel: '', link: NONE },
            { id: 'm4', icon: 'coffee', image: { assetId: null, alt: '' }, group: 'Kitchen and dining', title: 'Kettle, toaster and cafetière', description: '', linkLabel: '', link: NONE },
            { id: 'm5', icon: 'utensils', image: { assetId: null, alt: '' }, group: 'Kitchen and dining', title: 'Pots, pans and crockery for six', description: '', linkLabel: '', link: NONE },
            { id: 'm6', icon: 'flame', image: { assetId: null, alt: '' }, group: 'Comfort', title: 'Wood stove', description: 'Logs are provided.', linkLabel: '', link: NONE },
            { id: 'm7', icon: 'thermometer', image: { assetId: null, alt: '' }, group: 'Comfort', title: 'Central heating', description: '', linkLabel: '', link: NONE },
            { id: 'm8', icon: 'bed', image: { assetId: null, alt: '' }, group: 'Comfort', title: 'Bed linen and towels', description: 'Please bring beach towels.', linkLabel: '', link: NONE },
            { id: 'm9', icon: 'wifi', image: { assetId: null, alt: '' }, group: 'Comfort', title: 'Wi-Fi', description: '', linkLabel: '', link: NONE },
            { id: 'm10', icon: 'wind', image: { assetId: null, alt: '' }, group: 'Comfort', title: 'Hairdryer', description: '', linkLabel: '', link: NONE },
            { id: 'm11', icon: 'sun', image: { assetId: null, alt: '' }, group: 'Outdoors', title: 'Sheltered terrace', description: 'A table and chairs facing the sea.', linkLabel: '', link: NONE },
            { id: 'm12', icon: 'trees', image: { assetId: null, alt: '' }, group: 'Outdoors', title: 'Small enclosed garden', description: '', linkLabel: '', link: NONE },
            { id: 'm13', icon: 'car', image: { assetId: null, alt: '' }, group: 'Outdoors', title: 'Parking for one car', description: 'More room in the lane.', linkLabel: '', link: NONE },
            { id: 'm14', icon: 'footprints', image: { assetId: null, alt: '' }, group: 'Outdoors', title: 'Coast path from the gate', description: '', linkLabel: '', link: NONE }
          ]
        }, { variant: { layout: 'default' } }),
        b.place('notice.status', { kind: 'owner', label: 'Accessibility', text: 'The cottage has steps at the front door and a steep stair to the attic room. It is not suitable for wheelchair users. Ask the owner for details.', updated: '', linkLabel: 'Ask the owner', link: pageLink('book') }),
        b.place('booking.panel', { eyebrow: '', heading: 'Tell the owner your dates', lead: 'Write with the dates you have in mind, who is coming and any dogs. The owner replies with what is free and the price.', primaryLabel: 'Ask about dates', primaryLink: pageLink('book'), secondaryLabel: '', details: [{ id: 'd1', label: 'Sleeps', value: '5 in three bedrooms' }, { id: 'd2', label: 'Check-in', value: 'From 4pm' }, { id: 'd3', label: 'Check-out', value: 'By 10am' }], phone: '+44 1632 960245', email: 'owner@seawardcottage.example', note: 'An enquiry is not a reservation.' }, { variant: { tone: 'sand' } })
      ]),
      kitPage({ key: 'area-guide', title: 'Area guide', route: '/area-guide/', description: 'What is near {siteName}, with the owner’s distances.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Area guide', heading: 'Around the cottage', headingLevel: 'h1', lead: 'The owner’s favourite places, with distances from the front door.', showBreadcrumbs: false }),
        b.place('area.guide', {
          eyebrow: '', heading: 'Five places the owner recommends', headingLevel: 'h2', lead: '',
          items: [
            { id: 'n1', name: 'The pebble bay', kind: 'Beach', distance: '3 min walk', text: 'A sheltered bay with a stream running onto the pebbles. Swimming is at your own risk.', link: NONE },
            { id: 'n2', name: 'The harbour village', kind: 'Food', distance: '15 min walk', text: 'A pub, a bakery and a fish counter near the quay.', link: NONE },
            { id: 'n3', name: 'The coast path', kind: 'Walk', distance: 'From the gate', text: 'The path runs along the headland in both directions.', link: NONE },
            { id: 'n4', name: 'The village shop', kind: 'Essentials', distance: '15 min walk', text: 'Groceries, newspapers and a post box.', link: NONE },
            { id: 'n5', name: 'The market town', kind: 'Town', distance: '25 min by car', text: 'A supermarket, a pharmacy and a station.', link: NONE }
          ],
          note: 'Times are approximate, from the front door.'
        }),
        b.place('booking.panel', { eyebrow: '', heading: 'Tell the owner your dates', lead: 'Write with the dates you have in mind, who is coming and any dogs. The owner replies with what is free and the price.', primaryLabel: 'Ask about dates', primaryLink: pageLink('book'), secondaryLabel: '', details: [{ id: 'd1', label: 'Sleeps', value: '5 in three bedrooms' }, { id: 'd2', label: 'Check-in', value: 'From 4pm' }, { id: 'd3', label: 'Check-out', value: 'By 10am' }], phone: '+44 1632 960245', email: 'owner@seawardcottage.example', note: 'An enquiry is not a reservation.' }, { variant: { tone: 'sand' } })
      ]),
      kitPage({ key: 'faqs', title: 'FAQs', route: '/faqs/', description: 'Answers about arriving, dogs, bedding and what to bring at {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'FAQs', heading: 'Before you ask', headingLevel: 'h1', lead: 'Short answers to what guests usually want to know.', showBreadcrumbs: false }),
        b.place('faq.list', {
          eyebrow: '', heading: '', headingLevel: 'h2', lead: '',
          items: [
            { id: 'q1', question: 'When can we arrive and leave?', answer: ['Check-in is from 4pm and check-out is by 10am. The key is in a key safe and the owner sends you the code before you travel.'] },
            { id: 'q2', question: 'Are bed linen and towels provided?', answer: ['Yes. The beds are made for you and each guest has a bath towel. Please bring beach towels.'] },
            { id: 'q3', question: 'Are dogs welcome?', answer: ['Up to two well-behaved dogs are welcome. They are not allowed upstairs or on the furniture.'] },
            { id: 'q4', question: 'Is there parking?', answer: ['There is room for one car beside the cottage and more in the lane.'] },
            { id: 'q5', question: 'Is there a signal for phones?', answer: ['The signal is patchy. Wi-Fi is available throughout the cottage.'] },
            { id: 'q6', question: 'Can the cottage take a cot or a high chair?', answer: ['Yes. Ask when you enquire and the owner will put them in place.'] },
            { id: 'q7', question: 'Is the cottage suitable for people who cannot manage steps?', answer: ['Not really. There are steps at the front door and a steep stair to the attic.'] },
            { id: 'q8', question: 'How do I book?', answer: ['Send an enquiry from the Ask about dates page. The owner replies with dates and the price, and confirms the booking once you agree the terms.'] }
          ],
          structuredData: true
        }),
        b.place('booking.panel', { eyebrow: '', heading: 'Tell the owner your dates', lead: 'Write with the dates you have in mind, who is coming and any dogs. The owner replies with what is free and the price.', primaryLabel: 'Ask about dates', primaryLink: pageLink('book'), secondaryLabel: '', details: [{ id: 'd1', label: 'Sleeps', value: '5 in three bedrooms' }, { id: 'd2', label: 'Check-in', value: 'From 4pm' }, { id: 'd3', label: 'Check-out', value: 'By 10am' }], phone: '+44 1632 960245', email: 'owner@seawardcottage.example', note: 'An enquiry is not a reservation.' }, { variant: { tone: 'sand' } })
      ]),
      kitPage({ key: 'book', title: 'Ask about dates', route: '/book/', description: 'Ask the owner of {siteName} about dates.' }, (b) => [
        b.place('contact.form', {
          eyebrow: 'Dates',
          heading: 'Ask about dates',
          headingLevel: 'h1',
          lead: 'Send the dates you have in mind. This is an enquiry, not a reservation: the owner replies with what is free and the price, and confirms once you agree.',
          routesHeading: 'Or reach the owner directly',
          routes: [
            { id: 'r1', icon: 'phone', label: 'Phone', value: '+44 1632 960245', link: { type: 'tel', target: '+441632960245' } },
            { id: 'r2', icon: 'mail', label: 'Email, usually same day', value: 'owner@seawardcottage.example', link: { type: 'email', target: 'owner@seawardcottage.example' } }
          ],
          nextHeading: 'What happens next',
          next: [
            { id: 'n1', title: 'The owner replies', text: 'Usually the same day, with whether your nights are free and what they cost.' },
            { id: 'n2', title: 'You decide', text: 'Nothing is held until we have agreed the dates.' },
            { id: 'n3', title: 'The owner confirms', text: 'In writing, with how to collect the key.' }
          ],
          optionalLabel: 'optional',
          setupNote: 'Until it is, please call or email instead.',
          fields: [
            { id: 'f1', label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '', hint: '' },
            { id: 'f2', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '', hint: '' },
            { id: 'f3', label: 'Arrival', name: 'arrival', type: 'date', required: true, placeholder: '', hint: '', minDate: 'today' },
            { id: 'f4', label: 'Departure', name: 'departure', type: 'date', required: true, placeholder: '', hint: '', minDate: 'today', after: 'arrival', afterMessage: 'Choose a departure after your arrival.' },
            { id: 'f5', label: 'Guests', name: 'guests', type: 'number', required: true, placeholder: '', hint: 'Up to 5', minNumber: '1', maxNumber: '5', wholeNumbers: true },
            { id: 'f7', label: 'Telephone', name: 'phone', type: 'tel', required: false, placeholder: '', hint: 'If you would like a call back' },
            { id: 'f6', label: 'Message', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'Dogs, a cot, or anything else' }
          ],
          endpoint: '', accessKey: '', submitLabel: 'Send enquiry', successMessage: 'Thank you. The owner will reply with dates and the price. This is not yet a reservation.', errorMessage: 'Sorry, your enquiry was not sent. Please try again.'
        }, { variant: { tone: 'muted', layout: 'desk' } })
      ])
    ],
    collections: [
      {
        key: 'cottage',
        settings: {
          name: 'The cottage',
          singularName: 'Cottage',
          route: '/cottage/',
          kind: 'structured',
          pages: { detail: true, archive: false },
          fields: listingFields(contactFields('+44 1632 960245', 'owner@seawardcottage.example'))
        },
        entryLayout: 'rental',
        entries: [COTTAGE]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { id: 'h1', label: 'Accommodation', link: pageLink('accommodation'), sub: false },
          { id: 'h2', label: 'Gallery', link: pageLink('gallery'), sub: false },
          { id: 'h3', label: 'Amenities', link: pageLink('amenities'), sub: false },
          { id: 'h4', label: 'Area guide', link: pageLink('area-guide'), sub: false },
          { id: 'h5', label: 'FAQs', link: pageLink('faqs'), sub: false }
        ],
        ctaLabel: 'Ask about dates',
        ctaLink: pageLink('book')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'A holiday cottage above a pebble bay.',
        links: [
          { id: 'f1', label: 'Accommodation', link: pageLink('accommodation'), column: '1' },
          { id: 'f6', label: 'Gallery', link: pageLink('gallery'), column: '1' },
          { id: 'f2', label: 'Amenities', link: pageLink('amenities'), column: '1' },
          { id: 'f3', label: 'Area guide', link: pageLink('area-guide'), column: '1' },
          { id: 'f4', label: 'FAQs', link: pageLink('faqs'), column: '1' },
          { id: 'f5', label: 'Ask about dates', link: pageLink('book'), column: '1' }
        ],
        contactHeading: 'Contact',
        contact: [
          { id: 'c1', label: 'owner@seawardcottage.example', link: { type: 'email', target: 'owner@seawardcottage.example' } },
          { id: 'c2', label: '+44 1632 960245', link: { type: 'tel', target: '+441632960245' } },
          { id: 'c3', label: 'The Headland, Pebble Bay', link: { type: 'none', target: '' } }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
