/**
 * Harbour Plumbing: a site kit for a local plumber, and the kit New project starts with. A fictional business in a
 * fictional place (Harbour Bay, and the areas Millbrook, Eastside and North Quay), so every name, number and hour here
 * is sample data the owner replaces.
 *
 * Pages: Home, Services (a list of the six service entries), Service areas, About and Request a quote. The collection
 * `services` holds one entry per job type on the `service` layout, and `jobs` holds three finished jobs on the
 * `project` layout. Nothing here claims a licence, a price, a response time or round-the-clock work.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { areasPage, areasStrip } from './areas-page';
import { requestPage } from './request-page';
import { signs } from './routes';
import { JOB_WORDS, workFields, jobFacts } from './work';
import { scope, serviceFields, serviceSheet } from './services';

const SERVICES = '@collection:services';
const JOBS = '@collection:jobs';

const PHONE = '(555) 010-0142';
const TEL = { type: 'tel', target: '+15550100142' } as const;
const EMAIL = 'hello@harbourplumbing.example';
const AREAS = 'Harbour Bay, Millbrook, Eastside and North Quay';
const HOURS = 'Mon to Fri, 7:30 to 17:00';
const AREA_SHORT = 'Harbour Bay and nearby';

/** The areas the business works in, the base first: the Service areas page and the home page both read them. */
const PLACES = [
  { base: true, name: 'Harbour Bay', note: 'The town centre, the harbour front and the streets behind it.' },
  { name: 'Millbrook', note: 'The older houses along the brook and the terraces up the hill.' },
  { name: 'Eastside', note: 'The newer estates and the shops along the east road.' },
  { name: 'North Quay', note: 'The quayside flats and the lanes above the water.' }
];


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
    { icon: 'search', title: 'We look and quote', description: 'We see the job and quote the work before we start.' },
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
  { icon: 'clipboard-list', title: 'You get the list', description: 'What needs attention now and what can wait, in plain words.' },
  { icon: 'wrench', title: 'You decide on repairs', description: 'We price anything on the list. Nothing is done until you say so.' }
]).steps;

