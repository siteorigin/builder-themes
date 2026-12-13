/**
 * Circuit & Co: a site kit for a local electrician working in homes and small businesses. A fictional business in a
 * fictional place (Fernhill, and the areas Ashgrove, Riverside and Marlow), so every name, number and hour is sample
 * data the owner replaces.
 *
 * Pages: Home, Residential, Commercial, Lighting, Projects (a list of the four project entries), Service areas and Contact. The
 * collection `projects` holds three home jobs and one business job on the `project` layout. There is no qualifications
 * section: the owner adds their own licence details only if they have them, and nothing here claims any.
 */
import type { KitCollection, SiteKit } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { lightingTabs } from '../sections';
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
  { base: true, name: 'Fernhill', aliases: 'Town centre, Market square', note: 'The town centre, the market square and the streets around it.' },
  { name: 'Ashgrove', aliases: 'The villas', note: 'The older villas and the tree-lined roads to the north.' },
  { name: 'Riverside', aliases: 'Riverside flats, Riverside workshops', note: 'The flats and workshops along the river.' },
  { name: 'Marlow', aliases: 'Business park, Marlow Business Park', note: 'The newer estates and the small business park.' }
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
    description: 'An electrician’s website for homes and shops. Follow cables into the wall, switch between lighting projects and find a local job on the area diagram. Includes a site visit sheet and a quote form.',
    variation: 'workshop',
    siteTypes: ['business'],
    tags: ['electrician', 'electrical contractor', 'rewiring', 'lighting', 'consumer unit', 'residential', 'commercial', 'trades', 'quote form'],
    sampleSiteName: 'Circuit & Co',
    siteDescription: '{siteName}: electrical work for homes and businesses in Fernhill, Ashgrove, Riverside and Marlow.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Electrical work for homes and businesses in Fernhill, Ashgrove, Riverside and Marlow.' }, (b) => [
        // The job at arm's length: the cables come down the page to the socket being fitted.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Electricians for Fernhill homes and shops',
          lead: 'Fault finding, new sockets and lighting for homes and businesses in and around Fernhill.',
          primaryLabel: 'Request a quote',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('circuit-hands'),
          services: [
            { label: 'Fault finding', note: 'Trips, flickers, dead sockets', link: pageLink('contact') },
            { label: 'Consumer units', note: 'Replaced, tested, labelled', link: entryLink('en_ceunit') },
            { label: 'Lighting', note: 'Kitchens, paths and offices', link: pageLink('lighting') },
            { label: 'Shops and offices', note: 'Power, data and lighting', link: pageLink('commercial') }
          ]
        }, { variant: { layout: 'wall' }, overrides: { container: { base: { 'var:bandHeight': 40, 'var:cableScale': 215 } } } }),
        b.place('blog.posts', { eyebrow: '', heading: 'Switched on lately', lead: '', collection: PROJECTS, count: 3, showDate: false, showAuthor: false, showCategories: true, showExcerpt: true, showReadMore: true, readMoreLabel: 'Read about the project' }),
        // The chart inside the lid: each kind of circuit, what it feeds and when to ask about it.
        b.place('data.table', {
          eyebrow: '',
          heading: 'What each switch is for',
          lead: 'The chart inside a board tells you what each circuit feeds. This one shows the jobs you can call us about.',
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
        // The kitchen wall with the plaster off one end: the cables come down the page and go on behind it.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Residential electrical services',
          lead: 'Work around the house, from a single socket to a new consumer unit.',
          image: sampleImage('circuit-wall'),
          services: [
            { label: 'Rewires and consumer units', note: 'Replace an old fuse board, or rewire a room or a whole house.', link: entryLink('en_ceunit') },
            { label: 'Sockets and extra circuits', note: 'More sockets for a kitchen, an office corner or a workshop.', link: entryLink('en_cekitchen') },
            { label: 'Lighting', note: 'Downlights, pendants and under-cabinet lighting.', link: pageLink('lighting') },
            { label: 'Garden lighting', note: 'Path, wall and patio lights, wired for outdoor use.', link: entryLink('en_cegarden') },
            { label: 'Faults', note: 'Tripping circuits, dead sockets and lights that flicker.', link: pageLink('contact') }
          ]
        }, { variant: { layout: 'wall' } }),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'What happens at home',
          lead: '',
          steps: [
            { icon: 'phone', title: 'Tell us the job', description: 'Describe what has stopped working or what you want to add.' },
            { icon: 'clipboard-list', title: 'We look and quote', description: 'We visit the house and list the circuits, fittings and testing in the quote.' },
            { icon: 'zap', title: 'We agree a time', description: 'We tell you which rooms will be affected and when we need the power off.' },
            { icon: 'circle-check', title: 'We test the work', description: 'We check the installation and show you what each new switch does.' }
          ]
        }, { variant: { tone: 'muted', layout: 'split' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Planning work at home?', lead: 'Tell us what you want done and where.', primaryLabel: 'Request a quote', primaryLink: pageLink('contact'), secondaryLabel: `Call ${PHONE}`, secondaryLink: TEL })
      ]),

      kitPage({ key: 'commercial', title: 'Commercial services', route: '/commercial/', description: 'Electrical work for shops and offices: fit-out wiring, lighting upgrades and distribution boards.' }, (b) => [
        // An office ceiling with a panel alight for each thing the firm does in one.
        b.place('intro.page', { eyebrow: '', heading: 'Commercial electrical services', lead: 'Work for shops, offices and small premises, planned around how you use them.', choices: [
            { label: 'Office and shop wiring', note: 'Sockets, data points and cable tray', link: entryLink('en_ceoffice') },
            { label: 'Lighting upgrades', note: 'LED panels, downlights and the wiring behind', link: pageLink('lighting') },
            { label: 'Distribution boards', note: 'Replaced or added to, and labelled', link: pageLink('contact') }
          ] }, { variant: { layout: 'panels' } }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'Planning around trading hours',
          body: ['Tell us when the premises are quiet and who can let us in. We visit first and agree a plan with the person running the site.'],
          points: [
            { text: 'A written quote for the work in each room' },
            { text: 'An agreed time for any interruption to power' },
            { text: 'A walk round together after testing' }
          ],
          image: sampleImage('circuit-hero'),
          actionLabel: 'See the Fernhill office',
          actionLink: entryLink('en_ceoffice')
        }, { variant: { tone: 'muted', layout: 'media-end' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Planning work for your business?', lead: 'Tell us about the premises and what you need.', primaryLabel: 'Request a quote', primaryLink: pageLink('contact'), secondaryLabel: `Call ${PHONE}`, secondaryLink: TEL })
      ]),

      kitPage({ key: 'lighting', title: 'Lighting', route: '/lighting/', description: 'Lighting for kitchens, offices and gardens. See local examples and plan a walk round with {siteName}.' }, (b) => [
        lightingTabs(b, [entryLink('en_cekitchen'), entryLink('en_ceoffice'), entryLink('en_cegarden')]),
        b.place('layout.job-sheet', {
          eyebrow: 'Site visit', heading: 'Walk the space with us', reference: 'Lighting plan',
          lead: 'We start with what you do in each space. Bring a sketch if you have one.',
          note: 'We agree the fittings with you and list the work in a written quote.'
        }, {
          variant: { binding: 'tear' },
          slots: {
            work: [b.place('content.checklist', {
              eyebrow: '', heading: 'Three things to mark on the plan', headingLevel: 'h3', lead: '',
              items: [
                { title: 'Where you need light', detail: 'Mark desks, worktops, paths and steps.' },
                { title: 'What gets in the way', detail: 'Show us any shadows or reflections you notice.' },
                { title: 'Where you come and go', detail: 'Tell us where you want to turn each set of lights on and off.' }
              ]
            }, { variant: { layout: 'stack' }, overrides: { heading: { base: { textStyle: tok('text.h3') } } } })],
            details: [b.place('block.facts', {
              heading: 'Arrange a visit', items: [
                { label: 'Call', value: PHONE, link: TEL },
                { label: 'Office hours', value: HOURS },
                { label: 'Where we work', value: AREAS, link: pageLink('areas') }
              ]
            })]
          }
        }),
        b.place('cta.banner', {
          eyebrow: 'Lighting quote', heading: 'What would you like to light?',
          lead: 'Tell us about the space and when we can come and look.', primaryLabel: 'Request a quote', primaryLink: pageLink('contact'),
          secondaryLabel: 'Browse projects', secondaryLink: pageLink('projects')
        }, { variant: { tone: 'accent', spacing: 'compact' } })
      ]),

      kitPage({ key: 'projects', title: 'Projects', route: '/projects/', description: 'Finished electrical projects from {siteName}: homes and a business.' }, (b) => [
        b.place('blog.posts', { eyebrow: '', heading: 'Example projects', lead: 'Illustrative jobs of the kind we take on: what was asked and what we did.', collection: PROJECTS, count: 12, columns: '3', imageShape: '3/2', showDate: false, showAuthor: false, showCategories: false, showExcerpt: true, showReadMore: false, readMoreLabel: 'See the project', headingLevel: 'h1' }, { variant: { tone: 'brand', layout: 'switches' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Have a job like these?', lead: 'Tell us what you need and where.', primaryLabel: 'Request a quote', primaryLink: pageLink('contact') })
      ]),

      kitPage({ key: 'areas', title: 'Service areas', route: '/service-areas/', description: 'The areas {siteName} works in: Fernhill, Ashgrove, Riverside and Marlow.' }, (b) =>
        [
        // The places as the trade would draw them: a supply in the middle and a line out to each, in its own direction.
        b.place('contact.areas', {
          headingLevel: 'h1',
          eyebrow: 'Service areas',
          heading: 'Where we work',
          showLookup: true,
          lookupLabel: 'Town or local name',
          lead: 'Four areas wired to one base in Fernhill. Pick a place to see an example job.',
          facts: [
            { id: 'fact-1', icon: 'phone', label: 'Phone', value: PHONE, link: TEL },
            { id: 'fact-2', icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK }
          ],
          actionLabel: 'Request a quote',
          actionLink: pageLink('contact'),
          areas: [
            { ...PLACES[0], id: 'area-1', direction: 'auto', note: 'The town centre and the market square. Here: LED panels for an office.', link: entryLink('en_ceoffice') },
            { ...PLACES[1], id: 'area-2', base: false, direction: 'north', note: 'The older villas and tree-lined roads. Here: an old fuse board replaced.', link: entryLink('en_ceunit') },
            { ...PLACES[2], id: 'area-3', base: false, direction: 'south-west', note: 'The flats and workshops. Here: sockets and lighting for a kitchen.', link: entryLink('en_cekitchen') },
            { ...PLACES[3], id: 'area-4', base: false, direction: 'east', note: 'The newer estates and the business park. Here: lights along a garden path.', link: entryLink('en_cegarden') }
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
            eyebrow: '',
            heading: 'Choose a switch for your job',
            lead: 'Tell us what needs doing or what stopped working. We’ll arrange a visit and put the price for the circuits, fittings and testing in writing.'
          },
          call: {
            heading: 'Rather call?',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE, link: TEL },
              { icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK },
              { icon: 'map-pin', label: 'Service area', value: AREAS, link: pageLink('areas') },
              { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } }
            ]
          },
          object: { frame: 'board', details: 'default' },
          form: {
            submitLabel: 'Send request',
            fields: [
              { label: 'Type of job', name: 'job', type: 'choice', required: true, options: ['Consumer unit or rewire', 'Lighting', 'Sockets or extra circuits', 'Garden lighting', 'Fault finding or repair', 'Office or shop wiring', 'Distribution board', 'Something else'] },
              { label: 'What needs doing?', name: 'message', type: 'textarea', required: true, hint: 'Say what you want done, or what has stopped working and when.' },
              { label: 'Where is the job?', name: 'sector', type: 'choice', required: true, options: ['A home', 'A business'] },
              { label: 'Area', name: 'area', type: 'select', required: true, options: ['Fernhill', 'Ashgrove', 'Riverside', 'Marlow', 'Somewhere else'], hint: 'Somewhere else? Name the town in your notes.' },
              { label: 'Name', name: 'name', type: 'text', required: true },
              { label: 'Phone', name: 'phone', type: 'tel', required: true },
              { label: 'Email (optional)', name: 'email', type: 'email', required: false }
            ]
          }
        }),
        b.place(
          'faq.list',
          {
            eyebrow: 'Questions',
            heading: 'About booking an electrician',
            lead: '',
            items: [
              { question: 'How do you price a job?', answer: 'We quote each job after we have seen it, and list the circuits, fittings and testing it includes.' },
              { question: 'Do you work in homes and businesses?', answer: 'Yes. Homes and small businesses each have a page that says what we take on.' },
              { question: 'What should I tell you about a fault?', answer: 'Just tell us what stopped working, where and when. Leave the checks to the electrician.' },
              { question: 'Can you work around opening hours?', answer: 'Tell us when the premises are quiet in the form. We will plan around that where we can.' },
              { question: 'Which areas do you cover?', answer: `${AREAS}. Call us if you’re just outside.` }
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
        entryLayout: 'project-lit',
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
          { label: 'Lighting', link: pageLink('lighting') },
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
        linksHeading: 'Our work',
        links2Heading: 'Plan a job',
        links: [
          { label: 'Residential', link: pageLink('residential'), column: '1' },
          { label: 'Commercial', link: pageLink('commercial'), column: '1' },
          { label: 'Lighting', link: pageLink('lighting'), column: '1' },
          { label: 'Projects', link: pageLink('projects'), column: '2' },
          { label: 'Service areas', link: pageLink('areas'), column: '2' },
          { label: 'Contact', link: pageLink('contact'), column: '2' }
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
