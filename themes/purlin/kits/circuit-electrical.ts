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
const NO_LINK = { type: 'none', target: '' } as const;

/** The areas the business works in, the base first: the Service areas page and the home page both read them. */
const PLACES = [
  { base: true, name: 'Fernhill', note: 'The town centre, the market square and the streets around it.' },
  { name: 'Ashgrove', note: 'The older villas and the tree-lined roads to the north.' },
  { name: 'Riverside', note: 'The flats and workshops along the river.' },
  { name: 'Marlow', note: 'The newer estates and the small business park.' }
];

/** A row of the circuit chart on the home page: the circuit, what we do with it, when to ask. */
const circuit = (id: string, name: string, work: string, when: string) => ({
  id,
  cells: { col_circuit: [{ text: name }], col_work: [{ text: work }], col_when: [{ text: when }] }
});
const CIRCUIT_CHART = {
  columns: [
    { id: 'col_circuit', label: 'Circuit' },
    { id: 'col_work', label: 'What we do' },
    { id: 'col_when', label: 'Ask us when' }
  ],
  rows: [
    circuit('row_board', 'The board itself', 'Replace a fuse board, or rewire a room or a whole house.', 'It still has fuse wire, or it has run out of ways.'),
    circuit('row_lights', 'Lights', 'Downlights, pendants and outdoor lighting, fitted and wired.', 'They flicker, or they are in the wrong place.'),
    circuit('row_sockets', 'Sockets', 'New sockets, on circuits that can carry the load.', 'You are living off extension leads.'),
    circuit('row_faults', 'Faults', 'Trace the cause and repair it.', 'Something trips, or a socket is dead.'),
    circuit('row_shop', 'Shops and offices', 'Sockets, data points and lighting laid out around how the space is used.', 'You are fitting out or moving in.'),
    circuit('row_test', 'Testing', 'Check an installation and report what needs attention.', 'You do not know how old the wiring is.')
  ]
};

export const CIRCUIT_ELECTRICAL_KIT: SiteKit = siteKit(
  {
    id: 'circuit-electrical',
    name: 'Circuit & Co',
    description: 'An electrician’s website for homes and businesses: it leads with a list of common jobs, then example projects, a services page each for homes and businesses, service areas and a quote request form.',
    variation: 'workshop',
    siteTypes: ['business'],
    tags: ['electrician', 'electrical contractor', 'rewiring', 'lighting', 'consumer unit', 'residential', 'commercial', 'trades', 'quote form'],
    siteDescription: '{siteName}: electrical work for homes and businesses in Fernhill, Ashgrove, Riverside and Marlow.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Electrical work for homes and businesses in Fernhill, Ashgrove, Riverside and Marlow.' }, (b) => [
        // The open fuse board is the way in: one switch for each common job, and the main switch asks for the quote.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Electricians for Fernhill homes and shops',
          lead: 'Something has stopped working, or you want something wired in. Find it on the board.',
          primaryLabel: 'Request a quote',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('circuit-hero'),
          services: [
            { label: 'Fault finding', note: 'Trips, flickers, dead sockets', link: pageLink('contact') },
            { label: 'Consumer units', note: 'Replaced, tested, labelled', link: entryLink('en_ceunit') },
            { label: 'Garden lighting', note: 'Paths, walls and patios', link: entryLink('en_cegarden') },
            { label: 'Shops and offices', note: 'Power, data and lighting', link: pageLink('commercial') }
          ]
        }, { variant: { layout: 'breakers' }, overrides: { media: { base: { objectPosition: '50% 38%' } } } }),
        b.place('blog.posts', { eyebrow: '', heading: 'Switched on lately', lead: '', collection: PROJECTS, count: 3, showDate: false, showAuthor: false, showCategories: true, showExcerpt: true, showReadMore: true, readMoreLabel: 'Read about the project' }),
        // The chart inside the lid: each kind of circuit, what it feeds and when to ask about it.
        b.place('data.table', {
          eyebrow: '',
          heading: 'What each switch is for',
          lead: 'Every board we leave has a chart inside the lid. This is ours.',
          caption: 'The electrical jobs we take on',
          table: CIRCUIT_CHART,
          rowHeaders: true
        }, { variant: { tone: 'inverse' } }),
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
        // The places as the trade would draw them: a supply in the middle and a line out to each, in its own direction.
        b.place('contact.areas', {
          headingLevel: 'h1',
          eyebrow: 'Service areas',
          heading: 'Where we work',
          lead: 'Four areas wired to one base in Fernhill. Pick a place to see an example job.',
          facts: [
            { id: 'fact-1', icon: 'phone', label: 'Phone', value: PHONE, link: TEL },
            { id: 'fact-2', icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK }
          ],
          actionLabel: 'Request a quote',
          actionLink: pageLink('contact'),
          areas: [
            { id: 'area-1', base: true, direction: 'auto', name: 'Fernhill', note: 'The town centre and the market square. Here: LED panels for an office.', link: entryLink('en_ceoffice') },
            { id: 'area-2', base: false, direction: 'north', name: 'Ashgrove', note: 'The older villas and tree-lined roads. Here: an old fuse board replaced.', link: entryLink('en_ceunit') },
            { id: 'area-3', base: false, direction: 'south-west', name: 'Riverside', note: 'The flats and workshops. Here: sockets and lighting for a kitchen.', link: entryLink('en_cekitchen') },
            { id: 'area-4', base: false, direction: 'east', name: 'Marlow', note: 'The newer estates and the business park. Here: lights along a garden path.', link: entryLink('en_cegarden') }
          ],
          edgeHeading: '',
          edgeText: '',
          edgeLinkLabel: '',
          edgeLink: NO_LINK
        }, { variant: { tone: 'brand', layout: 'map' } }),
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
        arrangement: 'bar',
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
