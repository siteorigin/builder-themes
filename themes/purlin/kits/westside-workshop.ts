/**
 * Westside Workshop: a Purlin site kit for an independent garage. Home, Services (a list, with one page for each
 * service), the Workshop, Location and hours, and Request a booking.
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
const step = (icon: string, title: string, description: string) => ({
  icon,
  title,
  description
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
    { icon: 'calendar-check', title: 'We agree a day', description: 'We call you. The booking is confirmed then, not by the form.' },
    { icon: 'search', title: 'We look first', description: 'You hear what we found and what the parts cost.' },
    { icon: 'key', title: 'You collect the car', description: 'With a written list of what we did.' }
  ]
);

export const WESTSIDE_WORKSHOP_KIT: SiteKit = siteKit(
  {
    id: 'westside-workshop',
    name: 'Westside Workshop',
    description: 'An independent garage’s or auto repair shop’s website: it leads with the address, hours and key drop, then a page for each service (servicing, brakes, tyres, faults), the workshop, location and hours, and a booking request form.',
    variation: 'forecourt',
    siteTypes: ['business'],
    tags: ['garage', 'auto repair', 'mechanic', 'car servicing', 'brakes', 'tyres', 'workshop', 'opening hours', 'booking request'],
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
          b.place('hero.split', {
            eyebrow: 'Independent garage · Westside',
            heading: 'Car servicing and repairs in Westside',
            lead: 'Tell us the car and what it needs. We contact you to agree a day, look the car over and call you with the price.',
            primaryLabel: 'Request a booking',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'Location and hours',
            secondaryLink: pageLink('location'),
            image: sampleImage('westside-hero'),
            services: [
              { label: 'Servicing', note: 'Oil, filters and checks', link: entryLink('en_wwservice') },
              { label: 'Brakes', note: 'Pads, discs and fluid', link: entryLink('en_wwbrakes') },
              { label: 'Tyres', note: 'Fitting and punctures', link: entryLink('en_wwtyres') },
              { label: 'Warning lights', note: 'Read, then checked by hand', link: entryLink('en_wwwarning') }
            ]
          }, { variant: { layout: 'media-start' }, overrides: { container: { base: { 'var:copyShare': 5 } } } }),
          b.place(
            'block.facts',
            {
              heading: 'Where and when',
              headingLevel: 'h2',
              items: [
                fact('Address', '14 Foundry Lane, Westside', pageLink('location')),
                fact('Hours', 'Mon to Fri 7:30 to 17:30, Sat 8:00 to 12:00, Sun closed'),
                fact('Telephone', PHONE, PHONE_LINK),
                fact('Out of hours', 'Key drop box at the front door')
              ]
            },
            { variant: { layout: 'grid' } }
          ),
          b.place('features.grid', {
            eyebrow: 'Services',
            heading: 'What we work on',
            lead: 'The jobs most cars need, without the jargon. We quote each one after we have seen the car. Services has more on each.',
            items: [
              card('wrench', 'Car servicing', 'Oil, filters and the checks a service covers, written up so you know what was done.', 'More on servicing', entryLink('en_wwservice')),
              card('car', 'Brake repairs', 'Pads, discs and fluid, looked at first and replaced only if they need it.', 'More on brakes', entryLink('en_wwbrakes')),
              card('settings', 'Suspension and steering', 'Knocks, pulling and uneven tyre wear, traced to the part that is causing them.', 'More on suspension', entryLink('en_wwsuspension')),
              card('search', 'Warning lights and faults', 'We read what the car reports, then check it by hand before we suggest a repair.', 'More on warning lights', entryLink('en_wwwarning')),
              card('life-buoy', 'Tyres and wheels', 'Fitting, balancing and puncture repairs, and a look at wear while the wheel is off.', 'More on tyres', entryLink('en_wwtyres')),
              card('battery-charging', 'Batteries and electrics', 'Battery tests and replacements, bulbs, and faults that come and go.', 'More on electrics', entryLink('en_wwbattery'))
            ]
          }),
          b.place(
            'content.media',
            {
              eyebrow: 'The workshop',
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
          b.place(
            'content.steps',
            {
              eyebrow: 'Booking a visit',
              heading: 'How a booking request works',
              lead: 'Sending the form asks for a time. It does not reserve one.',
              steps: [
                step('send', 'Send a request', 'Tell us the car, what it needs and the day you would prefer.'),
                step('phone-call', 'We contact you', 'We reply to agree a day. Your booking is confirmed when we do.'),
                step('key', 'Bring the car in', 'Drop it in during opening hours, or leave the keys in the drop box.'),
                step('clipboard-check', 'Approve the work', 'We tell you what we found and what it costs before we go ahead.')
              ],
              actionLabel: '',
              actionLink: pageLink('contact')
            },
            { variant: { tone: 'inverse' } }
          ),
          b.place('cta.banner', {
            eyebrow: 'Booking',
            heading: 'Ask for a time for your car',
            lead: 'Send the car and the job. We contact you to agree a day.',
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
          b.place('intro.page', {
            eyebrow: 'Services',
            heading: 'Servicing and repairs', image: sampleImage('westside-engine'),
            lead: 'What each job involves, so you can tell whether we can help before you ask.'
          }, { variant: { layout: 'media-start' } }),
          // The services themselves, so each row opens that service's own page and a new service joins the list.
          b.place(
            'blog.posts',
            {
              eyebrow: '',
              heading: 'Jobs we do',
              lead: '',
              collection: '@collection:services',
              count: 12,
              showDate: false,
              showAuthor: false,
              showCategories: true,
              showExcerpt: true,
              showReadMore: true,
              readMoreLabel: 'See what is covered'
            },
            { variant: { layout: 'image-right' } }
          ),
          b.place(
            'content.text',
            {
              eyebrow: 'Quotes',
              heading: 'How we price a job',
              body: [
                'We quote each job after we have seen the car, because the same symptom can have different causes.',
                'You hear what we found and what it costs first. If we find something else while the car is with us, we tell you and ask first.'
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
              body: ['The workshop is one lift, a second clear bay and a reception desk with the keys behind it. It is small enough that the person who looks at your car is the person you spoke to.'],
              points: [{ text: 'Cars are looked at on the lift, in daylight.' }, { text: 'Old parts are kept so you can see them.' }, { text: 'Keys are logged in and out at the desk.' }],
              image: sampleImage('westside-lift'),
              actionLabel: '',
              actionLink: NO_LINK,
              linkLabel: '',
              link: NO_LINK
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
                  image: sampleImage('westside-bay'),
                  caption: 'The lift bay',
                  action: 'image',
                  link: NO_LINK
                },
                {
                  image: sampleImage('westside-tech'),
                  caption: 'Checking an engine',
                  action: 'image',
                  link: NO_LINK
                },
                {
                  image: sampleImage('westside-lift'),
                  caption: 'Underneath a car on the lift',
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
          key: 'location',
          title: 'Location and hours',
          route: '/location-and-hours/',
          description: 'Where {siteName} is, when it is open, and how to leave your keys.'
        },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Find us',
            heading: 'Location and hours',
            lead: 'Where the workshop is, when it is open and how to leave the car.',
            choices: [
              { label: '14 Foundry Lane', note: 'Westside', link: { type: 'none', target: '' } },
              { label: 'Key drop box', note: 'At the front door, for when we are closed', link: { type: 'none', target: '' } },
              { label: PHONE, note: 'Call the desk', link: PHONE_LINK }
            ]
          }, { variant: { layout: 'board' } }),
          b.place(
            'layout.split',
            {},
            {
              slots: {
                primary: [
                  b.place('contact.details', {
                    eyebrow: '',
                    heading: 'Reach the workshop',
                    lead: 'Call, email or come in during opening hours.',
                    items: [detail('map-pin', 'Address', '14 Foundry Lane, Westside'), detail('phone', 'Telephone', PHONE, PHONE_LINK), detail('mail', 'Email', EMAIL, EMAIL_LINK)],
                    actionLabel: 'Request a booking',
                    actionLink: pageLink('contact')
                  })
                ],
                secondary: [
                  b.place('block.facts', {
                    heading: 'Opening hours',
                    items: [fact('Monday to Friday', '7:30 to 17:30'), fact('Saturday', '8:00 to 12:00'), fact('Sunday', 'Closed'), fact('Public holidays', 'Closed')]
                  })
                ]
              }
            }
          ),
          b.place(
            'content.media',
            {
              eyebrow: 'Dropping off',
              heading: 'Leaving and collecting the car',
              body: [
                'During opening hours, park on the forecourt and come to reception.',
                'Outside hours, put the keys in the drop box by the front door with a note of your name, your number and what the car needs. Tell us in your request that you will be using it.'
              ],
              points: [{ text: 'Keys are collected from the drop box when we open.' }, { text: 'We contact you to agree when the car will be ready.' }, { text: 'Bring the keys for any locking wheel nuts.' }],
              image: sampleImage('westside-reception'),
              actionLabel: '',
              actionLink: NO_LINK,
              linkLabel: '',
              link: NO_LINK
            },
            { variant: { tone: 'muted' } }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Plan your visit',
            lead: 'Send the car and the day you would like. We contact you to agree it.',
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
          description: 'Send {siteName} your car and the job. This is a request, not a confirmed booking.',
          inMenu: false
        },
        (b) =>
          [
        ...requestPage(b, {
            intro: {
              eyebrow: 'Booking',
              heading: 'Request a booking',
              lead: 'Send the car, the job and the day you would like. We contact you to agree a time: this form does not reserve one.'
            },
            call: {
            heading: 'Rather call?',
            items: [
              detail('phone', 'Telephone', PHONE, PHONE_LINK),
              detail('clock', 'Hours', 'Mon to Fri 7:30 to 17:30, Sat 8:00 to 12:00'),
              detail('map-pin', 'Address', '14 Foundry Lane, Westside', pageLink('location')),
              detail('key', 'Key drop', 'Drop box at the front door when we are closed'),
              detail('mail', 'Email', EMAIL, EMAIL_LINK)
            ]
          },
            form: {
              eyebrow: '',
              heading: 'Tell us about the car',
              lead: 'You do not need the registration number or to know what is wrong. Questions marked * need an answer.',
              fields: [
                {
                  label: 'Your name',
                  name: 'name',
                  type: 'text',
                  required: true,
                  placeholder: '',
                  hint: ''
                },
                {
                  label: 'Telephone',
                  name: 'phone',
                  type: 'tel',
                  required: true,
                  placeholder: '',
                  hint: ''
                },
                {
                  label: 'Email',
                  name: 'email',
                  type: 'email',
                  required: false,
                  placeholder: '',
                  hint: 'Optional'
                },
                {
                  label: 'Car make and model',
                  name: 'vehicle',
                  type: 'text',
                  required: true,
                  placeholder: '',
                  hint: 'Add the year if you know it'
                },
                {
                  label: 'Registration number',
                  name: 'registration',
                  type: 'text',
                  required: false,
                  placeholder: '',
                  hint: 'Optional'
                },
                {
                  label: 'What does it need?',
                  name: 'service',
                  type: 'select',
                  required: true,
                  placeholder: 'Choose one',
                  options: choices('Car servicing', 'Brakes', 'Suspension or steering', 'Warning light or fault', 'Tyres and wheels', 'Battery or electrics', 'Not sure'),
                  hint: ''
                },
                {
                  label: 'Preferred day',
                  name: 'preferred-day',
                  type: 'date',
                  required: false,
                  placeholder: '',
                  minDate: 'today',
                  hint: 'A request, not a confirmed time'
                },
                {
                  label: 'Anything we should know',
                  name: 'message',
                  type: 'textarea',
                  required: false,
                  placeholder: '',
                  hint: 'What you notice, and whether you will use the key drop'
                }
              ],
              submitLabel: 'Send request',
              endpoint: '',
              accessKey: ''
            },
            next: {
              heading: 'From request to road',
              steps: [
                { icon: 'inbox', title: 'We read the request', description: 'We look at the car and the job you described.' },
                { icon: 'phone-call', title: 'We contact you', description: 'We agree a day with you. The booking is confirmed then.' },
                { icon: 'car', title: 'You bring the car in', description: 'Drop it in during opening hours, or use the key drop box.' }
              ]
            },
          image: sampleImage('westside-tech'),
          choices: [
            { label: PHONE, note: 'Mon to Fri 7:30 to 17:30, Sat 8:00 to 12:00', link: PHONE_LINK },
            { label: '14 Foundry Lane', note: 'Westside', link: pageLink('location') },
            { label: 'Key drop', note: 'Drop box at the front door when we are closed', link: { type: 'none', target: '' } },
            { label: 'Email', note: EMAIL, link: EMAIL_LINK }
          ]
        }, 'counter'),
        b.place(
            'faq.list',
            {
              eyebrow: 'Questions',
              heading: 'Before you send a request',
              lead: '',
              items: [
                question('Is the form a confirmed booking?', 'No. It is a request. We contact you to agree a day, and the booking is confirmed when we have agreed it with you.'),
                question('Do I need to know what is wrong?', 'No. Describe what you notice, or choose “Not sure” on the form, and we will look at the car first.'),
                question('Do I need the registration number?', 'It is optional. It helps us look up parts before the car arrives, but the form works without it.'),
                question('Can I leave the keys outside opening hours?', 'Yes. There is a key drop box at the front door. Put your name, number and the car on the tag.'),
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
        entryLayout: 'service',
        entries: [
          {
            entryId: 'en_wwservice',
            title: 'Car servicing',
            terms: { categories: ['servicing'] },
            publishedAt: '2026-01-06',
            draft: false,
            values: { ...SHEET, ...scope(['Oil and filter change', 'Fluid levels checked and topped up', 'Brakes, tyres, lights and wipers checked', 'A written list of what we found'], ['Repairs the checks turn up: you hear the price first and decide', 'Bodywork and glass']) },
            excerpt: 'Oil, filters and the routine checks, written up so you know what was done.',
            featuredImage: sampleRef('westside-engine'),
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
            featuredImage: sampleRef('westside-brakes'),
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
            featuredImage: sampleRef('westside-lift'),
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
            featuredImage: sampleRef('westside-tech'),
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
            featuredImage: sampleRef('westside-bay'),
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
            featuredImage: sampleRef('westside-tools'),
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
        surface: 'inverse',
        ctaLabel: 'Request a booking',
        ctaLink: pageLink('contact'),
        ctaStyle: 'home-secondary',
        notice: 'Westside · Open Monday to Saturday',
        noticeLabel: 'Call ' + PHONE,
        noticeLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Independent garage in Westside. Booking requests are confirmed by us, never by the form.',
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
