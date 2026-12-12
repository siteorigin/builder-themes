/**
 * The Alex Rowan kit: the site of a fictional independent designer (identity, editorial and product design for small
 * publishers, food and drink brands and community projects). Everything here, people, clients and projects, is
 * demonstration material.
 *
 * Route plan
 *   /               Home (static page): positioning and portrait, three selected projects, capabilities, a short
 *                   process, biography, availability (plain editable text), contact invitation
 *   /work/          Selected work: the `projects` collection's archive (alternating index of its projects)
 *   /work/<slug>/   Project detail: the collection's entry layout `freelance-designer-case`
 *   /services/      Services (static page: three services, what each suits and delivers, questions)
 *   /about/         About (static page: full biography, profile facts, working style)
 *   /contact/       Contact (static page: a short enquiry form, the direct email beside it and first on a phone)
 *
 * Navigation (header and footer are filled by the Builder): the pages in order, Home, Services, About, Contact, then
 * the collections marked `inMenu`, so Selected work comes last. Home has the header's wordmark as well.
 * Header action: "Discuss a project", to /contact/.
 *
 * Services are a static page rather than a collection: three services do not need entries of their own, and the page
 * can give each its suitable clients and deliverables side by side.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';

/** A secondary section (process, team, what you receive): its head a step down, so the work stays the page's lead. */
const SECONDARY_HEAD = { heading: { base: { textStyle: tok('text.subhead') } } };
/** The same for a section with a lead: the lead drops to body size, so the head still leads it. */
const SECONDARY_SECTION = { ...SECONDARY_HEAD, lead: { base: { textStyle: tok('text.body') } } };

const PROJECTS = '@collection:projects';
const EMAIL = { type: 'email', target: 'hello@example.com' } as const;
const NO_LINK = { type: 'none', target: '' } as const;

/** One paragraph of rich text. */
const para = (text: string) => [{ type: 'p', spans: [{ text }] }];

