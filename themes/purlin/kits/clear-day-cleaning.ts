/**
 * Clear Day Cleaning: a Purlin site kit for a local cleaning business (fictional, in the fictional town of Brightwater).
 * Home sends a visitor to home or workplace cleaning, shows what each clean includes as real lists, sets out the three
 * ways to book (one-off, regular, deep) and ends in a quote request. There is no price calculator: the form collects
 * the property, size, frequency and area, and the owner quotes from that.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';

const PHONE = '(555) 010-0171';
const PHONE_LINK = { type: 'tel', target: '+15550100171' };
const EMAIL = 'hello@clearday.example';
const HOURS = 'Mon-Sat 8:00-17:00';
const AREAS = ['Brightwater', 'Old Mill', 'Cranmore', 'Seaview'];
const NO_LINK = { type: 'none', target: '' };

const choices = (labels: string[]) => labels.map((label, i) => ({ id: `choice-${i + 1}`, label, value: label }));
const points = (...texts: string[]) => texts.map((text) => ({ text }));

const FACTS = (b: any) =>
  b.place(
    'block.facts',
    {
      heading: 'At a glance',
      items: [
        { label: 'Service area', value: 'Brightwater, Old Mill, Cranmore and Seaview' },
        { label: 'Hours', value: HOURS },
        { label: 'Phone', value: PHONE, link: PHONE_LINK },
        { label: 'We clean', value: 'Homes and small workplaces' }
      ]
    },
    { variant: { tone: 'muted' } }
  );

export const CLEAR_DAY_CLEANING_KIT: SiteKit = siteKit(
  {
    id: 'clear-day-cleaning',
    name: 'Clear Day Cleaning',
    description: 'A local cleaning business’s website: home and commercial cleaning, what each clean includes, service options and a quote request.',
    siteTypes: ['business'],
    tags: ['cleaning', 'house cleaning', 'office cleaning', 'domestic', 'commercial', 'local', 'service'],
    siteDescription: '{siteName} cleans homes and small workplaces in Brightwater, Old Mill, Cranmore and Seaview.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: home and workplace cleaning in Brightwater, Old Mill, Cranmore and Seaview.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Cleaning in Brightwater',
          heading: 'Home and workplace cleaning in Brightwater',
          lead: 'One-off, regular or deep cleans, with a written list of what each one covers.',
          primaryLabel: 'Get a cleaning quote',
          primaryLink: pageLink('request-a-quote'),
          secondaryLabel: 'See what is included',
          secondaryLink: pageLink('service-options'),
          image: sampleImage('clearday-hero')
        }),
        FACTS(b),
        b.place('features.grid', {
          eyebrow: 'Choose your route',
          heading: 'Cleaning for homes and workplaces',
          lead: 'Tell us which you need and we will show you what a clean covers.',
          items: [
            { icon: 'house', title: 'Home cleaning', description: 'Houses and flats, cleaned room by room against a list you can read first.', linkLabel: 'See home cleaning', link: pageLink('home-cleaning') },
            { icon: 'building', title: 'Commercial cleaning', description: 'Offices, shops and studios, cleaned outside your opening hours where you like.', linkLabel: 'See commercial cleaning', link: pageLink('commercial-cleaning') }
          ]
        }, { variant: { layout: 'two-columns' } }),
        b.place('content.media', {
          eyebrow: 'What is included',
          heading: 'A clean you can check',
          body: ['Every clean follows a written list. You see it before we start, so there are no surprises when you come home.'],
          points: points('Kitchen: worktops, hob, sink, outside of appliances', 'Bathroom: basin, bath or shower, toilet, mirror', 'Floors vacuumed and mopped throughout', 'Dusting of reachable surfaces and skirting'),
          image: sampleImage('clearday-kitchen'),
          actionLabel: 'See all the lists',
          actionLink: pageLink('service-options'),
          linkLabel: '',
          link: NO_LINK
        }, { variant: { tone: 'muted', layout: 'media-end' } }),
        b.place('content.steps', {
          eyebrow: 'How it works',
          heading: 'From quote to clean',
          steps: [
            { icon: 'clipboard-list', title: 'You send the details', description: 'Property type, rough size, how often and where.' },
            { icon: 'mail', title: 'We send a quote', description: 'Based on what you told us. We ask if anything is unclear.' },
            { icon: 'calendar', title: 'We agree a day', description: 'You choose the day and time that suits you, and we confirm it.' },
            { icon: 'sparkles', title: 'We clean to the list', description: 'We work through the written list and tell you if anything needs more.' }
          ]
        }),
        b.place('content.media', {
          eyebrow: 'Where we work',
          heading: 'Four areas we cover',
          body: ['We clean in these areas. If you are close by, ask.'],
          points: points(...AREAS),
          image: sampleImage('clearday-living'),
          actionLabel: 'See the service areas',
          actionLink: pageLink('service-areas'),
          linkLabel: '',
          link: NO_LINK
        }, { variant: { tone: 'muted' } }),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Before you ask for a quote',
          items: [
            { question: 'Do I need to be home during a clean?', answer: 'No. Many customers are out. Tell us how to get in and where to leave things.' },
            { question: 'Do you bring your own supplies?', answer: 'Yes. If you want us to use a product of yours, say so in your request.' },
            { question: 'How is a quote worked out?', answer: 'From the property type, its size, how often you want a clean and the area. We ask if we need more.' },
            { question: 'Can I change the list?', answer: 'Yes. Tell us what to add or leave out and we will quote for that.' },
            { question: 'What if something is missed?', answer: 'Tell us. We will come back and put it right.' },
            { question: 'Do you clean after building work?', answer: 'Ask us. Say how big the job is and we will tell you if we can do it.' },
            { question: 'Can I change or stop a regular clean?', answer: 'Yes. Tell us before the next visit and we will adjust it.' }
          ]
        }),
        b.place('cta.banner', {
          eyebrow: 'Next step',
          heading: 'Get a cleaning quote',
          lead: 'Send the details of the property and we will quote for it.',
          primaryLabel: 'Request a quote',
          primaryLink: pageLink('request-a-quote'),
          secondaryLabel: ''
        }, { variant: { tone: 'inverse' } })
      ]),

      kitPage({ key: 'home-cleaning', title: 'Home cleaning', route: '/home-cleaning/', description: 'Regular, deep and move-out cleaning for houses and flats in Brightwater and nearby.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Home cleaning', heading: 'Cleaning for houses and flats', lead: 'Regular cleans, deep cleans and cleans for moving in or out.' }),
        FACTS(b),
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
          primaryLink: pageLink('request-a-quote'),
          secondaryLabel: 'See the options',
          secondaryLink: pageLink('service-options')
        }, { variant: { tone: 'inverse' } })
      ]),

      kitPage({ key: 'commercial-cleaning', title: 'Commercial cleaning', route: '/commercial-cleaning/', description: 'Office, shop and studio cleaning in Brightwater and nearby, on a schedule that suits the workplace.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Commercial cleaning', heading: 'Cleaning for small workplaces', lead: 'Offices, shops and studios, cleaned on a schedule that fits how you work.' }),
        FACTS(b),
        b.place('features.grid', {
          eyebrow: 'Services',
          heading: 'Workplace cleaning services',
          lead: 'We quote each workplace after you send the details.',
          items: [
            { icon: 'building', title: 'Office cleaning', description: 'Desks, floors, kitchens and toilets, cleaned before or after your hours.', linkLabel: '', link: NO_LINK },
            { icon: 'briefcase', title: 'Shops and studios', description: 'Floors, counters, glass and back rooms, cleaned around opening times.', linkLabel: '', link: NO_LINK },
            { icon: 'users', title: 'Shared areas', description: 'Entrances, stairs, halls and kitchens used by more than one business.', linkLabel: '', link: NO_LINK }
          ]
        }),
        b.place('content.media', {
          eyebrow: 'Checklist',
          heading: 'What a workplace clean covers',
          body: ['We agree the list with you for each workplace. This is where most start.'],
          points: points('Floors vacuumed and mopped', 'Desks and shared surfaces wiped', 'Kitchen or kitchenette cleaned', 'Toilets cleaned and restocked with your supplies', 'Bins emptied'),
          image: sampleImage('clearday-office'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: '',
          link: NO_LINK
        }, { variant: { tone: 'muted', layout: 'media-end' } }),
        b.place('content.steps', {
          eyebrow: 'Quotes',
          heading: 'How a workplace quote works',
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
          primaryLink: pageLink('request-a-quote')
        }, { variant: { tone: 'inverse' } })
      ]),

      kitPage({ key: 'service-options', title: 'Service options', route: '/service-options/', description: 'One-off, regular and deep cleaning options, how often each runs and what it includes.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Service options', heading: 'Pick how often we clean', lead: 'Three ways to book, and what each one includes.' }),
        b.place('data.table', {
          eyebrow: '',
          heading: 'Three ways to book',
          caption: 'Cleaning options, how often each runs and what it includes',
          lead: 'We quote each property after you send the details.',
          table: {
            columns: [
              { id: 'col_option', label: 'Option' },
              { id: 'col_often', label: 'How often' },
              { id: 'col_includes', label: 'Includes' }
            ],
            rows: [
              { id: 'row_1', cells: { col_option: [{ text: 'One-off clean' }], col_often: [{ text: 'Once' }], col_includes: [{ text: 'The standard list, for one visit.' }] } },
              { id: 'row_2', cells: { col_option: [{ text: 'Regular clean' }], col_often: [{ text: 'Weekly, every two weeks or monthly' }], col_includes: [{ text: 'The standard list, on a set day.' }] } },
              { id: 'row_3', cells: { col_option: [{ text: 'Deep clean' }], col_often: [{ text: 'Once, or now and then' }], col_includes: [{ text: 'The standard list plus oven, grout, skirting and window sills.' }] } }
            ]
          },
          rowHeaders: true
        }),
        b.place('content.media', {
          eyebrow: 'Every clean',
          heading: 'What is always included',
          body: ['These jobs are part of every option, at every property.'],
          points: points('Kitchen worktops, sink and outside of appliances', 'Bathroom fittings and mirrors', 'Floors vacuumed and mopped', 'Reachable surfaces dusted', 'Bins emptied'),
          image: sampleImage('clearday-team'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: '',
          link: NO_LINK
        }, { variant: { tone: 'muted', layout: 'media-end' } }),
        b.place('block.callout', {
          icon: 'info',
          heading: 'Prices come with the quote',
          text: 'We do not use a price calculator. Send the property details and we quote for that property.',
          actionLabel: 'Get a cleaning quote',
          actionLink: pageLink('request-a-quote')
        }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Ready to choose?',
          lead: 'Tell us which option you want, or ask us to suggest one.',
          primaryLabel: 'Get a cleaning quote',
          primaryLink: pageLink('request-a-quote')
        }, { variant: { tone: 'inverse' } })
      ]),

      kitPage({ key: 'service-areas', title: 'Service areas', route: '/service-areas/', description: 'The four areas {siteName} cleans in: Brightwater, Old Mill, Cranmore and Seaview.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Service areas', heading: 'Where we clean', lead: 'We clean in four areas. Find yours below.' }),
        b.place('features.grid', {
          heading: 'Our four areas',
          lead: '',
          items: [
            { icon: 'map-pin', title: 'Brightwater', description: 'The town centre and the streets around it. Our base is here.', linkLabel: '', link: NO_LINK },
            { icon: 'map-pin', title: 'Old Mill', description: 'The older terraces and flats near the river.', linkLabel: '', link: NO_LINK },
            { icon: 'map-pin', title: 'Cranmore', description: 'The family houses on the hill, and the shops on the main road.', linkLabel: '', link: NO_LINK },
            { icon: 'map-pin', title: 'Seaview', description: 'The coast road, with its flats and small guest rooms.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { layout: 'two-columns' } }),
        b.place('content.text', {
          eyebrow: 'Outside these areas',
          heading: 'Not on the list?',
          body: ['If you are close to one of these areas, ask. We will say plainly whether we can come, and what it would change.']
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Is your property in our area?',
          lead: 'Say where you are in your request and we will confirm.',
          primaryLabel: 'Get a cleaning quote',
          primaryLink: pageLink('request-a-quote')
        }, { variant: { tone: 'inverse' } })
      ]),

      kitPage({ key: 'request-a-quote', title: 'Request a quote', route: '/request-a-quote/', description: 'Request a cleaning quote from {siteName}: property, size, how often and where.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Request a quote', heading: 'Get a cleaning quote', lead: 'Tell us about the property and how often you want it cleaned. We quote from that.' }),
        b.place('layout.split', {}, {
          slots: {
            primary: [
              b.place('contact.details', {
                eyebrow: '',
                heading: 'Reach us',
                lead: '',
                items: [
                  { icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
                  { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
                  { icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK },
                  { icon: 'map-pin', label: 'Areas', value: 'Brightwater, Old Mill, Cranmore, Seaview', link: NO_LINK }
                ]
              })
            ],
            secondary: [
              b.place('contact.form', {
                eyebrow: '',
                heading: 'Send the details',
                lead: 'A rough idea is fine. We ask if we need more.',
                fields: [
                  { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
                  { label: 'Phone', name: 'phone', type: 'tel', required: true, placeholder: '' },
                  { label: 'Email', name: 'email', type: 'email', required: false, placeholder: '' },
                  { label: 'Property type', name: 'property_type', type: 'select', required: true, placeholder: 'Choose one', options: choices(['House', 'Flat or apartment', 'Office', 'Shop or studio']) },
                  { label: 'Approximate size', name: 'size', type: 'text', required: false, placeholder: '', hint: 'Bedrooms, rooms or floor area' },
                  { label: 'How often', name: 'frequency', type: 'select', required: true, placeholder: 'Choose one', options: choices(['One-off', 'Every week', 'Every two weeks', 'Every month', 'Deep clean', 'Not sure yet']) },
                  { label: 'Area', name: 'area', type: 'select', required: true, placeholder: 'Choose one', options: choices(AREAS) },
                  { label: 'Preferred day or time', name: 'preferred_time', type: 'text', required: false, placeholder: '', hint: 'This is a request. We confirm a time with you.' },
                  { label: 'Anything else we should know?', name: 'message', type: 'textarea', required: false, placeholder: '' }
                ],
                endpoint: '',
                accessKey: '',
                submitLabel: 'Send request'
              })
            ]
          }
        }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Prefer to talk?',
          lead: 'Call us in opening hours and we will take the details.',
          primaryLabel: PHONE,
          primaryLink: PHONE_LINK,
          secondaryLabel: ''
        }, { variant: { tone: 'muted' } })
      ])
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        ctaLabel: 'Get a cleaning quote',
        ctaLink: pageLink('request-a-quote'),
        notice: 'Serving Brightwater, Old Mill, Cranmore and Seaview. Mon-Sat 8:00-17:00.',
        noticeLabel: 'Call (555) 010-0171',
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
          { label: HOURS, link: NO_LINK }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
