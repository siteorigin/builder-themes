/**
 * Northwind Heating & Cooling: a Purlin site kit for a local heating and cooling business (fictional, in the fictional
 * town of Northfield). Home, Installation, Repairs and maintenance, Systems (a page that lists the system types, each
 * with a detail page of its own), Aftercare, Service areas and Request an estimate.
 *
 * Everything the business "says about itself" here is sample data for the owner to replace: the phone number is a 555
 * number, the hours and address are invented, and there are no prices, licences, response times or guarantees.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { areasStrip } from './areas-page';
import { requestPage } from './request-page';
import { signs } from './routes';
import { scope, serviceFields, serviceSheet } from './services';

const SYSTEMS = '@collection:system-types';
const PHONE = '(555) 010-0171';
const PHONE_LINK = { type: 'tel' as const, target: '+15550100171' };
const EMAIL = 'hello@northwind.example';
const AREAS = 'Northfield, Elm Park, Lakeside and Hartley';
const HOURS = 'Mon to Fri, 8:00 to 17:00';
const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} installs, repairs and services heat pumps, boilers, air conditioning and ventilation for homes in Northfield, Elm Park, Lakeside and Hartley.';

const page = (key: string) => pageLink(key);

/** The areas the business works in, the base first: the Service areas page and the home page both read them. */
const PLACES = [
  { base: true, name: 'Northfield', note: 'Installations, repairs and servicing across the town.' },
  { name: 'Elm Park', note: 'Houses and flats on the Elm Park side of town.' },
  { name: 'Lakeside', note: 'Homes around the lake, including older properties with their own heating quirks.' },
  { name: 'Hartley', note: 'Hartley village and the farms and cottages around it.' }
];

/** Every service page's call card and steps: this business's phone, price basis, place and hours, and how a job runs. */
const SHEET = serviceSheet(
  [
    { icon: 'phone', label: 'Call', value: PHONE, link: PHONE_LINK },
    { icon: 'map-pin', label: 'Where', value: AREAS, link: page('areas') },
    { icon: 'receipt', label: 'Price', value: 'A written estimate after a survey' },
    { icon: 'clock', label: 'Hours', value: HOURS }
  ],
  [
    { icon: 'phone', title: 'Ask for an estimate', description: 'Tell us the house, what you have now and what you would like.' },
    { icon: 'search', title: 'We survey the house', description: 'We look at the rooms, the space and the supply before we recommend anything.' },
    { icon: 'file-text', title: 'You get a written estimate', description: 'The equipment we recommend, sized to your rooms, and its cost.' },
    { icon: 'wrench', title: 'We install and hand over', description: 'We set it up, show you the controls and leave the paperwork with you.' }
  ]
);