export const FREELANCE_DESIGNER_KIT: SiteKit = siteKit(
  {
    id: 'freelance-designer',
    name: 'Alex Rowan',
    description:
      'For a freelance graphic designer’s portfolio: it leads with a text-first introduction and a portrait, with three projects told as case studies, a services page with questions answered, a biography and a short enquiry form.',
    variation: 'proof',
    siteTypes: ['portfolio', 'personal', 'business'],
    tags: ['freelance', 'graphic designer', 'designer portfolio', 'portfolio', 'identity', 'editorial design', 'packaging', 'case studies'],
    siteDescription: '{siteName} is an independent designer working on identity, editorial and product design for small publishers, food and drink brands and community projects.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: identity, editorial and product design for small publishers, food and drink brands and community projects.' }, (b) => [
        // The text carries the page: the heading, the lead and both actions stay whole when the portrait is removed.
        b.place(
          'hero.split',
          {
            eyebrow: '{siteName}, independent designer',
            heading: 'Books, brands and screens, by one designer.',
            lead: 'I work with small publishers, food and drink brands and community projects, from the first sketch to the files your printer or developer needs.',
            primaryLabel: 'Discuss a project',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'See selected work',
            secondaryLink: collectionLink('projects'),
            image: sampleImage('ar-editorial')
          },
          // One finished design stands the hero's whole height beside the statement; the person follows further down.
          { variant: { layout: 'column' }, overrides: { container: { base: { 'var:copyShare': 7 } } } }
        ),
        b.place('blog.posts', {
          eyebrow: 'Selected work',
          heading: 'Three projects, with the thinking left in',
          lead: 'A book series, a tea brand and a community garden app. Each one starts with the problem it was meant to solve.',
          collection: PROJECTS,
          count: 3,
          imageShape: '3/2',
          showExcerpt: true,
          showDate: false,
          showAuthor: false,
          showCategories: true,
          showReadMore: true,
          readMoreLabel: 'Read the project'
        }, { variant: { layout: 'alternating' } }),
        b.place('features.grid', {
          eyebrow: 'What I do',
          heading: 'Three kinds of work, one designer throughout',
          lead: 'Pick the closest, or describe the project and I will tell you which fits.',
          items: [
            {
              icon: 'pen-tool',
              image: { assetId: null, alt: '' },
              title: 'Identity, packaging and brand systems',
              description: 'Marks, type and colour, and the rules for using them, drawn up so a small team can keep them going without me.',
              linkLabel: 'What is included',
              link: pageLink('services')
            },
            {
              icon: 'book-open',
              image: { assetId: null, alt: '' },
              title: 'Editorial and book design',
              description: 'Covers, interiors and series systems for books, journals and zines, prepared for the printer and for the screen.',
              linkLabel: 'What is included',
              link: pageLink('services')
            },
            {
              icon: 'smartphone',
              image: { assetId: null, alt: '' },
              title: 'Product and interface design',
              description: 'Flows, wireframes and screens for small apps and sites, handed to your developer as a working design file with notes.',
              linkLabel: 'What is included',
              link: pageLink('services')
            }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('content.steps', {
          eyebrow: 'How a project runs',
          heading: 'Four steps, and you see something at each one',
          lead: '',
          steps: [
            { icon: 'message-square', title: 'Brief', description: 'A conversation and a short written brief, so we agree on the problem before anyone draws anything.' },
            { icon: 'pencil', title: 'Sketch', description: 'Rough routes on paper or in plain boxes. You choose one to take further, or tell me to start again.' },
            { icon: 'layers', title: 'Make', description: 'The chosen route built properly, with a review half way through and one round of changes after it.' },
            { icon: 'package', title: 'Hand over', description: 'Final files, a short guide to using them, and a call to go through it. I stay reachable for questions afterwards.' }
          ],
          actionLabel: 'Read about the services',
          actionLink: pageLink('services')
        }, { variant: { layout: 'split' }, overrides: SECONDARY_SECTION }),
        b.place('content.media', {
          eyebrow: 'About',
          heading: 'One designer, close to the work',
          body: [
            'I design things that get printed, packed or tapped. I started in-house at a regional publisher, spent a few years in a small branding studio, and went independent to stay close to the work.',
            'These days I take on a handful of projects at a time and do the design myself, with an illustrator, developer or printer brought in when a project needs one.'
          ],
          points: [],
          image: sampleImage('ar-desk'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: 'Read the full biography',
          link: pageLink('about')
        }, { variant: { tone: 'muted', layout: 'default' }, overrides: { container: { base: { 'var:pictureShare': 7 } } } }),
        // Availability is an ordinary sentence the owner rewrites when the diary changes, not a live indicator.
        b.place('content.text', {
          eyebrow: 'Availability',
          heading: 'Timing',
          body: [
            'Say when you need the work and roughly how big it is, and I will tell you when I can start. A short brief is enough to begin, and I reply to every enquiry within three working days.',
            'If I cannot meet your date, I will say so plainly, and point you to someone who can.'
          ]
        }, { overrides: SECONDARY_HEAD }),
        b.place(
          'cta.banner',
          {
            eyebrow: 'Start a conversation',
            heading: 'Tell me what you are making',
            lead: 'A few lines about the project is plenty. Or write straight to hello@example.com.',
            primaryLabel: 'Discuss a project',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'Email hello@example.com',
            secondaryLink: EMAIL
          }
        )
      ]),

      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'Identity, editorial and product design from {siteName}: what each service suits and what you receive.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Services',
          heading: 'Three kinds of work, each with a clear shape',
          lead: 'Pick the one closest to what you need, or tell me about the project and I will tell you which fits. I quote a fixed fee in writing before any work starts.'
        }, { variant: { tone: 'default' } }),
        b.place('features.grid', {
          eyebrow: '',
          heading: 'What I offer',
          lead: '',
          items: [
            {
              icon: 'pen-tool',
              image: { assetId: null, alt: '' },
              title: 'Identity, packaging and brand systems',
              description: 'For food and drink brands, community projects and new small businesses that need to look like one thing wherever they appear: a tin, a market stall, a website.',
              linkLabel: 'Ask about identity',
              link: pageLink('contact')
            },
            {
              icon: 'book-open',
              image: { assetId: null, alt: '' },
              title: 'Editorial and book design',
              description: 'For small publishers, authors publishing their own work, and journals or zines that want a cover and an interior that belong together and still work in a series.',
              linkLabel: 'Ask about a book',
              link: pageLink('contact')
            },
            {
              icon: 'smartphone',
              image: { assetId: null, alt: '' },
              title: 'Product and interface design',
              description: 'For community groups, small organisations and early products that need an app or site designed by someone who will talk to the people who use it.',
              linkLabel: 'Ask about an app',
              link: pageLink('contact')
            }
          ]
        }, { variant: { opening: 'inset' } }),
        // What each one suits, delivers and what moves its fee, as three ruled lists that stay readable on a phone.
        b.place('layout.section', {}, {
          variant: { tone: 'muted' },
          slots: {
            content: [
              b.place('block.facts', {
                heading: 'Identity, packaging and brand systems',
                items: [
                  { label: 'Suits', value: 'Food and drink brands, community projects, new small businesses', link: NO_LINK },
                  { label: 'You receive', value: 'Mark and wordmark in every format needed; colour and type system; packaging or stationery artwork; a short usage guide', link: NO_LINK },
                  { label: 'Fee depends on', value: 'How many products or items are packed or printed, whether a name is needed, how many applications are in scope', link: NO_LINK }
                ]
              }),
              b.place('block.facts', {
                heading: 'Editorial and book design',
                items: [
                  { label: 'Suits', value: 'Small publishers, authors publishing their own books, journals and zines', link: NO_LINK },
                  { label: 'You receive', value: 'Cover design; interior template and typesetting; a series system; print-ready PDFs and ebook-ready files', link: NO_LINK },
                  { label: 'Fee depends on', value: 'Page count, number of titles, amount of image or table setting, whether illustration is commissioned', link: NO_LINK }
                ]
              }),
              b.place('block.facts', {
                heading: 'Product and interface design',
                items: [
                  { label: 'Suits', value: 'Community groups, small organisations, early-stage products', link: NO_LINK },
                  { label: 'You receive', value: 'Research notes; user flows; wireframes; screen designs and components in a design file; handoff notes for your developer', link: NO_LINK },
                  { label: 'Fee depends on', value: 'Number of user journeys, amount of research, whether it is for web, mobile or both', link: NO_LINK }
                ]
              })
            ]
          }
        }),
        b.place('faq.list', {
          eyebrow: 'Before you write',
          heading: 'Questions people ask first',
          lead: '',
          items: [
            { question: 'Do you take on work outside these three areas?', answer: para('Sometimes. If it is close, such as a poster series, a menu or a small website, tell me about it and I will say honestly whether I am the right person.') },
            { question: 'Who handles printing and development?', answer: para('Printers and developers are separate trades, and you pay them directly. I prepare files to their specifications, talk to them when needed and can suggest people I have worked with before.') },
            { question: 'How is a project priced?', answer: para('I quote a fixed fee in writing after our first conversation, based on the scope in the table above. If the scope changes during the work, we agree the change before I carry on.') },
            { question: 'Can you work with my existing designer or developer?', answer: para('Yes. I am used to joining small teams and sharing files and notes in whatever tools they already use.') },
            { question: 'What do you need from me to start?', answer: para('A short brief: what you are making, who it is for and any dates that matter. A rough budget helps too, because it tells me which options are realistic.') }
          ]
        }),
        b.place(
          'cta.banner',
          {
            eyebrow: 'Next step',
            heading: 'Not sure which one you need?',
            lead: 'Describe the project in a few lines and I will tell you which service fits, or whether I am the right designer at all.',
            primaryLabel: 'Discuss a project',
            primaryLink: pageLink('contact'),
            secondaryLabel: '',
            secondaryLink: NO_LINK
          }
        )
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About {siteName}: an independent designer working with small publishers, food and drink brands and community projects.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'About',
          heading: 'I design the things people read, hold and tap',
          lead: 'A designer working alone, with a small circle of printers, developers and writers I trust.'
        }, { variant: { tone: 'default' } }),
        b.place('content.media', {
          eyebrow: 'Biography',
          heading: 'The designer behind {siteName}',
          body: [
            'I grew up above a newsagent, which probably explains why I like things that are printed, folded and handed across a counter.',
            'I studied graphic design, then spent my first years in-house at a regional publisher, laying out guidebooks, tide tables and a monthly newsletter nobody admitted to proofreading. After that I joined a small branding studio, where I learned how to run a project from first call to final files, and how much of the job is listening.',
            'I went independent because I wanted to stay close to the work. Now I take on a few projects at a time, mostly for small publishers, food and drink brands and community projects, and I design them myself instead of passing them down a chain. When a project needs an illustrator, a developer or a printer, I bring in people I have worked with before and tell you who they are.',
            'Away from the screen I walk, read slowly and collect printers’ offcuts, which end up pinned above my desk. Falo português e trabalho com clientes nas duas línguas: I am happy to work in English or Portuguese.'
          ],
          points: [],
          image: sampleImage('ar-portrait'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: '',
          link: NO_LINK
        }, { variant: { layout: 'default' }, overrides: { container: { base: { 'var:pictureShare': 7 } }, media: { base: { objectPosition: '50% 15%' } } } }),
        // Plain profile facts, set as a ruled list beside one honest sentence about fit.
        b.place('layout.split', {}, {
          variant: { tone: 'muted' },
          slots: {
            primary: [
              b.place('block.facts', {
                heading: 'At a glance',
                items: [
                  { label: 'Practice', value: 'Independent designer, one person', link: NO_LINK },
                  { label: 'Disciplines', value: 'Identity, editorial and product design', link: NO_LINK },
                  { label: 'Works with', value: 'Small publishers, food and drink brands, community projects', link: NO_LINK },
                  { label: 'Languages', value: 'English and Portuguese', link: NO_LINK },
                  { label: 'Working pattern', value: 'A few projects at a time, one designer throughout', link: NO_LINK },
                  { label: 'Email', value: 'hello@example.com', link: EMAIL }
                ]
              })
            ],
            secondary: [
              b.place('block.callout', {
                icon: 'compass',
                eyebrow: 'Fit',
                heading: 'Not sure it is a fit?',
                text: 'Send a few lines about what you are making. If I am not the right designer, I will say so and, where I can, suggest someone who is.',
                actionLabel: 'Discuss a project',
                actionLink: pageLink('contact')
              })
            ]
          }
        }),
        b.place('content.text', {
          eyebrow: 'Working style',
          heading: 'One designer, no hand-offs you cannot see',
          body: [
            '**You talk to the person doing the work.** There is no account manager between us. I write the brief back to you, so we agree what we are solving before anything is drawn.',
            '**You see things early.** Rough sketches come before polished ones, so changing direction costs minutes, not weeks.',
            '**You get files you can use without me.** Every project ends with the final artwork and a short guide to using it, written for whoever looks after the brand or the product next.'
          ]
        }),
        b.place(
          'cta.banner',
          {
            eyebrow: 'Say hello',
            heading: 'Have a project in mind?',
            lead: 'Tell me about it in a few lines. I read every enquiry myself.',
            primaryLabel: 'Discuss a project',
            primaryLink: pageLink('contact'),
            secondaryLabel: '',
            secondaryLink: NO_LINK
          }
        )
      ]),

      // Not in the menu: the header's action is the way here.
      kitPage({ key: 'contact', title: 'Contact', inMenu: false, route: '/contact/', description: 'Discuss a project with {siteName}: email directly or send a short enquiry.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Contact',
          heading: 'Tell me about the project',
          lead: 'A few lines are plenty: what you are making, who it is for, and roughly when you would like to start.'
        }, { variant: { tone: 'default' } }),
        // Not connected to any form service until the owner connects one.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Send a short enquiry',
          lead: 'Four fields. The timeframe is optional, and a rough idea is enough.',
          fields: [
            { label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
            { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { label: 'About the project', name: 'project', type: 'textarea', required: true, placeholder: '', hint: 'What you are making, who it is for, and what you need from a designer.' },
            { label: 'Timeframe (optional)', name: 'timeframe', type: 'text', required: false, placeholder: '', hint: 'For example: launching in the spring, or no fixed date.' }
          ],
          endpoint: '',
          accessKey: '',
          directHeading: 'Email is quickest',
          details: [
            { label: 'Email', value: 'hello@example.com', link: EMAIL },
            { label: 'Where', value: 'Working remotely, and meeting in person by arrangement', link: NO_LINK }
          ],
          actionNote: 'I read every enquiry myself and reply within three working days.',
          submitLabel: 'Send enquiry',
          successMessage: 'Thank you. I read every enquiry myself and will reply within three working days.',
          errorMessage: 'I could not confirm that your enquiry arrived. Please try again, or email me.'
        }, { variant: { tone: 'muted' } })
      ])
    ],
    collections: [
      {
        key: 'projects',
        settings: {
          name: 'Selected work',
          singularName: 'Project',
          route: '/work/',
          kind: 'structured',
          description: 'Selected projects by {siteName}: a book series, tea packaging and a community garden app, each told with the problem, the decisions and what was made.',
          taxonomies: {
            categories: {
              label: 'Disciplines',
              terms: { identity: { label: 'Identity' }, editorial: { label: 'Editorial' }, packaging: { label: 'Packaging' }, product: { label: 'Product design' } }
            }
          },
          fields: {
            client: { type: 'string', label: 'Client (fictional demo)', default: '' },
            role: { type: 'string', label: 'Role', default: '' },
            collaborators: { type: 'string', label: 'Collaborators', default: '' },
            scope: { type: 'string', label: 'Scope', default: '' },
            year: { type: 'string', label: 'Year', default: '' },
            detailOne: { type: 'image', label: 'Detail picture, first', default: { assetId: null, alt: '' } },
            detailOneCaption: { type: 'string', label: 'Detail picture, first: caption', default: '' },
            detailTwo: { type: 'image', label: 'Detail picture, second', default: { assetId: null, alt: '' } },
            detailTwoCaption: { type: 'string', label: 'Detail picture, second: caption', default: '' }
          },
          cardFields: ['role', 'year'],
          archiveSort: { field: 'publishedAt', direction: 'desc' },
          browse: { filters: ['terms.categories'] }
        },
        entryLayout: 'freelance-designer-case',
        archiveLayout: 'freelance-designer-work',
        inMenu: true,
        entries: [
          {
            title: 'Saltmarsh Press: a coastal book series',
            slug: 'saltmarsh-press',
            terms: { categories: ['editorial'] },
            publishedAt: '2026-09-10',
            draft: false,
            authors: [{ credit: 'Alex Rowan' }],
            excerpt: 'A cover and interior system for a small press that publishes short books about the coast, built so each new title slots in without a new brief.',
            featuredImage: sampleRef('ar-saltmarsh-cover'),
            values: {
              client: 'Saltmarsh Press (fictional demo client)',
              role: 'Lead designer',
              collaborators: 'The press’s editor, who proofed every proof; a small offset printer',
              scope: 'Series identity, three covers, interior template, print files',
              year: '2026',
              detailOne: sampleImage('ar-saltmarsh-spread'),
              detailOneCaption: 'An open spread, with the generous margins the series is built on.',
              detailTwo: sampleImage('ar-saltmarsh-detail'),
              detailTwoCaption: 'The embossed spine, set to read the same way on every title.'
            },
            body: [
              '## The problem',
              'Saltmarsh Press publishes short books about the coast: essays, field notes and one memoir. Its first covers had been made one at a time, by whoever was free, so a shelf of four looked like four different publishers. The press wanted a series system that new titles could slot into without a fresh brief each time, and one that still looked considered at thumbnail size on a phone.',
              '## Decisions',
              'Type does the work. Each cover is one letterform from the series typeface in black, cropped so large that only its curves and counters are left, running off the edge so the trim size becomes part of the picture. Colour carries the series: each title gets its own ground (marsh green, bone, rust), and the same two small blocks of violet and lime mark every book as Saltmarsh’s, so the three look right together on a table rather than only on their own.',
              'Inside, I kept the margins generous and the running heads small, because most of these books are read slowly, outdoors, with one hand. I also fixed a rule that the spine reads in the same direction on every title, so they stack on a shelf. Small decisions like that are the series.',
              '## What was made',
              'Three paperback covers, an interior template with styles for essays, notes and captions, an embossing and spine specification for the printer, and a one-page guide that tells the press how to add the fourth book without me. All files were prepared for the printer, who proofed them with me.'
            ].join('\n\n')
          },
          {
            title: 'Tern & Co.: packaging for a small tea brand',
            slug: 'tern-and-co',
            terms: { categories: ['identity', 'packaging'] },
            publishedAt: '2026-05-06',
            draft: false,
            authors: [{ credit: 'Alex Rowan' }],
            excerpt: 'A bird mark, tins, pouches and inserts for a tea blender that sells at markets and through a few shops, designed to reproduce cheaply in short runs.',
            featuredImage: sampleRef('ar-tern-cover'),
            values: {
              client: 'Tern & Co. (fictional demo client)',
              role: 'Brand and packaging designer',
              collaborators: 'A tin supplier for the lids; a small print shop for the cards and wrap',
              scope: 'Identity, bird mark, tin and pouch packaging, inserts',
              year: '2025',
              detailOne: sampleImage('ar-tern-detail'),
              detailOneCaption: 'The bird mark, debossed into a tin lid.',
              detailTwo: sampleImage('ar-tern-flatlay'),
              detailTwoCaption: 'Card inserts and tissue wrap for the first blends.'
            },
            body: [
              '## The problem',
              'Tern & Co. blends and sells tea in small batches, mostly at markets and to a handful of independent shops. The packaging had been bought off the shelf and labelled by hand. They needed something that could be reproduced cheaply in short runs, that felt like one brand across tins, pouches and inserts, and that left room for new blends without a redesign.',
              '## Decisions',
              'The mark is a stylised tern drawn from a few straight cuts, so it can be debossed, stamped or printed in one colour with no loss. Each blend gets its own colour on the same pale stock, with the name set in the same place every time, so a new flavour means changing an ink and a word.',
              'I limited the print to two colours because short runs get expensive quickly, and I tested the mark at stamp size before anything else. The tissue and card inserts carry short, plain instructions for brewing rather than copy about the leaf.',
              '## What was made',
              'The bird mark and wordmark, deboss artwork for the tin lids, pouch labels, card inserts and tissue wrap for the first blends, a one-sheet colour and type guide, and print-ready files prepared to each supplier’s specification.'
            ].join('\n\n')
          },
          {
            title: 'Common Ground: an app for a community garden network',
            slug: 'common-ground',
            terms: { categories: ['product'] },
            publishedAt: '2026-01-22',
            draft: false,
            authors: [{ credit: 'Alex Rowan' }],
            excerpt: 'Flows, wireframes and screens for a small app that helps volunteers share watering rotas and plots, drawn so one volunteer developer could build it.',
            featuredImage: sampleRef('ar-commonground-cover'),
            values: {
              client: 'Common Ground (fictional demo client)',
              role: 'Product designer',
              collaborators: 'A volunteer developer; two garden coordinators and a handful of members, interviewed at the gardens',
              scope: 'Research, user flows, wireframes, interface design, handoff notes',
              year: '2025',
              detailOne: sampleImage('ar-commonground-detail'),
              detailOneCaption: 'Wireframing the rota screen on grid paper.',
              detailTwo: sampleImage('ar-commonground-flow'),
              detailTwoCaption: 'The whole app as a user flow, laid out on cards and string.'
            },
            body: [
              '## The problem',
              'Common Ground connects several community gardens. Rotas lived in group chats and on a laminated sheet in a shed, so plots changed hands by word of mouth and watering gaps went unnoticed until something wilted. The volunteers wanted a small app, built by one developer in spare hours, so the design had to be easy to build as well as easy to use.',
              '## Decisions',
              'I started at the gardens, talking to the coordinators and a few members, and drew the whole thing as flows on cards and string before opening any design software. That showed that most people only did two things: check whose turn it was to water, and ask about a plot. So the app opens on the week’s rota and everything else sits one tap away.',
              'Type is large and contrast is strong, because people use it outdoors in bright light with dirty hands. I kept the component set to a handful of pieces so the developer could finish it in one go.',
              '## What was made',
              'User-flow diagrams, wireframes, the interface design for the core screens and a small component library, plus notes written for the developer explaining the reasoning behind each screen.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Discuss a project', ctaLink: pageLink('contact') })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Identity, editorial and product design for small teams with big ideas.',
        contact: [{ label: 'Discuss a project', link: pageLink('contact') }, { label: 'hello@example.com', link: EMAIL }],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
