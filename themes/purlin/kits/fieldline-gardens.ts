/**
 * Fieldline Gardens: a Purlin site kit for a local landscaper (fictional, in the fictional town of Meadowvale). Home
 * sends a visitor to design and installation or to maintenance, shows the finished projects and the seasonal notes,
 * explains how a site visit works and names the four areas it covers in words. Projects and seasonal notes are
 * collections: the notes can be deleted and the rest of the site stands without them.
 */
import type { KitCollection, SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { areasPage, areasStrip } from './areas-page';
import { requestPage } from './request-page';
import { signs } from './routes';
import { PROJECT_WORDS, workFields, jobFacts } from './work';

/** An entry as a kit writes it: with the fixed ID (`entryId`) other content links to, which the entry type omits. */
type KitEntry = KitCollection['entries'][number];
/** A link to one of this kit's own entries, by the entry's ID. */
const entryLink = (id: string) => ({ type: 'entry', target: id }) as const;

const PROJECTS = '@collection:projects';
const NOTES = '@collection:seasonal-notes';

const PHONE = '(555) 010-0163';
const PHONE_LINK = { type: 'tel', target: '+15550100163' };
const EMAIL = 'hello@fieldline.example';
const HOURS = 'Mon to Fri, 7:30 to 16:30';
const AREAS = ['Meadowvale', 'Corbin Heath', 'Alder Bank', 'Southfield'];
const NO_LINK = { type: 'none', target: '' };

const choices = (labels: string[]) => labels.map((label, i) => ({ id: `choice-${i + 1}`, label, value: label }));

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
  { base: true, name: 'Meadowvale', note: 'The town and the streets around it.' },
  { name: 'Corbin Heath', note: 'Open ground north of town, with exposed gardens and sandy soil.' },
  { name: 'Alder Bank', note: 'The river side, with damp, heavy ground and older gardens.' },
  { name: 'Southfield', note: 'The newer houses to the south, with smaller plots and young planting.' }
];

