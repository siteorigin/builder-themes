/**
 * Northwind Heating & Cooling: a Purlin site kit for a local heating and cooling business (fictional, in the fictional
 * town of Northfield). Home, Installation, Repairs and maintenance, Systems (a page that lists the system types, each
 * with a detail page of its own), Service areas and Request a quote.
 *
 * Everything the business "says about itself" here is sample data for the owner to replace: the phone number is a 555
 * number, the hours and address are invented, and there are no prices, licences, response times or guarantees.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { areasPage, areasStrip } from './areas-page';
import { requestPage } from './request-page';
import { signs } from './routes';
import { scope, serviceFields, serviceSheet } from './services';

const SYSTEMS = '@collection:system-types';
const PHONE = '(555) 010-0171';
const PHONE_LINK = { type: 'tel' as const, target: '+15550100171' };
const EMAIL = 'hello@northwind.example';
const AREAS = 'Northfield, Elm Park, Lakeside and Hartley';
const HOURS = 'Mon to Fri, 8:00 to 17:00';
const AREA_SHORT = 'Northfield and nearby';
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
    description: 'A heating and cooling installer’s website: it leads with a new-system or repair route choice, then installation, repair and maintenance pages, a page for each system (heat pump, boiler, air conditioning, ventilation), service areas and an estimate request form.',
    siteTypes: ['business'],
    tags: ['hvac', 'heating', 'cooling', 'heat pump', 'boiler', 'air conditioning', 'ventilation', 'installer', 'maintenance', 'trades'],
    siteDescription: DESCRIPTION,
    variation: 'blue-service',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: heating and cooling installed, repaired and serviced in Northfield, Elm Park, Lakeside and Hartley.', inMenu: false }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Heating and cooling · Northfield',
          heading: 'Heating and cooling in Northfield',
          lead: 'Heat pumps, boilers and air conditioning: installed, repaired and serviced.',
          primaryLabel: 'Request an estimate',
          primaryLink: page('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: PHONE_LINK,
          image: sampleImage('northwind-hero'),
          services: [
            { label: 'Install a new system', note: 'Heat pumps, boilers, air conditioning', link: page('installation') },
            { label: 'Repair or service', note: 'No heat, a noise, a yearly check', link: page('repairs') },
            { label: 'Compare systems', note: 'What suits which home', link: page('systems') }
          ]
        }, { variant: { layout: 'plate' }, overrides: { container: { base: { 'var:copyShare': 6 } }, media: { phone: { objectPosition: '50% 8%' } } } }),
        b.place('content.media', {
          eyebrow: 'Repairs',
          heading: 'No heat, no cooling, or a new noise?',
          body: ['Tell us the make and what it is doing. We find the fault, explain it and price the part and the labour.'],
          points: [{ text: 'Boilers, heat pumps and air conditioning' }, { text: 'Yearly checks as well as faults' }, { text: 'Someone to talk to before you book' }],
          image: sampleImage('northwind-tech'),
          actionLabel: 'Repairs and maintenance',
          actionLink: page('repairs'),
          linkLabel: '',
          link: { type: 'none', target: '' }
        }, { variant: { layout: 'default' } }),
        b.place('blog.posts', {
          eyebrow: 'Systems',
          heading: 'Thinking of a new system?',
          lead: 'Two of the four we fit. Systems compares them all.',
          collection: SYSTEMS,
          count: 2,
          columns: '2',
          showDate: false,
          showAuthor: false,
          showCategories: true,
          showReadMore: true,
          readMoreLabel: 'What we check'
        }, { variant: { layout: 'image-right' } }),
        b.place('content.steps', {
          eyebrow: 'Installation',
          heading: 'From survey to handover',
          lead: '',
          steps: [
            { icon: 'clipboard-list', title: 'We survey the property', description: 'Room sizes, existing pipework and radiators, and where the equipment can go.' },
            { icon: 'file-text', title: 'You get a written estimate', description: 'The system we recommend, what it includes and what it costs, written down before anything starts.' },
            { icon: 'wrench', title: 'We fit it', description: 'The work is done on the days we agreed, and we protect floors and tidy up as we go.' },
            { icon: 'circle-check', title: 'We hand it over', description: 'We test it with you and show you the controls, and leave you the paperwork.' }
          ],
          actionLabel: 'Installation in detail',
          actionLink: page('installation')
        }, { variant: { tone: 'muted' } }),
        areasStrip(b, {
          intro: { eyebrow: 'Where we work', heading: 'Four areas around Northfield', lead: 'Heat pumps, boilers, air conditioning and ventilation, in homes in each of them.' },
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
        b.place('intro.page', {
          eyebrow: 'Installation',
          heading: 'New heating and cooling, installed', image: sampleImage('northwind-heatpump'),
          lead: 'We survey the property, recommend a system and fit it, then show you how to use it.'
        }, { variant: { layout: 'media-start' } }),
        b.place('content.media', {
          eyebrow: 'The survey',
          heading: 'We look before we quote',
          body: [
            'Every house heats and cools differently. A survey lets us size the system to the rooms, not to a guess.',
            'We tell you what we would fit, why, and what else we considered.'
          ],
          points: [
            { text: 'Room sizes, insulation and windows' },
            { text: 'Where the outdoor unit or boiler can go' },
            { text: 'Existing pipework, radiators and electrics' },
            { text: 'Noise, and how close the neighbours are' }
          ],
          image: sampleImage('northwind-indoor'),
          actionLabel: 'Request an estimate',
          actionLink: page('contact')
        }, { variant: { layout: 'media-end' } }),
        b.place('content.steps', {
          eyebrow: 'How it runs',
          heading: 'Four steps to a working system',
          lead: '',
          steps: [
            { icon: 'clipboard-list', title: 'Survey', description: 'We visit, measure up and ask how you use each room.' },
            { icon: 'file-text', title: 'Written estimate', description: 'The system, the work and the cost, written down before anything starts.' },
            { icon: 'wrench', title: 'Installation', description: 'We fit the equipment, test the system and tidy up.' },
            { icon: 'circle-check', title: 'Handover', description: 'We walk you through the controls and leave the paperwork with you.' }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('faq.list', {
          eyebrow: 'Installation questions',
          heading: 'What people ask first',
          lead: '',
          items: [
            { question: 'Can you replace an old boiler with a heat pump?', answer: 'Often, but not always. The survey tells us whether the house suits one and what else would need to change.' },
            { question: 'Will the work make a mess?', answer: 'Some of it is unavoidable. We protect floors, keep the work area tidy and clear up when we finish.' },
            { question: 'Can I get a cooling system without ducts?', answer: 'Yes. A split system uses a small indoor unit and an outdoor unit joined by pipework, with no ducting.' },
            { question: 'Do I need to be home?', answer: 'For the survey and the handover, yes. For the rest we agree access with you beforehand.' }
          ]
        }),
        b.place('cta.banner', {
          eyebrow: 'Installation',
          heading: 'Get an estimate',
          lead: 'Tell us about the property and what you want to heat or cool.',
          primaryLabel: 'Request an estimate',
          primaryLink: page('contact'),
          secondaryLabel: 'Browse the systems',
          secondaryLink: page('systems')
        })
      ]),

      kitPage({ key: 'repairs', title: 'Repairs and maintenance', route: '/repairs-and-maintenance/', description: 'Heating and cooling repairs and maintenance visits in Northfield, Elm Park, Lakeside and Hartley.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Repairs and maintenance',
          heading: 'Repairs and servicing for what you have',
          lead: 'Tell us what it is doing and we will find out why, then explain the options.',
          choices: [
            { label: 'No heat', note: 'Boilers, heat pumps and radiators', link: { type: 'none', target: '' } },
            { label: 'No cooling', note: 'Air conditioning that runs warm', link: { type: 'none', target: '' } },
            { label: 'Noise or a leak', note: 'Pressure drops, drips and banging', link: { type: 'none', target: '' } },
            { label: 'Yearly service', note: 'Before winter, or before summer', link: { type: 'none', target: '' } }
          ],
          actionLabel: `Call ${PHONE}`,
          actionLink: PHONE_LINK
        }, { variant: { layout: 'default' } }),
        b.place('features.grid', {
          eyebrow: 'Repairs',
          heading: 'What we repair',
          lead: 'If yours is not listed, ask. We will tell you if we know the equipment.',
          items: [
            { icon: 'thermometer', title: 'Heating that does not heat', description: 'Boilers, heat pumps and radiators that stay cold or run out of hot water.', linkLabel: '', link: NO_LINK },
            { icon: 'snowflake', title: 'Cooling that does not cool', description: 'Air conditioning that runs but does not bring the room down.', linkLabel: '', link: NO_LINK },
            { icon: 'activity', title: 'Pressure, leaks and noise', description: 'Pressure that keeps dropping, drips at the unit, banging or whining.', linkLabel: '', link: NO_LINK },
            { icon: 'settings', title: 'Thermostats and controls', description: 'Timers and thermostats that do not do what you set.', linkLabel: '', link: NO_LINK },
            { icon: 'wind', title: 'Ventilation faults', description: 'Extract fans and heat recovery units that are loud, weak or stopped.', linkLabel: '', link: NO_LINK },
            { icon: 'search', title: 'Faults that come and go', description: 'It works, then it does not. We trace the cause instead of guessing.', linkLabel: '', link: NO_LINK }
          ]
        }),
        b.place('pricing.menu', {
          eyebrow: 'Maintenance',
          heading: 'Maintenance options',
          lead: 'A yearly visit finds small problems before they become a breakdown. Each is quoted for your system.',
          items: [
            { category: 'Yearly visits', name: 'Heating service', price: '', description: 'We check the boiler or heat pump, controls and radiators, and report what we find.', tags: 'Before winter' },
            { category: 'Yearly visits', name: 'Cooling check', price: '', description: 'We clean and inspect the indoor and outdoor units and test the system before summer.', tags: 'Before summer' },
            { category: 'Yearly visits', name: 'Heating and cooling together', price: '', description: 'Both of the above in one visit, for a house with both systems.', tags: 'One visit' }
          ],
          note: 'We quote each job after we have seen the system. Ask what a visit costs for yours.'
        }, { variant: { tone: 'muted' } }),
        b.place('content.media', {
          eyebrow: 'Repair or replace',
          heading: 'We will tell you if it is time to replace it',
          body: [
            'Not every fault is worth fixing. If a repair would be a poor use of your money, we say so and explain the alternative.',
            'You decide. We write down the options so you can compare them.'
          ],
          image: sampleImage('northwind-tech'),
          actionLabel: 'Request a service visit',
          actionLink: page('contact'),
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

      kitPage({ key: 'systems', title: 'Systems', route: '/systems/', description: 'The heating, cooling and ventilation systems Northwind installs and services, and what each one suits.' }, (b) => [
        b.place('blog.posts', {
          eyebrow: 'Systems',
          heading: 'Heating and cooling systems',
          lead: 'The main system types, what each suits and what we check before we recommend one.',
          collection: SYSTEMS,
          count: 12,
          columns: '2',
          showDate: false,
          showAuthor: false,
          showCategories: true,
          showReadMore: true,
          readMoreLabel: 'What we check',
          headingLevel: 'h1'
        }, { variant: { tone: 'brand', layout: 'grid' } }),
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
        areasPage(b, {
          look: { tone: 'brand', layout: 'strip' },
          intro: { eyebrow: 'Service areas', heading: 'Where we work', lead: 'Homes in four areas around Northfield. Just outside them? Call and we will check.' },
          facts: [
            { id: 'fact-1', icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK }
          ],
          action: { label: 'Request an estimate', link: page('contact') },
          areas: PLACES,
          between: [b.place('content.media', { eyebrow: 'On the visit', heading: 'What we look at', body: ['Where the equipment stands, how it is piped and wired, and how the house holds its heat. You get a record of what we measured.'], points: [], image: sampleImage('northwind-hero'), actionLabel: '', actionLink: NO_LINK, linkLabel: '', link: NO_LINK }, { variant: { tone: 'default' }, overrides: { media: { base: { objectPosition: '88% 60%' } } } })],
          close: { heading: 'Get an estimate', lead: 'Tell us the system you have or want, and where the house is.' },
          edge: {
            heading: 'Just beyond the list?',
            text: 'Call or put your town in the request and we will confirm whether we can come. If a job is too far for us to do properly, we will say so.'
          }
        })
      ),

      kitPage({ key: 'contact', title: 'Request a quote', route: '/request-a-quote/', description: 'Ask Northwind for an installation estimate or a repair visit.', inMenu: false }, (b) =>
        [
        ...requestPage(b, {
          intro: {
            eyebrow: 'Request an estimate',
            heading: 'Request an estimate or a visit',
            lead: 'Tell us about the property and what you need. We will use these details to get back to you.'
          },
          call: {
            heading: 'Rather call?',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
              { icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK },
              { icon: 'map-pin', label: 'Service area', value: AREAS, link: NO_LINK },
              { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } }
            ]
          },
          form: {
            eyebrow: '',
            heading: 'Your request',
            lead: 'If you do not know the system, choose “Not sure”. Questions marked * need an answer.',
            provider: 'endpoint',
            endpoint: '',
            accessKey: '',
            submitLabel: 'Send request',
            fields: [
              { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: false, placeholder: '' },
              {
                label: 'What do you need?',
                name: 'job',
                type: 'select',
                required: true,
                placeholder: 'Choose one',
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
              { label: 'About the request', name: 'message', type: 'textarea', required: true, placeholder: '', hint: 'The make and age of the system if you know them, and what you would like done.' }
            ]
          },
          next: {
            heading: 'How we handle a request',
            steps: [
              { icon: 'inbox', title: 'We read your request', description: 'We see whether it is an installation, a repair or a service visit.' },
              { icon: 'phone-call', title: 'We get in touch', description: 'For a new system we arrange a survey; for a repair, a visit. A service visit is quoted for your system before we book it.' },
              { icon: 'file-text', title: 'You get a written estimate', description: 'We set out the equipment, the work and the cost.' }
            ]
          },
          image: sampleImage('northwind-visit'),
          choices: [
            { label: PHONE, note: 'Talk to us first', link: PHONE_LINK },
            { label: 'Mon to Fri', note: '8:00 to 17:00', link: { type: 'none', target: '' } },
            { label: 'Email', note: EMAIL, link: { type: 'email', target: EMAIL } }
          ]
        }, 'visit'),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Before you ask us',
          lead: '',
          items: [
            { question: 'Do you install and repair?', answer: 'Both. We fit new systems and we repair and service the ones you already have.' },
            { question: 'How do I get an estimate?', answer: 'Send the request form. We look at the property first, then write the estimate down.' },
            { question: 'What if I do not know what system I have?', answer: 'Say so in the request. We will find out what it is when we visit.' },
            { question: 'Do you work on every make?', answer: 'Most common makes. Put the make and model in your request and we will tell you if we can help.' },
            { question: 'Do you service air conditioning?', answer: 'Yes. We check cooling systems as well as heating, and can do both in one visit.' },
            { question: 'What is in a maintenance visit?', answer: 'It depends on the system. The options are listed on the repairs and maintenance page.' }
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
        entryLayout: 'service',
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
        ctaLabel: 'Request an estimate',
        ctaLink: page('contact'),
        ctaStyle: 'home-secondary',
        notice: `${AREA_SHORT} · ${HOURS}`,
        noticeLabel: `Call ${PHONE}`,
        noticeLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Heating and cooling, installed, repaired and serviced in Northfield and the towns around it.',
        copyright: '© {year} {siteName}.',
        contact: [
          { label: PHONE, link: PHONE_LINK },
          { label: EMAIL, link: { type: 'email', target: EMAIL } },
          { label: HOURS, link: NO_LINK },
          { label: `Serving ${AREAS}`, link: NO_LINK },
          { label: 'Request an estimate', link: pageLink('contact') }
        ]
      })
    ]
  }
);
