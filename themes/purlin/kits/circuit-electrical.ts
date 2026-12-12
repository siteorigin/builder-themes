/**
 * Circuit & Co: a site kit for a local electrician working in homes and small businesses. A fictional business in a
 * fictional place (Fernhill, and the areas Ashgrove, Riverside and Marlow), so every name, number and hour is sample
 * data the owner replaces.
 *
 * Pages: Home, Residential, Commercial, Projects (a list of the four project entries), Service areas and Contact. The
 * collection `projects` holds three home jobs and one business job on the `project` layout. There is no qualifications
 * section: the owner adds their own licence details only if they have them, and nothing here claims any.
 */
import type { KitCollection, SiteKit } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { areasStrip } from './areas-page';
import { PROJECT_WORDS, workFields, jobFacts } from './work';
import { requestPage } from './request-page';
import { signs } from './routes';

/** An entry as a kit writes it: with the fixed ID (`entryId`) other content links to, which the entry type omits. */
type KitEntry = KitCollection['entries'][number];
/** A link to one of this kit's own entries, by the entry's ID. */
const entryLink = (id: string) => ({ type: 'entry', target: id }) as const;

const PROJECTS = '@collection:projects';

const PHONE = '(555) 010-0188';
const TEL = { type: 'tel', target: '+15550100188' } as const;
const EMAIL = 'hello@circuitandco.example';
const AREAS = 'Fernhill, Ashgrove, Riverside and Marlow';
const HOURS = 'Mon to Fri, 8:00 to 16:30';
const AREA_SHORT = 'Fernhill and nearby';
const NO_LINK = { type: 'none', target: '' } as const;

/** The areas the business works in, the base first: the Service areas page and the home page both read them. */
const PLACES = [
  { base: true, name: 'Fernhill', note: 'The town centre, the market square and the streets around it.' },
  { name: 'Ashgrove', note: 'The older villas and the tree-lined roads to the north.' },
  { name: 'Riverside', note: 'The flats and workshops along the river.' },
  { name: 'Marlow', note: 'The newer estates and the small business park.' }
];