export const FIELDLINE_GARDENS_KIT: SiteKit = siteKit(
  {
    id: 'fieldline-gardens',
    name: 'Fieldline Gardens',
    description: 'A landscaper’s or gardener’s website: it opens with the services and an example garden, then a design-or-maintenance choice, garden design and maintenance pages, a portfolio of example projects, a seasonal notes blog, service areas and a site visit request form.',
    variation: 'hedgerow',
    siteTypes: ['business'],
    tags: ['landscaper', 'landscaping', 'garden design', 'gardener', 'lawn care', 'patios', 'garden maintenance', 'portfolio', 'blog'],
    siteDescription: '{siteName} designs, builds and looks after gardens in Meadowvale, Corbin Heath, Alder Bank and Southfield.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: garden design, building and upkeep in Meadowvale, Corbin Heath, Alder Bank and Southfield.', inMenu: false }, (b) => [
        // One garden through the year, left to right from winter: each season opens the work that belongs to it.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Gardens built and kept in Meadowvale',
          lead: 'One garden, all year. Pick the season you are in, or the job you have in mind.',
          primaryLabel: 'Request a site visit',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('fieldline-seasons'),
          services: [
            { label: 'Upkeep', note: 'Winter. Hedges cut back while nothing is nesting in them.', link: pageLink('maintenance') },
            { label: 'Lawns', note: 'Spring. Scarified, fed, and cut high the first time.', link: entryLink('en_fglawn') },
            { label: 'Planting', note: 'Summer. Borders at their best, and the gaps in them plain to see.', link: entryLink('en_fgborder') },
            { label: 'Patios and walls', note: 'Autumn. Built while the ground is still dry and workable.', link: entryLink('en_fgpatio') }
          ]
        }, { variant: { layout: 'columns' } }),
        b.place('blog.posts', { collection: PROJECTS, eyebrow: 'Example work', heading: 'A garden like yours', lead: '', count: 1, columns: '2', imageShape: '3/2', showDate: false, showAuthor: false, showCategories: true, showReadMore: true, readMoreLabel: 'See the garden' }, { variant: { layout: 'featured' } }),
        b.place('content.routes', {
          eyebrow: 'Two ways we work',
          heading: 'Build it, or keep it',
          lead: '',
          routes: [
            {
              tag: 'A new garden', icon: 'trees', title: 'Design and installation',
              summary: 'A plan for the garden, then the paving, walls, lawns and planting built to it.',
              signs: signs('You want the garden changed', 'You would like to see a plan first', 'There is building to do: paths, walls, a patio'),
              start: 'Tell us what you want done; we visit, walk the garden with you and measure up.',
              linkLabel: 'See design and installation', link: pageLink('design-and-installation'), note: ''
            },
            {
              tag: 'Upkeep', icon: 'sprout', title: 'Maintenance',
              summary: 'Mowing, hedges, borders and clear-ups on a rhythm that suits the garden.',
              signs: signs('The garden is how you want it', 'You would rather not keep it up yourself'),
              start: 'Tell us what needs tending; we visit, then quote the upkeep.',
              linkLabel: 'See maintenance', link: pageLink('maintenance'), note: ''
            }
          ]
        }, { variant: { tone: 'inverse', emphasis: 'equal' } }),
        b.place('blog.posts', { collection: NOTES, eyebrow: 'Through the year', heading: 'What the garden needs next', lead: '', count: 1, showAuthor: false, showCategories: false, showReadMore: true, readMoreLabel: 'Read the note' }, { variant: { tone: 'muted', layout: 'text' } }),
        areasStrip(b, {
          intro: { eyebrow: 'Where we work', heading: 'Four areas, one team', lead: '' },
          areas: PLACES,
          edge: { heading: 'Just outside?', text: 'Tell us where the garden is and we will confirm whether we can come.', linkLabel: 'See the service areas', link: pageLink('service-areas') },
          tone: 'default'
        }),
        b.place('cta.banner', {
          eyebrow: 'Next step',
          heading: 'Tell us about your garden',
          lead: 'Send a few details and we will arrange a site visit.',
          primaryLabel: 'Request a site visit',
          primaryLink: pageLink('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: PHONE_LINK
        }, { variant: { tone: 'muted', layout: 'start' } })
      ]),

      kitPage({ key: 'design-and-installation', title: 'Design and installation', route: '/design-and-installation/', description: 'Garden design, paving, walls, lawns and planting built to a plan, in Meadowvale and nearby.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Design and installation', heading: 'A garden planned, then built', image: sampleImage('fieldline-survey'), lead: 'We draw up what the garden will be, then build it ourselves, in a sensible order.' }, { variant: { layout: 'default' }, overrides: { image: { tablet: { objectPosition: '50% 34%' }, phone: { objectPosition: '50% 30%' } } } }),
        FACTS(b, [
          { label: 'How it starts', value: 'A site visit to measure and look at the soil and light' },
          { label: 'The quote', value: 'Priced from the plan, area by area' },
          { label: 'Order of work', value: 'Groundwork, then paving and walls, then planting' }
        ]),
        b.place('features.grid', {
          eyebrow: 'What we build',
          heading: 'Design and installation services',
          lead: 'Each job is quoted after we have seen the garden.',
          items: [
            { icon: 'ruler', title: 'Garden design', description: 'A plan that fits the space, the soil and how you use the garden, with the planting named.', linkLabel: '', link: NO_LINK },
            { icon: 'layers', title: 'Patios and paving', description: 'Stone and paving laid on a firm base, set to fall away from the house.', linkLabel: '', link: NO_LINK },
            { icon: 'grid-3x3', title: 'Walls, steps and edging', description: 'Dry stone and block walls, steps and raised beds that hold their line.', linkLabel: '', link: NO_LINK },
            { icon: 'flower-2', title: 'Planting and borders', description: 'Borders planted for the light they get, with the bed prepared first.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { layout: 'two-columns' } }),
        b.place('content.steps', {
          eyebrow: 'Process',
          heading: 'From plan to finished garden',
          steps: [
            { icon: 'map-pin', title: 'Site visit', description: 'We measure, look at the soil and light, and hear what you want.' },
            { icon: 'ruler', title: 'Plan and quote', description: 'You get the plan and a written quote for the work.' },
            { icon: 'shovel', title: 'Groundwork', description: 'Clearing, levels, drainage and bases go in before anything is laid.' },
            { icon: 'sprout', title: 'Build and plant', description: 'Paving and walls first, then lawn and planting at the right time of year.' }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('media.gallery', {
          eyebrow: 'Recent work',
          heading: 'Built to a plan',
          images: [
            { image: sampleImage('fieldline-patio'), caption: 'Sandstone patio, Meadowvale', action: 'image' },
            { image: sampleImage('fieldline-wall'), caption: 'Dry stone wall, Corbin Heath', action: 'image' },
            { image: sampleImage('fieldline-planting'), caption: 'Mixed border, Southfield', action: 'image' }
          ]
        }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Want a garden built?',
          lead: 'Request a site visit and tell us what you have in mind.',
          primaryLabel: 'Request a site visit',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See finished projects',
          secondaryLink: collectionLink('projects')
        })
      ]),

      kitPage({ key: 'maintenance', title: 'Maintenance', route: '/maintenance/', description: 'Regular lawn, hedge and border care, and seasonal clear-ups, in Meadowvale and nearby.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Maintenance', heading: 'A garden looked after all year', image: sampleImage('fieldline-lawn'), lead: 'We keep gardens in shape, on a rhythm that suits the garden and the season.' }, { variant: { tone: 'inverse', layout: 'media-start' } }),
        b.place('content.steps', {
          eyebrow: 'The garden year',
          heading: 'What we do in each season',
          lead: 'A guide to the year. Your garden sets the detail.',
          steps: [
            { icon: 'sprout', title: 'Spring', description: 'Beds weeded and mulched, edges cut, the first mow.' },
            { icon: 'sun', title: 'Summer', description: 'Regular mowing, deadheading, and a hedge cut once the birds have left.' },
            { icon: 'leaf', title: 'Autumn', description: 'Leaves cleared, the lawn fed, bulbs and shrubs planted.' },
            { icon: 'snowflake', title: 'Winter', description: 'Shrubs and fruit pruned, paths and walls looked over.' }
          ]
        }, { variant: { tone: 'default' } }),        b.place('features.grid', {
          eyebrow: 'What we do',
          heading: 'Maintenance services',
          lead: 'Pick the jobs you need. We set the visits around them.',
          items: [
            { icon: 'leaf', title: 'Lawn care', description: 'Mowing, edging and feeding through the growing season.', linkLabel: '', link: NO_LINK },
            { icon: 'scissors', title: 'Hedges and pruning', description: 'Hedges cut and shrubs pruned at the right time, with the clippings taken away.', linkLabel: '', link: NO_LINK },
            { icon: 'sprout', title: 'Borders and beds', description: 'Weeding, mulching and tidying so planting has room to grow.', linkLabel: '', link: NO_LINK }
          ]
        }),
        b.place('pricing.plans', {
          eyebrow: 'Options',
          heading: 'Three ways to keep a garden',
          lead: 'We quote each plan after we have seen the garden.',
          plans: [
            { name: 'Regular visits', pricePrefix: '', price: '', period: '', priceNote: '', description: 'Every two weeks through the growing season.', badge: '', features: 'Mowing and edging\nBeds and paths tidied', actionLabel: 'Ask about regular visits', actionLink: pageLink('contact') },
            { name: 'Seasonal visits', pricePrefix: '', price: '', period: '', priceNote: '', description: 'Four a year, one for each season.', badge: '', features: 'Hedges and pruning\nBeds cleared\nLeaves cleared', actionLabel: 'Ask for seasonal visits', actionLink: pageLink('contact') },
            { name: 'One-off tidy', pricePrefix: '', price: '', period: '', priceNote: '', description: 'A single visit for a garden that has got away.', badge: '', features: 'Brought back under control\nGreen waste taken away', actionLabel: 'Ask about a tidy', actionLink: pageLink('contact') }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('content.media', {
          eyebrow: 'On site',
          heading: 'We leave it tidy',
          body: ['Every visit ends with the clippings cleared and the paths swept.', 'If something needs more than upkeep, we tell you and quote it separately.'],
          points: [{ text: 'Clippings and green waste taken away' }, { text: 'Paths and edges swept' }, { text: 'Anything unusual noted for you' }],
          image: sampleImage('fieldline-maintenance'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: '',
          link: NO_LINK
        }, { variant: { layout: 'media-end' } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Want the garden looked after?',
          lead: 'Request a site visit and we will suggest a plan for it.',
          primaryLabel: 'Request a site visit',
          primaryLink: pageLink('contact')
        })
      ]),

      kitPage({ key: 'service-areas', title: 'Service areas', route: '/service-areas/', description: 'The four areas {siteName} works in: Meadowvale, Corbin Heath, Alder Bank and Southfield.' }, (b) =>
        areasPage(b, {
          look: { tone: 'default', layout: 'strip' },
          image: sampleImage('fieldline-wall'),
          intro: { eyebrow: 'Service areas', heading: 'Where we work', lead: 'Four areas, one team, so we can get to a garden quickly and know the ground. Just outside them? Call and we will check.' },
          facts: [
            { id: 'fact-1', icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
            { id: 'fact-2', icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK }
          ],
          action: { label: 'Request a site visit', link: pageLink('contact') },
          areas: PLACES,
          close: { heading: 'Tell us about the garden', lead: 'Where it is and what you want done. We will arrange a visit.' },
          edge: {
            heading: 'Not on the list?',
            text: 'If your garden is close to one of these areas, ask. We will tell you if we can come, and what it would change.'
          },
          work: { eyebrow: 'Example work', heading: 'Gardens in these areas', collection: PROJECTS, readMoreLabel: 'See the garden' }
        })
      ),

      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Request a site visit from {siteName}, or call us.', inMenu: false }, (b) => [
        ...requestPage(b, {
          intro: { eyebrow: 'Contact', heading: 'Request a site visit', lead: 'Tell us about the garden and what you want done. We will come and look.' },
          call: {
            heading: 'Rather call?',
            items: [
              { icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
              { icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK },
              { icon: 'map-pin', label: 'Areas', value: 'Meadowvale, Corbin Heath, Alder Bank and Southfield', link: NO_LINK },
              { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } }
            ]
          },
          form: {
            eyebrow: '',
            heading: 'Send the details',
            lead: 'Choose the work and the area so your request reaches the right person. Questions marked * need an answer.',
            fields: [
              { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
              { label: 'Phone', name: 'phone', type: 'tel', required: true, placeholder: '' },
              { label: 'Email', name: 'email', type: 'email', required: false, placeholder: '' },
              { label: 'Service', name: 'service', type: 'select', required: true, placeholder: 'Choose one', options: choices(['Garden design', 'Patio, wall or paving', 'Lawn and planting', 'Regular maintenance', 'Seasonal clear-up', 'Not sure yet']) },
              { label: 'Area', name: 'area', type: 'select', required: true, placeholder: 'Choose one', options: choices([...AREAS, 'Somewhere else']), hint: 'Somewhere else? Name the town in your notes.' },
              { label: 'Approximate size of the garden', name: 'site_size', type: 'text', required: false, placeholder: '', hint: 'If you know it' },
              { label: 'What would you like done?', name: 'message', type: 'textarea', required: true, placeholder: '' }
            ],
            endpoint: '',
            accessKey: '',
            submitLabel: 'Send request'
          },
          next: {
            heading: 'From your note to our visit',
            steps: [
              { icon: 'inbox', title: 'We read your request', description: 'We see whether it is design work or regular care, and where the garden is.' },
              { icon: 'calendar', title: 'We arrange a site visit', description: 'We agree a time to come and look at the garden with you.' },
              { icon: 'file-text', title: 'You get a written quote', description: 'We quote design and maintenance separately, after the visit.' }
            ]
          },
          image: sampleImage('fieldline-planting')
        }, 'garden'),
        b.place('faq.list', {
          eyebrow: 'Before you ask',
          heading: 'Common questions',
          lead: '',
          items: [
            { question: 'Do I have to be there for the site visit?', answer: 'It helps if you can be, so we can hear what you want. If not, tell us how to reach the garden and we will talk by phone.' },
            { question: 'Do you charge for a site visit?', answer: 'Ask when you request it. We tell you before we come.' },
            { question: 'Do you do design and maintenance?', answer: 'Both. Say which in your request so it reaches the right person.' },
            { question: 'Can I have a garden built and then kept?', answer: 'Yes. We can build it and then look after it. We quote each part separately.' },
            { question: 'What if I am outside your areas?', answer: 'Ask anyway. We will tell you if we can come.' }
          ]
        }, { variant: { tone: 'muted' } })
      ])
    ],
    collections: [
      {
        key: 'projects',
        settings: {
          name: 'Example projects',
          singularName: 'Project',
          route: '/projects/',
          kind: 'editorial',
          fields: workFields({ ...PROJECT_WORDS, lead: 'Tell us the size of the garden and what you would change.', action: 'Request a site visit' }),
          taxonomies: {
            categories: { label: 'Work', terms: { patios: { label: 'Patios and paving' }, walls: { label: 'Walls and steps' }, planting: { label: 'Planting' }, lawns: { label: 'Lawns' } } }
          }
        },
        entryLayout: 'project',
        archiveLayout: 'work',
        inMenu: true,
        entries: [
          {
            entryId: 'en_fgpatio',
            title: 'Sandstone patio, Meadowvale',
            terms: { categories: ['patios'] },
            publishedAt: '2026-09-18',
            draft: false,
            excerpt: 'A worn concrete yard in Meadowvale became a sandstone patio with a bench and planted borders.',
            featuredImage: sampleRef('fieldline-patio'),
            values: { facts: jobFacts([['Where', 'Meadowvale'], ['Size', 'One back yard: a patio and its borders'], ['Work', 'New base, sandstone paving, planted borders'], ['Before', 'Cracked concrete that held water by the door']]) },
            body: [
              '## The problem',
              'The yard was cracked concrete that held water against the back door. There was nowhere to sit and nothing growing.',
              '## The work',
              'We lifted the concrete, rebuilt the base so the surface falls away from the house, and laid sandstone paving. Borders went in along the wall and the lawn, planted with hydrangea and lavender.',
              '## How it came out',
              'The patio drains, the door stays dry and the borders give the yard some colour.'
            ].join('\n\n')
          },
          {
            title: 'Dry stone wall and planting, Corbin Heath',
            terms: { categories: ['walls', 'planting'] },
            publishedAt: '2026-07-04',
            draft: false,
            excerpt: 'A sloping garden in Corbin Heath held back by a low dry stone wall, with planting behind it.',
            featuredImage: sampleRef('fieldline-wall'),
            values: { facts: jobFacts([['Where', 'Corbin Heath'], ['Size', 'One sloping bank'], ['Work', 'Low dry stone retaining wall, drainage, planting'], ['Before', 'A bank slipping into the lawn']]) },
            body: [
              '## The problem',
              'The bank behind the house was slipping into the lawn after every wet spell.',
              '## The work',
              'We built a low dry stone retaining wall with drainage behind it, levelled the ground above and planted it with hardy perennials.',
              '## How it came out',
              'The bank holds, the lawn is clear and the planting has room to knit together.'
            ].join('\n\n')
          },
          {
            entryId: 'en_fglawn',
            title: 'Lawn and border renovation, Alder Bank',
            terms: { categories: ['lawns', 'planting'] },
            publishedAt: '2026-05-12',
            draft: false,
            excerpt: 'A patchy, mossy lawn in Alder Bank re-laid with fresh edging and a tree.',
            featuredImage: sampleRef('fieldline-lawn'),
            values: { facts: jobFacts([['Where', 'Alder Bank'], ['Size', 'One back lawn and its borders'], ['Work', 'New turf, improved ground, cut edges, a young tree'], ['Before', 'Mostly moss and bare soil']]) },
            body: [
              '## The problem',
              'The lawn was mostly moss and bare soil, and the borders had run into the grass.',
              '## The work',
              'We stripped the old turf, improved the heavy ground, laid new turf and cut crisp edges. A young tree went in at one corner.',
              '## How it came out',
              'A flat, even lawn with clear borders that are easy to keep.'
            ].join('\n\n')
          },
          {
            entryId: 'en_fgborder',
            title: 'Mixed border along a hedge, Southfield',
            terms: { categories: ['planting'] },
            publishedAt: '2026-03-27',
            draft: false,
            excerpt: 'A bare strip beside a clipped hedge in Southfield, planted with perennials and grasses.',
            featuredImage: sampleRef('fieldline-planting'),
            values: { facts: jobFacts([['Where', 'Southfield'], ['Size', 'One border along the hedge'], ['Work', 'Improved soil, perennials and grasses in drifts'], ['Before', 'A bare strip in front of a hedge']]) },
            body: [
              '## The problem',
              'A long, narrow strip in front of a hedge was bare soil, and nothing the owners planted had lasted.',
              '## The work',
              'We improved the soil, chose perennials and grasses for the light and dryness the strip gets, and planted them in drifts.',
              '## How it came out',
              'The strip is filled from early summer, with seed heads left for the winter.'
            ].join('\n\n')
          }
        ] as unknown as KitEntry[]
      },
      {
        key: 'seasonal-notes',
        settings: {
          name: 'Seasonal notes',
          singularName: 'Note',
          route: '/seasonal-notes/',
          kind: 'editorial',
          taxonomies: { categories: { label: 'Season', terms: { autumn: { label: 'Autumn' }, winter: { label: 'Winter' }, spring: { label: 'Spring' } } } }
        },
        entryLayout: 'note',
        archiveLayout: 'notes',
        inMenu: false,
        entries: [
          {
            title: 'Clearing leaves without harming the lawn',
            terms: { categories: ['autumn'] },
            publishedAt: '2026-10-20',
            draft: false,
            excerpt: 'Leave a lawn under wet leaves for weeks and the grass underneath suffers. Clear them often.',
            featuredImage: sampleRef('fieldline-seasonal'),
            body: ['Wet leaves block light from the grass. Rake or blow them off every week or two while they fall.', 'Add the leaves to a heap in a quiet corner. In a year or two they turn into leaf mould, which is good for beds.'].join('\n\n')
          },
          {
            title: 'When to cut a hedge',
            terms: { categories: ['winter'] },
            publishedAt: '2026-12-02',
            draft: false,
            excerpt: 'Most hedges are best cut once the growing season has finished, and checked for nests first.',
            featuredImage: sampleRef('fieldline-maintenance'),
            body: ['Check a hedge for nests before you cut it. Birds can nest in it from early spring to late summer.', 'Winter is a good time for a hard cut, while the plants are dormant.', 'Cut the sides first, and leave the top a little narrower than the base, so light still reaches the lowest leaves.'].join('\n\n')
          },
          {
            title: 'The first mow of spring',
            terms: { categories: ['spring'] },
            publishedAt: '2026-03-10',
            draft: false,
            excerpt: 'Raise the blade for the first cut and take only the tips.',
            featuredImage: sampleRef('fieldline-lawn'),
            body: ['Wait until the grass is growing and the ground is not soggy. Set the blade high for the first cut.', 'Lower it a little with each mow over the following weeks.'].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        arrangement: 'stacked',
        ctaLabel: 'Request a site visit',
        ctaLink: pageLink('contact'),
        ctaStyle: 'home-secondary',
        noticeLabel: `Call ${PHONE}`,
        noticeLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Garden design, building and upkeep in Meadowvale and nearby.',
        linksHeading: 'Explore',
        links: [
          { label: 'Design and installation', link: pageLink('design-and-installation'), column: '1' },
          { label: 'Maintenance', link: pageLink('maintenance'), column: '1' },
          { label: 'Example projects', link: collectionLink('projects'), column: '1' },
          { label: 'Seasonal notes', link: collectionLink('seasonal-notes'), column: '1' },
          { label: 'Service areas', link: pageLink('service-areas'), column: '1' }
        ],
        contactHeading: 'Contact',
        contact: [
          { label: PHONE, link: PHONE_LINK },
          { label: EMAIL, link: { type: 'email', target: EMAIL } },
          { label: HOURS, link: NO_LINK },
          { label: 'Request a site visit', link: pageLink('contact') }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
