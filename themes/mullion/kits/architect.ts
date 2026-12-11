/**
 * The Architect kit: Fieldline Architecture, a fictional small practice. Home opens on a project; Projects is the
 * archive, with a page for each; Practice, Services and Process say how the practice works; Journal holds the
 * practice's writing; Contact finishes it. Every project is a concept study and says so: nothing here is built, and no
 * client, award or completed work is claimed.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { NO_LINK, choices, facts, projectFields, shots, statusValue } from './common';

const DESCRIPTION = '{siteName} is a small architecture practice designing houses, extensions and small public buildings. The projects shown are concept studies.';

const answer = (text: string) => [{ type: 'p', spans: [{ text }] }];
const CONCEPT = statusValue('Concept study');

export const ARCHITECT_KIT: SiteKit = siteKit(
  {
    id: 'mullion-architect',
    name: 'Architect',
    description: 'A small architecture practice: projects first, a page for each with its plan and facts, then practice, services, process, a journal and an enquiry form.',
    siteTypes: ['portfolio', 'business'],
    tags: ['architecture', 'residential', 'built-environment', 'design'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Houses, extensions and small public buildings in brick, timber and lime.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Architecture',
          heading: 'Houses and small buildings, drawn for the people who will use them',
          lead: 'Fieldline designs homes, extensions and community buildings in honest materials. The projects below are concept studies that show how we think.',
          primaryLabel: 'Discuss your project',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See projects',
          secondaryLink: collectionLink('projects'),
          image: sampleImage('ar-long-1', 'A long low timber-clad house in a meadow at dusk, with warm light in the windows')
        }),
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'Concept projects',
          lead: 'Unbuilt studies. Each says what it is for, where it would stand, and what we would need to know to build it.',
          collection: '@collection:projects',
          count: 6,
          columns: '3',
          imageShape: '3/2',
          showExcerpt: false,
          showCategories: true,
          showDate: false,
          showAuthor: false
        }, { variant: { layout: 'grid' } }),
        b.place('content.media', {
          eyebrow: 'How we work',
          heading: 'We draw the plan last',
          body: [
            'A good plan comes from understanding light, the ground and how a household moves through a day. We start with the site and the brief, build a model, and only then draw rooms.',
            'Every project here began that way, as a study of a real kind of site and a real kind of client.'
          ],
          image: sampleImage('ar-model', 'A wood and card study model of a house on a desk beside pencils and tracing paper'),
          actionLabel: 'Our process',
          actionLink: pageLink('process'),
          linkLabel: ''
        }, { variant: { layout: 'media-end' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Thinking about a house or an extension?', lead: 'Tell us about the site and what you would like to change.', primaryLabel: 'Discuss your project', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'practice', title: 'Practice', route: '/practice/', description: 'Who is behind Fieldline Architecture and how the practice works.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Practice', lead: 'A small studio, so the people you meet are the people who draw.' }),
        b.place('content.text', {
          eyebrow: '',
          heading: '',
          body: ['Fieldline is a two-person practice. We take on a few projects at a time so each is designed, not processed.', 'We prefer materials that age well: brick, timber, lime and zinc. We prefer plans that make daily life easier before they make a good picture.', 'The projects on this site are concept studies. We use them to test ideas openly, and we label them as unbuilt wherever they appear.'].join('\n\n')
        }),
        b.place('team.grid', {
          eyebrow: '',
          heading: 'The studio',
          lead: '',
          people: [
            { id: 'p-1', portrait: sampleImage('ar-person-1', 'A woman architect in her forties in a plain shirt, standing in a bright studio'), name: 'Ines Calder', role: 'Architect, founder', bio: 'Leads design and the first conversation with every client.', link: NO_LINK },
            { id: 'p-2', portrait: sampleImage('ar-person-2', 'A man architect in his fifties at a drawing table'), name: 'Tomas Wren', role: 'Architect', bio: 'Leads technical design and works with builders on site.', link: NO_LINK }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { heading: 'Would you like to work together?', lead: '', primaryLabel: 'Discuss your project', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'What Fieldline Architecture can do for a house, an extension or a small building.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Services', lead: 'Work can be taken in stages or as a whole, from the first sketch to the final inspection.' }),
        b.place('features.grid', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { id: 's-1', icon: 'compass', image: { assetId: null, alt: '' }, title: 'Feasibility and brief', description: 'A survey of the site, a conversation about how you live, and a written brief with a realistic range of cost and time.', linkLabel: '', link: NO_LINK },
            { id: 's-2', icon: 'ruler', image: { assetId: null, alt: '' }, title: 'Concept and planning', description: 'Models, sketches and drawings that settle the design and support a planning application.', linkLabel: '', link: NO_LINK },
            { id: 's-3', icon: 'hammer', image: { assetId: null, alt: '' }, title: 'Technical design and site', description: 'Drawings a builder can price and build from, and visits during construction to see them followed.', linkLabel: '', link: NO_LINK },
            { id: 's-4', icon: 'file-text', image: { assetId: null, alt: '' }, title: 'Advice by the hour', description: 'A second opinion on a plan, a builder’s quote or a planning decision, without commissioning a full design.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { layout: 'two-columns' } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions',
          lead: '',
          items: [
            { id: 'q-1', question: 'How are fees set?', answer: answer('As a fixed fee for each stage, agreed before the stage begins, so you can decide stage by stage whether to go on.') },
            { id: 'q-2', question: 'Do you work on small jobs?', answer: answer('Yes. An extension or a loft can be as interesting as a new house, and a good plan matters more the less space there is.') },
            { id: 'q-3', question: 'Can you work outside your own area?', answer: answer('Within reason. Site visits are part of the work, so the first conversation covers travel.') }
          ],
          structuredData: false
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { heading: 'Discuss your project', lead: 'A short description of the site is enough to start.', primaryLabel: 'Discuss your project', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'process', title: 'Process', route: '/process/', description: 'The four stages of a Fieldline project.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Process', lead: 'Four stages, each ending with something you can hold and decide on.' }),
        b.place('content.steps', {
          eyebrow: '',
          heading: '',
          lead: '',
          steps: [
            { id: 'st-1', icon: 'compass', title: 'Brief', description: 'We visit the site, listen, and write down what the building has to do. You receive a short brief and a range for cost and time.' },
            { id: 'st-2', icon: 'box', title: 'Concept', description: 'A study model and sketches test two or three ideas. You choose one to develop.' },
            { id: 'st-3', icon: 'ruler', title: 'Design development', description: 'Plans, sections and a materials palette are resolved and agreed, and the application is prepared.' },
            { id: 'st-4', icon: 'hammer', title: 'Delivery', description: 'Drawings for the builder, then regular visits to see the work built as drawn.' }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'A model before a plan',
          body: 'We build a study model at the start of every project. It is the quickest way to see light, mass and the way a building sits on its ground.',
          image: sampleImage('ar-model', 'A wood and card study model of a house on a desk beside pencils and tracing paper'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: ''
        }, { variant: { tone: 'muted', layout: 'media-end' } }),
        b.place('cta.banner', { heading: 'Begin with a conversation', lead: '', primaryLabel: 'Discuss your project', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Discuss a project with Fieldline Architecture.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Discuss your project', lead: 'A few lines about the site and what you would like to change are enough. We reply within three working days.' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: '',
          lead: '',
          fields: [
            { id: 'f-name', label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
            { id: 'f-email', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { id: 'f-type', label: 'Type of project', name: 'type', type: 'select', required: true, options: choices('New house\nExtension or alteration\nSmall public or commercial building\nAdvice only'), placeholder: '' },
            { id: 'f-site', label: 'Where is the site?', name: 'site', type: 'text', required: false, placeholder: '' },
            { id: 'f-time', label: 'When would you like to begin?', name: 'timing', type: 'select', required: false, options: choices('As soon as possible\nIn the next six months\nWithin a year\nJust exploring'), placeholder: '' },
            { id: 'f-budget', label: 'Budget, if you have one in mind', name: 'budget', type: 'text', required: false, placeholder: '', hint: 'A rough range helps us say honestly whether the project is possible.' },
            { id: 'f-project', label: 'A project from this site you were looking at', name: 'project', type: 'text', required: false, placeholder: '' },
            { id: 'f-message', label: 'Anything else', name: 'message', type: 'textarea', required: false, placeholder: '' }
          ],
          endpoint: '',
          accessKey: '',
          submitLabel: 'Send enquiry'
        }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Or write directly',
          lead: '',
          items: [
            { id: 'c-mail', icon: 'mail', label: 'Email', value: 'studio@fieldline.example', link: { type: 'email', target: 'studio@fieldline.example' } },
            { id: 'c-place', icon: 'map-pin', label: 'Studio', value: 'Visits by appointment', link: NO_LINK }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }, { variant: { tone: 'muted' } })
      ])
    ],
    collections: [
      {
        key: 'projects',
        settings: {
          name: 'Projects',
          singularName: 'Project',
          kind: 'structured',
          hasBody: true,
          route: '/projects/',
          pages: { detail: true, archive: true },
          taxonomies: { categories: { label: 'Categories', terms: { residential: { label: 'Residential' }, commercial: { label: 'Commercial' }, community: { label: 'Community' } } } },
          fields: projectFields('Status', ['Concept study']),
          cardFields: ['place', 'status'],
          archivePreset: { layout: 'grid', columns: 3, imageShape: '3/2', show: { categories: true } },
          browse: { search: false, filters: ['terms.categories'] },
          pageSize: 12
        },
        entryLayout: 'project',
        inMenu: true,
        entries: [
          {
            title: 'Meadow House',
            terms: { categories: ['residential'] },
            publishedAt: '2026-10-02',
            draft: false,
            excerpt: 'A long, low house for a sloping meadow, planned as one room deep so every room has light on two sides.',
            featuredImage: sampleRef('ar-long-1'),
            values: {
              place: 'A meadow site (fictional)',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Type', 'New house'], ['Site', 'A sloping meadow'], ['Materials', 'Larch cladding, timber frame, zinc roof'], ['Area', 'About 180 square metres'], ['Role', 'Architect, concept design: Fieldline']]),
              pictures: shots([
                ['ar-long-1', 'The house from the meadow at dusk.'],
                ['ar-long-2', 'The main room, looking out across the meadow.']
              ])
            },
            body: ['A study for a family of four who want to be outside as much as in. The house is one room deep and a hundred feet long, so the garden is never more than a few steps away.', 'It is a concept: the site, the household and the brief are invented, and the building has not been built.'].join('\n\n')
          },
          {
            title: 'Courtyard Extension',
            terms: { categories: ['residential'] },
            publishedAt: '2026-08-21',
            draft: false,
            excerpt: 'A glazed room that turns the end of a brick terrace into a courtyard.',
            featuredImage: sampleRef('ar-court-1'),
            values: {
              place: 'A brick terrace (fictional)',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Type', 'Extension'], ['Materials', 'Brick, lime plaster, steel-framed glazing'], ['Area', 'About 28 square metres'], ['Role', 'Architect, concept design: Fieldline']]),
              pictures: shots([
                ['ar-court-1', 'The extension from the garden.'],
                ['ar-court-2', 'Inside the courtyard room.'],
                ['ar-plan', 'Ground floor plan of the house with the extension.']
              ])
            },
            body: 'A study for a family who needed a kitchen and a place to eat without losing their small garden. A glazed room and a tree make a courtyard at the back of the house, and the plan hangs on it.'
          },
          {
            title: 'Terrace House',
            terms: { categories: ['residential'] },
            publishedAt: '2026-06-30',
            draft: false,
            excerpt: 'A house that steps down a hillside, each room opening onto its own terrace.',
            featuredImage: sampleRef('ar-terrace-1'),
            values: {
              place: 'A hillside (fictional)',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Type', 'New house'], ['Site', 'A steep south-facing slope'], ['Materials', 'Board-formed concrete, timber, planted roofs'], ['Role', 'Architect, concept design: Fieldline']]),
              pictures: shots([
                ['ar-terrace-1', 'The house stepping down the slope.'],
                ['ar-terrace-2', 'The main stair and terrace, late afternoon.']
              ])
            },
            body: 'The slope sets the section. Each level steps back so the roof below becomes the garden above, and the stair doubles as the way into the valley.'
          },
          {
            title: 'Corner Bakery',
            terms: { categories: ['commercial'] },
            publishedAt: '2026-05-09',
            draft: false,
            excerpt: 'A small shopfront that is mostly window, with a lime plaster counter inside.',
            featuredImage: sampleRef('ar-corner-1'),
            values: {
              place: 'A street corner (fictional)',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Type', 'Shopfront and interior'], ['Materials', 'Oak, lime plaster, brass'], ['Role', 'Architect, concept design: Fieldline']]),
              pictures: shots([
                ['ar-corner-1', 'The corner shopfront at dusk.'],
                ['ar-corner-2', 'The counter and shelves.']
              ])
            },
            body: 'A study for a neighbourhood bakery. Everything the shop sells is on show from the pavement, and the counter is placed so the oven can be seen from the door.'
          },
          {
            title: 'Workshop Studio',
            terms: { categories: ['commercial'] },
            publishedAt: '2026-03-18',
            draft: false,
            excerpt: 'A studio raised above a workshop yard, under a single zinc roof.',
            featuredImage: sampleRef('ar-studio-1'),
            values: {
              place: 'A workshop yard (fictional)',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Type', 'Studio building'], ['Materials', 'Timber frame, plywood lining, zinc roof'], ['Role', 'Architect, concept design: Fieldline']]),
              pictures: shots([
                ['ar-studio-1', 'The studio above the yard.'],
                ['ar-studio-2', 'The long worktable under the rooflight.']
              ])
            },
            body: 'A study for a makers’ studio. The workshop stays at ground level; the drawing and meeting room above is lit entirely from the roof.'
          },
          {
            title: 'Orchard Pavilion',
            terms: { categories: ['community'] },
            publishedAt: '2025-12-04',
            draft: false,
            excerpt: 'An open timber pavilion and a long table for a village orchard.',
            featuredImage: sampleRef('ar-orchard-1'),
            values: {
              place: 'A village orchard (fictional)',
              year: '2025',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Type', 'Community pavilion'], ['Materials', 'Oak frame, timber roof, gravel floor'], ['Role', 'Architect, concept design: Fieldline']]),
              pictures: shots([
                ['ar-orchard-1', 'The pavilion in the orchard, evening.'],
                ['ar-orchard-2', 'A pegged joint at the top of a column.']
              ])
            },
            body: 'A shelter for harvest suppers and work parties. The frame is pegged oak, cut so it can be built by a small crew and repaired by anyone.'
          }
        ]
      },
      {
        key: 'journal',
        settings: {
          name: 'Journal',
          singularName: 'Article',
          kind: 'editorial',
          route: '/journal/',
          taxonomies: { categories: { label: 'Categories', terms: { practice: { label: 'Practice' }, materials: { label: 'Materials' } } } },
          archivePreset: { layout: 'standard', imageShape: '3/2', show: { excerpt: true, date: true, categories: true } },
          pageSize: 10
        },
        entryLayout: 'article',
        inMenu: true,
        entries: [
          {
            title: 'Why we draw the plan last',
            terms: { categories: ['practice'] },
            publishedAt: '2026-11-03',
            draft: false,
            authors: [{ credit: 'Ines Calder' }],
            excerpt: 'A plan is the last thing to settle, not the first.',
            featuredImage: sampleRef('ar-model'),
            body: ['Most people expect an architect to start with a plan. We start with a model, a section and a walk around the site.', 'A plan shows rooms. A model shows light, mass and the way a building meets the ground. Once those are right the plan nearly draws itself.'].join('\n\n')
          },
          {
            title: 'Lime plaster, honestly',
            terms: { categories: ['materials'] },
            publishedAt: '2026-09-10',
            draft: false,
            authors: [{ credit: 'Tomas Wren' }],
            excerpt: 'What lime plaster is good at, what it is not, and why we keep specifying it.',
            featuredImage: sampleRef('ar-court-2'),
            body: ['Lime plaster breathes, ages gracefully and takes light well. It also marks, needs a skilled plasterer and cannot be rushed.', 'We specify it where the wall will be looked at closely and left alone: a courtyard, a stair, a counter.'].join('\n\n')
          },
          {
            title: 'Small buildings, long tables',
            terms: { categories: ['practice'] },
            publishedAt: '2026-07-14',
            draft: false,
            authors: [{ credit: 'Ines Calder' }],
            excerpt: 'Why a few of our concept studies are pavilions with a table in them.',
            featuredImage: sampleRef('ar-orchard-1'),
            body: 'A table is the smallest building a community needs. Several of the studies on this site began as a table and a roof, and grew only as far as the use demanded.'
          }
        ]
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Discuss your project', ctaLink: pageLink('contact') })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Architecture for houses and small buildings. Projects shown are concept studies.',
        copyright: '© {year} {siteName}.',
        contact: [{ id: 'footer-mail', label: 'studio@fieldline.example', link: { type: 'email', target: 'studio@fieldline.example' } }]
      })
    ]
  }
);