export const CIRCUIT_ELECTRICAL_KIT: SiteKit = siteKit(
  {
    id: 'circuit-electrical',
    name: 'Circuit & Co',
    description: 'An electrician’s website for homes and businesses: it leads with a residential or commercial route choice, then a services page for each, example projects, service areas and a quote request form.',
    variation: 'workshop',
    siteTypes: ['business'],
    tags: ['electrician', 'electrical contractor', 'rewiring', 'lighting', 'consumer unit', 'residential', 'commercial', 'trades', 'quote form'],
    siteDescription: '{siteName}: electrical work for homes and businesses in Fernhill, Ashgrove, Riverside and Marlow.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Electrical work for homes and businesses in Fernhill, Ashgrove, Riverside and Marlow.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Electrical work · Fernhill',
          heading: 'Electricians for Fernhill homes and businesses',
          lead: 'Fault finding, lighting, sockets and full rewires in Fernhill, Ashgrove, Riverside and Marlow.',
          primaryLabel: 'Request a quote',
          primaryLink: pageLink('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: TEL,
          image: sampleImage('circuit-hero'),
          services: [
            { label: 'Fault finding', note: 'Tripping circuits, dead sockets', link: pageLink('contact') },
            { label: 'Consumer units', note: 'Replaced, tested, labelled', link: entryLink('en_ceunit') },
            { label: 'Garden lighting', note: 'Paths, walls and patios', link: entryLink('en_cegarden') },
            { label: 'Shops and offices', note: 'Fit-out wiring and data', link: pageLink('commercial') }
          ]
        }, { variant: { layout: 'selector' }, overrides: { container: { base: { 'var:copyShare': 6 } } } }),
        b.place('blog.posts', { eyebrow: 'Example work', heading: 'Projects like yours', lead: '', collection: PROJECTS, count: 3, showDate: false, showAuthor: false, showCategories: true, showExcerpt: true, showReadMore: true, readMoreLabel: 'Read about the project' }),
        b.place(
          'features.grid',
          {
            eyebrow: 'What we do',
            heading: 'Common electrical jobs',
            lead: '',
            items: [
              { icon: 'zap', title: 'Consumer units and rewires', description: 'Replace the fuse board, or rewire a room or a whole house.', linkLabel: '', link: NO_LINK },
              { icon: 'lightbulb', title: 'Lighting', description: 'Downlights, pendants and outdoor lighting, fitted and wired.', linkLabel: '', link: NO_LINK },
              { icon: 'plug', title: 'Sockets and extra circuits', description: 'More sockets where you need them, on circuits that can carry the load.', linkLabel: '', link: NO_LINK },
              { icon: 'search', title: 'Fault finding and repairs', description: 'Tripping circuits, dead sockets and lights that flicker.', linkLabel: '', link: NO_LINK },
              { icon: 'building', title: 'Office and shop wiring', description: 'Sockets, data points and lighting laid out around how the space is used.', linkLabel: '', link: NO_LINK },
              { icon: 'clipboard-check', title: 'Inspection and testing', description: 'Check an installation and report what needs attention.', linkLabel: '', link: NO_LINK }
            ]
          },
          { variant: { tone: 'inverse' } }
        ),
        areasStrip(b, {
          intro: { eyebrow: 'Where we work', heading: 'Four areas around Fernhill', lead: 'Homes and businesses in each of them.' },
          areas: PLACES,
          edge: { heading: 'Just outside?', text: 'Tell us your suburb and we will confirm whether we can come.', linkLabel: 'See the service areas', link: pageLink('areas') }
        }),
        b.place('cta.banner', {
          eyebrow: 'Get a quote',
          heading: 'Tell us what needs wiring',
          lead: 'Send the job and where it is. We will look at it and quote it.',
          primaryLabel: 'Request a quote',
          primaryLink: pageLink('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: TEL
        })
      ]),

      kitPage({ key: 'residential', title: 'Residential services', route: '/residential/', description: 'Electrical work for homes: consumer units, lighting, sockets, garden lighting and fault finding.' }, (b) => [
        b.place('intro.page', { eyebrow: 'For your home', heading: 'Residential electrical services', image: sampleImage('circuit-downlight'), lead: 'Work around the house, from a single socket to a new consumer unit.', choices: [
            { label: 'Consumer units', note: 'Fuse boards and rewires', link: entryLink('en_ceunit') },
            { label: 'Lighting', note: 'Downlights, pendants, outdoors', link: pageLink('contact') },
            { label: 'Sockets', note: 'And the circuits behind them', link: pageLink('contact') },
            { label: 'Faults', note: 'Tripping and dead circuits', link: pageLink('contact') }
          ] }, { variant: { layout: 'board' }, overrides: { image: { base: { objectPosition: '50% 4%' }, tablet: { objectPosition: '50% 10%' }, phone: { objectPosition: '50% 10%' } } } }),
        b.place('features.grid', {
          eyebrow: '',
          heading: 'What we do in homes',
          lead: '',
          items: [
            { icon: 'zap', image: sampleImage('circuit-panel'), title: 'Rewires and consumer units', description: 'Replace an old fuse board, or rewire a room or a whole house, with the cables dressed neatly.', linkLabel: 'Ask about a rewire', link: pageLink('contact') },
            { icon: 'lightbulb', image: sampleImage('circuit-lighting'), title: 'Lighting', description: 'Downlights, pendants and under-cabinet lighting, with switching that makes sense.', linkLabel: 'Ask about lighting', link: pageLink('contact') },
            { icon: 'plug', image: sampleImage('circuit-kitchen'), title: 'Sockets and extra circuits', description: 'More sockets for a kitchen, an office corner or a workshop, on circuits that can carry the load.', linkLabel: 'Ask about sockets', link: pageLink('contact') },
            { icon: 'sun', image: sampleImage('circuit-garden'), title: 'Garden and outdoor lighting', description: 'Path, wall and patio lighting, wired for outdoor use.', linkLabel: 'Ask about garden lighting', link: pageLink('contact') }
          ]
        }, { variant: { layout: 'two-columns' } }),
        b.place('block.callout', {
          icon: 'search',
          eyebrow: '',
          heading: 'Fault finding and repairs',
          text: 'Tripping circuits, dead sockets and lights that flicker: we trace the cause and fix it. Tell us what stopped working and when.',
          actionLabel: 'Report a fault',
          actionLink: pageLink('contact')
        }, { variant: { tone: 'muted' } }),
        b.place('content.steps', {
          eyebrow: 'How a job runs',
          heading: 'What happens at home',
          lead: '',
          steps: [
            { icon: 'phone', title: 'Tell us the job', description: 'Call or use the form.' },
            { icon: 'clipboard-list', title: 'We look and quote', description: 'We see the job first.' },
            { icon: 'zap', title: 'We do the work', description: 'Each circuit isolated, wired and labelled.' },
            { icon: 'circle-check', title: 'We test it', description: 'We test it and show you.' }
          ]
        }, { variant: { tone: 'muted', layout: 'split' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Planning work at home?', lead: 'Tell us what you want done and where.', primaryLabel: 'Request a quote', primaryLink: pageLink('contact'), secondaryLabel: `Call ${PHONE}`, secondaryLink: TEL })
      ]),

      kitPage({ key: 'commercial', title: 'Commercial services', route: '/commercial/', description: 'Electrical work for shops and offices: fit-out wiring, lighting upgrades and distribution boards.' }, (b) => [
        b.place('intro.page', { eyebrow: 'For your business', heading: 'Commercial electrical services', lead: 'Work for shops, offices and small premises, planned around how you use them.', choices: [
            { label: 'Shops and offices', note: 'And other small premises', link: { type: 'none', target: '' } },
            { label: 'Around your hours', note: 'Work when the premises are quiet', link: { type: 'none', target: '' } },
            { label: 'Power off by agreement', note: 'You hear early when it has to be', link: { type: 'none', target: '' } }
          ] }, { variant: { layout: 'board' } }),
        b.place('features.bento', {
          eyebrow: '',
          heading: 'What we do for businesses',
          lead: '',
          featured: { title: 'Office and shop wiring', description: 'Sockets, data points and cable tray laid out around how the space is used.', image: sampleImage('circuit-office'), linkLabel: 'Ask about wiring', link: pageLink('contact') },
          items: [
            { title: 'Lighting upgrades', description: 'Replace old fittings with LED panels and downlights, and the wiring behind them.', image: sampleImage('circuit-ceiling'), linkLabel: 'Ask about lighting', link: pageLink('contact') },
            { title: 'Distribution board upgrades', description: 'Replace or add to the boards that feed your circuits, and label them clearly.', image: sampleImage('circuit-panel'), linkLabel: 'Ask about a board', link: pageLink('contact') }
          ]
        }),
        b.place('content.text', {
          eyebrow: 'Working with businesses',
          heading: 'Planned around your day',
          body: ['Tell us when the premises are quiet, and when you are open. We plan the work to fit, and say so early if something needs the power off.', 'We quote each job after we have seen it.']
        }, { variant: { tone: 'muted' } }),
        b.place('content.steps', {
          eyebrow: 'How a job runs',
          heading: 'What happens for a business',
          lead: '',
          steps: [
            { icon: 'phone', title: 'Tell us the job', description: 'Say what the premises are and what you need.' },
            { icon: 'clipboard-list', title: 'We visit and quote', description: 'We see the site and quote the work.' },
            { icon: 'zap', title: 'We do the work', description: 'We plan it around your opening hours.' },
            { icon: 'circle-check', title: 'We test and hand over', description: 'We test it and show you what changed.' }
          ]
        }, { variant: { layout: 'split' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Planning work for your business?', lead: 'Tell us about the premises and what you need.', primaryLabel: 'Request a quote', primaryLink: pageLink('contact'), secondaryLabel: `Call ${PHONE}`, secondaryLink: TEL })
      ]),

      kitPage({ key: 'projects', title: 'Projects', route: '/projects/', description: 'Finished electrical projects from {siteName}: homes and a business.' }, (b) => [
        b.place('blog.posts', { eyebrow: 'Example work', heading: 'Example projects', lead: 'Illustrative jobs of the kind we take on: what was asked and what we did.', collection: PROJECTS, count: 12, columns: '3', imageShape: '3/2', showDate: false, showAuthor: false, showCategories: true, showExcerpt: true, showReadMore: true, readMoreLabel: 'See the project', headingLevel: 'h1' }, { variant: { layout: 'featured' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Have a job like these?', lead: 'Tell us what you need and where.', primaryLabel: 'Request a quote', primaryLink: pageLink('contact') })
      ]),

      kitPage({ key: 'areas', title: 'Service areas', route: '/service-areas/', description: 'The areas {siteName} works in: Fernhill, Ashgrove, Riverside and Marlow.' }, (b) =>
        [
        b.place('intro.page', {
          eyebrow: 'Service areas',
          heading: 'Where we work',
          lead: 'Four areas around Fernhill, with a job from each.',
          actionLabel: 'Request a quote',
          actionLink: pageLink('contact')
        }, { variant: { tone: 'muted' } }),
        b.place('features.alternating', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { eyebrow: 'Our base', title: 'Fernhill', text: 'The town centre, the market square and the streets around it. Here: LED panels and cable tray for an office.', image: sampleImage('circuit-office'), side: 'end', linkLabel: 'See the job', link: entryLink('en_ceoffice') },
            { eyebrow: '', title: 'Ashgrove', text: 'The older villas and the tree-lined roads to the north. Here: an old fuse board replaced.', image: sampleImage('circuit-panel'), side: 'start', linkLabel: 'See the job', link: entryLink('en_ceunit') },
            { eyebrow: '', title: 'Riverside', text: 'The flats and workshops along the river. Here: sockets and lighting for a kitchen.', image: sampleImage('circuit-kitchen'), side: 'end', linkLabel: 'See the job', link: entryLink('en_cekitchen') },
            { eyebrow: '', title: 'Marlow', text: 'The newer estates and the business park. Here: lights along a garden path.', image: sampleImage('circuit-garden'), side: 'start', linkLabel: 'See the job', link: entryLink('en_cegarden') }
          ]
        }, { variant: { shape: 'wide' }, overrides: { row: { phone: { layout: 'row', align: 'start', justify: 'space-between', gap: tok('space.md') } }, rowImage: { phone: { width: '6rem', minWidth: '6rem', aspectRatio: '1 / 1', order: 1 } }, rowTitle: { base: { textStyle: tok('text.h2'), color: tok('color.accent') } } } }),
        b.place('cta.banner', {
          eyebrow: 'Between areas?',
          heading: 'Give us the suburb',
          lead: 'Call, or put it in the form. A short way past the four above is usually fine.',
          primaryLabel: 'Request a quote',
          primaryLink: pageLink('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: TEL
        })
      ]
      ),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Ask {siteName} for a quote: tell us the job, whether it is a home or a business, and where.' }, (b) =>
        [
        ...requestPage(b, {
          intro: {
            eyebrow: 'Request a quote',
            heading: 'Tell us about the job',
            lead: 'Say what you need, whether it is for a home or a business, and where. We quote each job after we have seen it.'
          },
          call: {
            heading: 'Rather call?',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE, link: TEL },
              { icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK },
              { icon: 'map-pin', label: 'Service area', value: AREAS, link: NO_LINK },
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
              { label: 'Is this for', name: 'sector', type: 'select', required: true, options: ['A home', 'A business'] },
              { label: 'Type of job', name: 'job', type: 'select', required: true, options: ['Consumer unit or rewire', 'Lighting', 'Sockets or extra circuits', 'Garden lighting', 'Fault finding or repair', 'Office or shop wiring', 'Distribution board', 'Something else'] },
              { label: 'Area', name: 'area', type: 'select', required: true, options: ['Fernhill', 'Ashgrove', 'Riverside', 'Marlow', 'Somewhere else'], hint: 'Somewhere else? Name the town in your notes.' },
              { label: 'What needs doing?', name: 'message', type: 'textarea', required: true, hint: 'Say what you want done, or what has stopped working and when.' }
            ]
          },
          next: {
            heading: 'After you send it',
            steps: [
              { icon: 'inbox', title: 'We read your request', description: 'We see whether it is for a home or a business, and what the job is.' },
              { icon: 'phone-call', title: 'We get in touch', description: 'We ask anything we need to know and arrange a time to look at the work.' },
              { icon: 'clipboard-list', title: 'You get a written quote', description: 'We price the circuits, the fittings and the testing after a look at the job.' }
            ]
          }
        }, 'desk'),
        b.place(
          'faq.list',
          {
            eyebrow: 'Questions',
            heading: 'About booking an electrician',
            lead: '',
            items: [
              { question: 'How do you price a job?', answer: 'We quote each job after we have seen it, and list the circuits, fittings and testing it includes.' },
              { question: 'Do you work in homes and businesses?', answer: 'Yes. Homes and small businesses each have a page that says what we take on.' },
              { question: 'What should I tell you about a fault?', answer: 'What stopped working, when it started, and whether a switch in the consumer unit has tripped. Do not open the unit yourself.' },
              { question: 'Can you work around opening hours?', answer: 'Tell us when the premises are quiet in the form. We will plan around that where we can.' },
              { question: 'Which areas do you cover?', answer: `${AREAS}. Ask us if you are close to those.` }
            ]
          },
          { variant: { tone: 'muted' } }
        )
      ])
    ],
    collections: [
      {
        key: 'projects',
        settings: {
          name: 'Projects',
          singularName: 'Project',
          route: '/project/',
          kind: 'editorial',
          fields: workFields({ ...PROJECT_WORDS, lead: 'Say whether it is a home or a business and what needs wiring.', action: 'Request a quote' }),
          // Each project has its own page, linked from the Projects list; the list itself is the Projects page.
          pages: { detail: true, archive: false },
          taxonomies: {
            categories: { label: 'Sector', terms: { residential: { label: 'Residential' }, commercial: { label: 'Commercial' } } }
          }
        },
        entryLayout: 'project',
        entries: [
          {
            entryId: 'en_ceunit',
            title: 'Consumer unit upgrade, Ashgrove',
            terms: { categories: ['residential'] },
            publishedAt: '2026-02-20',
            draft: false,
            excerpt: 'An old fuse board in a utility cupboard replaced with a new consumer unit and tidy cable runs.',
            featuredImage: sampleRef('circuit-panel'),
            values: { facts: jobFacts([['Where', 'Ashgrove'], ['Size', 'One consumer unit and its circuits'], ['Work', 'New consumer unit, circuits rewired into it'], ['Finished with', 'Every circuit tested before we left']]) },
            body: [
              '## The brief',
              'The old fuse board was crowded and hard to read. The owners wanted a modern unit and a cupboard that looked tidy.',
              '## What we did',
              'We replaced the board with a new consumer unit, rewired the circuits into it and dressed the cables in neat rows, then tested every circuit before we left.'
            ].join('\n\n')
          },
          {
            entryId: 'en_cekitchen',
            title: 'Kitchen sockets and lighting, Riverside',
            terms: { categories: ['residential'] },
            publishedAt: '2026-04-09',
            draft: false,
            excerpt: 'Extra sockets above the worktop and new downlights for a kitchen that was being refitted.',
            featuredImage: sampleRef('circuit-kitchen'),
            values: { facts: jobFacts([['Where', 'Riverside'], ['Size', 'One kitchen, during a refit'], ['Work', 'Worktop socket circuits and recessed downlights'], ['Timing', 'Ready before the new units went in']]) },
            body: [
              '## The brief',
              'A kitchen refit needed more sockets than the old room had, and better light over the worktop.',
              '## What we did',
              'We ran new circuits for the worktop sockets, fitted recessed downlights on their own switch and left everything ready for the new units.'
            ].join('\n\n')
          },
          {
            entryId: 'en_cegarden',
            title: 'Garden path lighting, Marlow',
            terms: { categories: ['residential'] },
            publishedAt: '2026-05-27',
            draft: false,
            excerpt: 'Low lights along a garden path, wired from the house on a switched supply.',
            featuredImage: sampleRef('circuit-garden'),
            values: { facts: jobFacts([['Where', 'Marlow'], ['Size', 'One garden path'], ['Work', 'A protected supply and low path lights'], ['Switched', 'From inside the house']]) },
            body: [
              '## The brief',
              'The owners wanted to see the path to the back garden in the evening without a floodlight.',
              '## What we did',
              'We laid a protected supply along the path, fitted low path lights and added a switch inside the house.'
            ].join('\n\n')
          },
          {
            entryId: 'en_ceoffice',
            title: 'Office lighting and cable tray, Fernhill',
            terms: { categories: ['commercial'] },
            publishedAt: '2026-06-18',
            draft: false,
            excerpt: 'New LED panels and a cable tray for a small office whose old lighting was failing.',
            featuredImage: sampleRef('circuit-office'),
            values: { facts: jobFacts([['Where', 'Fernhill'], ['Size', 'A small office'], ['Work', 'Cable tray, LED panels and rewired circuits'], ['Timing', 'Evenings, so the office stayed open']]) },
            body: [
              '## The brief',
              'A small office had tired ceiling lights and cables run in no particular order.',
              '## What we did',
              'We fitted a cable tray, replaced the old fittings with LED panels and rewired the circuits behind them, working in the evenings so the office stayed open.'
            ].join('\n\n')
          }
        ] as unknown as KitEntry[]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        surface: 'sign',
        links: [
          { label: 'Residential', link: pageLink('residential') },
          { label: 'Commercial', link: pageLink('commercial') },
          { label: 'Projects', link: pageLink('projects') },
          { label: 'Service areas', link: pageLink('areas') }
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
        tagline: 'Electrical work for homes and businesses in Fernhill.',
        linksHeading: 'Explore',
        links: [
          { label: 'Residential', link: pageLink('residential'), column: '1' },
          { label: 'Commercial', link: pageLink('commercial'), column: '1' },
          { label: 'Projects', link: pageLink('projects'), column: '1' },
          { label: 'Service areas', link: pageLink('areas'), column: '1' },
          { label: 'Contact', link: pageLink('contact'), column: '1' }
        ],
        contactHeading: 'Contact',
        contact: [
          { label: PHONE, link: TEL },
          { label: EMAIL, link: { type: 'email', target: EMAIL } },
          { label: HOURS, link: NO_LINK }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
