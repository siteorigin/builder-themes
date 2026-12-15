/**
 * Harbour Plumbing: a site kit for a local plumber, and the kit New project starts with. A fictional business in a
 * fictional place (Harbour Bay, and the areas Millbrook, Eastside and North Quay), so every name, number and hour here
 * is sample data the owner replaces.
 *
 * Pages: Home, Services (a list of the six service entries), Repair visits, Service areas, About and Request a quote. The collection
 * `services` holds one entry per job type on the `service` layout, and `jobs` holds three finished jobs on the
 * `project` layout. Nothing here claims a licence, a price, a response time or round-the-clock work.
 */
import type { KitCollection, SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { call, officeHours, repairSheet, visitTasks } from '../sections';
import { areasPage, areasStrip } from './areas-page';
import { AREA_SHORT, AREAS, EMAIL, HOURS, PHONE, PLACES, TEL } from './harbour-details';
import { requestPage } from './request-page';
import { signs } from './routes';
import { JOB_WORDS, workFields, jobFacts } from './work';
import { scope, serviceFields, serviceSheet } from './services';

/** An entry as a kit writes it: with the fixed ID (`entryId`) other content links to, which the entry type omits. */
type KitEntry = KitCollection['entries'][number];
/** A link to one of this kit's own entries, by the entry's ID. */
const entryLink = (id: string) => ({ type: 'entry', target: id }) as const;

const NO_LINK = { type: 'none', target: '' } as const;
const SERVICES = '@collection:services';
const JOBS = '@collection:jobs';

/** Every service page's call card and steps: this business's phone, price basis, place and hours, and how a job runs. */
const SHEET = serviceSheet(
  [
    { icon: 'phone', label: 'Call', value: PHONE, link: TEL },
    { icon: 'map-pin', label: 'Where', value: AREAS, link: pageLink('areas') },
    { icon: 'receipt', label: 'Price', value: 'Quoted after we have seen the job' },
    { icon: 'clock', label: 'Hours', value: HOURS }
  ],
  [
    { icon: 'phone', title: 'Tell us the problem', description: 'Call or send the form with what you can see and where.' },
    { icon: 'search', title: 'We look and quote', description: 'We trace it to the source, then give you a price.' },
    { icon: 'wrench', title: 'We do the work', description: 'Tidy work, and we tell you what we find.' },
    { icon: 'circle-check', title: 'We check and tidy up', description: 'We test it and clean up before we leave.' }
  ]
);

/** A maintenance check runs its own way: the check is priced when it is booked, and any repair is a separate decision. */
const CHECK_CARD = serviceSheet(
  [
    { icon: 'phone', label: 'Call', value: PHONE, link: TEL },
    { icon: 'map-pin', label: 'Where', value: AREAS, link: pageLink('areas') },
    { icon: 'receipt', label: 'Price', value: 'The check is priced when you book it. Repairs are quoted separately.' },
    { icon: 'clock', label: 'Hours', value: HOURS }
  ],
  []
).card;
const CHECK_STEPS = serviceSheet([], [
  { icon: 'calendar-check', title: 'Book the check', description: 'We agree a day and how we get in.' },
  { icon: 'search', title: 'We look round', description: 'Taps, valves, pipework and drains, room by room.' },
  { icon: 'clipboard-list', title: 'You get the list', description: 'What needs attention now and what can wait, without the trade terms.' },
  { icon: 'wrench', title: 'You decide on repairs', description: 'We price anything on the list. Nothing is done until you say so.' }
]).steps;

export const HARBOUR_PLUMBING_KIT: SiteKit = siteKit(
  {
    id: 'harbour-plumbing',
    name: 'Harbour Plumbing',
    description: 'A local plumber’s website with a pipe running to four services, a repair line and visit checklist, a searchable area chart and a quote form with a valve for each kind of job.',
    siteTypes: ['business'],
    tags: ['plumber', 'plumbing', 'drains', 'leak repair', 'hot water', 'bathroom plumbing', 'trades', 'service area', 'call-out', 'visit checklist', 'quote form'],
    sampleSiteName: 'Harbour Plumbing',
    siteDescription: '{siteName}: plumbing repairs and installations in Harbour Bay, Millbrook, Eastside and North Quay.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Plumbing repairs and installations in Harbour Bay, Millbrook, Eastside and North Quay.' }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Plumbing repairs in Harbour Bay',
          lead: 'Leaks, blocked drains, hot water and new pipework for homes around Harbour Bay.',
          primaryLabel: `Call ${PHONE}`,
          primaryLink: TEL,
          secondaryLabel: 'Request a quote',
          secondaryLink: pageLink('contact'),
          image: sampleImage('harbour-hero'),
          services: [
            { label: 'Leaks and taps', note: 'Traced, repaired, tested', link: entryLink('en_hpleaks') },
            { label: 'Blocked drains', note: 'Cleared, and the cause explained', link: entryLink('en_hpdrains') },
            { label: 'Hot water', note: 'Repaired or replaced', link: entryLink('en_hphotwater') },
            { label: 'Bathrooms', note: 'Pipework and fitting', link: entryLink('en_hpbathrooms') }
          ]
        }, { variant: { layout: 'pipes' }, overrides: { media: { base: { objectPosition: '50% 30%' } } } }),
        b.place('content.routes', {
          eyebrow: 'Get started',
          heading: 'Repair or installation?',
          lead: '',
          jumpLinks: false,
          routes: [
            {
              tag: 'Repair', icon: 'phone', title: 'Something has stopped working',
              summary: '',
              signs: signs('Water where it should not be', 'A drain or toilet that will not clear', 'No hot water, or a tap that will not turn off'),
              start: 'Call with the fault and your suburb. We’ll check when we can come.',
              linkLabel: `Call ${PHONE}`, link: TEL, note: `Lines open ${HOURS}`
            },
            {
              tag: 'Planned', icon: 'clipboard-list', title: 'Work you want done',
              summary: 'A new tap or basin, a cylinder near its end, pipework for a new kitchen or bathroom.',
              signs: signs('You are adding a fixture or moving pipework', 'You are replacing a fixture that still works'),
              start: 'Send a short description and your suburb. We look at the work, then quote it.',
              linkLabel: 'Request a quote', link: pageLink('contact'), note: ''
            }
          ]
        }, { variant: { tone: 'muted', layout: 'rows' } }),
        b.place('blog.posts', { eyebrow: 'Example work', heading: 'Jobs like yours', lead: '', collection: JOBS, count: 3, columns: '3', showDate: false, showAuthor: false, showCategories: false, showExcerpt: true, showReadMore: true, readMoreLabel: 'Read about the job' }, { variant: { layout: 'image-right' } }),
        areasStrip(b, {
          intro: { eyebrow: 'Where we work', heading: 'Local to Harbour Bay', lead: '' },
          areas: PLACES,
          edge: { heading: 'Just outside?', text: 'Tell us your suburb and we will confirm whether we can come.', linkLabel: 'See the service areas', link: pageLink('areas') }
        }),
        b.place(
          'faq.list',
          {
            eyebrow: 'Questions',
            heading: 'Before you get in touch',
            lead: '',
            items: [
              { question: 'How do you price a job?', answer: 'We quote repairs and fitting after we have seen the job, and go through what is included with you. A maintenance check is priced when you book it.' },
              { question: 'Which areas do you cover?', answer: `${AREAS}. If you live just outside, call with the nearest cross street.` },
              { question: 'What should I tell you?', answer: 'Which room the fault is in, when you first noticed it and whether the water is still running.' },
              { question: 'Do I need to be home?', answer: 'Someone needs to let us in and agree the work. Tell us if access is awkward.' }
            ],
            actionLabel: 'Prepare for a repair visit',
            actionLink: pageLink('visit')
          },
          { variant: { tone: 'default' } }
        ),
        b.place('cta.banner', {
          eyebrow: 'Get a quote',
          heading: 'Tell us what needs fixing',
          lead: 'A few words about the fault and the nearest town are enough to start.',
          primaryLabel: 'Request a quote',
          primaryLink: pageLink('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: TEL
        })
      ]),

      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'The plumbing jobs {siteName} takes on, from blocked drains to bathroom pipework.' }, (b) => [
        b.place('intro.page', {
          eyebrow: '',
          heading: 'Every pipe in the house', image: sampleImage('harbour-house'),
          lead: 'Repairs, replacements and new pipework, from the taps to the drains. Open a service to see what it covers.',
          actionLabel: `Call ${PHONE}`,
          actionLink: TEL
        }, { variant: { layout: 'whole' } }),
        b.place('blog.posts', { eyebrow: '', heading: 'All services', lead: '', collection: SERVICES, count: 12, showDate: false, showAuthor: false, showCategories: true, showExcerpt: true, showReadMore: true, readMoreLabel: 'See what is covered' }, { variant: { layout: 'text' } }),
        b.place(
          'content.steps',
          {
            eyebrow: '',
            heading: 'From first call to finished work',
            lead: '',
            actionLabel: 'What to have ready for a repair',
            actionLink: pageLink('visit'),
            steps: [
              { icon: 'phone', title: 'Tell us the problem', description: 'Call or send the form with what you can see and where.' },
              { icon: 'clipboard-list', title: 'We look and quote', description: 'We trace it to the source, then give you a price.' },
              { icon: 'wrench', title: 'We do the work', description: 'We agree the parts and fit them. If we find another fault, we stop and ask.' },
              { icon: 'circle-check', title: 'We check and tidy up', description: 'We test it and clean up before we leave.' }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place('cta.banner', { eyebrow: 'Not sure which one?', heading: 'Describe the job and we will help', lead: 'Tell us what is happening and we will say what it needs.', primaryLabel: 'Request a quote', primaryLink: pageLink('contact'), secondaryLabel: `Call ${PHONE}`, secondaryLink: TEL })
      ]),

      kitPage({ key: 'visit', title: 'Repair visits', route: '/repair-visits/', description: 'How to arrange a plumbing repair with {siteName}, what to have ready and an example of the work recorded after a visit.' }, (b) => [
        b.place('contact.callout', {
          ...call, eyebrow: 'Repair visits', heading: 'Need a plumber to come out?', headingLevel: 'h1',
          lead: 'Tell us which room, what you can see and where the job is. We’ll check the next available visit and agree a time with you.',
          actionLabel: 'Check your service area', actionLink: pageLink('areas')
        }, { variant: { tone: 'brand' } }),
        b.place('content.checklist', {
          heading: 'Ready for the van?', lead: 'Once you have a time, run through these four things before we arrive.',
          items: visitTasks, note: 'Print a copy to leave for the person meeting us. Your ticks clear when the page reloads.'
        }, { variant: { tone: 'muted' } }),
        repairSheet(b),
        b.place('cta.banner', {
          eyebrow: 'Planned work', heading: 'Replacing a tap or moving a sink?',
          lead: 'Tell us what you’d like to change and what you’d like to keep.',
          primaryLabel: 'Request a quote', primaryLink: pageLink('contact'),
          secondaryLabel: 'See all services', secondaryLink: pageLink('services')
        }, { variant: { spacing: 'compact' } })
      ]),

      kitPage({ key: 'areas', title: 'Service areas', route: '/service-areas/', description: 'The areas {siteName} works in: Harbour Bay, Millbrook, Eastside and North Quay.' }, (b) =>
        areasPage(b, {
          look: { tone: 'brand', layout: 'chart' },
          lookupLabel: 'Town or local name',
          intro: { eyebrow: '', heading: 'Where we work', lead: 'Four areas around the harbour. Just outside them? Call and we will check.' },
          facts: [
            { id: 'fact-1', icon: 'phone', label: 'Phone', value: PHONE, link: TEL },
            { id: 'fact-2', icon: 'clock', label: 'Hours', value: HOURS, link: { type: 'none', target: '' } }
          ],
          action: { label: 'Request a quote', link: pageLink('contact') },
          areas: PLACES,
          close: { heading: 'Where is the leak?', lead: 'Or the blocked drain, or the cold shower. Tell us what is wrong and which suburb you are in.' },
          edge: {
            heading: 'Between areas?',
            text: 'Call or put your suburb in the form and we will confirm whether we can come. A short way past the four above is usually fine.'
          },
          work: { eyebrow: '', heading: 'Jobs around the harbour', collection: JOBS, readMoreLabel: 'Read about the job' }
        })
      ),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'How {siteName} works: the people who answer the phone and turn up.' }, (b) => [
        // The back of the van with its doors open, the words on the doors.
        b.place('intro.page', {
          eyebrow: '',
          heading: 'A local plumbing business',
          lead: 'We fix and fit plumbing for homes around Harbour Bay. When you call, you talk to the people who turn up.',
          image: sampleImage('harbour-van'),
          choices: [
            { label: 'We look first', note: 'We see the job before we quote it.', link: NO_LINK },
            { label: 'We say it plainly', note: 'What is wrong, what can be done about it and what each way costs.', link: NO_LINK },
            { label: 'We leave it tidy', note: 'We test the work and clean up before we go.', link: NO_LINK }
          ]
        }, { variant: { layout: 'van' } }),
        b.place(
          'content.media',
          {
            eyebrow: '',
            heading: 'You deal with the people who do the work',
            body: ['You call, we come and look, and the same people do the job. If we find something else on the way, we stop and tell you before we touch it.'],
            points: [],
            image: sampleImage('harbour-visit'),
            actionLabel: 'How a repair visit works',
            actionLink: pageLink('visit')
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place('content.schedule', officeHours, { variant: { layout: 'hours', tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Have a job in mind?', lead: 'Tell us what needs doing and where.', primaryLabel: 'Request a quote', primaryLink: pageLink('contact') })
      ]),

      kitPage({ key: 'contact', title: 'Request a quote', route: '/request-a-quote/', description: 'Tell {siteName} what needs doing and where, and ask for a quote.' }, (b) =>
        requestPage(b, {
          intro: {
            eyebrow: '',
            heading: 'Choose the valve for your job',
            lead: 'Pick the closest match, then tell us what you can see. We’ll arrange a look before we quote. A maintenance check is priced when you book it.'
          },
          call: {
            heading: 'Or ring us about it',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE, link: TEL },
              { icon: 'clock', label: 'Hours', value: HOURS, link: { type: 'none', target: '' } },
              { icon: 'map-pin', label: 'Service area', value: AREAS, link: pageLink('areas') },
              { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } }
            ]
          },
          object: { frame: 'valves', sign: true, details: 'inverse' },
          form: {
            submitLabel: 'Send request',
            fields: [
              { label: 'Type of job', name: 'job', type: 'choice', required: true, options: ['Blocked drain or toilet', 'Leaking tap or pipe', 'Hot water system', 'Bathroom plumbing', 'Kitchen or laundry', 'Maintenance check', 'Something else'] },
              { label: 'What needs doing?', name: 'message', type: 'textarea', required: true, hint: 'Say what is wrong, where in the house and when it started.' },
              { label: 'Area', name: 'area', type: 'select', required: true, options: ['Harbour Bay', 'Millbrook', 'Eastside', 'North Quay', 'Somewhere else'], hint: 'Somewhere else? Name the town in your notes.' },
              { label: 'Best way to reach you', name: 'contact', type: 'choice', required: false, options: ['Phone', 'Email'], hint: 'We call your phone number unless you choose email and give an address.' },
              { label: 'Name', name: 'name', type: 'text', required: true },
              { label: 'Phone', name: 'phone', type: 'tel', required: true },
              { label: 'Email (optional)', name: 'email', type: 'email', required: false }
            ]
          }
        }))
    ],
    collections: [
      {
        key: 'services',
        settings: {
          name: 'Services',
          singularName: 'Service',
          route: '/service/',
          kind: 'editorial',
          // Each service has its own page, linked from the Services list; the list itself is the Services page.
          pages: { detail: true, archive: false },
          fields: serviceFields({ action: 'Request a quote', note: '', ask: { heading: 'Not sure this is the job?', text: 'Tell us what you can see and where. We will say what it needs.' } }),
          taxonomies: {
            categories: { label: 'Type of job', terms: { repairs: { label: 'Repairs' }, installations: { label: 'Installations' }, maintenance: { label: 'Maintenance' } } }
          }
        },
        entryLayout: 'service-callout',
        entries: [
          {
            entryId: 'en_hpdrains',
            title: 'Blocked drains and toilets',
            terms: { categories: ['repairs'] },
            publishedAt: '2026-01-12',
            draft: false,
            values: { ...SHEET, urgentHeading: 'If water is coming back up', urgent: 'Stop using the sinks, baths and toilets that drain into it, then call us.', ...scope(['Finding where the blockage is', 'Clearing it, with rods or a jetter', 'Checking the pipe, so we can say whether it is likely to come back', 'Running the water to test the flow before we leave'], ['Digging up or relining a broken pipe: we explain it and quote it first', 'Septic tanks and soakaways']) },
            excerpt: 'We clear the blockage, work out why it happened and tell you what to do next.',
            body: [
              'A slow drain, a toilet that will not flush or a smell from the gully: we start by finding where the blockage is.',
              '## What helps us',
              'Tell us which fixtures are affected and whether anything has gone down them that should not have. We quote each job after we have seen it.'
            ].join('\n\n')
          },
          {
            entryId: 'en_hpleaks',
            title: 'Leaking taps and pipes',
            terms: { categories: ['repairs'] },
            publishedAt: '2026-01-12',
            draft: false,
            values: { ...SHEET, urgentHeading: 'If water is running now', urgent: 'Turn off the water where it enters the house, then call us.', ...scope(['Tracing where the water is coming from', 'Repairing the joint or fitting, or replacing it where that is the better fix', 'Checking the joints around it while the pipe is open', 'Testing for leaks before we leave'], ['Making good plaster, tiles or flooring after we open them up', 'Damp from rain or the ground rather than the pipes']) },
            excerpt: 'Dripping taps, damp patches and joints that weep, repaired or replaced.',
            featuredImage: sampleRef('harbour-pipework'),
            body: [
              'A small drip is worth fixing before it becomes a damp wall. We trace where the water is coming from first.',
              '## What helps us',
              'Where you see the water or the damp, how long it has been there, and whether it gets worse when a tap or appliance is running.'
            ].join('\n\n')
          },
          {
            entryId: 'en_hphotwater',
            title: 'Hot water systems',
            terms: { categories: ['repairs', 'installations'] },
            publishedAt: '2026-01-12',
            draft: false,
            values: { ...SHEET, ...scope(['Finding out why the water is cold, lukewarm or leaking', 'Repairs to valves, thermostats and the pipework around the cylinder', 'Replacing a cylinder or heater, when that is the better choice'], ['Work on gas appliances', 'Electrical work beyond the heater\'s own connection']) },
            excerpt: 'Cylinders, tanks and heaters: repairs, replacement and the pipework around them.',
            featuredImage: sampleRef('harbour-heater'),
            body: [
              'No hot water, water that never gets hot enough or a cylinder that leaks: we look at the system before we suggest anything.',
              '## What helps us',
              'The make and age of the system if you know them, and a photo of the label on it if you can read it out over the phone.'
            ].join('\n\n')
          },
          {
            entryId: 'en_hpbathrooms',
            title: 'Bathroom plumbing',
            terms: { categories: ['installations'] },
            publishedAt: '2026-01-12',
            draft: false,
            values: { ...SHEET, ...scope(['Fitting and connecting basins, baths, showers and toilets', 'Running or moving the pipework behind them', 'Testing every joint before the walls are closed'], ['Tiling, plastering and building work: we work alongside your tiler and builder', 'Buying the fittings, unless we agree it first']) },
            excerpt: 'Basins, baths, showers and toilets fitted, moved or reconnected.',
            featuredImage: sampleRef('harbour-bathroom'),
            body: [
              'New bathroom, new basin or a shower that needs moving: we do the plumbing side and work alongside the tiler and builder.',
              '## What helps us',
              'A drawing or a few photos of the room as it is, and what you want where. We quote each job after we have seen it.'
            ].join('\n\n')
          },
          {
            entryId: 'en_hpkitchens',
            title: 'Kitchen and laundry plumbing',
            terms: { categories: ['installations'] },
            publishedAt: '2026-01-12',
            draft: false,
            values: { ...SHEET, ...scope(['Taking out the old sink, tap or appliance connection', 'Fitting the new one, with a valve to turn it off', 'Testing for leaks and tidying up'], ['Cutting worktops and fitting units', 'Wiring an appliance in']) },
            excerpt: 'Sinks, taps, dishwasher and washing machine connections.',
            featuredImage: sampleRef('harbour-kitchen'),
            body: [
              'Replacing a sink or tap, or fitting a new dishwasher or washing machine: we do the connections and check them for leaks.',
              '## What helps us',
              'The model of the appliance or tap, if you have already bought it.'
            ].join('\n\n')
          },
          {
            entryId: 'en_hpchecks',
            title: 'Maintenance checks',
            terms: { categories: ['maintenance'] },
            publishedAt: '2026-01-12',
            draft: false,
            values: { ...SHEET, card: CHECK_CARD, steps: CHECK_STEPS, ...scope(['Taps, washers and valves', 'Pipework and joints we can see', 'Drains and traps', 'A list of what needs attention now and what can wait'], ['Repairs the check turns up: we price them and you decide']) },
            excerpt: 'A look over taps, valves, pipework and drains before something fails.',
            body: [
              'A walk through the house to look at what is likely to cause trouble: old valves, tired washers, the fittings under sinks and behind panels you can open.',
              '## What helps us',
              'Tell us about any problems you have already noticed.'
            ].join('\n\n')
          }
        ] as unknown as KitEntry[]
      },
      {
        key: 'jobs',
        settings: {
          name: 'Example jobs',
          singularName: 'Job',
          route: '/jobs/',
          kind: 'editorial',
          fields: workFields({ ...JOB_WORDS, lead: 'Describe it in a line or two, or ring and tell us.', action: 'Request a quote' }),
          taxonomies: {
            categories: { label: 'Type of job', terms: { kitchen: { label: 'Kitchen' }, bathroom: { label: 'Bathroom' }, 'hot-water': { label: 'Hot water' } } }
          }
        },
        entryLayout: 'project',
        archiveLayout: 'work',
        entries: [
          {
            title: 'Kitchen sink and tap, Millbrook',
            terms: { categories: ['kitchen'] },
            publishedAt: '2026-03-18',
            draft: false,
            excerpt: 'A new mixer tap and waste under a window sink, with the old supply pipes replaced.',
            featuredImage: sampleRef('harbour-kitchen'),
            values: { facts: jobFacts([['Where', 'Millbrook'], ['Size', 'One sink and its pipework'], ['Work', 'Mixer tap, waste, supply pipes and isolation valves'], ['Finished with', 'Everything tested for leaks']]) },
            body: [
              '## The brief',
              'The old taps had worn out and the supply pipes under the sink were corroded. The customer wanted a single mixer tap and a tidier cupboard.',
              '## What we did',
              'We replaced the tap, the waste and both supply pipes, added isolation valves so each can be shut off on its own, and tested everything for leaks.'
            ].join('\n\n')
          },
          {
            title: 'Bathroom refit pipework, Eastside',
            terms: { categories: ['bathroom'] },
            publishedAt: '2026-04-29',
            draft: false,
            excerpt: 'New basin, taps and shower pipework for a bathroom that was tiled alongside.',
            featuredImage: sampleRef('harbour-bathroom'),
            values: { facts: jobFacts([['Where', 'Eastside'], ['Size', 'One bathroom, before tiling'], ['Work', 'New supply and waste pipes to the basin and shower'], ['Timing', 'Ready before the tiler arrived']]) },
            body: [
              '## The brief',
              'A bathroom refit where the plumbing had to be ready before the tiler arrived.',
              '## What we did',
              'We ran new supply and waste pipes to the basin and shower, tested them under pressure and left the connections ready for the final fittings.'
            ].join('\n\n')
          },
          {
            title: 'Hot water cylinder replacement, North Quay',
            terms: { categories: ['hot-water'] },
            publishedAt: '2026-06-05',
            draft: false,
            excerpt: 'A leaking cylinder swapped for a new insulated one, with the pipework redone around it.',
            featuredImage: sampleRef('harbour-heater'),
            values: { facts: jobFacts([['Where', 'North Quay'], ['Size', 'One cylinder and its valves'], ['Work', 'A new insulated cylinder and valves'], ['Why', 'The old cylinder leaked at the base']]) },
            body: [
              '## The brief',
              'The old cylinder had started to leak at the base, so it had to come out.',
              '## What we did',
              'We drained and removed the old cylinder, fitted a new insulated one, replaced the valves and insulated the first stretch of pipe.'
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
        links: [
          { label: 'Services', link: pageLink('services') },
          { label: 'Repair visits', link: pageLink('visit') },
          { label: 'Service areas', link: pageLink('areas') },
          { label: 'About', link: pageLink('about') }
        ],
        ctaLabel: 'Request a quote',
        ctaLink: pageLink('contact'),
        ctaStyle: 'home-secondary',
        notice: `${HOURS} in ${AREA_SHORT}`,
        noticeLabel: `Call ${PHONE}`,
        noticeLink: TEL
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Plumbing repairs and installations in Harbour Bay.',
        linksHeading: 'Our work',
        links2Heading: 'Plan a visit',
        links: [
          { label: 'Services', link: pageLink('services'), column: '1' },
          { label: 'Example jobs', link: collectionLink('jobs'), column: '1' },
          { label: 'About', link: pageLink('about'), column: '1' },
          { label: 'Service areas', link: pageLink('areas'), column: '2' },
          { label: 'Repair visits', link: pageLink('visit'), column: '2' },
          { label: 'Request a quote', link: pageLink('contact'), column: '2' }
        ],
        contactHeading: 'Contact',
        contact: [
          { label: PHONE, link: TEL },
          { label: EMAIL, link: { type: 'email', target: EMAIL } },
          { label: HOURS, link: { type: 'none', target: '' } }
        ],
        copyright: '© {year} {siteName}.'
      }, { variant: { drawing: 'street' } })
    ]
  }
);
