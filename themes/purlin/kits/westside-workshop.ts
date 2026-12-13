/**
 * Westside Workshop: a Purlin site kit for an independent garage. Home, Services (a list, with one page for each
 * service), the Workshop, Drop-off, Location and hours, and Request a booking.
 *
 * Every fact here (the address, the telephone number, the hours, the staff) is the fictional business's sample data for
 * the owner to replace. A booking is only ever a request: the form is unconnected until the owner connects one, and
 * nothing here says a time is confirmed, a price is fixed or a result is guaranteed.
 */
import type { KitCollection, SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { requestPage } from './request-page';
import { scope, serviceFields, serviceSheet } from './services';

/** An entry as a kit writes it: with the fixed ID (`entryId`) other content links to, which the entry type omits. */
type KitEntry = KitCollection['entries'][number];
/** A link to one of this kit's own entries, by the entry's ID. */
const entryLink = (id: string) => ({ type: 'entry', target: id }) as const;

const NO_LINK = { type: 'none', target: '' };
const NO_IMAGE = { assetId: null, alt: '' };
const PHONE = '(555) 010-0136';
const PHONE_LINK = { type: 'tel' as const, target: '+15550100136' };
const EMAIL = 'workshop@westside-workshop.example';
const EMAIL_LINK = { type: 'email', target: EMAIL };
const DESCRIPTION = '{siteName} is an independent garage in Westside: car servicing, brakes, suspension, tyres and fault finding, booked by request.';

/** The text a ruled card shows, with its picture when the kit has one. */
const card = (icon: string, title: string, description: string, linkLabel = '', link: unknown = NO_LINK) => ({ icon, image: NO_IMAGE, title, description, linkLabel, link });
const fact = (label: string, value: string, link: unknown = NO_LINK) => ({
  label,
  value,
  link
});
const question = (q: string, a: string) => ({ question: q, answer: a });
const detail = (icon: string, label: string, value: string, link: unknown = NO_LINK) => ({ icon, label, value, link });
const choices = (...labels: string[]) => labels.map((label) => ({ label, value: label }));

const serviceBody = (...paragraphs: string[]) => paragraphs.join('\n\n');


/** Every service page's call card and steps: this business's phone, price basis, place and hours, and how a job runs. */
const SHEET = serviceSheet(
  [
    { icon: 'phone', label: 'Call', value: PHONE, link: PHONE_LINK },
    { icon: 'map-pin', label: 'Where', value: '14 Foundry Lane, Westside', link: pageLink('location') },
    { icon: 'receipt', label: 'Price', value: 'Quoted after we have seen the car' },
    { icon: 'clock', label: 'Hours', value: 'Mon to Fri 7:30 to 17:30, Sat 8:00 to 12:00' }
  ],
  [
    { icon: 'phone', title: 'Ask for a booking', description: 'Tell us the car and what you notice. You do not need a diagnosis.' },
    { icon: 'calendar-check', title: 'We agree a day', description: 'We call to agree a day and confirm how you’ll leave the car.' },
    { icon: 'search', title: 'We look first', description: 'You hear what we found and what the parts cost.' },
    { icon: 'key', title: 'You collect the car', description: 'With a written list of what we did.' }
  ]
);

export const WESTSIDE_WORKSHOP_KIT: SiteKit = siteKit(
  {
    id: 'westside-workshop',
    name: 'Westside Workshop',
    description: 'An independent garage seen from under the lift. Pick a part to find a service, request a day on a workshop ticket and check what to bring against a dashboard dial.',
    variation: 'forecourt',
    siteTypes: ['business'],
    tags: ['garage', 'auto repair', 'mechanic', 'car servicing', 'brakes', 'tyres', 'workshop', 'opening hours', 'booking request'],
    sampleSiteName: 'Westside Workshop',
    siteDescription: DESCRIPTION,
    pages: [
      kitPage(
        {
          key: 'home',
          title: 'Home',
          route: '/',
          description: 'Car servicing and repairs at {siteName} in Westside. Send a booking request, call, or drop your keys off.',
          inMenu: false
        },
        (b) => [
          // The car as we see it from under the lift, every job named at the part it is about.
          b.place('hero.split', {
            eyebrow: '',
            heading: 'Car servicing and repairs in Westside',
            lead: 'What is the car doing? Tell us what you have noticed. We agree a day, look it over and ring you with the price.',
            primaryLabel: 'Request a booking',
            primaryLink: pageLink('contact'),
            secondaryLabel: '',
            secondaryLink: NO_LINK,
            image: sampleImage('westside-under'),
            services: [
              { label: 'Brakes', note: 'Pads, discs and fluid', link: entryLink('en_wwbrakes') },
              { label: 'Servicing', note: 'Oil, filters and checks', link: entryLink('en_wwservice') },
              { label: 'Tyres', note: 'Fitting and punctures', link: entryLink('en_wwtyres') },
              { label: 'Warning lights', note: 'Read, then checked by hand', link: entryLink('en_wwwarning') },
              { label: 'Suspension', note: 'Knocks and uneven wear', link: entryLink('en_wwsuspension') },
              { label: 'Electrics', note: 'Batteries, bulbs, odd faults', link: entryLink('en_wwbattery') }
            ]
          }, { variant: { layout: 'under' } }),
          b.place(
            'block.facts',
            {
              heading: 'Where and when',
              headingLevel: 'h2',
              items: [
                fact('Address', '14 Foundry Lane, Westside', pageLink('location')),
                fact('Hours', 'Mon to Fri 7:30 to 17:30, Sat 8:00 to 12:00, Sun closed'),
                fact('Telephone', PHONE, PHONE_LINK),
                fact('Out of hours', 'Key drop by arrangement', pageLink('drop-off'))
              ]
            },
            { variant: { layout: 'grid' } }
          ),
          b.place(
            'content.media',
            {
              eyebrow: '',
              heading: 'One lift, everything in reach',
              body: ['Customers are welcome to see where the car will be.'],
              points: [{ text: 'We show you the parts we replace.' }, { text: 'We call you with the price, then pick up the spanners.' }, { text: 'Cars are collected during opening hours.' }],
              image: sampleImage('westside-bay'),
              actionLabel: 'See the workshop',
              actionLink: pageLink('workshop'),
              linkLabel: '',
              link: NO_LINK
            },
            { variant: { tone: 'muted', layout: 'media-end' } }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Which day suits you?',
            lead: 'We call to agree a day. Once we’ve seen the car, we’ll check the price with you before we start.',
            primaryLabel: 'Request a booking',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'Call ' + PHONE,
            secondaryLink: PHONE_LINK
          })
        ]
      ),

      kitPage(
        {
          key: 'services',
          title: 'Services',
          route: '/services/',
          description: 'The servicing, brake, suspension, tyre, electrical and fault-finding work {siteName} does.'
        },
        (b) => [
          // One part for each service, on the garage's own red; a new service lies down beside them.
          b.place(
            'blog.posts',
            {
              eyebrow: '',
              heading: 'Servicing and repairs',
              headingLevel: 'h1',
              lead: 'What each job involves, so you can tell whether we can help before you ask.',
              collection: '@collection:services',
              count: 12,
              columns: '3',
              showDate: false,
              showAuthor: false,
              showCategories: false,
              showExcerpt: true,
              showReadMore: false
            },
            { variant: { tone: 'brand', layout: 'parts' } }
          ),
          b.place(
            'content.text',
            {
              eyebrow: '',
              heading: 'How we price a job',
              body: [
                'We quote each job after we have seen the car, because the same symptom can have different causes.',
                'We explain what we found and what the parts and labour will cost. You decide whether to go ahead. If the job changes, we call again.'
              ]
            },
            { variant: { tone: 'muted' } }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Not sure what the car needs?',
            lead: 'Send what you notice. You do not need a diagnosis to ask for a booking.',
            primaryLabel: 'Request a booking',
            primaryLink: pageLink('contact')
          })
        ]
      ),

      kitPage(
        {
          key: 'workshop',
          title: 'Workshop',
          route: '/workshop/',
          description: 'The workshop and the people at {siteName}.'
        },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Workshop',
            heading: 'The workshop and the people in it', image: sampleImage('westside-hero'),
            lead: 'An independent garage on Foundry Lane, where you can see the work being done.'
          }, { variant: { tone: 'inverse', layout: 'stacked' } }),
          b.place(
            'content.media',
            {
              eyebrow: 'The space',
              heading: 'Where your car is looked after',
              body: ['The workshop is one lift, a second clear bay and a reception desk with the keys behind it. It is small enough that the person who looks at your car first is the one who explains the work to you.'],
              points: [{ text: 'Cars are looked at on the lift, in daylight.' }, { text: 'Old parts are kept so you can see them.' }, { text: 'Keys are logged in and out at the desk.' }],
              image: sampleImage('westside-lift'),
              actionLabel: 'What to bring',
              actionLink: pageLink('drop-off')
            },
            { variant: { layout: 'media-end' } }
          ),
          b.place(
            'media.gallery',
            {
              eyebrow: 'Around the workshop',
              heading: 'A look inside',
              images: [
                {
                  image: sampleImage('westside-tech'),
                  caption: 'Checking an engine',
                  action: 'image',
                  link: NO_LINK
                },
                {
                  image: sampleImage('westside-bay'),
                  caption: 'The lift bay',
                  action: 'image',
                  link: NO_LINK
                },
                {
                  image: sampleImage('westside-tools'),
                  caption: 'The tool wall',
                  action: 'image',
                  link: NO_LINK
                },
                {
                  image: sampleImage('westside-reception'),
                  caption: 'Reception and key rack',
                  action: 'image',
                  link: NO_LINK
                },
                {
                  image: sampleImage('westside-brakes'),
                  caption: 'A brake disc before it is refitted',
                  action: 'image',
                  link: NO_LINK
                }
              ]
            },
            { variant: { tone: 'muted', layout: 'lead' } }
          ),
          b.place('features.grid', {
            eyebrow: 'Roles',
            heading: 'Who does what',
            lead: 'The people you deal with when your car is booked in, and what each of them does.',
            items: [
              card('user', 'Workshop lead', 'Looks at each car first and explains what the work involves.'),
              card('wrench', 'Technician', 'Does the servicing, brake and suspension work.'),
              card('key', 'Reception and parts', 'Takes your request, books keys in and orders the parts.')
            ]
          }),
          b.place(
            'cta.banner',
            {
              eyebrow: '',
              heading: 'Want us to look at your car?',
              lead: 'Send the details and we will contact you to agree a day.',
              primaryLabel: 'Request a booking',
              primaryLink: pageLink('contact')
            },
            { variant: { tone: 'muted' } }
          )
        ]
      ),

      kitPage(
        {
          key: 'drop-off',
          title: 'Drop-off',
          route: '/drop-off/',
          description: 'What to bring to {siteName}, how to arrange the key drop, and what happens between leaving the car and collecting it.'
        },
        (b) => [
          b.place(
            'content.checklist',
            {
              eyebrow: 'Your booking',
              heading: 'Dropping off the car',
              headingLevel: 'h1',
              lead: 'Once we’ve agreed a day, run through this list before you set off. Ring us if you need to change the plan.',
              progressStyle: 'gauge',
              items: [
                { title: 'Confirm the handover', detail: 'Meet us at reception or arrange a key drop by phone.', linkLabel: 'Opening hours', link: pageLink('location') },
                { title: 'Leave a number we can reach', detail: 'We call with the price before starting work.' },
                { title: 'Tell us what you’ve noticed', detail: 'A few words on when a noise began or which light came on will help.' },
                { title: 'Bring the extra key if needed', detail: 'If your car has locking wheel nuts, tell us where to find the key.' },
                { title: 'Bring your service book', detail: 'If you have a paper book, bring it in with the car.' }
              ],
              actionLabel: 'Call ' + PHONE,
              actionLink: PHONE_LINK
            },
            { variant: { tone: 'muted' } }
          ),
          b.place('content.media', {
            eyebrow: 'At the desk',
            heading: 'From the key rack to collection',
            body: ['We write down the job when the keys come in. The person who looks at the car will talk through the work and the cost with you.'],
            image: sampleImage('westside-reception'),
            points: [
              { text: 'We ask before adding anything to the agreed work.' },
              { text: 'We phone to agree a collection time.' },
              { text: 'You leave with a written record of the job.' }
            ],
            actionLabel: 'Meet the workshop',
            actionLink: pageLink('workshop')
          }, { variant: { layout: 'media-end' } }),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Still need a day?',
            lead: 'Send the details of the car and a day that suits you. We’ll call to confirm.',
            primaryLabel: 'Request a booking',
            primaryLink: pageLink('contact')
          })
        ]
      ),

      kitPage(
        {
          key: 'location',
          title: 'Location and hours',
          route: '/location-and-hours/',
          description: 'Where {siteName} is, when it is open, and how to leave your keys.'
        },
        (b) => [
          // The hours lettered on the workshop's own wall, beside the box the keys go in when it is closed.
          b.place('intro.page', {
            eyebrow: '',
            heading: 'Location and hours',
            lead: 'Find us at 14 Foundry Lane, Westside. Call ahead to arrange a key drop outside opening hours.',
            image: sampleImage('westside-keys'),
            choices: [
              { label: 'Monday to Friday', note: '7:30 to 17:30', link: { type: 'none', target: '' } },
              { label: 'Saturday', note: '8:00 to 12:00', link: { type: 'none', target: '' } },
              { label: 'Sunday and public holidays', note: 'Closed', link: { type: 'none', target: '' } }
            ]
          }, { variant: { layout: 'painted' } }),
          b.place('contact.details', {
            eyebrow: '',
            heading: 'Reach the workshop',
            lead: 'Call, email or come in during opening hours.',
            items: [detail('map-pin', 'Address', '14 Foundry Lane, Westside'), detail('phone', 'Telephone', PHONE, PHONE_LINK), detail('mail', 'Email', EMAIL, EMAIL_LINK)],
            actionLabel: 'Request a booking',
            actionLink: pageLink('contact')
          }),
          b.place(
            'content.media',
            {
              eyebrow: '',
              heading: 'Leaving and collecting the car',
              body: [
                'During opening hours, park on the forecourt and come to reception.',
                'If you’ve arranged to come outside hours, use the box by the front door. We’ll agree the details with you by phone.'
              ],
              points: [{ text: 'Keys are collected from the drop box when we open.' }, { text: 'We contact you to agree when the car will be ready.' }, { text: 'Bring the keys for any locking wheel nuts.' }],
              image: sampleImage('westside-reception'),
              actionLabel: 'Check what to bring',
              actionLink: pageLink('drop-off')
            },
            { variant: { tone: 'muted' } }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Plan your visit',
            lead: 'Tell us about the car and the day you’d like. We’ll call to agree a time.',
            primaryLabel: 'Request a booking',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'Call ' + PHONE,
            secondaryLink: PHONE_LINK
          })
        ]
      ),

      kitPage(
        {
          key: 'contact',
          title: 'Request a booking',
          route: '/request-a-booking/',
          description: 'Tell {siteName} about the car, the job and your preferred day. We confirm bookings by phone.',
          inMenu: false
        },
        (b) => [
          ...requestPage(b, {
            intro: {
              eyebrow: '',
              heading: 'Request a booking',
              lead: 'Tell us about the car and pick a day to ask for. We call to confirm the booking and arrange how you’ll leave the keys.'
            },
            call: {
              heading: 'Rather call?',
              items: [
                detail('phone', 'Telephone', PHONE, PHONE_LINK),
                detail('clock', 'Hours', 'Mon to Fri 7:30 to 17:30, Sat 8:00 to 12:00'),
                detail('map-pin', 'Address', '14 Foundry Lane, Westside', pageLink('location')),
                detail('mail', 'Email', EMAIL, EMAIL_LINK)
              ]
            },
            object: { frame: 'ticket' },
            form: {
              submitLabel: 'Send request',
              fields: [
                { label: 'Registration number', name: 'registration', type: 'text', required: false, placeholder: '', hint: 'Only if you have it to hand' },
                { label: 'Car make and model', name: 'vehicle', type: 'text', required: true, placeholder: '', hint: 'Add the year if you know it' },
                { label: 'Preferred day', name: 'preferred-day', type: 'date', required: false, placeholder: '', minDate: 'today', hint: 'We confirm the day by phone.' },
                { label: 'What does it need?', name: 'service', type: 'choice', required: true, options: choices('Car servicing', 'Brakes', 'Suspension or steering', 'Warning light or fault', 'Tyres and wheels', 'Battery or electrics', 'Not sure'), hint: '' },
                { label: 'Leaving the car', name: 'handover', type: 'select', required: false, placeholder: 'Decide later', options: choices('At reception', 'Key drop'), hint: 'We’ll confirm how to leave the keys when we call.' },
                { label: 'Anything we should know?', name: 'message', type: 'textarea', required: false, placeholder: '', hint: 'When you first noticed the problem and what had changed.' },
                { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '', hint: '' },
                { label: 'Telephone', name: 'phone', type: 'tel', required: true, placeholder: '', hint: '' },
                { label: 'Email', name: 'email', type: 'email', required: false, placeholder: '', hint: 'Optional' }
              ]
            }
          }),
          b.place(
            'faq.list',
            {
              eyebrow: 'Questions',
              heading: 'Before you send a request',
              actionLabel: 'Read the drop-off checklist',
              actionLink: pageLink('drop-off'),
              lead: '',
              items: [
                question('Is the form a confirmed booking?', 'No. The workshop will call you to agree a day and confirm the booking.'),
                question('Do I need to know what is wrong?', 'No. Describe what you notice, or choose “Not sure” on the form, and we will look at the car first.'),
                question('Do I need the registration number?', 'It is optional. It helps us look up parts before the car arrives, but the form works without it.'),
                question('Can I leave the keys outside opening hours?', 'Yes, by arrangement. Ask about the key drop in your request or phone us during opening hours.'),
                question('How do you price a job?', 'We quote each job after we have seen the car, and ask before we do any work that was not in the quote.'),
                question('What if I need the car back quickly?', 'Say so in your request. Some jobs take longer than a day, and we will tell you when we agree the day.')
              ]
            },
            { variant: { tone: 'default' } }
          )
        ]
      )
    ],
    collections: [
      {
        key: 'services',
        settings: {
          name: 'Services',
          singularName: 'Service',
          route: '/service/',
          kind: 'editorial',
          pages: { detail: true, archive: false },
          fields: serviceFields({ action: 'Request a booking', note: '', ask: { heading: 'Not sure what the car needs?', text: 'Tell us what you notice. You do not need a diagnosis to ask for a booking.' } }),
          taxonomies: {
            categories: {
              label: 'Categories',
              terms: {
                servicing: { label: 'Servicing' },
                repairs: { label: 'Repairs' },
                'faults-and-electrics': { label: 'Faults and electrics' }
              }
            }
          }
        },
        entryLayout: 'service-booking',
        entries: [
          {
            entryId: 'en_wwservice',
            title: 'Car servicing',
            terms: { categories: ['servicing'] },
            publishedAt: '2026-01-06',
            draft: false,
            values: { ...SHEET, ...scope(['Oil and filter change', 'Fluid levels checked and topped up', 'Brakes, tyres, lights and wipers checked', 'A written list of what we found'], ['Repairs the checks turn up: you hear the price first and decide', 'Bodywork and glass']) },
            excerpt: 'Oil, filters and the routine checks, written up so you know what was done.',
            featuredImage: sampleRef('westside-part-filter'),
            body: serviceBody(
              'A service is a set of routine jobs and checks done on a schedule, so small wear is dealt with before it becomes a repair.',
              '## What to tell us',
              'The make, model and year, how many miles it has done, and the last time it was serviced if you know. If you have the service book, bring it.'
            )
          },
          {
            entryId: 'en_wwbrakes',
            title: 'Brake repairs',
            terms: { categories: ['repairs'] },
            publishedAt: '2026-01-07',
            draft: false,
            values: { ...SHEET, urgentHeading: 'If the pedal feels soft', urgent: 'Do not drive on it. Call us and we will tell you what to do next.', ...scope(['Wheels off, pads and discs measured', 'Brake fluid and calipers checked', 'What is worn replaced, and you are shown it', 'A road test when the work is done'], ['Replacing parts that still have wear left in them']) },
            excerpt: 'Pads, discs and brake fluid, looked at first and replaced only if they need it.',
            featuredImage: sampleRef('westside-part-brake'),
            body: serviceBody(
              'Brakes wear gradually, so the first sign is often a noise or a longer stop than you remember.',
              '## What to tell us',
              'Any grinding, squealing or pulling when you brake, and whether the brake pedal feels different.'
            )
          },
          {
            entryId: 'en_wwsuspension',
            title: 'Suspension and steering',
            terms: { categories: ['repairs'] },
            publishedAt: '2026-01-08',
            draft: false,
            values: { ...SHEET, ...scope(['Joints, bushes, springs and shock absorbers checked on the lift', 'The loose or worn part named and shown to you', 'Replacing it once you have agreed the price'], ['Bodywork damage from a knock']) },
            excerpt: 'Knocks, pulling and uneven tyre wear, traced to the part that is causing them.',
            featuredImage: sampleRef('westside-part-damper'),
            body: serviceBody(
              'Suspension and steering parts wear slowly, and the car drifts away from how it used to feel.',
              '## What to tell us',
              'When you notice it: over bumps, when turning or at speed. Mention any uneven wear on the tyres.'
            )
          },
          {
            entryId: 'en_wwwarning',
            title: 'Warning lights and faults',
            terms: { categories: ['faults-and-electrics'] },
            publishedAt: '2026-01-09',
            draft: false,
            values: { ...SHEET, ...scope(['Reading the stored fault codes', 'Checking the part or circuit they point to', 'What we found, and what we recommend, before we change anything'], ['Changing parts on a fault code alone, without checking them']) },
            excerpt: 'We read what the car reports, then check it by hand before we suggest a repair.',
            featuredImage: sampleRef('westside-part-scanner'),
            body: serviceBody(
              'A warning light tells you something is wrong, not what. The fault is in the car, not on the screen.',
              '## What to tell us',
              'Which light is on, whether it comes and goes, and whether the car drives differently.'
            )
          },
          {
            entryId: 'en_wwtyres',
            title: 'Tyres and wheels',
            terms: { categories: ['repairs'] },
            publishedAt: '2026-01-10',
            draft: false,
            values: { ...SHEET, ...scope(['Fitting and balancing', 'Puncture repairs, where the tyre can safely be repaired', 'A look at the tread and sidewalls while the wheel is off'], ['Repairing a tyre damaged in its sidewall: it needs replacing']) },
            excerpt: 'Fitting, balancing and puncture repairs, and a look at wear while the wheel is off.',
            featuredImage: sampleRef('westside-part-tyre'),
            body: serviceBody(
              'Tyres are the only part of the car that touches the road, so their condition matters.',
              '## What to tell us',
              'The tyre size, printed on the sidewall, if you can read it. If not, give us the make, model and year and we will look it up.'
            )
          },
          {
            entryId: 'en_wwbattery',
            title: 'Batteries and electrics',
            terms: { categories: ['faults-and-electrics'] },
            publishedAt: '2026-01-11',
            draft: false,
            values: { ...SHEET, ...scope(['Testing the battery and the charging system', 'Replacing the battery when it has failed', 'Bulbs and fuses checked and replaced'], ['Fitting accessories such as dash cameras or towbar wiring']) },
            excerpt: 'Battery tests and replacements, bulbs, and faults that come and go.',
            featuredImage: sampleRef('westside-part-battery'),
            body: serviceBody(
              'A car that is slow to start or has lights that flicker usually has a tired battery or a poor connection.',
              '## What to tell us',
              'How the car behaves when it is cold, whether it has stood unused for a while, and any dashboard lights.'
            )
          }
        ] as unknown as KitEntry[]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        arrangement: 'below',
        surface: 'inverse',
        ctaLabel: 'Request a booking',
        ctaLink: pageLink('contact'),
        ctaStyle: 'home-secondary',
        notice: 'Open Monday to Saturday',
        noticeLabel: 'Call ' + PHONE,
        noticeLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Servicing and repairs on Foundry Lane. We confirm bookings by phone.',
        contactHeading: 'Contact',
        contact: [
          { label: PHONE, link: PHONE_LINK },
          { label: EMAIL, link: EMAIL_LINK },
          { label: '14 Foundry Lane, Westside', link: pageLink('location') },
          { label: 'Mon to Fri 7:30 to 17:30, Sat 8:00 to 12:00', link: pageLink('location') },
          { label: 'Request a booking', link: pageLink('contact') }
        ],
        copyright: '© {year} {siteName}. All rights reserved.'
      })
    ]
  }
);
