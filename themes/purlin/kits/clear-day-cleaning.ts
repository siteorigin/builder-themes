/**
 * Clear Day Cleaning: a Purlin site kit for a local cleaning business (fictional, in the fictional town of Brightwater).
 * Home sends a visitor to home or workplace cleaning, shows what each clean includes as real lists, sets out the three
 * kinds of visit and gives people a room-by-room guide to a first clean. There is no price calculator: the form collects
 * the property, size, frequency and area, and the owner quotes from that.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit, type ContentBuilder } from '@catalogue/content-dsl';
import { areasPage, areasStrip } from './areas-page';
import { requestPage } from './request-page';
import { signs } from './routes';

const PHONE = '(555) 010-0157';
const PHONE_LINK = { type: 'tel', target: '+15550100157' };
const EMAIL = 'hello@clearday.example';
const HOURS = 'Mon to Sat, 8:00 to 17:00';
const AREAS = ['Brightwater', 'Old Mill', 'Cranmore', 'Seaview'];
const NO_LINK = { type: 'none', target: '' };

const choices = (labels: string[]) => labels.map((label, i) => ({ id: `choice-${i + 1}`, label, value: label }));
const points = (...texts: string[]) => texts.map((text) => ({ text }));

/** A service page's own facts under its title (the footer carries the area and hours), and the phone. */
const cleaningFacts = (b: ContentBuilder, items: Array<{ label: string; value: string }>) =>
  b.place(
    'block.facts',
    {
      heading: 'At a glance',
      headingLevel: 'h2',
      items: [...items, { label: 'Phone', value: PHONE, link: PHONE_LINK }]
    },
    { variant: { tone: 'muted' } }
  );

/** The areas the business works in, the base first: the Service areas page and the home page both read them. */
const PLACES = [
  { base: true, name: 'Brightwater', note: 'The town centre and the streets around it.' },
  { name: 'Old Mill', note: 'The older terraces and flats near the river.' },
  { name: 'Cranmore', note: 'The family houses on the hill, and the shops on the main road.' },
  { name: 'Seaview', note: 'The coast road, with its flats and small guest rooms.' }
];

