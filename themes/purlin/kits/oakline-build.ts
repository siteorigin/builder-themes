/**
 * Oakline Build: a Purlin site kit for a local building and renovation firm (fictional, in the fictional Oakline
 * Valley). Home, Services, Projects (a page that lists the finished jobs, each with a detail page of its own),
 * Process, About and Request a quote.
 *
 * Everything the business "says about itself" here is sample data for the owner to replace: the phone number is a 555
 * number, the hours are invented, and there are no prices, licences, insurance claims, response times or guarantees.
 * Before and after pictures are shown as two labelled pictures, never as a slider.
 */
import type { SiteKit } from '@catalogue/content';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';

const PROJECTS = '@collection:projects';
const PHONE = '(555) 010-0188';
const PHONE_LINK = { type: 'tel', target: '+15550100188' };
const EMAIL = 'hello@oakline.example';
const AREAS = 'Oakline, Stonebridge, Westmere and Kingsford';
const HOURS = 'Mon–Fri, 7:30–16:30';
const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} builds extensions and loft conversions and renovates kitchens, bathrooms and whole houses across Oakline Valley.';

const page = (key: string) => pageLink(key);

/** The ways to reach the business, as sample data the owner replaces. */
const contactItems = [
  { icon: 'phone', label: 'Phone', value: PHONE, link: PHONE_LINK },
  { icon: 'mail', label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } },
  { icon: 'map-pin', label: 'Area', value: AREAS, link: NO_LINK },
  { icon: 'clock', label: 'Hours', value: HOURS, link: NO_LINK }
];

/** Two labelled pictures of one job: how it was, and how it is. Never a slider. */
const beforeAfter = (job: string, before: string, after: string) => [
  { image: sampleImage(before), caption: `${job}: before`, action: 'image' },
  { image: sampleImage(after), caption: `${job}: after`, action: 'image' }
];

