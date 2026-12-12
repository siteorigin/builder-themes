/**
 * The Alder House kit: a boutique country-house hotel (fictional). Home leads with the house in its valley and its
 * facts; Rooms lists the room types, each with a page of its own; Experiences, Gallery and Location give the
 * rest of the picture; Request availability is an honest request for availability, with the practical answers beside it.
 *
 * Route plan: / Home · /rooms/ Rooms (a page listing the `rooms` collection) · /rooms/<room>/ each room ·
 * /experiences/ · /gallery/ · /location/ · /book/ Request availability (the page every room's request button goes to).
 * No booking engine is connected: that page offers a provider link only once the owner supplies one, and until
 * then a request form that says it does not confirm a stay.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { listFrom, listing, listingFields, contactFields } from './shared';

const RATE = 'Illustrative rate';
const ROOM = 'In the room';
const HOUSE = 'Where it is';

const ROOMS = [
  listing(
    {
      title: 'Valley Room',
      slug: 'valley-room',
      kicker: 'First floor, valley side',
      excerpt: 'A calm double on the valley side, with a window seat over the alders and the river beyond.',
      image: 'alder-valley-1',
      card: ['2 adults', 'King', '28 m²'],
      price: 'From £165 a night',
      priceNote: RATE,
      facts: [['Sleeps', '2 adults'], ['Bed', 'King, 180 cm'], ['Size', '28 m²'], ['Outlook', 'River valley']],
      gallery: ['alder-valley-1', 'alder-valley-2', 'alder-valley-3'],
      body: [
        'The Valley Room is the quietest on the first floor. The bed faces the window, and the window seat is deep enough to read in with a cup of tea.',
        'The bathroom has a walk-in shower and a deep bath. Breakfast is served in the dining room downstairs from half past seven.'
      ],
      particulars: [
        [ROOM, 'King bed', 'With linen from a local mill'],
        [ROOM, 'Window seat', 'Deep enough to read in, over the valley'],
        [ROOM, 'Bath and walk-in shower'],
        [ROOM, 'Tea tray and a small kettle'],
        [HOUSE, 'First floor, valley side', 'The quietest room on the floor'],
        [HOUSE, 'Breakfast in the dining room', 'From half past seven'],
        [HOUSE, 'Wi-Fi', 'Throughout the house']
      ]
    },
    0
  ),
  listing(
    {
      title: 'Loft Suite',
      slug: 'loft-suite',
      kicker: 'Top floor, two rooms',
      excerpt: 'Two rooms under the old roof beams, with a view down the whole valley. Steep stairs and no lift.',
      image: 'alder-loft-1',
      card: ['2 adults, 1 child', 'King and a single', '42 m²'],
      price: 'From £245 a night',
      priceNote: RATE,
      facts: [['Sleeps', '2 adults and 1 child'], ['Beds', 'King and a single'], ['Size', '42 m²'], ['Access', 'Steep stairs, no lift']],
      gallery: ['alder-loft-1', 'alder-loft-2', 'alder-loft-3'],
      body: [
        'The Loft Suite is the largest room in the house. The bedroom and the sitting area sit under original timber beams, with a roof window above the bed.',
        'The stairs to the top floor are steep, so the suite is not suitable for guests who cannot manage a flight of stairs. Please ask if you need a different room.'
      ],
      particulars: [
        [ROOM, 'King bed and a single day bed'],
        [ROOM, 'Separate sitting area', 'Under the original beams'],
        [ROOM, 'Roof window above the bed'],
        [ROOM, 'Walk-in rain shower', 'And a stone basin'],
        [HOUSE, 'Top floor, stairs only', 'The stairs are steep and there is no lift'],
        [HOUSE, 'Another room if stairs are hard', 'Please ask when you request dates']
      ]
    },
    1
  ),
  listing(
    {
      title: 'Garden Room',
      slug: 'garden-room',
      kicker: 'Ground floor, garden side',
      excerpt: 'A ground-floor room with its own door to the walled garden. Step-free from the car park.',
      image: 'alder-garden-room-1',
      card: ['2 adults', 'Twin or super-king', '24 m²'],
      price: 'From £145 a night',
      priceNote: RATE,
      facts: [['Sleeps', '2 adults'], ['Bed', 'Twin or super-king'], ['Size', '24 m²'], ['Access', 'Step-free from the car park']],
      gallery: ['alder-garden-room-1', 'alder-garden-room-2', 'alder-garden-room-3'],
      body: [
        'The Garden Room is on the ground floor and opens straight onto the walled garden. The bed is made up as a super-king or as two singles: please say which when you ask.',
        'There is one shallow step at the garden door and none inside the house.'
      ],
      particulars: [
        [ROOM, 'Twin or super-king bed', 'Made up as you ask'],
        [ROOM, 'Walk-in shower'],
        [ROOM, 'Tea tray'],
        [HOUSE, 'Step-free from the car park', 'No steps inside the house'],
        [HOUSE, 'Own door to the walled garden', 'One shallow step at the door']
      ]
    },
    2
  ),
  listing(
    {
      title: 'Gatehouse Room',
      slug: 'gatehouse-room',
      kicker: 'Separate building',
      excerpt: 'A small double in the old gatehouse, across the courtyard from the main house.',
      image: 'alder-gatehouse-1',
      card: ['2 adults', 'Double', '22 m²'],
      price: 'From £135 a night',
      priceNote: RATE,
      facts: [['Sleeps', '2 adults'], ['Bed', 'Double'], ['Size', '22 m²'], ['Where', 'Gatehouse, across the courtyard']],
      gallery: ['alder-gatehouse-1', 'alder-gatehouse-2'],
      body: ['The Gatehouse Room is our smallest, and the only room outside the main house. Breakfast and the lounge are a short walk across the courtyard.'],
      particulars: [
        [ROOM, 'Double bed'],
        [ROOM, 'Shower room'],
        [ROOM, 'Tea tray'],
        [HOUSE, 'In the old gatehouse', 'Across the courtyard from the main house'],
        [HOUSE, 'Breakfast and the lounge', 'A short walk away, in the main house']
      ]
    },
    3
  )
];

export const ALDER_HOUSE_KIT: SiteKit = siteKit(
  {
    id: 'alder-house',
    name: 'Alder House',
    description: 'For a boutique or country-house hotel, guest house or B&B: it leads with the house in its valley and its facts, then the rooms (each with a page of beds, size, rates and pictures), experiences, a gallery, the location and a request-for-availability page.',
    siteTypes: ['hospitality'],
    tags: ['hotel', 'boutique hotel', 'country house hotel', 'guest house', 'bed and breakfast', 'b&b', 'inn', 'rooms'],
    siteDescription: '{siteName} is a small country-house hotel in a river valley. See the rooms, the house and how to ask about a stay.',
    variation: 'countryside',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('hero.panorama', {
          eyebrow: 'A country-house hotel',
          heading: 'A quiet house beside the river',
          headingLevel: 'h1',
          lead: 'A walled garden, a wood stove and breakfast at a long oak table. Stay a night, or the week.',
          image: sampleImage('alder-hero'),
          // The header's own action asks for dates on every screen, so the opening leads to what there is to choose.
          primaryLabel: 'See the rooms',
          primaryLink: pageLink('rooms'),
          secondaryLabel: 'Find the house',
          secondaryLink: pageLink('location'),
          note: 'Dates are by request, and we reply within a day.',
          factsLabel: 'At a glance',
          facts: [
            { id: 'a1', label: 'Rooms', value: '14' },
            { id: 'a2', label: 'Check-in', value: 'From 3pm' },
            { id: 'a3', label: 'Check-out', value: 'By 11am' },
            { id: 'a4', label: 'Breakfast', value: 'Included' }
          ]
        // The long low roofline of the house is the picture's proportion: a 3:1 strip, the panel and facts joined under it.
        }, { variant: { layout: 'panel-below', shape: 'wide' } }),
        listFrom(
          b,
          b.place('listing.cards', { eyebrow: 'Rooms', heading: 'Four kinds of room', headingLevel: 'h2', lead: 'From a small double in the old gatehouse to a two-room suite under the beams. Rates shown are illustrative.', columns: '2', cardCue: 'View the room', factLabel1: 'Sleeps', factLabel2: 'Bed', factLabel3: 'Size' }, { variant: { tone: 'muted' } }),
          'rooms'
        ),
        b.place('content.media', {
          eyebrow: 'The house',
          heading: 'Slow mornings, long evenings, and a garden to walk in',
          body: ['Alder House was a river-keeper’s home before it was a hotel. The walls are two feet thick, the floors slope a little, and every room looks out at something green.', 'There is a wood stove in the lounge, a long table in the breakfast room and a walled garden that is open all day.'],
          points: [{ text: 'Breakfast cooked to order, from half past seven' }, { text: 'Step-free from the car park to the Garden Room' }, { text: 'Dogs welcome in the Garden Room and the Gatehouse' }],
          image: sampleImage('alder-garden'),
          actionLabel: '',
          linkLabel: '',
          link: { type: 'none', target: '' }
        }, { variant: { layout: 'media-end' } }),
        // The experiences are named in words here: their pictures are on their own page, so the home keeps one picture story.
        b.place('content.media', {
          eyebrow: 'Experiences',
          heading: 'Four things we can arrange',
          body: ['Each is arranged for guests of the house, with a local guide or maker. Ask when you request your dates and we will say what runs when.'],
          points: [
            { text: 'River walk', detail: 'Follow the alders with a local guide.' },
            { text: 'Market breakfast', detail: 'Bread, cheese and coffee from the stalls.' },
            { text: 'After dark', detail: 'Rugs on the lawn on clear nights.' },
            { text: 'At the pottery', detail: 'Throw a bowl with a local potter.' }
          ],
          image: { assetId: null, alt: '' },
          actionLabel: '',
          linkLabel: 'See the experiences',
          link: pageLink('experiences')
        }, { variant: { tone: 'muted', layout: 'programme' } }),
        // The river itself, at last: the opening's shape again, the walk to the door joined to its directions.
        b.place('place.arrival', {
          eyebrow: 'Arrival',
          heading: 'Finding the house',
          headingLevel: 'h2',
          lead: 'In the valley, a short walk below the village.',
          address: 'Alder House\nRiver Lane\nThe Valley',
          items: [
            { id: 'p1', label: 'By road', text: 'Follow the signs for the village, then the lane beside the church to the end. Parking is free, beside the house.' },
            { id: 'p2', label: 'By train', text: 'The nearest station is in the market town. We can arrange a taxi from there.' }
          ],
          directionsLabel: 'Full directions', directionsLink: pageLink('location'), mapNote: '', image: sampleImage('alder-exp-river'), caption: ''
        }, { variant: { layout: 'stacked' } }),
        b.place('faq.list', {
          eyebrow: 'Practical', heading: 'Dogs and access', headingLevel: 'h2', lead: '',
          items: [
            { id: 'q1', question: 'Do you take dogs?', answer: ['Dogs are welcome in the Garden Room and the Gatehouse Room, by arrangement. Please tell us when you ask.'] },
            { id: 'q2', question: 'Is the house accessible?', answer: ['The Garden Room is on the ground floor with step-free access from the car park. The Loft Suite is up a steep stair. Tell us what you need and we will say which room suits.'] }
          ],
          structuredData: false
        }, { variant: { tone: 'muted' } }),
        b.place('booking.panel', {
          eyebrow: 'Stay with us',
          heading: 'Tell us when you would like to come',
          lead: 'We will reply with what is available and the rate for your dates.',
          primaryLabel: 'Request availability',
          primaryLink: pageLink('book'),
          secondaryLabel: '',
          details: [{ id: 'd1', label: 'Check-in', value: 'From 3pm' }, { id: 'd2', label: 'Check-out', value: 'By 11am' }, { id: 'd3', label: 'Breakfast', value: 'Included in the rate' }],
          phone: '+44 1632 960120',
          email: 'stay@alderhouse.example',
          note: 'A request is not a confirmed booking.'
        })
      ]),
      kitPage({ key: 'rooms', title: 'Rooms', route: '/rooms/', description: 'The rooms at {siteName}: what each one has, how many it sleeps and what it looks onto.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Rooms', heading: 'Four kinds of room', headingLevel: 'h1', lead: 'Each rate shown is illustrative and includes breakfast.', showBreadcrumbs: false }),
        listFrom(b, b.place('listing.cards', { eyebrow: '', heading: '', headingLevel: 'h1', lead: '', columns: '2', cardCue: 'View the room', factLabel1: 'Sleeps', factLabel2: 'Bed', factLabel3: 'Size' }, { variant: { layout: 'rows' } }), 'rooms'),
        b.place('notice.status', { kind: 'illustrative', label: 'Rates', text: 'Rates are illustrative. We confirm the rate for your dates when you ask.', updated: '', linkLabel: '', link: { type: 'none', target: '' } }),
        b.place('booking.panel', { eyebrow: '', heading: 'Ask about your dates', lead: 'Choose the room you would like, or ask us which suits.', primaryLabel: 'Request availability', primaryLink: pageLink('book'), secondaryLabel: '', details: [{ id: 'd1', label: 'Check-in', value: 'From 3pm' }, { id: 'd2', label: 'Check-out', value: 'By 11am' }, { id: 'd3', label: 'Breakfast', value: 'Included in the rate' }], phone: '+44 1632 960120', email: 'stay@alderhouse.example', note: 'A request is not a confirmed booking.' })
      ]),
      kitPage({ key: 'experiences', title: 'Experiences', route: '/experiences/', description: 'What guests of {siteName} can arrange: the river, the market, the night sky and the pottery.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Experiences', heading: 'Four ways to spend a day', headingLevel: 'h1', lead: 'Each is arranged for the guests of the house. Ask when you request your dates and we will tell you what runs when.', showBreadcrumbs: false }),
        b.place('content.media', { eyebrow: 'By the water', heading: 'A morning on the river', body: ['A guide walks up to six guests along the quiet stretch of river below the house, under the alders, pointing out the herons and the old mill race. The path is flat and easy.'], points: [{ text: 'About three hours' }, { text: 'Up to six guests' }, { text: 'Stout shoes; we lend boots' }], image: sampleImage('alder-exp-river'), actionLabel: '', link: { type: 'none', target: '' }, linkLabel: '' }),
        b.place('content.media', { eyebrow: 'In the village', heading: 'Breakfast at the market', body: ['On market mornings we walk guests into the village to the stalls for bread, cheese and jam, and a coffee on the way back.'], points: [{ text: 'Market mornings only' }, { text: 'A ten-minute walk each way' }], image: sampleImage('alder-exp-market'), actionLabel: '', link: { type: 'none', target: '' }, linkLabel: '' }, { variant: { layout: 'media-end', tone: 'muted' } }),
        b.place('content.media', { eyebrow: 'After dark', heading: 'An evening under the stars', body: ['The valley is far from street lights. On clear nights we lay out rugs on the lawn, hand round blankets and point out what is overhead.'], points: [{ text: 'Clear nights only' }, { text: 'Blankets and hot drinks provided' }], image: sampleImage('alder-exp-stars'), actionLabel: '', link: { type: 'none', target: '' }, linkLabel: '' }),
        b.place('content.media', { eyebrow: 'Making', heading: 'An afternoon at the pottery', body: ['A potter in the next village runs a small afternoon class for guests: you throw one bowl, and she fires and posts it to you.'], points: [{ text: 'About two hours' }, { text: 'Small groups, booked in advance' }], image: sampleImage('alder-exp-pottery'), actionLabel: '', link: { type: 'none', target: '' }, linkLabel: '' }, { variant: { layout: 'media-end', tone: 'muted' } }),
        b.place('booking.panel', { eyebrow: '', heading: 'Ask about experiences', lead: 'Tell us which you would like and when you are staying. We will say what runs on your dates.', primaryLabel: 'Ask about experiences', primaryLink: pageLink('book'), secondaryLabel: '', details: [{ id: 'd1', label: 'For', value: 'Guests of the house' }, { id: 'd2', label: 'Arranged', value: 'When you request your dates' }], phone: '+44 1632 960120', email: 'stay@alderhouse.example', note: 'A request is not a confirmed booking.' })
      ]),
      kitPage({ key: 'gallery', title: 'Gallery', route: '/gallery/', description: 'Pictures of the house, the garden and the rooms at {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Gallery', heading: 'The house and its garden', headingLevel: 'h1', lead: 'The house from the valley, the walled garden, the lounge, the breakfast room and two of the rooms.', showBreadcrumbs: false }),
        b.place('media.gallery', {
          eyebrow: '', heading: '', lead: '',
          images: [
            { id: 'g1', image: sampleImage('alder-hero'), caption: 'The front of the house at dusk', action: 'image', link: { type: 'none', target: '' } },
            { id: 'g2', image: sampleImage('alder-garden'), caption: 'The walled garden', action: 'image', link: { type: 'none', target: '' } },
            { id: 'g3', image: sampleImage('alder-lounge'), caption: 'The lounge', action: 'image', link: { type: 'none', target: '' } },
            { id: 'g4', image: sampleImage('alder-dining'), caption: 'The breakfast room', action: 'image', link: { type: 'none', target: '' } },
            { id: 'g5', image: sampleImage('alder-valley-1'), caption: 'Valley Room', action: 'image', link: { type: 'none', target: '' } },
            { id: 'g6', image: sampleImage('alder-loft-2'), caption: 'Loft Suite', action: 'image', link: { type: 'none', target: '' } }
          ]
        }),
        b.place('booking.panel', { eyebrow: '', heading: 'Ask about your dates', lead: 'Choose the room you would like, or ask us which suits.', primaryLabel: 'Request availability', primaryLink: pageLink('book'), secondaryLabel: 'See the rooms', secondaryLink: pageLink('rooms'), details: [{ id: 'd1', label: 'Check-in', value: 'From 3pm' }, { id: 'd2', label: 'Check-out', value: 'By 11am' }, { id: 'd3', label: 'Breakfast', value: 'Included in the rate' }], phone: '+44 1632 960120', email: 'stay@alderhouse.example', note: 'A request is not a confirmed booking.' })
      ]),
      kitPage({ key: 'location', title: 'Location', route: '/location/', description: 'How to reach {siteName} and what is nearby.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Location', heading: 'Finding the house', headingLevel: 'h1', lead: 'In a river valley, at the end of a lane. Arrival details are written down here so you never need to call to find us.', showBreadcrumbs: false }),
        b.place('place.arrival', {
          eyebrow: 'Arrival',
          heading: 'How to get here',
          headingLevel: 'h2',
          lead: '',
          address: 'Alder House\nRiver Lane\nThe Valley',
          items: [
            { id: 'p1', label: 'By road', text: 'Follow the signs for the village, then the lane beside the church to the end. Parking is free and beside the house.' },
            { id: 'p2', label: 'By train', text: 'The nearest station is in the market town. We can arrange a taxi from there: ask when you request your dates.' },
            { id: 'p3', label: 'On foot', text: 'A footpath leads from the village along the river to the garden gate.' }
          ],
          directionsLabel: '', directionsLink: { type: 'none', target: '' }, mapNote: '', caption: ''
        }),
        b.place('area.guide', {
          eyebrow: 'Nearby', heading: 'Within reach of the house', headingLevel: 'h2', lead: '',
          items: [
            { id: 'n1', name: 'The village market', kind: 'Market', distance: '10 min walk', text: 'Stalls on Thursday and Saturday mornings.', link: { type: 'none', target: '' } },
            { id: 'n2', name: 'The river path', kind: 'Walk', distance: 'From the garden gate', text: 'A flat path along the water, good for an hour before breakfast.', link: { type: 'none', target: '' } },
            { id: 'n3', name: 'The market town', kind: 'Town', distance: '20 min by car', text: 'Shops, the station and a cinema.', link: { type: 'none', target: '' } }
          ],
          note: 'Times are approximate, from the front door.'
        }, { variant: { tone: 'muted' } }),
        b.place('booking.panel', { eyebrow: '', heading: 'Ask about your dates', lead: 'Choose the room you would like, or ask us which suits.', primaryLabel: 'Request availability', primaryLink: pageLink('book'), secondaryLabel: '', details: [{ id: 'd1', label: 'Check-in', value: 'From 3pm' }, { id: 'd2', label: 'Check-out', value: 'By 11am' }, { id: 'd3', label: 'Breakfast', value: 'Included in the rate' }], phone: '+44 1632 960120', email: 'stay@alderhouse.example', note: 'A request is not a confirmed booking.' })
      ]),
      kitPage({ key: 'book', title: 'Request availability', route: '/book/', description: 'Ask {siteName} about your dates.' }, (b) => [
        b.place('contact.form', {
          eyebrow: 'Availability',
          heading: 'Ask about your dates',
          headingLevel: 'h1',
          lead: 'This is a request, not a booking. We reply within a day with what is available and the rate, and confirm once we have agreed the details.',
          routesHeading: 'Or reach us directly',
          routes: [
            { id: 'r1', icon: 'phone', label: 'Phone, 8am to 8pm', value: '+44 1632 960120', link: { type: 'tel', target: '+441632960120' } },
            { id: 'r2', icon: 'mail', label: 'Email, answered within a day', value: 'stay@alderhouse.example', link: { type: 'email', target: 'stay@alderhouse.example' } },
            { id: 'r3', icon: 'map-pin', label: 'Address', value: 'Alder House, River Lane, The Valley', link: { type: 'none', target: '' } }
          ],
          nextHeading: 'What happens next',
          next: [
            { id: 'n1', title: 'We reply', text: 'Within a day, with what is free for your dates and the rate.' },
            { id: 'n2', title: 'You decide', text: 'Nothing is held until we have agreed the details.' },
            { id: 'n3', title: 'We confirm', text: 'In writing, with arrival times and how to find us.' }
          ],
          optionalLabel: 'optional',
          setupNote: 'Until it is, please call or email instead.',
          fields: [
            { id: 'f1', label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '', hint: '' },
            { id: 'f2', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '', hint: '' },
            { id: 'f3', label: 'Arrival', name: 'arrival', type: 'date', required: true, placeholder: '', hint: '', minDate: 'today' },
            { id: 'f4', label: 'Departure', name: 'departure', type: 'date', required: true, placeholder: '', hint: '', minDate: 'today', after: 'arrival', afterMessage: 'Choose a departure after your arrival.' },
            { id: 'f7', label: 'Room', name: 'room', type: 'select', required: false, placeholder: 'No preference', hint: 'Or leave it and we will suggest one', options: [{ id: 'o1', label: 'Valley Room' }, { id: 'o2', label: 'Loft Suite' }, { id: 'o3', label: 'Garden Room' }, { id: 'o4', label: 'Gatehouse Room' }] },
            { id: 'f5', label: 'Guests', name: 'guests', type: 'number', required: true, placeholder: '', hint: 'Adults and children together, up to 6', minNumber: '1', maxNumber: '6', wholeNumbers: true },
            { id: 'f6', label: 'Anything we should know', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'Access needs, dogs or dietary needs' }
          ],
          endpoint: '', accessKey: '', submitLabel: 'Send request', successMessage: 'Thank you. We will reply within a day. Your request is not yet a booking.', errorMessage: 'Sorry, your request was not sent. Please try again.'
        }, { variant: { tone: 'muted', layout: 'desk' } }),
        b.place('faq.list', {
          eyebrow: 'Practical', heading: 'Before you ask', headingLevel: 'h2', lead: '',
          items: [
            { id: 'q1', question: 'When can we arrive and leave?', answer: ['Check-in is from 3pm and check-out is by 11am. If you will arrive later, tell us and we will leave the door open.'] },
            { id: 'q2', question: 'Is breakfast included?', answer: ['Yes. It is cooked to order in the breakfast room from half past seven until half past nine.'] },
            { id: 'q3', question: 'Do you take dogs?', answer: ['Dogs are welcome in the Garden Room and the Gatehouse Room, by arrangement. Please tell us when you ask.'] },
            { id: 'q4', question: 'Is there parking?', answer: ['Yes, free and beside the house.'] },
            { id: 'q5', question: 'Can you cater for dietary needs?', answer: ['We can for most. Tell us when you ask, so the kitchen can plan.'] },
            { id: 'q6', question: 'Is the house accessible?', answer: ['The Garden Room is on the ground floor with step-free access from the car park. The Loft Suite is up a steep stair. Tell us what you need and we will say which room suits.'] },
            { id: 'q7', question: 'What if we need to change our dates?', answer: ['Write to us as early as you can. We confirm the terms for your stay when we agree the booking.'] }
          ],
          structuredData: false
        }, { variant: { tone: 'muted' } })
      ])
    ],
    collections: [
      {
        key: 'rooms',
        settings: {
          name: 'Rooms',
          singularName: 'Room',
          route: '/rooms/',
          kind: 'structured',
          pages: { detail: true, archive: false },
          fields: listingFields(contactFields('+44 1632 960120', 'stay@alderhouse.example'))
        },
        entryLayout: 'stay',
        entries: ROOMS
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { id: 'h1', label: 'Rooms', link: pageLink('rooms'), sub: false },
          { id: 'h2', label: 'Experiences', link: pageLink('experiences'), sub: false },
          { id: 'h3', label: 'Gallery', link: pageLink('gallery'), sub: false },
          { id: 'h4', label: 'Location', link: pageLink('location'), sub: false }
        ],
        ctaLabel: 'Request availability',
        ctaLink: pageLink('book')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'A country-house hotel in a river valley.',
        links: [
          { id: 'f1', label: 'Rooms', link: pageLink('rooms'), column: '1' },
          { id: 'f2', label: 'Experiences', link: pageLink('experiences'), column: '1' },
          { id: 'f3', label: 'Gallery', link: pageLink('gallery'), column: '1' },
          { id: 'f4', label: 'Location', link: pageLink('location'), column: '1' },
          { id: 'f5', label: 'Request availability', link: pageLink('book'), column: '1' }
        ],
        contactHeading: 'Contact',
        contact: [
          { id: 'c1', label: 'River Lane, The Valley', link: { type: 'none', target: '' } },
          { id: 'c2', label: 'Directions', link: pageLink('location') },
          { id: 'c3', label: 'stay@alderhouse.example', link: { type: 'email', target: 'stay@alderhouse.example' } }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