export const CLEAR_DAY_CLEANING_KIT: SiteKit = siteKit(
  {
    id: 'clear-day-cleaning',
    name: 'Clear Day Cleaning',
    description: 'A home and workplace cleaning site with a single wipe across a window, a calendar of cleaning options and a room-by-room guide. Tick off preparations before a first clean or request a quote.',
    siteTypes: ['business'],
    tags: ['cleaning service', 'house cleaning', 'office cleaning', 'commercial cleaning', 'deep clean', 'move-out cleaning', 'domestic cleaner', 'checklist', 'quote form'],
    sampleSiteName: 'Clear Day Cleaning',
    siteDescription: '{siteName} cleans homes and small workplaces in Brightwater, Old Mill, Cranmore and Seaview.',
    variation: 'daylight',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: home and workplace cleaning in Brightwater, Old Mill, Cranmore and Seaview.', inMenu: false }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'One clean sweep',
          lead: 'Homes and workplaces in Brightwater, each with its own written checklist.',
          primaryLabel: 'Get a cleaning quote',
          primaryLink: pageLink('contact'),
          image: sampleImage('clearday-stroke'),
          services: [
            { label: 'Home cleaning', note: 'Houses and flats', link: pageLink('home-cleaning') },
            { label: 'Commercial cleaning', note: 'Offices, shops and studios', link: pageLink('commercial-cleaning') },
            { label: 'Cleaning options', note: 'One-off, regular or deep', link: pageLink('service-options') }
          ]
        }, { variant: { layout: 'swept' } }),
        b.place('content.routes', {
          eyebrow: 'On the list',
          heading: 'A clean you can check',
          lead: 'We agree the list with you. Tell us what to add or leave off.',
          signsLabel: '',
          startLabel: '',
          jumpLinks: false,
          routes: [
            {
              tag: '', title: 'At home', summary: '',
              signs: signs('Wipe worktops, hob, sink and appliance fronts', 'Clean the bath or shower, basin, toilet and mirror', 'Dust surfaces within reach', 'Vacuum and mop the floors', 'Empty the bins'),
              start: '', linkLabel: 'See the home list', link: pageLink('home-cleaning'), note: ''
            },
            {
              tag: '', title: 'At work', summary: '',
              signs: signs('Wipe desks and shared surfaces', 'Clean the kitchen', 'Clean toilets and restock with your supplies', 'Vacuum and mop the floors', 'Empty the bins'),
              start: '', linkLabel: 'See the workplace list', link: pageLink('commercial-cleaning'), note: ''
            }
          ]
        }, { variant: { layout: 'panels', emphasis: 'equal' } }),
        b.place('features.grid', {
          eyebrow: 'Cleaning options',
          heading: 'Which clean fits?',
          lead: '',
          items: [
            { icon: 'clock', title: 'One-off clean', description: 'We work through your list in one visit.', linkLabel: '', link: { type: 'none', target: '' } },
            { icon: 'calendar', title: 'Regular clean', description: 'Pick a set day each week, fortnight or month.', linkLabel: '', link: { type: 'none', target: '' } },
            { icon: 'clipboard-list', title: 'Deep clean', description: 'We do the usual jobs, then tackle the oven, grout, skirting boards and window sills.', linkLabel: '', link: { type: 'none', target: '' } }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Before you ask for a quote',
          actionLabel: 'What to expect on the first clean',
          actionLink: pageLink('first-clean'),
          lead: '',
          items: [
            { question: 'Do I need to be home during a clean?', answer: 'You can meet us or agree access with us by phone once the visit is arranged. Please keep entry codes out of the form.' },
            { question: 'Do you bring your own supplies?', answer: 'Yes. If you want us to use a product of yours, say so in your request.' },
            { question: 'How is a quote worked out?', answer: 'From the property type, its size, how often you want a clean and the area. We ask if we need more.' },
            { question: 'What if something is missed?', answer: 'Call us with your list handy. Tell us what we missed and in which room.' },
            { question: 'Can I change or stop a regular clean?', answer: 'Yes. Tell us before the next visit and we will adjust it.' }
          ]
        }, { variant: { tone: 'default' } }),
        b.place('cta.banner', {
          eyebrow: 'Next step',
          heading: 'Tell us about the property',
          lead: 'Tell us how big it is and how often you’d like us to come. We’ll send a quote.',
          primaryLabel: 'Get a cleaning quote',
          primaryLink: pageLink('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: PHONE_LINK
        }, { variant: { layout: 'start' } })
      ]),

      kitPage({ key: 'home-cleaning', title: 'Home cleaning', route: '/home-cleaning/', description: 'Regular, deep and move-out cleaning for houses and flats in Brightwater and nearby.' }, (b) => [
        // The two lists on a fitted cupboard: the outside of things on the shut door, the inside on the open one's shelves.
        b.place('content.scope', {
          eyebrow: '',
          heading: 'Cleaning for houses and flats',
          headingLevel: 'h1',
          lead: 'A regular clean covers the surfaces you use every day. A deep clean opens the cupboard doors.',
          includedHeading: 'Every regular clean',
          included: ['Kitchen worktops, hob, sink and outside of appliances', 'Bathroom basin, bath or shower, toilet and mirror', 'Bedrooms dusted and floors vacuumed', 'Living areas dusted, floors vacuumed and mopped', 'Bins emptied and taken to the outside bin'].map((text, n) => ({ id: `in-${n + 1}`, text })),
          excludedHeading: 'What a deep clean adds',
          excluded: ['Inside the oven and microwave', 'Inside kitchen cupboards that you empty first', 'Limescale and grout in the bathroom', 'Skirting boards and door frames wiped', 'Window sills and tracks'].map((text, n) => ({ id: `out-${n + 1}`, text })),
          note: 'Tell us which rooms to include and which to leave as they are.'
        }, { variant: { tone: 'muted', layout: 'cupboard' } }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'Moving in or out',
          body: ['We clean an empty home for the next person to arrive. Tell us when the keys change hands and what is staying behind.'],
          points: [],
          image: sampleImage('clearday-bathroom'),
          actionLabel: 'Plan your first clean',
          actionLink: pageLink('first-clean')
        }, { variant: { layout: 'media-end' } }),
        cleaningFacts(b, [
          { label: 'Homes', value: 'Houses and flats, lived in or empty' },
          { label: 'How often', value: 'Weekly, fortnightly, monthly or once' },
          { label: 'The quote', value: 'From the details you send us' }
        ]),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Want your home cleaned?',
          lead: 'Tell us how many rooms there are and how often you need a hand.',
          primaryLabel: 'Get a cleaning quote',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See the options',
          secondaryLink: pageLink('service-options')
        })
      ]),

      kitPage({ key: 'commercial-cleaning', title: 'Commercial cleaning', route: '/commercial-cleaning/', description: 'Office, shop and studio cleaning in Brightwater and nearby, on a schedule that suits the workplace.' }, (b) => [
        // The floor is still wet: a folding sign for each kind of workplace.
        b.place('intro.page', { eyebrow: '', heading: 'Cleaning for small workplaces', image: sampleImage('clearday-floor'), lead: 'Offices, shops and studios, cleaned on a schedule that fits how you work.', choices: [
            { label: 'Offices', note: 'Desks, floors and kitchens', link: { type: 'none', target: '' } },
            { label: 'Shops and studios', note: 'Before or after you open', link: { type: 'none', target: '' } },
            { label: 'Shared areas', note: 'Stairs, halls and entrances', link: { type: 'none', target: '' } }
          ] }, { variant: { layout: 'signs' } }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'What a workplace clean covers',
          body: ['We agree the list with you for each workplace. This is where most start.'],
          points: points('Floors vacuumed and mopped', 'Desks and shared surfaces wiped', 'Kitchen or kitchenette cleaned', 'Toilets cleaned and restocked with your supplies', 'Bins emptied'),
          image: sampleImage('clearday-office'),
          actionLabel: 'Prepare the workplace',
          actionLink: pageLink('first-clean')
        }, { variant: { tone: 'muted', layout: 'media-end' } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Need your workplace cleaned?',
          lead: 'Tell us the type of workplace, its rough size and how often. For bigger ones we look round first. The quote lists what we clean and when.',
          primaryLabel: 'Get a cleaning quote',
          primaryLink: pageLink('contact')
        })
      ]),

      kitPage({ key: 'service-options', title: 'Service options', route: '/service-options/', description: 'One-off, regular and deep cleaning options, how often each runs and what it includes.' }, (b) => [
        // A month for each way of booking, with the days we come filled in.
        b.place('content.routes', {
          eyebrow: '',
          heading: 'Pick how often we clean',
          monthLabel: 'Example month',
          headingLevel: 'h1',
          lead: 'Compare a single visit, a regular day and a deeper clean. The marked dates show example visits.',
          signsLabel: '',
          startLabel: '',
          jumpLinks: false,
          routes: [
            { tag: '', days: '18', icon: 'sparkles', title: 'One-off clean', summary: 'One visit, when it needs doing.', signs: [{ type: 'check', items: [[{ text: 'The standard list' }], [{ text: 'A date agreed with you' }]] }], start: '', linkLabel: 'Ask for a one-off', link: pageLink('contact'), note: '' },
            { tag: '', days: '2, 9, 16, 23, 30', icon: 'calendar', title: 'Regular clean', summary: 'Weekly, every two weeks or monthly.', signs: [{ type: 'check', items: [[{ text: 'The standard list, every visit' }], [{ text: 'The same day each time' }]] }], start: '', linkLabel: 'Ask for regular visits', link: pageLink('contact'), note: '' },
            { tag: '', days: '12', icon: 'clipboard-list', title: 'Deep clean', summary: 'Once, or now and then between regular visits.', signs: [{ type: 'check', items: [[{ text: 'The standard list' }], [{ text: 'Oven and grout' }], [{ text: 'Skirting and window sills' }]] }], start: '', linkLabel: 'Ask for a deep clean', link: pageLink('contact'), note: '' }
          ]
        }, { variant: { tone: 'brand', layout: 'months', emphasis: 'equal' } }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'The regular list at home',
          body: ['This is where we start for a house or flat. A workplace has its own list.'],
          points: points('Kitchen worktops, hob, sink and outside of appliances', 'Bathroom fittings and mirrors', 'Floors vacuumed and mopped', 'Reachable surfaces dusted', 'Bins emptied'),
          image: sampleImage('clearday-team'),
          actionLabel: 'Get ready for your first clean',
          actionLink: pageLink('first-clean')
        }, { variant: { tone: 'muted', layout: 'default' } }),
        b.place('block.callout', {
          icon: 'info',
          heading: 'What shapes your quote',
          text: 'The rooms, floor area and frequency of visits help us allow enough time. We list any extra jobs separately on your quote.',
          actionLabel: '',
          actionLink: NO_LINK
        }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Ready to choose?',
          lead: 'Tell us which option you want, or ask us to suggest one.',
          primaryLabel: 'Get a cleaning quote',
          primaryLink: pageLink('contact')
        })
      ]),

      kitPage({ key: 'first-clean', title: 'First clean', route: '/first-clean/', description: 'What to leave out, which rooms to clear and how to arrange access for your first clean with {siteName}.' }, (b) => [
        b.place('content.checklist', {
          eyebrow: 'Before we arrive',
          heading: 'Your first clean',
          headingLevel: 'h1',
          lead: 'Leave the cleaning to us. A few things agreed in advance help us spend the visit on the rooms that need it most.',
          progressStyle: 'window',
          items: [
            { title: 'Choose the rooms', detail: 'Check the list on your quote. Let us know if a room should be left alone.', linkLabel: 'Compare cleans', link: pageLink('service-options') },
            { title: 'Clear the surfaces', detail: 'Put away papers, loose cables and anything fragile. Empty any cupboards on the deep clean list.' },
            { title: 'Tell us about special finishes', detail: 'Point out any surfaces that need a particular product, such as a timber worktop.' },
            { title: 'Agree who will meet us', detail: 'Arrange access with us directly. Leave keys and alarm details out of the quote form.' }
          ],
          note: 'Keep this list for yourself. You can print it with your ticks in place.'
        }),
        b.place('tabs.showcase', {
          eyebrow: 'Room by room',
          heading: 'What to leave ready',
          lead: 'A short guide for the rooms on your list.',
          tabs: [
            {
              label: 'Kitchen', icon: 'house', heading: 'Worktops and cupboards',
              copy: ['Put dishes away and clear the sink. If the quote includes the inside of a cupboard, empty it before we come.'],
              image: sampleImage('clearday-kitchen')
            },
            {
              label: 'Bathroom', icon: 'bath', heading: 'Basin, bath and shower',
              copy: ['Lift bottles from the bath and shower edges. Tell us about any taps or tiles that need a particular finish.'],
              image: sampleImage('clearday-bathroom')
            },
            {
              label: 'Living room', icon: 'heart', heading: 'A clear stretch of floor',
              copy: ['Put away toys and cables. Tell us which pieces of furniture should stay where they are.'],
              image: sampleImage('clearday-living')
            },
            {
              label: 'Workplace', icon: 'briefcase', heading: 'Desks and shared spaces',
              copy: ['File papers and clear the desks you want wiped. Show us where to find spare bin liners and supplies for the washrooms.'],
              image: sampleImage('clearday-office')
            }
          ]
        }, { variant: { layout: 'media-first', tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: 'Your list',
          heading: 'Something to change?',
          lead: 'Call us before the visit so we can check the time and update the quote.',
          primaryLabel: `Call ${PHONE}`,
          primaryLink: PHONE_LINK,
          secondaryLabel: 'Get a new quote',
          secondaryLink: pageLink('contact')
        })
      ]),

      kitPage({ key: 'service-areas', title: 'Service areas', route: '/service-areas/', description: 'The four areas {siteName} cleans in: Brightwater, Old Mill, Cranmore and Seaview.' }, (b) =>
        areasPage(b, {
          look: { tone: 'default', layout: 'wiped' },
          intro: { eyebrow: '', heading: 'Where we clean', lead: 'Homes and small workplaces in four areas around Brightwater.' },
          facts: [
            { id: 'fact-1', icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
            { id: 'fact-2', icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK }
          ],
          action: { label: 'Get a cleaning quote', link: pageLink('contact') },
          areas: PLACES,
          edge: { heading: 'Not on the list?', text: 'If you are close to one of these areas, call or send the details. We will let you know if we can come, and what it would change.' },
          close: { heading: 'Tell us about the place', lead: 'How big it is, where, and how often. We quote from that.' }
        })
      ),

      kitPage({ key: 'contact', title: 'Request a quote', route: '/request-a-quote/', description: 'Request a cleaning quote from {siteName}: property, size, how often and where.', inMenu: false }, (b) =>
        requestPage(b, {
          intro: { eyebrow: 'Request a quote', heading: 'Get a cleaning quote', lead: 'Tell us about the property and what you need. We’ll send you a list of jobs and a price before we agree a visit.' },
          call: {
            heading: 'Rather call?',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
              { icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK },
              { icon: 'map-pin', label: 'Areas', value: 'Brightwater, Old Mill, Cranmore and Seaview', link: NO_LINK },
              { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } }
            ]
          },
          object: { frame: 'rota' },
          form: {
            fields: [
              {
                label: 'How often?', name: 'frequency', type: 'choice', required: true, hint: 'Each dot is a clean, over eight weeks. Questions marked * need an answer.',
                options: [
                  { id: 'clean-once', label: 'One-off', value: 'One-off' },
                  { id: 'clean-weekly', label: 'Every week', value: 'Every week' },
                  { id: 'clean-fortnightly', label: 'Every two weeks', value: 'Every two weeks' },
                  { id: 'clean-monthly', label: 'Every month', value: 'Every month' },
                  { id: 'clean-other', label: 'Not sure yet', value: 'Not sure yet' }
                ]
              },
              { label: 'Property type', name: 'property_type', type: 'select', required: true, placeholder: 'Choose one', options: choices(['House', 'Flat or apartment', 'Office', 'Shop or studio']) },
              { label: 'Kind of clean', name: 'clean_type', type: 'select', required: false, placeholder: 'Help me choose', options: choices(['Standard clean', 'Deep clean', 'Moving in or out']) },
              { label: 'Approximate size', name: 'size', type: 'text', required: false, placeholder: '', hint: 'Bedrooms, rooms or floor area' },
              { label: 'Area', name: 'area', type: 'select', required: true, placeholder: 'Choose one', options: choices([...AREAS, 'Somewhere else']), hint: 'Somewhere else? Name the town in your notes.' },
              { label: 'Preferred day or time', name: 'preferred_time', type: 'text', required: false, placeholder: '', hint: 'This is a request. We confirm a time with you.' },
              { label: 'Anything else we should know?', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'Mention any rooms that need extra time. For a move, include your handover date.' },
              { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: false, placeholder: '' }
            ],
            endpoint: '',
            accessKey: '',
            submitLabel: 'Send request'
          }
        }))
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        arrangement: 'bar',
        surface: 'sign',
        links: [
          { label: 'Homes', link: pageLink('home-cleaning') },
          { label: 'Workplaces', link: pageLink('commercial-cleaning') },
          { label: 'Options', link: pageLink('service-options') },
          { label: 'First clean', link: pageLink('first-clean') },
          { label: 'Areas', link: pageLink('service-areas') }
        ],
        ctaLabel: 'Get a quote',
        ctaLink: pageLink('contact'),
        ctaStyle: 'home-secondary',
        noticeLabel: `Call ${PHONE}`,
        noticeLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Home and workplace cleaning in Brightwater and nearby.',
        contact: [
          { label: PHONE, link: PHONE_LINK },
          { label: EMAIL, link: { type: 'email', target: EMAIL } },
          { label: HOURS, link: NO_LINK },
          { label: 'Request a quote', link: pageLink('contact') }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