export const OAKLINE_BUILD_KIT: SiteKit = siteKit(
  {
    id: 'oakline-build',
    name: 'Oakline Build',
    description: 'A starting website for a local building and renovation firm: services, finished projects with before and after pictures, a plain process and a project enquiry form.',
    siteTypes: ['business'],
    tags: ['builder', 'building', 'renovation', 'extension', 'loft conversion', 'kitchen', 'bathroom', 'contractor', 'trade', 'local'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: extensions, loft conversions and renovations in Oakline, Stonebridge, Westmere and Kingsford.', inMenu: false }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Builders in Oakline Valley',
          heading: 'Building and renovating homes in Oakline Valley',
          lead: 'Extensions, lofts, kitchens and bathrooms, planned with you and built by a small team you will meet before we start.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact'),
          secondaryLabel: 'See our projects',
          secondaryLink: page('projects'),
          image: sampleImage('oakline-hero')
        }),
        b.place('block.facts', {
          heading: 'At a glance',
          items: [
            { label: 'Area', value: AREAS, link: NO_LINK },
            { label: 'Hours', value: HOURS, link: NO_LINK },
            { label: 'Phone', value: PHONE, link: PHONE_LINK },
            { label: 'We build', value: 'Extensions, lofts, kitchens, bathrooms, refurbishments', link: page('services') }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('features.grid', {
          eyebrow: 'What we build',
          heading: 'Five kinds of building work',
          lead: 'Tell us which is closest to your project. If it is somewhere between two, say so.',
          items: [
            { icon: 'house', title: 'House extensions', description: 'More room at the back or the side, tied into the house you have.', linkLabel: 'Services', link: page('services') },
            { icon: 'hammer', title: 'Loft conversions', description: 'An unused roof space turned into a bedroom or an office.', linkLabel: 'Services', link: page('services') },
            { icon: 'layout-grid', title: 'Kitchen renovation', description: 'New layout, units and finishes, with the trades arranged for you.', linkLabel: 'Services', link: page('services') },
            { icon: 'bath', title: 'Bathroom renovation', description: 'Strip out, rebuild and tile, finished the way you chose it.', linkLabel: 'Services', link: page('services') },
            { icon: 'wrench', title: 'General refurbishment', description: 'Walls, floors, windows and everything else that does not fit above.', linkLabel: 'Services', link: page('services') }
          ]
        }, { variant: { layout: 'sticky-split' } }),
        b.place('media.gallery', {
          eyebrow: 'Selected work',
          heading: 'Before and after',
          lead: 'A kitchen in Westmere, photographed from the same corner before we started and after we finished.',
          images: beforeAfter('Kitchen, Westmere', 'oakline-kitchen-before', 'oakline-kitchen-after')
        }, { variant: { tone: 'muted' } }),
        b.place('content.steps', {
          eyebrow: 'How we work',
          heading: 'From brief to handover',
          lead: '',
          steps: [
            { icon: 'phone', title: 'We talk it through', description: 'You tell us what you want. We ask about the house, the budget and the timing.' },
            { icon: 'ruler', title: 'We visit and quote', description: 'We look at the site and write up the scope and the cost.' },
            { icon: 'hard-hat', title: 'We build it', description: 'One person on site is your contact, and you hear from us as the work moves.' },
            { icon: 'circle-check', title: 'We hand it over', description: 'We go round the finished work with you and deal with what you spot.' }
          ],
          actionLabel: 'The process in full',
          actionLink: page('process')
        }),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Before you get in touch',
          lead: '',
          items: [
            { question: 'How big a job do you take on?', answer: 'From a single room to an extension or a loft conversion. If it is bigger or odder than that, ask.' },
            { question: 'Do you do the design and the drawings?', answer: 'We can work from your plans or help you get them drawn. Tell us where you are in the process.' },
            { question: 'Can I see a finished job?', answer: 'The projects page shows some of our work. Ask us about others when we talk.' },
            { question: 'How do I get a quote?', answer: 'Send the project form. We will talk it through and arrange a visit to the site.' },
            { question: 'Do you handle permissions and building control?', answer: 'We tell you what a project needs, and help you with the paperwork where you want us to.' },
            { question: 'Can we live in the house while you work?', answer: 'Often, depending on the job. We explain what to expect for yours before we begin.' }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: 'Start here',
          heading: 'Tell us about your project',
          lead: 'A few lines on what you want built and where is enough to start the conversation.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact'),
          secondaryLabel: PHONE,
          secondaryLink: PHONE_LINK
        }, { variant: { tone: 'inverse' } })
      ]),

      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'Extensions, loft conversions, kitchens, bathrooms and refurbishments built by Oakline Build.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Services',
          heading: 'What we build and renovate',
          lead: 'Five kinds of work, each planned around the house you have.'
        }),
        b.place('features.alternating', {
          eyebrow: '',
          heading: 'Five kinds of building work',
          lead: '',
          items: [
            { eyebrow: 'Extensions', title: 'House extensions', text: 'A kitchen that opens to the garden, a bigger living room or a ground-floor bedroom. We build the shell, the roof and the finish.', image: sampleImage('oakline-hero'), side: 'end', linkLabel: '', link: NO_LINK },
            { eyebrow: 'Lofts', title: 'Loft conversions', text: 'A roof space turned into a bedroom or office, with new stairs, insulation and a rooflight.', image: sampleImage('oakline-loft-after'), side: 'start', linkLabel: '', link: NO_LINK },
            { eyebrow: 'Kitchens', title: 'Kitchen renovation', text: 'We take the old kitchen out, rebuild the room and fit the new one, arranging the trades as we go.', image: sampleImage('oakline-kitchen-after'), side: 'end', linkLabel: '', link: NO_LINK },
            { eyebrow: 'Bathrooms', title: 'Bathroom renovation', text: 'Strip out, plaster, plumb and tile. One team, one schedule, one person to ask.', image: sampleImage('oakline-bath'), side: 'start', linkLabel: '', link: NO_LINK },
            { eyebrow: 'Refurbishment', title: 'General refurbishment', text: 'Floors, walls, windows, doors and repairs, for a room or a whole house.', image: sampleImage('oakline-site'), side: 'end', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { shape: 'wide' } }),
        b.place('content.media', {
          eyebrow: 'Is it a fit?',
          heading: 'Jobs we are right for',
          body: ['We are a small team, so we take on work we can look after properly. If yours sits outside this, we will say so early.'],
          points: [
            { text: 'Homes in Oakline Valley' },
            { text: 'Projects from one room to a full extension' },
            { text: 'Work with a clear scope we can quote' },
            { text: 'Clients who want one contact on site' }
          ],
          actionLabel: 'Discuss a project',
          actionLink: page('contact')
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: 'Services',
          heading: 'Not sure which one it is?',
          lead: 'Describe what you want and we will tell you how we would approach it.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact'),
          secondaryLabel: 'See our projects',
          secondaryLink: page('projects')
        }, { variant: { tone: 'inverse' } })
      ]),

      kitPage({ key: 'projects', title: 'Projects', route: '/projects/', description: 'Finished building and renovation projects by Oakline Build, with before and after pictures.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Projects',
          heading: 'Finished work',
          lead: 'A few recent jobs, from a single room to a larger rebuild.'
        }),
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'Recent projects',
          lead: '',
          collection: PROJECTS,
          count: 12,
          columns: '2',
          showDate: false,
          showAuthor: false,
          showCategories: true,
          showReadMore: true,
          readMoreLabel: 'See the project'
        }, { variant: { layout: 'grid' } }),
        b.place('media.gallery', {
          eyebrow: 'Before and after',
          heading: 'Kitchen, Westmere',
          lead: 'Each pair is taken from the same corner of the room.',
          images: beforeAfter('Kitchen, Westmere', 'oakline-kitchen-before', 'oakline-kitchen-after')
        }, { variant: { tone: 'muted' } }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Loft, Stonebridge',
          lead: '',
          images: beforeAfter('Loft, Stonebridge', 'oakline-loft-before', 'oakline-loft-after')
        }),
        b.place('cta.banner', {
          eyebrow: 'Your project',
          heading: 'Have something to build?',
          lead: 'Tell us what you have in mind and where.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact'),
          secondaryLabel: 'How we work',
          secondaryLink: page('process')
        }, { variant: { tone: 'inverse' } })
      ]),

      kitPage({ key: 'process', title: 'Process', route: '/process/', description: 'How an Oakline Build project runs, from the first conversation to handover.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Process',
          heading: 'How a project runs',
          lead: 'Four stages, so you know what comes next and what we need from you.'
        }),
        b.place('content.steps', {
          eyebrow: '',
          heading: 'Four stages',
          lead: '',
          steps: [
            { icon: 'phone', title: 'First conversation', description: 'You describe the project. We ask about the house, the timing and how you live in it.' },
            { icon: 'ruler', title: 'Site visit and quote', description: 'We measure up, look at what is there and write the scope and cost down.' },
            { icon: 'hard-hat', title: 'The build', description: 'We agree a start date, set up the site and keep you updated as each stage finishes.' },
            { icon: 'circle-check', title: 'Handover', description: 'We walk through the finished work with you and put right what needs it.' }
          ]
        }, { variant: { layout: 'split' } }),
        b.place('block.facts', {
          heading: 'What you can expect',
          items: [
            { label: 'Before we start', value: 'A written scope and a quote you can read at your own pace', link: NO_LINK },
            { label: 'On site', value: 'One person who is your contact for the whole job', link: NO_LINK },
            { label: 'Changes', value: 'Agreed with you and written down before the work changes', link: NO_LINK },
            { label: 'At the end', value: 'A walk round the finished work, and a tidy site', link: NO_LINK }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('faq.list', {
          eyebrow: 'Project questions',
          heading: 'What people ask next',
          lead: '',
          items: [
            { question: 'Do I need drawings before I ask?', answer: 'No. Tell us what you want, and we will say whether drawings or permissions are needed.' },
            { question: 'Can I send plans?', answer: 'Yes. We cannot take files through the form here, so reply to our email with them once we have been in touch.' },
            { question: 'How long will it take?', answer: 'It depends on the project. We give you our expected timing with the quote, and tell you early if it changes.' },
            { question: 'Who is on site?', answer: 'Our own team, plus specialist trades where a job needs them. You will know who is coming and when.' }
          ]
        }),
        b.place('cta.banner', {
          eyebrow: 'Process',
          heading: 'Ready to talk it through?',
          lead: 'Start with the project form. Include what you can; leave out what you do not know yet.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact')
        }, { variant: { tone: 'inverse' } })
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The people behind Oakline Build and where we work.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'About',
          heading: 'A small team of builders',
          lead: 'You deal with the people who do the work.'
        }),
        b.place('content.media', {
          eyebrow: 'How we work',
          heading: 'Local, and run plainly',
          body: [
            'Oakline Build is a small building firm working in Oakline, Stonebridge, Westmere and Kingsford.',
            'We keep the team small so the person who quotes the job is the person who builds it.'
          ],
          points: [
            { text: 'We explain the job and the cost before we start' },
            { text: 'We keep the site tidy and safe' },
            { text: 'We tell you early if something changes' }
          ],
          image: sampleImage('oakline-site'),
          actionLabel: 'See our projects',
          actionLink: page('projects')
        }, { variant: { layout: 'media-end' } }),
        b.place('team.grid', {
          eyebrow: 'The team',
          heading: 'Who you will meet',
          lead: '',
          people: [
            { portrait: sampleImage('oakline-team-1'), name: 'Tom Hale', role: 'Lead carpenter', bio: 'Leads the framing, roofs and joinery on each job.' },
            { portrait: sampleImage('oakline-team-2'), name: 'Anna Brook', role: 'Site manager', bio: 'Your contact on site: schedules, deliveries and the daily plan.' },
            { portrait: sampleImage('oakline-team-3'), name: 'Sam Reid', role: 'Bricklayer', bio: 'Builds the walls, openings and brickwork for extensions.' }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: 'Get in touch',
          heading: 'Talk to us about your project',
          lead: 'Call or send the project form.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact'),
          secondaryLabel: PHONE,
          secondaryLink: PHONE_LINK
        }, { variant: { tone: 'inverse' } })
      ]),

      kitPage({ key: 'contact', title: 'Request a quote', route: '/request-a-quote/', description: 'Tell Oakline Build about your project.', inMenu: false }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Request a quote',
          heading: 'Tell us about your project',
          lead: 'Say what you want built and where. We will use these details to get back to you. Leave out anything you do not know yet.'
        }),
        b.place('contact.form', {
          eyebrow: '',
          heading: 'The project',
          lead: 'Plans and photographs can follow by email once we have been in touch.',
          provider: 'endpoint',
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send request',
          fields: [
            { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
            { label: 'Phone', name: 'phone', type: 'tel', required: true, placeholder: '' },
            { label: 'Email', name: 'email', type: 'email', required: false, placeholder: '' },
            {
              label: 'Project type',
              name: 'project-type',
              type: 'select',
              required: true,
              placeholder: 'Choose one',
              options: [
                { id: 'type-extension', label: 'House extension', value: 'extension' },
                { id: 'type-loft', label: 'Loft conversion', value: 'loft' },
                { id: 'type-kitchen', label: 'Kitchen renovation', value: 'kitchen' },
                { id: 'type-bathroom', label: 'Bathroom renovation', value: 'bathroom' },
                { id: 'type-refurb', label: 'General refurbishment', value: 'refurbishment' },
                { id: 'type-other', label: 'Something else', value: 'other' }
              ]
            },
            {
              label: 'Where is the property?',
              name: 'location',
              type: 'select',
              required: true,
              placeholder: 'Choose your area',
              options: [
                { id: 'loc-oakline', label: 'Oakline', value: 'oakline' },
                { id: 'loc-stonebridge', label: 'Stonebridge', value: 'stonebridge' },
                { id: 'loc-westmere', label: 'Westmere', value: 'westmere' },
                { id: 'loc-kingsford', label: 'Kingsford', value: 'kingsford' },
                { id: 'loc-other', label: 'Somewhere else', value: 'other' }
              ]
            },
            {
              label: 'When would you like to start?',
              name: 'timeframe',
              type: 'select',
              required: false,
              placeholder: 'Roughly',
              options: [
                { id: 'time-soon', label: 'As soon as possible', value: 'soon' },
                { id: 'time-3', label: 'In the next three months', value: 'three-months' },
                { id: 'time-6', label: 'In three to six months', value: 'six-months' },
                { id: 'time-later', label: 'Later, or just exploring', value: 'later' }
              ]
            },
            {
              label: 'Size of the project',
              name: 'size',
              type: 'select',
              required: false,
              placeholder: 'Optional',
              options: [
                { id: 'size-room', label: 'A single room', value: 'room' },
                { id: 'size-rooms', label: 'Several rooms', value: 'several-rooms' },
                { id: 'size-large', label: 'An extension or conversion', value: 'large' },
                { id: 'size-unsure', label: 'Not sure yet', value: 'unsure' }
              ]
            },
            { label: 'About the project', name: 'description', type: 'textarea', required: true, placeholder: '', hint: 'What you would like built or changed, and anything that is already decided.' }
          ]
        }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Or contact us directly',
          lead: '',
          items: contactItems
        }, { variant: { tone: 'muted' } })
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
          taxonomies: {
            categories: {
              label: 'Project types',
              terms: { kitchens: { label: 'Kitchens' }, lofts: { label: 'Lofts' }, extensions: { label: 'Extensions' }, bathrooms: { label: 'Bathrooms' } }
            }
          }
        },
        entryLayout: 'project',
        inMenu: false,
        entries: [
          {
            title: 'Kitchen renovation, Westmere',
            terms: { categories: ['kitchens'] },
            publishedAt: '2026-06-12',
            draft: false,
            excerpt: 'A dated kitchen stripped back and rebuilt in the same footprint, with oak units, a new floor and a pale worktop.',
            featuredImage: sampleRef('oakline-kitchen-after'),
            body: [
              '## The brief',
              'The kitchen worked, but the units were worn and the floor was tired. The owners wanted a brighter room without moving walls.',
              '## What we did',
              '- Removed the old units, worktop and floor covering\n- Made good the walls and levelled the floor\n- Fitted new oak units, a pale worktop and tiled flooring\n- Arranged the plumber and electrician for the new layout',
              '## Before and after',
              'The pictures of the room from the same corner, before and after, are on the projects page.',
              '## Scope',
              'A small refurbishment: one room, no structural work. The scale here is illustrative; every project is quoted after we have seen it.'
            ].join('\n\n')
          },
          {
            title: 'Loft conversion, Stonebridge',
            terms: { categories: ['lofts'] },
            publishedAt: '2026-05-02',
            draft: false,
            excerpt: 'An empty roof space turned into a bedroom with a plastered sloping ceiling, a rooflight and a timber floor.',
            featuredImage: sampleRef('oakline-loft-after'),
            body: [
              '## The brief',
              'The house had an unused loft with exposed rafters and boards. The owners wanted a bedroom without losing the rest of the upstairs.',
              '## What we did',
              '- Strengthened the floor and fitted a new staircase\n- Insulated and boarded the roof slopes and plastered them\n- Fitted a rooflight and a new timber floor\n- Ran lighting and sockets and decorated the room',
              '## Before and after',
              'The loft before we started and the finished bedroom, from the same spot, are on the projects page.',
              '## Scope',
              'A larger transformation: structural work, new stairs and several trades on site. Timing and cost depend on the house, so we set them out in the quote.',
              '## Working with the owners',
              'We agreed how the stairs would be installed and when the house would be most disturbed, and kept to the plan we set out.'
            ].join('\n\n')
          },
          {
            title: 'Rear extension, Kingsford',
            terms: { categories: ['extensions'] },
            publishedAt: '2026-03-18',
            draft: false,
            excerpt: 'A timber-framed extension to the back of a family house, shown here at the framing stage.',
            featuredImage: sampleRef('oakline-hero'),
            body: [
              '## The brief',
              'A growing family wanted a bigger kitchen and living space at the back of the house.',
              '## What we did',
              'We set out the foundations, built a timber frame and roof, and tied the new walls into the old house. The picture shows the frame in place, before the walls were closed in.',
              '## Scope',
              'A larger project, built over several stages. We agree each stage with the owners as the work goes on.'
            ].join('\n\n')
          },
          {
            title: 'Bathroom renovation, Oakline',
            terms: { categories: ['bathrooms'] },
            publishedAt: '2026-02-09',
            draft: false,
            excerpt: 'A family bathroom stripped, replastered and re-tiled, shown here part-way through.',
            featuredImage: sampleRef('oakline-bath'),
            body: [
              '## The brief',
              'The bathroom had outlived its tiles and its shower tray. The owners wanted a clean, simple room with a walk-in shower.',
              '## What we did',
              'We stripped the room back, replastered, fitted a new tray and started the tiling. The picture shows the room part-way through.',
              '## Scope',
              'A smaller refurbishment: one room, with plumbing and tiling by our team and trades we arranged.'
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
        ctaLabel: 'Discuss a project',
        ctaLink: page('contact'),
        notice: `Building in ${AREAS} · ${HOURS}`,
        noticeLabel: `Call ${PHONE}`,
        noticeLink: PHONE_LINK
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Extensions, lofts and renovations built by a small local team in Oakline Valley.',
        copyright: '© {year} {siteName}.',
        contact: [
          { label: PHONE, link: PHONE_LINK },
          { label: EMAIL, link: { type: 'email', target: EMAIL } },
          { label: `Building in ${AREAS}`, link: NO_LINK }
        ]
      })
    ]
  }
);
