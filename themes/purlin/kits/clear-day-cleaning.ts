/**
 * Clear Day Cleaning: a Purlin site kit for a local cleaning business (fictional, in the fictional town of Brightwater).
 * Home sends a visitor to home or workplace cleaning, shows what each clean includes as real lists, sets out the three
 * ways to book (one-off, regular, deep) and ends in a quote request. There is no price calculator: the form collects
 * the property, size, frequency and area, and the owner quotes from that.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { areasStrip } from './areas-page';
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
const FACTS = (b: any, items: Array<{ label: string; value: string }>) =>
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
    description: 'A residential and commercial cleaning service’s website: it leads with a home-or-workplace route choice, then checklists of what each clean covers, a page of service options, service areas and a quote request form.',
    siteTypes: ['business'],
    tags: ['cleaning service', 'house cleaning', 'office cleaning', 'commercial cleaning', 'deep clean', 'move-out cleaning', 'domestic cleaner', 'checklist', 'quote form'],
    siteDescription: '{siteName} cleans homes and small workplaces in Brightwater, Old Mill, Cranmore and Seaview.',
    variation: 'daylight',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: home and workplace cleaning in Brightwater, Old Mill, Cranmore and Seaview.', inMenu: false }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Cleaning in Brightwater',
          heading: 'One clean sweep',
          lead: 'A written checklist for every home and workplace we clean.',
          primaryLabel: 'Get a cleaning quote',
          primaryLink: pageLink('contact'),
          image: sampleImage('clearday-wipe'),
          services: [
            { label: 'Home cleaning', note: 'Houses and flats', link: pageLink('home-cleaning') },
            { label: 'Commercial cleaning', note: 'Offices, shops and studios', link: pageLink('commercial-cleaning') },
            { label: 'Cleaning options', note: 'One-off, regular or deep', link: pageLink('service-options') }
          ]
        }, { variant: { layout: 'wipe' } }),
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
          lead: '',
          items: [
            { question: 'Do I need to be home during a clean?', answer: 'No. Tell us how to get in and where to leave things.' },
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
        b.place('intro.page', { eyebrow: 'Home cleaning', heading: 'Cleaning for houses and flats', image: sampleImage('clearday-kitchen'), lead: 'Regular cleans, deep cleans and cleans for moving in or out.' }, { variant: { layout: 'framed' } }),
        FACTS(b, [
          { label: 'Homes', value: 'Houses and flats, lived in or empty' },
          { label: 'How often', value: 'Weekly, fortnightly, monthly or once' },
          { label: 'The quote', value: 'From the details you send us' }
        ]),
        b.place('features.grid', {
          eyebrow: 'Services',
          heading: 'Home cleaning services',
          lead: 'We quote each home after you send the details.',
          items: [
            { icon: 'house', title: 'Regular home clean', description: 'The same clean on the same day each week, fortnight or month.', linkLabel: '', link: NO_LINK },
            { icon: 'sparkles', title: 'Deep clean', description: 'A slower, fuller clean for a home that has not had one for a while.', linkLabel: '', link: NO_LINK },
            { icon: 'key', title: 'Moving in or out', description: 'An empty home cleaned for the next person to arrive.', linkLabel: '', link: NO_LINK }
          ]
        }),
        b.place('content.media', {
          eyebrow: 'Checklist',
          heading: 'What a regular clean covers',
          body: ['This is the standard list. You can add to it or take things off it.'],
          points: points('Kitchen worktops, hob, sink and outside of appliances', 'Bathroom basin, bath or shower, toilet and mirror', 'Bedrooms dusted and floors vacuumed', 'Living areas dusted, floors vacuumed and mopped', 'Bins emptied and taken to the outside bin'),
          image: sampleImage('clearday-bathroom'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: '',
          link: NO_LINK
        }, { variant: { tone: 'muted', layout: 'media-end' } }),
        b.place('content.media', {
          eyebrow: 'Checklist',
          heading: 'What a deep clean adds',
          body: ['A deep clean includes the regular list, plus the jobs that take longer.'],
          points: points('Inside the oven and microwave', 'Inside kitchen cupboards that you empty first', 'Limescale and grout in the bathroom', 'Skirting boards and door frames wiped', 'Window sills and tracks'),
          image: sampleImage('clearday-living'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: '',
          link: NO_LINK
        }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Want your home cleaned?',
          lead: 'Send the details and we will quote for it.',
          primaryLabel: 'Get a cleaning quote',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See the options',
          secondaryLink: pageLink('service-options')
        })
      ]),

      kitPage({ key: 'commercial-cleaning', title: 'Commercial cleaning', route: '/commercial-cleaning/', description: 'Office, shop and studio cleaning in Brightwater and nearby, on a schedule that suits the workplace.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Commercial cleaning', heading: 'Cleaning for small workplaces', image: sampleImage('clearday-office'), lead: 'Offices, shops and studios, cleaned on a schedule that fits how you work.', choices: [
            { label: 'Offices', note: 'Desks, floors and kitchens', link: { type: 'none', target: '' } },
            { label: 'Shops and studios', note: 'Before or after you open', link: { type: 'none', target: '' } },
            { label: 'Shared areas', note: 'Stairs, halls and entrances', link: { type: 'none', target: '' } }
          ] }, { variant: { layout: 'photo-first' } }),
        b.place('content.media', {
          eyebrow: 'Checklist',
          heading: 'What a workplace clean covers',
          body: ['We agree the list with you for each workplace. This is where most start.'],
          points: points('Floors vacuumed and mopped', 'Desks and shared surfaces wiped', 'Kitchen or kitchenette cleaned', 'Toilets cleaned and restocked with your supplies', 'Bins emptied'),
          image: sampleImage('clearday-team'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: '',
          link: NO_LINK
        }, { variant: { tone: 'muted', layout: 'media-end' } }),
        b.place('content.steps', {
          eyebrow: 'Quotes',
          heading: 'How a workplace quote works',
          lead: 'Three steps, and you know where things stand at each one.',
          steps: [
            { icon: 'clipboard-list', title: 'You send the details', description: 'The type of workplace, its rough size and how often you need cleaning.' },
            { icon: 'map-pin', title: 'We may visit', description: 'For bigger workplaces we look round before we quote.' },
            { icon: 'mail', title: 'You get a quote', description: 'With the list of what we clean and when.' }
          ]
        }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Need your workplace cleaned?',
          lead: 'Send the details and we will quote for it.',
          primaryLabel: 'Get a cleaning quote',
          primaryLink: pageLink('contact')
        })
      ]),

      kitPage({ key: 'service-options', title: 'Service options', route: '/service-options/', description: 'One-off, regular and deep cleaning options, how often each runs and what it includes.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Service options',
          heading: 'Pick how often we clean',
          lead: 'Three ways to book, and what each one includes. We quote each property after you send the details.'
        }, { variant: { layout: 'stacked' } }),
        b.place('content.routes', {
          eyebrow: '',
          heading: '',
          lead: '',
          signsLabel: 'What you get',
          startLabel: '',
          jumpLinks: false,
          routes: [
            { tag: 'Once', icon: 'sparkles', title: 'One-off clean', summary: 'One visit, when it needs doing.', signs: [{ type: 'check', items: [[{ text: 'The standard list' }], [{ text: 'A date agreed with you' }]] }], start: '', linkLabel: 'Ask for a one-off', link: pageLink('contact'), note: '' },
            { tag: 'On a set day', icon: 'calendar', title: 'Regular clean', summary: 'Weekly, every two weeks or monthly.', signs: [{ type: 'check', items: [[{ text: 'The standard list, every visit' }], [{ text: 'The same day each time' }]] }], start: '', linkLabel: 'Ask for regular visits', link: pageLink('contact'), note: '' },
            { tag: 'Top to bottom', icon: 'clipboard-list', title: 'Deep clean', summary: 'Once, or now and then between regular visits.', signs: [{ type: 'check', items: [[{ text: 'The standard list' }], [{ text: 'Oven and grout' }], [{ text: 'Skirting and window sills' }]] }], start: '', linkLabel: 'Ask for a deep clean', link: pageLink('contact'), note: '' }
          ]
        }, { variant: { layout: 'rows', emphasis: 'equal' } }),
        b.place('content.media', {
          eyebrow: 'Every clean',
          heading: 'What is always included',
          body: ['These jobs are part of every option, at every property.'],
          points: points('Kitchen worktops, hob, sink and outside of appliances', 'Bathroom fittings and mirrors', 'Floors vacuumed and mopped', 'Reachable surfaces dusted', 'Bins emptied'),
          image: sampleImage('clearday-team'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: '',
          link: NO_LINK
        }, { variant: { tone: 'muted', layout: 'default' } }),
        b.place('block.callout', {
          icon: 'info',
          heading: 'Prices come with the quote',
          text: 'We do not use a price calculator. Send the property details and we quote for that property.',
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

      kitPage({ key: 'service-areas', title: 'Service areas', route: '/service-areas/', description: 'The four areas {siteName} cleans in: Brightwater, Old Mill, Cranmore and Seaview.' }, (b) =>
        [
          b.place('intro.page', {
            eyebrow: 'Service areas',
            heading: 'Where we clean',
            lead: 'Homes and small workplaces in four areas around Brightwater.',
            image: sampleImage('clearday-living')
          }, { variant: { layout: 'framed' } }),
          b.place('features.grid', {
            eyebrow: '',
            heading: 'The areas we cover',
            lead: 'Houses, flats, offices and shops in each of them.',
            items: PLACES.map(({ name, note, base }) => ({ icon: base ? 'house' : 'map-pin', title: name, description: note, linkLabel: '', link: NO_LINK }))
          }, { variant: { tone: 'inverse', layout: 'four-columns' } }),
          b.place('cta.banner', {
            eyebrow: 'Not on the list?',
            heading: 'Ask us anyway',
            lead: 'If you are close to one of these areas, call or send the details. We will let you know if we can come, and what it would change.',
            primaryLabel: 'Get a cleaning quote',
            primaryLink: pageLink('contact'),
            secondaryLabel: `Call ${PHONE}`,
            secondaryLink: PHONE_LINK
          }, { variant: { tone: 'accent' } })
        ]
      ),

      kitPage({ key: 'contact', title: 'Request a quote', route: '/request-a-quote/', description: 'Request a cleaning quote from {siteName}: property, size, how often and where.', inMenu: false }, (b) =>
        requestPage(b, {
          intro: { eyebrow: 'Request a quote', heading: 'Get a cleaning quote', lead: 'Tell us about the property and how often you want it cleaned. We quote from that.' },
          call: {
            heading: 'Rather call?',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
              { icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK },
              { icon: 'map-pin', label: 'Areas', value: 'Brightwater, Old Mill, Cranmore and Seaview', link: NO_LINK },
              { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } }
            ]
          },
          form: {
            eyebrow: '',
            heading: 'Send the details',
            lead: 'A rough idea is fine. We ask if we need more. Questions marked * need an answer.',
            fields: [
              { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: false, placeholder: '' },
              { label: 'Property type', name: 'property_type', type: 'select', required: true, placeholder: 'Choose one', options: choices(['House', 'Flat or apartment', 'Office', 'Shop or studio']) },
              { label: 'Approximate size', name: 'size', type: 'text', required: false, placeholder: '', hint: 'Bedrooms, rooms or floor area' },
              { label: 'How often', name: 'frequency', type: 'select', required: true, placeholder: 'Choose one', options: choices(['One-off', 'Every week', 'Every two weeks', 'Every month', 'Not sure yet']) },
              { label: 'Area', name: 'area', type: 'select', required: true, placeholder: 'Choose one', options: choices([...AREAS, 'Somewhere else']), hint: 'Somewhere else? Name the town in your notes.' },
              { label: 'Preferred day or time', name: 'preferred_time', type: 'text', required: false, placeholder: '', hint: 'This is a request. We confirm a time with you.' },
              { label: 'Anything else we should know?', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'Say if you want a deep clean, and how we get in.' }
            ],
            endpoint: '',
            accessKey: '',
            submitLabel: 'Send request'
          },
          next: {
            heading: 'Once the details reach us',
            steps: [
              { icon: 'inbox', title: 'We read your request', description: 'We look at the property, its size and how often you want it cleaned.' },
              { icon: 'file-text', title: 'We send a quote', description: 'We quote from your details and ask if anything is unclear. For a bigger workplace we look round first.' },
              { icon: 'calendar', title: 'We agree a first clean', description: 'Once you are happy with the quote, we agree a day and time with you.' }
            ]
          }
        }, 'ground'))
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
          { label: 'Service areas', link: pageLink('service-areas') }
        ],
        ctaLabel: 'Get a cleaning quote',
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
