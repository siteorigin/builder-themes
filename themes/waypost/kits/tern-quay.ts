/**
 * A small residential workshop on the fictional Tern Quay. The base limestone look
 * frames a view and a sketch of the same boat. Guests can try the exercise, compare
 * tuition with a stay and ask the tutor for dates, even without the sample pictures.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';

const EMAIL = 'bea@ternquay.example';
const PHONE = '+44 1632 960458';
const mail = { type: 'email', target: EMAIL };
const tel = { type: 'tel', target: '+441632960458' };
const pages = [
  { id: 'weekend', label: 'The weekend' },
  { id: 'stay', label: 'Rooms and meals' },
  { id: 'sketch', label: 'A first sketch' },
  { id: 'visit', label: 'Your visit' }
];

export const TERN_QUAY_KIT: SiteKit = siteKit(
  {
    id: 'tern-quay',
    name: 'Tern Quay',
    description: 'A residential watercolour course on the coast. Show how a weekend unfolds, teach a sample lesson, set out room and tuition costs and take enquiries for a small group.',
    siteTypes: ['hospitality', 'business'],
    tags: ['painting', 'art school', 'creative retreat', 'workshops', 'classes', 'residential course', 'tutor', 'watercolour', 'weekend break'],
    sampleSiteName: 'Tern Quay',
    siteDescription: 'Watercolour weekends at {siteName} for up to six people. Sketch from the quay, paint in the sail loft and stay by the harbour.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('hero.panorama', {
          eyebrow: 'Watercolour weekends in the West Country',
          heading: 'Sketch the harbour',
          lead: 'Paint with the tide from a sail loft above the quay. Two days of drawing boats and buildings, with a room by the water.',
          image: sampleImage('tq-quay'),
          facts: [
            { id: 'group', label: 'Group', value: 'Up to six' },
            { id: 'level', label: 'Level', value: 'Beginners welcome' },
            { id: 'stay', label: 'Stay', value: 'Two nights' }
          ],
          primaryLabel: 'See the weekend', primaryLink: pageLink('weekend'),
          secondaryLabel: 'Rooms and meals', secondaryLink: pageLink('stay')
        }, { variant: { layout: 'sheet', shape: 'landscape' } }),
        b.place('content.media', {
          eyebrow: 'Bea Ellis, your tutor',
          heading: 'Start with the shape of the water',
          body: [
            'I ask everyone to draw the strip of water between the boat and the wall. By the time you reach the bow, you’ve drawn half a boat.',
            'We’ll work round one table, with time for me to sit beside each of you. If you’ve never held a watercolour brush, I’ll show you how much water it can carry.'
          ],
          image: sampleImage('tq-lesson'), points: [],
          actionLabel: 'Try a first sketch', actionLink: pageLink('sketch')
        }, { variant: { layout: 'media-end' } }),
        b.place('content.media', {
          eyebrow: 'Friday to Sunday',
          heading: 'Stay on the quay',
          body: [
            'Your room is in the guest house three doors from the studio. There’s a desk by the window, so you can draw the boats before breakfast.',
            'If you live nearby, join us for the two teaching days and lunch at the long table.'
          ],
          image: sampleImage('tq-room'), points: [],
          actionLabel: 'Compare the two options', actionLink: pageLink('stay'),
          linkLabel: 'Getting here', link: pageLink('visit')
        }, { variant: { tone: 'muted' } }),
        b.place('booking.panel', {
          heading: 'Choose a weekend',
          lead: 'I teach in May, June and September. Tell me which month suits you and whether you’d like a room. I’ll send dates and a price by email.',
          details: [], phone: PHONE, email: EMAIL,
          primaryLabel: 'Ask about dates', primaryLink: pageLink('book')
        })
      ]),
      kitPage({ key: 'weekend', title: 'The weekend', route: '/weekend/', description: 'A watercolour weekend at {siteName}, from Friday arrival to the last wash on Sunday.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'The weekend', heading: 'Two days in the sail loft',
          lead: 'Work in pencil on the quay, then take the drawing upstairs to paint. We follow the same boat from low water to high tide.',
          image: sampleImage('tq-studio'), imageShape: 'strip',
          caption: 'The studio above the old net store, looking out to the boathouse.'
        }),
        b.place('content.schedule', {
          eyebrow: 'Programme', heading: 'From first line to final wash',
          lead: 'Times are local. If it rains, we draw from the windows. Day students join us at ten on both mornings.',
          items: [
            { id: 'arrive', day: 'Friday', time: '16:00–18:00', title: 'Collect your key', place: 'Guest house', details: 'Settle in and take a turn round the harbour before supper.' },
            { id: 'supper', day: 'Friday', time: '19:00', title: 'Supper together', place: 'Guest house', details: 'Meet the other residents over soup, bread and a pie from the bakery.' },
            { id: 'draw', day: 'Saturday', time: '10:00', title: 'Draw the waterline', place: 'Sail loft', details: 'Fill the first page of your sketchbook with small studies of the harbour.' },
            { id: 'pigment', day: 'Saturday', time: '13:30–16:30', title: 'Mix three colours', place: 'Sail loft', details: 'After lunch, try the same wash on dry paper and on a damp page.' },
            { id: 'change', day: 'Sunday', time: '10:00', title: 'Return to the quay', place: 'Studio door', details: 'Look for a change in the shadows. Make one larger drawing to paint after lunch.' },
            { id: 'paint', day: 'Sunday', time: '13:30–16:00', title: 'Finish a painting', place: 'Sail loft', details: 'Lay in the last washes and put our books side by side for a look round the table.' }
          ],
          actionLabel: 'Check the travel notes', actionLink: pageLink('visit')
        }, { variant: { layout: 'columns' } }),
        b.place('faq.list', {
          eyebrow: 'At the table', heading: 'Before you join us', lead: '',
          items: [
            { id: 'level', question: 'Can I come on my own?', answer: ['Yes. Everyone has a place at the table and residents have a room of their own. The group is for adults, with up to six students in all.'] },
            { id: 'first', question: 'Do I need to know how to draw?', answer: ['No. We start with a pencil and three shapes. If you already draw, we can use the time to work on colour or on leaving more of the paper white.'] },
            { id: 'kit', question: 'What will I take home?', answer: ['Your sketchbook, a sheet of colour tests and a painting on watercolour paper. I supply a stiff folder for the journey.'] },
            { id: 'stairs', question: 'Are there stairs to the studio?', answer: ['Yes. There are fourteen steps and no lift. The visit page describes the stair, the quay and the guest house.'] }
          ],
          structuredData: false,
          actionLabel: 'See rooms and fees', actionLink: pageLink('stay')
        }, { variant: { tone: 'muted', layout: 'beside' } })
      ]),
      kitPage({ key: 'stay', title: 'Rooms and meals', route: '/stay/', description: 'What the workshop fee covers, with a room on the quay or as a day student.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Rooms and meals', heading: 'A room to yourself',
          lead: 'Stay Friday and Saturday at the guest house on the quay. Each room has a double bed, its own shower room and a desk. Breakfast is downstairs from eight.',
          image: sampleImage('tq-room'), showContours: false, pictureFirst: true,
          primaryLabel: 'Ask for a room', primaryLink: pageLink('book')
        }, { variant: { layout: 'media-start' } }),
        b.place('pricing.menu', {
          eyebrow: 'Illustrative fees', heading: 'With or without a room',
          lead: 'Both options cover Saturday and Sunday, including lunch each day, a sketchbook and use of all the studio materials.',
          items: [
            { id: 'resident', name: 'With a room', price: '£460', priceNote: 'Example per person', description: 'Two nights in a private room, Friday supper and two breakfasts. Saturday evening is yours to eat out in the village.', tags: 'Two nights, Two days' },
            { id: 'local', name: 'Tuition and lunch', price: '£225', priceNote: 'Example per person', description: 'Make your own arrangements for travel and accommodation. Come straight to the studio at ten each morning.', tags: 'Two days' }
          ],
          note: 'These are example fees. I’ll confirm the total and send the cancellation terms for your weekend before you decide.'
        }, { variant: { tone: 'muted', layout: 'above' } }),
        b.place('content.text', {
          eyebrow: 'Around the table', heading: 'Lunch comes up from the kitchen',
          body: [
            'At half past twelve we put the paint away. The guest house brings up bowls of salad, bread, local cheese and something hot from the oven. There’s tea and coffee in the loft throughout the day.',
            'If you have a question about food, ask me to put you in touch with the cook before choosing a weekend.'
          ]
        }),
        b.place('booking.panel', {
          heading: 'Ask for a price', lead: 'Let me know how many of you are coming and who would like a room.',
          primaryLabel: 'Contact Bea', primaryLink: pageLink('book'),
          secondaryLabel: 'Find the guest house', secondaryLink: pageLink('visit'), details: []
        }, { variant: { layout: 'line', tone: 'sand' } })
      ]),
      kitPage({ key: 'sketch', title: 'A first sketch', route: '/first-sketch/', description: 'Try a short drawing exercise with a pencil and the back of an envelope.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'A first sketch', heading: 'A boat in three lines',
          lead: 'A ten-minute exercise from the first morning. Find a pencil and the back of an envelope. A cup on your table works just as well as a boat.'
        }, { variant: { layout: 'sheet' } }),
        b.place('content.steps-media', {
          eyebrow: 'From Bea’s sketchbook', heading: 'Look twice, draw once',
          lead: 'Leave room on the page for a second attempt. Try it without a rubber, so you can see where your eye changed its mind.',
          stepLabel: 'Line',
          steps: [
            { id: 'rim', title: 'The top edge', image: sampleImage('tq-quay'), description: 'Look at the rim of the boat or cup. Hold your pencil up to match the slant. Bring it down to the paper and draw that angle in a single stroke.' },
            { id: 'base', title: 'Where the weight sits', image: sampleImage('tq-materials'), description: 'Find the short line where the hull meets the sand or the cup touches the table. Leave space between the two lines for the depth of the object.' },
            { id: 'curve', title: 'One curve', image: sampleImage('tq-lesson'), description: 'Join the two lines at one end. Leave the other end open. Step back and see how little more you need for the eye to fill in the shape.' }
          ]
        }, { variant: { layout: 'media-first' } }),
        b.place('content.text', {
          eyebrow: 'A second go', heading: 'Now draw the gap',
          body: [
            'On the other half of the page draw only the patch of light beside the hull, or the small piece of table you see through the handle of the cup.',
            'Compare the two drawings. Which one tells you more about the shape? Bring them both along if you’d like to talk them through.'
          ]
        }, { variant: { tone: 'muted', layout: 'reading' } }),
        b.place('cta.banner', {
          eyebrow: 'In the studio', heading: 'Add a wash of colour',
          lead: 'On Saturday afternoon we’ll mix the blue of the harbour from a box of six paints.',
          primaryLabel: 'See the weekend', primaryLink: pageLink('weekend')
        }, { variant: { layout: 'start' } })
      ]),
      kitPage({ key: 'visit', title: 'Your visit', route: '/visit/', description: 'Find the studio and guest house, check steps and surfaces and tick off what to bring.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Your visit', heading: 'Down the hill to the quay',
          lead: 'Residents collect keys at the guest house on Friday from four. Day students meet at the green studio door at ten on Saturday.'
        }, { variant: { layout: 'key', tone: 'default' } }),
        b.place('place.arrival', {
          heading: 'Find the sail loft',
          lead: 'Face the water at the foot of Market Lane. The guest house is on your left and the studio is three doors further along.',
          address: 'The Sail Loft\n6 Tern Quay\nPort Keld, West Country',
          image: sampleImage('tq-path'), caption: 'The harbour from the coast path above Port Keld.',
          items: [
            { id: 'bus', label: 'By bus', text: 'Get off at Market Square. Follow Market Lane downhill for about five minutes.' },
            { id: 'car', label: 'By car', text: 'Use the long-stay car park behind the market. The quay is closed to cars during the day.' },
            { id: 'luggage', label: 'On Sunday', text: 'Leave your room by ten. You can keep bags at the guest house until five.' }
          ]
        }),
        b.place('place.access', {
          eyebrow: 'Steps and surfaces', heading: 'Access on the quay',
          lead: 'There’s a steep walk from the square. If you’d like to see the entrance or check another dimension, I can send a photograph or take a measurement.',
          items: [
            { id: 'lane', name: 'Market Lane', measure: '250 m', text: 'The pavement slopes down from the square. The last stretch is uneven cobblestone.', alternative: 'Taxis can drop off at the bollards, 30 metres from the guest house.' },
            { id: 'loft', name: 'Sail loft', measure: '14 steps', text: 'A straight flight of timber stairs with a handrail on the left going up. The studio and toilet are on the first floor. There’s no lift.' },
            { id: 'rooms', name: 'Guest house', measure: '1 step', text: 'There’s a stone step into the hall. The breakfast room is on this level.', alternative: 'One bedroom is on the ground floor. Ask about it before you settle on dates.' }
          ],
          note: ''
        }, { variant: { tone: 'muted' }, slots: { notes: [b.link('ask-access', pageLink('book'), 'Ask about access', 'secondary')] } }),
        b.place('trip.checklist', {
          eyebrow: 'Packing list', heading: 'What to bring',
          lead: 'I supply paints, paper, brushes, a sketchbook and a folder. Tick off the rest here or print the list.',
          image: sampleImage('tq-materials'), countLabel: 'Packed', doneLabel: 'All packed',
          items: [
            { id: 'shoes', group: 'On the quay', name: 'Shoes with a good grip', detail: 'The stone is uneven near the old net store.' },
            { id: 'jacket', group: 'On the quay', name: 'A warm, windproof layer' },
            { id: 'hat', group: 'On the quay', name: 'A hat with a brim', detail: 'It helps with the glare off the water.' },
            { id: 'shirt', group: 'In the studio', name: 'An old shirt for painting in' },
            { id: 'bag', group: 'In the studio', name: 'A bag big enough for an A3 folder', detail: 'Your paintings will travel home flat.' }
          ]
        })
      ]),
      kitPage({ key: 'book', title: 'Ask about dates', route: '/enquire/', description: 'Ask Bea for workshop dates and the price with or without accommodation.' }, (b) => [
        b.place('contact.form', {
          eyebrow: 'Watercolour weekends', heading: 'Ask about dates', headingLevel: 'h1',
          lead: 'Tell me which weekends suit you in May, June or September. You can also write or phone with a question about the class.',
          routesHeading: 'Talk to Bea',
          routes: [
            { id: 'mail', icon: 'mail', label: 'Email', value: EMAIL, link: mail },
            { id: 'phone', icon: 'phone', label: 'Telephone', value: PHONE, link: tel }
          ],
          nextHeading: 'How to join',
          next: [
            { id: 'options', title: 'I send the options', text: 'You’ll get the dates I can offer, the total price and the cancellation terms.' },
            { id: 'choice', title: 'You choose', text: 'Reply with a weekend that suits you. I’ll confirm the arrangements in writing.' }
          ],
          setupNote: 'Please use the email address or telephone number to reach me.',
          fields: [
            { id: 'name', label: 'Your name', name: 'name', type: 'text', required: true },
            { id: 'email', label: 'Email', name: 'email', type: 'email', required: true },
            { id: 'choice', label: 'I’m interested in', name: 'course', type: 'select', required: true, placeholder: 'Choose an option', options: [
              { id: 'stay', label: 'The course with a room' },
              { id: 'days', label: 'Tuition and lunch only' },
              { id: 'ask', label: 'I have a question' }
            ] },
            { id: 'group', label: 'Number of students', name: 'students', type: 'number', required: false, hint: 'Up to six adults', minNumber: '1', maxNumber: '6', wholeNumbers: true },
            { id: 'message', label: 'Preferred dates or question', name: 'message', type: 'textarea', required: true, hint: 'A month is enough if your dates are flexible.' }
          ],
          privacyNotice: ['I use these details to reply about the workshop and your stay. Please leave payment and medical information out of your message.'],
          endpoint: '', accessKey: '', submitLabel: 'Send enquiry',
          successMessage: 'Thank you. Your enquiry has reached me. I’ll reply by email before we agree a date.',
          errorMessage: 'Your enquiry could not be sent. Please try again or contact me directly.'
        }, { variant: { layout: 'sheet' } })
      ])
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: pages.map(({ id, label }) => ({ id, label, link: pageLink(id), sub: false })),
        ctaLabel: 'Ask about dates', ctaLink: pageLink('book')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}', tagline: 'Watercolour weekends in a sail loft on the West Country coast.',
        links: [
          ...pages.map(({ id, label }) => ({ id, label, link: pageLink(id), column: '1' })),
          { id: 'dates', label: 'Ask about dates', link: pageLink('book'), column: '1' }
        ],
        contactHeading: 'Contact Bea',
        contact: [
          { id: 'mail', label: EMAIL, link: mail },
          { id: 'tel', label: PHONE, link: tel },
          { id: 'address', label: 'The Sail Loft, 6 Tern Quay, Port Keld', link: { type: 'none', target: '' } }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