export const HARBOUR_PLUMBING_KIT: SiteKit = siteKit(
  {
    id: 'harbour-plumbing',
    name: 'Harbour Plumbing',
    description: 'A local plumber’s website for repair calls and planned work: it leads with a call-or-quote route choice, then a page for each service, a service area board, example jobs, and a quote request form.',
    siteTypes: ['business'],
    tags: ['plumber', 'plumbing', 'drains', 'leak repair', 'hot water', 'bathroom plumbing', 'trades', 'service area', 'quote form'],
    siteDescription: '{siteName}: plumbing repairs and installations in Harbour Bay, Millbrook, Eastside and North Quay.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Plumbing repairs and installations in Harbour Bay, Millbrook, Eastside and North Quay.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Plumbers in Harbour Bay',
          heading: 'Plumbing repairs and installs in Harbour Bay',
          lead: 'Leaks, blocked drains, hot water and bathroom or kitchen pipework for homes in Harbour Bay, Millbrook, Eastside and North Quay.',
          primaryLabel: 'Request a quote',
          primaryLink: pageLink('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: TEL,
          image: sampleImage('harbour-hero'),
          services: [
            { label: 'Leaks and taps', note: 'Traced, repaired, tested', link: pageLink('services') },
            { label: 'Blocked drains', note: 'Cleared, and the cause explained', link: pageLink('services') },
            { label: 'Hot water', note: 'Repaired or replaced', link: pageLink('services') },
            { label: 'Bathrooms', note: 'Pipework and fitting', link: pageLink('services') }
          ]
        }, { variant: { layout: 'default' } }),
        b.place('content.routes', {
          eyebrow: 'Get started',
          heading: 'Broken, or planned?',
          lead: '',
          jumpLinks: true,
          routes: [
            {
              tag: 'Can\u2019t wait', icon: 'phone', title: 'Something has stopped working',
              summary: 'A leak, a blocked drain or no hot water.',
              signs: signs('Water where it should not be', 'A drain or toilet that will not clear', 'No hot water, or a tap that will not turn off'),
              start: 'You call, tell us what you can see and where, and we say when we can come.',
              linkLabel: `Call ${PHONE}`, link: TEL, note: `Lines open ${HOURS}`
            },
            {
              tag: 'Planned', icon: 'clipboard-list', title: 'Work you want done',
              summary: 'A new tap or basin, a cylinder near its end, pipework for a new kitchen or bathroom.',
              signs: signs('You are adding a fixture or moving pipework', 'You are replacing a fixture that still works'),
              start: 'You send the job and the suburb. We look at the work, then quote it.',
              linkLabel: 'Request a quote', link: pageLink('contact'), note: ''
            }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('features.grid', {
          eyebrow: 'What we do',
          heading: 'Common plumbing jobs',
          lead: 'Repairs, replacements and new work around the house. Not sure which one yours is? Describe it and we will tell you. Each one has its own page under Services.',
          items: [
            { icon: 'droplet', title: 'Blocked drains and toilets', description: 'We clear the blockage, find out why it happened and tell you what to do next.', linkLabel: 'More on drains', link: pageLink('services') },
            { icon: 'wrench', title: 'Leaking taps and pipes', description: 'Dripping taps, damp patches and joints that weep: repaired or replaced.', linkLabel: 'More on leaks', link: pageLink('services') },
            { icon: 'flame', title: 'Hot water systems', description: 'Cylinders, tanks and heaters: repairs, replacement and the pipework around them.', linkLabel: 'More on hot water', link: pageLink('services') },
            { icon: 'bath', title: 'Bathroom plumbing', description: 'Basins, baths, showers and toilets fitted, moved or reconnected.', linkLabel: 'More on bathrooms', link: pageLink('services') },
            { icon: 'house', title: 'Kitchen and laundry', description: 'Sinks, taps, dishwasher and washing machine connections.', linkLabel: 'More on kitchens', link: pageLink('services') },
            { icon: 'clipboard-check', title: 'Maintenance checks', description: 'A look over taps, valves, pipework and drains before something fails.', linkLabel: 'More on checks', link: pageLink('services') }
          ]
        }, { variant: { layout: 'sticky-split' } }),
        b.place('blog.posts', { eyebrow: 'Example work', heading: 'Jobs like yours', lead: '', collection: JOBS, count: 3, columns: '3', showDate: false, showAuthor: false, showCategories: false, showExcerpt: true, showReadMore: true, readMoreLabel: 'Read about the job' }, { variant: { layout: 'grid' } }),
        areasStrip(b, {
          intro: { eyebrow: 'Where we work', heading: 'Local to Harbour Bay', lead: '' },
          areas: PLACES,
          edge: { heading: 'Just outside?', text: 'Tell us your suburb and we will confirm whether we can come.', linkLabel: 'See the service areas', link: pageLink('areas') }
        }),
        b.place('content.steps', {
          eyebrow: 'How a job runs',
          heading: 'From first call to finished work',
          lead: '',
          steps: [
            { icon: 'phone', title: 'Tell us the problem', description: 'Call or send the form with what you can see, hear or smell, and where.' },
            { icon: 'clipboard-list', title: 'We look and quote', description: 'We see the job, explain the options and quote the work before we start.' },
            { icon: 'wrench', title: 'We do the work', description: 'We keep the work tidy and tell you what we find as we go.' },
            { icon: 'circle-check', title: 'We check and tidy up', description: 'We test what we have fitted, clean up and show you before we leave.' }
          ]
        }, { variant: { tone: 'inverse' } }),
        b.place(
          'faq.list',
          {
            eyebrow: 'Questions',
            heading: 'Before you get in touch',
            lead: '',
            items: [
              { question: 'How do you price a job?', answer: 'We quote repairs and fitting after we have seen the job, and explain what is included before any work starts. A maintenance check is priced when you book it.' },
              { question: 'Which areas do you cover?', answer: `${AREAS}. Ask us if you are close to those.` },
              { question: 'What should I tell you?', answer: 'What is wrong, where in the house, when it started and whether the water is still running. Photos help, and you can describe them in the form.' },
              { question: 'Do you repair as well as install?', answer: 'Yes. We fix what is there where it makes sense, and we say so when replacing it is the better choice.' },
              { question: 'Do I need to be home?', answer: 'Someone needs to let us in and agree the work. Tell us if access is awkward.' },
              { question: 'Can you work around my day?', answer: 'Tell us the days and times that suit you in the form. We will confirm a time with you once we have talked.' }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place('cta.banner', {
          eyebrow: 'Get a quote',
          heading: 'Tell us what needs fixing',
          lead: 'Send the job and where it is. We will look at it and quote it.',
          primaryLabel: 'Request a quote',
          primaryLink: pageLink('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: TEL
        })
      ]),

      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'The plumbing jobs {siteName} takes on, from blocked drains to bathroom pipework.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'What we do',
          heading: 'Plumbing services',
          lead: 'Repairs, replacements and new pipework for homes in Harbour Bay and around. Open a service to see what it covers.'
        }),
        b.place('blog.posts', { eyebrow: '', heading: 'All services', lead: '', collection: SERVICES, count: 12, showDate: false, showAuthor: false, showCategories: true, showExcerpt: true, showReadMore: true, readMoreLabel: 'See what is covered' }, { variant: { layout: 'text' } }),
        b.place(
          'content.steps',
          {
            eyebrow: 'How a job runs',
            heading: 'From first call to finished work',
            lead: '',
            steps: [
              { icon: 'phone', title: 'Tell us the problem', description: 'Call or send the form with what you can see and where.' },
              { icon: 'clipboard-list', title: 'We look and quote', description: 'We see the job and quote the work before we start.' },
              { icon: 'wrench', title: 'We do the work', description: 'Tidy work, and we tell you what we find.' },
              { icon: 'circle-check', title: 'We check and tidy up', description: 'We test it and clean up before we leave.' }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place('cta.banner', { eyebrow: 'Not sure which one?', heading: 'Describe the job and we will help', lead: 'Tell us what is happening and we will say what it needs.', primaryLabel: 'Request a quote', primaryLink: pageLink('contact'), secondaryLabel: `Call ${PHONE}`, secondaryLink: TEL })
      ]),

      kitPage({ key: 'areas', title: 'Service areas', route: '/service-areas/', description: 'The areas {siteName} works in: Harbour Bay, Millbrook, Eastside and North Quay.' }, (b) =>
        areasPage(b, {
          intro: { eyebrow: 'Service areas', heading: 'Where we work', lead: 'Four areas around the harbour. Just outside them? Call and we will check.' },
          facts: [
            { id: 'fact-1', icon: 'phone', label: 'Phone', value: PHONE, link: TEL },
            { id: 'fact-2', icon: 'clock', label: 'Hours', value: HOURS, link: { type: 'none', target: '' } }
          ],
          action: { label: 'Request a quote', link: pageLink('contact') },
          areas: PLACES,
          edge: {
            heading: 'Between areas?',
            text: 'Call or put your suburb in the form and we will confirm whether we can come. A short way past the four above is usually fine.'
          },
          work: { eyebrow: 'Example work', heading: 'Jobs around the harbour', collection: JOBS, readMoreLabel: 'Read about the job' }
        })
      ),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'How {siteName} works: plain quotes, tidy work and a local team.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About us', heading: 'A local plumbing business', lead: 'We fix and fit plumbing for homes around Harbour Bay, and we keep it plain.' }),
        b.place(
          'content.media',
          {
            eyebrow: 'How we work',
            heading: 'You deal with the people who do the work',
            body: [
              'We are a small plumbing business working from Harbour Bay. When you call, you talk to us, and we are the ones who turn up.',
              'We tell you what is wrong, what the options are and what each costs before we start. If we find something else on the way, we stop and tell you first.'
            ],
            points: [{ text: 'We look at the job before we quote it.' }, { text: 'We explain the work in plain words.' }, { text: 'We tidy up when we are done.' }],
            image: sampleImage('harbour-team'),
            actionLabel: '',
            linkLabel: ''
          },
          { variant: { layout: 'media-end' } }
        ),
        b.place('content.steps', { eyebrow: 'Our approach', heading: 'How a job runs', lead: '', steps: [
          { icon: 'phone', title: 'Tell us the problem', description: 'Call or use the form.' },
          { icon: 'clipboard-list', title: 'We look and quote', description: 'We see the job first.' },
          { icon: 'wrench', title: 'We do the work', description: 'Tidy, and explained as we go.' },
          { icon: 'circle-check', title: 'We check it', description: 'We test it and clean up.' }
        ] }, { variant: { tone: 'muted', layout: 'split' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Have a job in mind?', lead: 'Tell us what needs doing and where.', primaryLabel: 'Request a quote', primaryLink: pageLink('contact') })
      ]),

      kitPage({ key: 'contact', title: 'Request a quote', route: '/request-a-quote/', description: 'Tell {siteName} what needs doing and where, and ask for a quote.' }, (b) =>
        requestPage(b, {
          intro: {
            eyebrow: 'Request a quote',
            heading: 'Tell us about the job',
            lead: 'Describe what is wrong or what you want fitted, and where it is. We quote repairs and fitting after we have seen the job; a maintenance check is priced when you book it.'
          },
          call: {
            heading: 'Rather call?',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE, link: TEL },
              { icon: 'clock', label: 'Hours', value: HOURS, link: { type: 'none', target: '' } },
              { icon: 'map-pin', label: 'Service area', value: AREAS, link: { type: 'none', target: '' } },
              { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } }
            ]
          },
          form: {
            eyebrow: '',
            heading: 'Job details',
            lead: 'A rough description is fine. We ask if we need more. Questions marked * need an answer.',
            endpoint: '',
            accessKey: '',
            submitLabel: 'Send request',
            fields: [
              { label: 'Name', name: 'name', type: 'text', required: true },
              { label: 'Phone', name: 'phone', type: 'tel', required: true },
              { label: 'Email (optional)', name: 'email', type: 'email', required: false },
              { label: 'Best way to reach you', name: 'contact', type: 'choice', required: false, options: ['Phone', 'Email'], hint: 'We call your phone number unless you choose email and give an address.' },
              { label: 'Area', name: 'area', type: 'select', required: true, options: ['Harbour Bay', 'Millbrook', 'Eastside', 'North Quay', 'Somewhere else'], hint: 'Somewhere else? Name the town in your notes.' },
              { label: 'Type of job', name: 'job', type: 'select', required: true, options: ['Blocked drain or toilet', 'Leaking tap or pipe', 'Hot water system', 'Bathroom plumbing', 'Kitchen or laundry', 'Maintenance check', 'Something else'] },
              { label: 'What needs doing?', name: 'message', type: 'textarea', required: true, hint: 'Say what is wrong, where in the house and when it started.' }
            ]
          },
          next: {
            heading: 'What happens next',
            steps: [
              { icon: 'inbox', title: 'We read your request', description: 'We look at the job, the area and the best way to reach you.' },
              { icon: 'phone-call', title: 'We get in touch', description: 'We ask anything we need to know and arrange a time to see the job.' },
              { icon: 'clipboard-list', title: 'You get a written quote', description: 'We quote after we have seen the job, before any work starts.' }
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
        entryLayout: 'service',
        entries: [
          {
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
            title: 'Maintenance checks',
            terms: { categories: ['maintenance'] },
            publishedAt: '2026-01-12',
            draft: false,
            values: { ...SHEET, card: CHECK_CARD, steps: CHECK_STEPS, ...scope(['Taps, washers and valves', 'Pipework and joints we can see', 'Drains and traps', 'A plain list of what needs attention now and what can wait'], ['Repairs the check turns up: we price them and you decide']) },
            excerpt: 'A look over taps, valves, pipework and drains before something fails.',
            body: [
              'A walk through the house to look at what is likely to cause trouble: old valves, tired washers, the fittings under sinks and behind panels you can open.',
              '## What helps us',
              'Tell us about any problems you have already noticed.'
            ].join('\n\n')
          }
        ]
      },
      {
        key: 'jobs',
        settings: {
          name: 'Example jobs',
          singularName: 'Job',
          route: '/jobs/',
          kind: 'editorial',
          fields: workFields(JOB_WORDS),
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
          { label: 'Service areas', link: pageLink('areas') },
          { label: 'About', link: pageLink('about') }
        ],
        ctaLabel: 'Request a quote',
        ctaLink: pageLink('contact'),
        ctaStyle: 'home-secondary',
        notice: `${AREA_SHORT} · ${HOURS}`,
        noticeLabel: `Call ${PHONE}`,
        noticeLink: TEL
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Plumbing repairs and installations in Harbour Bay.',
        linksHeading: 'Explore',
        links: [
          { label: 'Services', link: pageLink('services'), column: '1' },
          { label: 'Service areas', link: pageLink('areas'), column: '1' },
          { label: 'Example jobs', link: collectionLink('jobs'), column: '1' },
          { label: 'About', link: pageLink('about'), column: '1' },
          { label: 'Request a quote', link: pageLink('contact'), column: '1' }
        ],
        contactHeading: 'Contact',
        contact: [
          { label: PHONE, link: TEL },
          { label: EMAIL, link: { type: 'email', target: EMAIL } },
          { label: HOURS, link: { type: 'none', target: '' } }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