export const NORTHWIND_HVAC_KIT: SiteKit = siteKit(
  {
    id: 'northwind-hvac',
    name: 'Northwind Heating & Cooling',
    description: 'A heating and cooling site with a thermostat for a sign, a survey drawn on a living room wall and a guide to handover and aftercare. Compare four systems and request an estimate or service visit.',
    siteTypes: ['business'],
    tags: ['hvac', 'heating', 'cooling', 'heat pump', 'boiler', 'air conditioning', 'ventilation', 'installer', 'maintenance', 'aftercare', 'trades'],
    sampleSiteName: 'Northwind Heating & Cooling',
    siteDescription: DESCRIPTION,
    variation: 'blue-service',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: heating and cooling installed, repaired and serviced in Northfield, Elm Park, Lakeside and Hartley.', inMenu: false }, (b) => [
        // A hand on the dial: what the firm is for, before a word is read.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Heating and cooling in Northfield',
          lead: 'We install and look after heat pumps, boilers and air conditioning in local homes.',
          primaryLabel: 'Request an estimate',
          primaryLink: page('contact'),
          secondaryLabel: '',
          secondaryLink: { type: 'none', target: '' },
          image: sampleImage('northwind-dial'),
          services: [
            { label: 'Install a new system', note: 'Heat pumps, boilers, air conditioning', link: page('installation') },
            { label: 'Repair or service', note: 'No heat, a noise, a yearly check', link: page('repairs') },
            { label: 'Compare systems', note: 'What suits which home', link: page('systems') }
          ]
        }, { variant: { layout: 'rise' } }),
        b.place('content.media', {
          eyebrow: 'Repairs',
          heading: 'No heat, no cooling, or a new noise?',
          body: ['Tell us the make and what it is doing. We find the fault, explain it and price the part and the labour.'],
          points: [{ text: 'Boilers, heat pumps and air conditioning' }, { text: 'Yearly checks as well as faults' }, { text: 'Someone to talk to before you book' }],
          image: sampleImage('northwind-tech'),
          actionLabel: 'Repairs and maintenance',
          actionLink: page('repairs'),
          linkLabel: 'After installation',
          link: page('aftercare')
        }, { variant: { layout: 'default' } }),
        b.place('blog.posts', {
          eyebrow: 'Systems',
          heading: 'Thinking of a new system?',
          lead: 'Two ways to heat a home. Open either to see what we check on a survey.',
          collection: SYSTEMS,
          count: 2,
          columns: '2',
          showDate: false,
          showAuthor: false,
          showCategories: true,
          showReadMore: true,
          readMoreLabel: 'What we check'
        }, { variant: { layout: 'image-right' } }),
        areasStrip(b, {
          intro: { eyebrow: 'Where we work', heading: 'Four areas around Northfield', lead: 'Installation, repairs and service visits for homes across the district.' },
          areas: PLACES,
          edge: { heading: 'Just beyond the list?', text: 'Tell us your town and we will confirm whether we can come.', linkLabel: 'See the service areas', link: page('areas') },
          tone: 'muted'
        }),
        b.place('cta.banner', {
          eyebrow: 'Request an estimate',
          heading: 'Tell us what you need',
          lead: 'Say whether it is an installation or a repair, and what system you have if you know.',
          primaryLabel: 'Request an estimate',
          primaryLink: page('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: PHONE_LINK
        })
      ]),

      kitPage({ key: 'installation', title: 'Installation', route: '/installation/', description: 'New heating and cooling systems installed in Northfield, Elm Park, Lakeside and Hartley: survey, written estimate, installation and handover.' }, (b) => [
        // The room before the equipment: the surveyor's marks on an empty wall, and what a survey looks at.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'New heating and cooling, installed',
          lead: 'We survey the property, recommend a system and fit it, then show you how to use it.',
          primaryLabel: 'Request an estimate',
          primaryLink: page('contact'),
          image: sampleImage('northwind-room'),
          services: [
            { label: 'The rooms', note: 'Room sizes, insulation and windows', link: NO_LINK },
            { label: 'Where it can go', note: 'A place for the outdoor unit or the boiler', link: NO_LINK },
            { label: 'What is there now', note: 'Existing pipework, radiators and electrics', link: NO_LINK },
            { label: 'Noise', note: 'How close the neighbours are', link: NO_LINK }
          ]
        }, { variant: { layout: 'survey' } }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'We look before we quote',
          body: [
            'Every house heats and cools differently. We measure the rooms and look at insulation and windows, then explain what we would fit and why.',
            'The written estimate lists the equipment, the work and the cost before anything starts.',
            'We fit the equipment, test it and tidy up. Then we walk you through the controls and leave the paperwork with you.'
          ],
          points: [],
          image: sampleImage('northwind-indoor'),
          actionLabel: 'Browse the systems',
          actionLink: page('systems')
        }, { variant: { layout: 'media-end' } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'What people ask first',
          lead: '',
          actionLabel: 'What happens after installation',
          actionLink: page('aftercare'),
          items: [
            { question: 'Can you replace an old boiler with a heat pump?', answer: 'Often, but not always. The survey tells us whether the house suits one and what else would need to change.' },
            { question: 'Will the work make a mess?', answer: 'Some of it is unavoidable. We protect floors, keep the work area tidy and clear up when we finish.' },
            { question: 'Can I get a cooling system without ducts?', answer: 'Yes. A split system uses a small indoor unit and an outdoor unit joined by pipework, with no ducting.' },
            { question: 'Do I need to be home?', answer: 'For the survey and the handover, yes. For the rest we agree access with you beforehand.' }
          ]
        }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Get an estimate',
          lead: 'Tell us about the property and what you want to heat or cool.',
          primaryLabel: 'Request an estimate',
          primaryLink: page('contact'),
          secondaryLabel: 'Browse the systems',
          secondaryLink: page('systems')
        })
      ]),

      kitPage({ key: 'repairs', title: 'Repairs and maintenance', route: '/repairs-and-maintenance/', description: 'Heating and cooling repairs and maintenance visits in Northfield, Elm Park, Lakeside and Hartley.' }, (b) => [
        b.place('features.grid', {
          eyebrow: '',
          heading: 'Repairs and servicing for what you have',
          headingLevel: 'h1',
          lead: 'Tell us what it is doing and we will find out why, then explain the options. If yours is not listed, ask.',
          items: [
            { icon: 'thermometer', title: 'Cold rooms or no hot water', description: 'Boilers, heat pumps and radiators that stay cold or run out of hot water.', linkLabel: '', link: NO_LINK },
            { icon: 'snowflake', title: 'Rooms that stay hot', description: 'Air conditioning that runs without cooling the room.', linkLabel: '', link: NO_LINK },
            { icon: 'activity', title: 'Pressure, leaks and noise', description: 'Pressure that keeps dropping, drips at the unit, banging or whining.', linkLabel: '', link: NO_LINK },
            { icon: 'settings', title: 'Thermostats and controls', description: 'Timers and thermostats that do not do what you set.', linkLabel: '', link: NO_LINK },
            { icon: 'wind', title: 'Ventilation faults', description: 'Extract fans and heat recovery units that are loud, weak or stopped.', linkLabel: '', link: NO_LINK },
            { icon: 'search', title: 'Faults that come and go', description: 'Tell us what was running when you heard the noise or noticed the change.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { tone: 'brand', layout: 'unit' } }),
        b.place('pricing.menu', {
          eyebrow: 'Maintenance',
          heading: 'Choose a service visit',
          lead: 'Ask about a yearly check before the season when you use the system most.',
          items: [
            { category: 'Yearly visits', name: 'Heating service', price: '', description: 'We check the boiler or heat pump, controls and radiators, and report what we find.', tags: 'Before winter' },
            { category: 'Yearly visits', name: 'Cooling check', price: '', description: 'We clean and inspect the indoor and outdoor units and test the system before summer.', tags: 'Before summer' },
            { category: 'Yearly visits', name: 'Heating and cooling together', price: '', description: 'Both of the above in one visit, for a house with both systems.', tags: 'One visit' }
          ],
          note: 'Each visit is quoted for your system before we book it. Ask what one costs for yours.'
        }, { variant: { tone: 'muted' } }),
        b.place('content.media', {
          eyebrow: 'Repair or replace',
          heading: 'What is worth repairing?',
          body: [
            'Not every fault is worth fixing. If a repair would be a poor use of your money, we say so and explain the alternative.',
            'You decide. We write down the options so you can compare them.'
          ],
          image: sampleImage('northwind-tech'),
          actionLabel: 'Keeping a service record',
          actionLink: page('aftercare'),
          points: []
        }, { variant: { layout: 'media-end' } }),
        b.place('cta.banner', {
          eyebrow: 'Repairs and maintenance',
          heading: 'Request a repair or service visit',
          lead: 'Tell us the make if you know it, and what the system is doing.',
          primaryLabel: 'Request a visit',
          primaryLink: page('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: PHONE_LINK
        })
      ]),

      kitPage({ key: 'aftercare', title: 'Aftercare', route: '/aftercare/', description: 'What {siteName} covers at handover, the details to keep and how to ask for a follow-up visit.' }, (b) => [
        b.place('content.scope', {
          eyebrow: 'Aftercare', heading: 'After installation', headingLevel: 'h1',
          lead: 'Before the van leaves, we walk through the system with you. Bring the questions you want to ask about your rooms.',
          includedHeading: 'At handover',
          included: [
            { text: 'A demonstration of your controls' },
            { text: 'The make, model and installation date' },
            { text: 'The manuals and a note of the work done' }
          ],
          excludedHeading: 'Arranged separately',
          excluded: [
            { text: 'An annual service or seasonal check' },
            { text: 'Extra controls or changes to another room' }
          ],
          image: sampleImage('northwind-living'),
          actionLabel: 'Compare service visits', actionLink: page('repairs')
        }, { variant: { layout: 'warmth', tone: 'sign' } }),
        b.place('content.steps-media', {
          eyebrow: 'Your system record', heading: 'What to keep together',
          lead: 'A few notes make it easier to answer a question later, even if someone else makes the call.',
          steps: [
            { title: 'The handover notes', description: 'Keep the system name and installation date with your estimate. If there is more than one unit, note the room each one serves.', image: sampleImage('northwind-visit') },
            { title: 'How the rooms feel', description: 'Tell us which room, what time of day and what feels different. A note of when it started helps us plan the visit.', image: sampleImage('northwind-indoor') },
            { title: 'The last service', description: 'Keep the technician’s report with the handover notes. Give us the date and the name on the report when you call.', image: sampleImage('northwind-hero') }
          ]
        }, { variant: { layout: 'media-first' } }),
        b.place('contact.callout', {
          heading: 'A question after the visit?', lead: 'Call with the address and the date we came. We can look up the work while we talk.',
          phone: PHONE, phoneLink: PHONE_LINK, hours: HOURS, area: 'Northfield and nearby',
          actionLabel: 'Send a service request', actionLink: page('contact')
        }, { variant: { tone: 'brand', layout: 'line' } })
      ]),

      kitPage({ key: 'systems', title: 'Systems', route: '/systems/', description: 'The heating, cooling and ventilation systems Northwind installs and services, and what each one suits.' }, (b) => [
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'Heating and cooling systems',
          lead: 'The main system types, what each suits and what we check before we recommend one.',
          collection: SYSTEMS,
          count: 12,
          columns: '2',
          showDate: false,
          showAuthor: false,
          showCategories: false,
          showReadMore: true,
          readMoreLabel: 'What we check',
          headingLevel: 'h1'
        }, { variant: { tone: 'brand', layout: 'heat' } }),
        b.place('cta.banner', {
          eyebrow: 'Not sure what you have?',
          heading: 'We can identify it on the visit',
          lead: 'Put what you can see in the request: the make on the label, where the unit sits, how old the house is. We recommend a system after we have seen the property.',
          primaryLabel: 'Request an estimate',
          primaryLink: page('contact'),
          secondaryLabel: 'Installation',
          secondaryLink: page('installation')
        }, { variant: { tone: 'muted' } })
      ]),

      kitPage({ key: 'areas', title: 'Service areas', route: '/service-areas/', description: 'Northwind works in Northfield, Elm Park, Lakeside and Hartley.' }, (b) =>
        [
          b.place('intro.page', {
            eyebrow: 'Service areas',
            heading: 'Four areas around Northfield',
            lead: 'We work in homes around Northfield, close enough to survey, fit and come back to service.',
            image: sampleImage('northwind-living'),
            choices: [
              { label: 'Northfield', note: 'Our base, across the town', link: NO_LINK },
              { label: 'Elm Park', note: 'Houses and flats', link: NO_LINK },
              { label: 'Lakeside', note: 'Older homes by the lake', link: NO_LINK },
              { label: 'Hartley', note: 'The village and its farms', link: NO_LINK }
            ],
            actionLabel: `Call ${PHONE}`,
            actionLink: PHONE_LINK
          }, { variant: { layout: 'default' } }),
          b.place('features.alternating', {
            eyebrow: 'Wherever you are',
            heading: 'What a visit looks like',
            lead: '',
            items: [
              { id: 'visit-1', eyebrow: 'New system', title: 'A survey at the house', text: 'We look at where the equipment can stand, how the house is piped and wired, and how it holds its heat. You get a written estimate afterwards.', image: sampleImage('northwind-visit'), linkLabel: 'How installation runs', link: page('installation') },
              { id: 'visit-2', side: 'start', eyebrow: 'Repair or service', title: 'A visit with the tools', text: 'Tell us the make and what it is doing before we come, so we bring what the job is likely to need.', image: sampleImage('northwind-tech'), linkLabel: 'Repairs and maintenance', link: page('repairs') }
            ]
          }),
          b.place('cta.banner', {
            eyebrow: 'Just beyond the list?',
            heading: 'Tell us where the house is',
            lead: 'Call or put your town in the request and we will confirm whether we can come. If a job is too far for us to do properly, we will say so.',
            primaryLabel: 'Request an estimate',
            primaryLink: page('contact'),
            secondaryLabel: `Call ${PHONE}`,
            secondaryLink: PHONE_LINK
          })
        ]
      ),

      kitPage({ key: 'contact', title: 'Request an estimate', route: '/request-a-quote/', description: 'Ask Northwind for an installation estimate or a repair visit.', inMenu: false }, (b) =>
        [
        ...requestPage(b, {
          intro: {
            eyebrow: '',
            heading: 'Request an estimate or a visit',
            lead: 'Choose the type of visit and tell us about your home. If you already have a system, include its make and age if you know them.'
          },
          call: {
            heading: 'Rather call?',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
              { icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK },
              { icon: 'map-pin', label: 'Service area', value: AREAS, link: page('areas') },
              { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } }
            ]
          },
          object: { frame: 'control' },
          form: {
            provider: 'endpoint',
            endpoint: '',
            accessKey: '',
            submitLabel: 'Send request',
            fields: [
              {
                label: 'What do you need?',
                name: 'job',
                type: 'choice',
                required: true,
                hint: 'Choose one. Questions marked * need an answer.',
                options: [
                  { id: 'job-install', label: 'A new installation', value: 'installation' },
                  { id: 'job-repair', label: 'A repair', value: 'repair' },
                  { id: 'job-service', label: 'Maintenance or a service visit', value: 'maintenance' },
                  { id: 'job-unsure', label: 'Not sure', value: 'unsure' }
                ]
              },
              {
                label: 'System',
                name: 'system',
                type: 'select',
                required: false,
                placeholder: 'If you know it',
                options: [
                  { id: 'system-heat-pump', label: 'Heat pump', value: 'heat-pump' },
                  { id: 'system-boiler', label: 'Boiler and radiators', value: 'boiler' },
                  { id: 'system-ac', label: 'Air conditioning', value: 'air-conditioning' },
                  { id: 'system-ventilation', label: 'Ventilation', value: 'ventilation' },
                  { id: 'system-unsure', label: 'Not sure', value: 'unsure' }
                ]
              },
              {
                label: 'Area',
                name: 'area',
                type: 'select',
                required: true,
                placeholder: 'Choose your area',
                options: [
                  { id: 'area-northfield', label: 'Northfield', value: 'northfield' },
                  { id: 'area-elm-park', label: 'Elm Park', value: 'elm-park' },
                  { id: 'area-lakeside', label: 'Lakeside', value: 'lakeside' },
                  { id: 'area-hartley', label: 'Hartley', value: 'hartley' },
                  { id: 'area-other', label: 'Somewhere else', value: 'other' }
                ],
                hint: 'Somewhere else? Name the town in your notes.'
              },
              { label: 'About the request', name: 'message', type: 'textarea', required: true, placeholder: '', hint: 'The make and age of the system if you know them, and what you would like done.' },
              { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: false, placeholder: '' }
            ]
          }
        }),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'About your request',
          actionLabel: 'See what to keep after a visit', actionLink: page('aftercare'),
          lead: '',
          items: [
            { question: 'Do you install and repair?', answer: 'Both. We fit new systems and we repair and service the ones you already have.' },
            { question: 'How do I get an estimate?', answer: 'Send the request form. We look at the property first, then write the estimate down.' },
            { question: 'What if I do not know what system I have?', answer: 'Say so in the request. We will find out what it is when we visit.' },
            { question: 'Do you work on every make?', answer: 'Most common makes. Put the make and model in your request and we will tell you if we can help.' },
            { question: 'Do you service air conditioning?', answer: 'Yes. We check cooling systems as well as heating, and can do both in one visit.' },
            { question: 'What is in a maintenance visit?', answer: 'We check and test your heating, cooling or both, then leave a report. We agree the cost of the visit with you first.' }
          ]
        })
      ])
    ],
    collections: [
      {
        key: 'system-types',
        settings: {
          name: 'System types',
          singularName: 'System',
          route: '/system/',
          kind: 'editorial',
          pages: { detail: true, archive: false },
          fields: serviceFields({ action: 'Request an estimate', note: '', ask: { heading: 'Not sure which system suits the house?', text: 'Tell us what you have now and what you would like. We recommend one after the survey.' }, steps: 'How the work runs', others: 'Other systems' }),
          taxonomies: {
            categories: {
              label: 'Categories',
              terms: { heating: { label: 'Heating' }, cooling: { label: 'Cooling' }, 'heating-and-cooling': { label: 'Heating and cooling' }, ventilation: { label: 'Ventilation' } }
            }
          }
        },
        entryLayout: 'service-system',
        inMenu: false,
        entries: [
          {
            title: 'Air-source heat pump',
            terms: { categories: ['heating-and-cooling'] },
            publishedAt: '2026-04-04',
            draft: false,
            values: { ...SHEET, note: 'Service visits afterwards are booked and priced on their own, if you want them.', ...scope(['A survey, with a room-by-room heat check', 'The outdoor unit, cylinder and controls fitted', 'Setting it up and showing you how to run it'], ['Building work, such as a new base or a wall opening', 'An upgrade to the electricity supply, if one is needed']) },
            excerpt: 'Moves heat from the outside air into the house, and can run backwards to cool it in summer.',
            featuredImage: sampleRef('northwind-heatpump'),
            body: [
              '## What it is',
              'A heat pump has an outdoor unit and an indoor system. It moves heat rather than making it, so it heats the house in winter and, on many models, cools it in summer.',
              '## Where it suits',
              'Well-insulated homes, homes being rebuilt or extended, and homes where an old boiler is due to be replaced. Older houses can suit one too, sometimes with larger radiators.',
              '## What we check before we quote',
              '- How much heat each room needs\n- Where the outdoor unit can stand and how close the neighbours are\n- The existing radiators, pipework and electrical supply',
              '## Options',
              'Heating only, or heating and cooling. Water cylinders and controls can be new or reused where they are suitable. We set out the choices in the estimate.'
            ].join('\n\n')
          },
          {
            title: 'Gas boiler and radiators',
            terms: { categories: ['heating'] },
            publishedAt: '2026-03-21',
            draft: false,
            values: { ...SHEET, note: 'Repairs and service visits for a boiler you already have are booked on their own.', ...scope(['Taking out the old boiler', 'The new boiler, flue and controls fitted', 'Flushing and refilling the system'], ['A new gas supply to the house', 'Redecorating after pipework changes']) },
            excerpt: 'The familiar central heating system: a boiler heating water that runs round radiators.',
            featuredImage: sampleRef('northwind-living'),
            body: [
              '## What it is',
              'A boiler heats water, a pump sends it round the pipework, and radiators warm each room. Many homes also use it to heat the hot water tank.',
              '## Where it suits',
              'Homes that already have radiators and a gas supply, and where the pipework is in good order. It is often the simplest like-for-like swap.',
              '## What we check before we quote',
              '- The age and condition of the pipework and radiators\n- Where the flue and the new boiler can go\n- The controls: thermostat, timer and radiator valves',
              '## Options',
              'A like-for-like replacement, a change of boiler type, or new controls that heat only the rooms you use. We repair and service existing boilers as well.'
            ].join('\n\n')
          },
          {
            title: 'Split air conditioning',
            terms: { categories: ['cooling'] },
            publishedAt: '2026-03-07',
            draft: false,
            values: { ...SHEET, note: 'Service visits afterwards are booked and priced on their own, if you want them.', ...scope(['The indoor and outdoor units fitted and joined', 'The condensate drain', 'Setting it up and showing you the controls'], ['A new electrical circuit, if the room needs one: we price it in the estimate', 'Ducted cooling for the whole house']) },
            excerpt: 'A slim indoor unit on the wall joined to an outdoor unit by pipework, with no ducts.',
            featuredImage: sampleRef('northwind-indoor'),
            body: [
              '## What it is',
              'A split system has an indoor unit in the room and an outdoor unit joined by a small pipe run. It cools the room, and many models also heat it.',
              '## Where it suits',
              'A bedroom, home office or living room that gets too warm, and homes with no ducting. One outdoor unit can serve more than one room.',
              '## What we check before we quote',
              '- How much sun the room gets and what is in it\n- Where the indoor unit can hang and where the outdoor unit can stand\n- How the condensate drain will run',
              '## Options',
              'One room or several, cooling only or heating and cooling. We service these units too: the filters and coils need regular cleaning.'
            ].join('\n\n')
          },
          {
            title: 'Ducted ventilation and heat recovery',
            terms: { categories: ['ventilation'] },
            publishedAt: '2026-02-21',
            draft: false,
            values: { ...SHEET, note: 'Filter changes and service visits for a unit you already have are booked on their own.', ...scope(['The unit, ducts and room vents fitted', 'Balancing the air flow room by room', 'Showing you how to change the filters'], ['Boxing in the ducts and decorating afterwards', 'Kitchen cooker hoods']) },
            excerpt: 'Fans and ducting that bring fresh air in and take stale air out, keeping most of the heat.',
            featuredImage: sampleRef('northwind-duct'),
            body: [
              '## What it is',
              'A ventilation system moves air through the house on a steady cycle. A heat recovery unit passes the warmth from the outgoing air to the incoming air, so the house is not cooled as it is aired.',
              '## Where it suits',
              'Tightly built or recently renovated homes that get stuffy or damp, and loft or ground-floor spaces where ducting can run.',
              '## What we check before we quote',
              '- Where the unit and the ducts can fit\n- How many rooms need extract and supply\n- Where the air can be taken in and let out',
              '## Options',
              'A whole-house system or a smaller extract-only setup for kitchens and bathrooms. We also service and repair existing units and replace filters.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        arrangement: 'below',
        links: [
          { label: 'Installation', link: page('installation') },
          { label: 'Repairs', link: page('repairs') },
          { label: 'Aftercare', link: page('aftercare') },
          { label: 'Systems', link: page('systems') },
          { label: 'Service areas', link: page('areas') }
        ],
        ctaLabel: 'Request an estimate',
        ctaLink: page('contact'),
        ctaStyle: 'home-secondary',
        notice: HOURS,
        noticeLabel: `Call ${PHONE}`,
        noticeLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Heating and cooling, installed, repaired and serviced in Northfield and the areas around it.',
        copyright: '© {year} {siteName}.',
        contact: [
          { label: PHONE, link: PHONE_LINK },
          { label: EMAIL, link: { type: 'email', target: EMAIL } },
          { label: HOURS, link: NO_LINK },
          { label: AREAS, link: page('areas') },
          { label: 'Request an estimate', link: pageLink('contact') }
        ]
      })
    ]
  }
);
