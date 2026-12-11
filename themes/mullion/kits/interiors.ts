/**
 * The Interior designer kit: Stillform Interiors, a fictional studio. Home leads with a room; Projects is the archive,
 * with a page for each; Services lists three ways of working, each with a page of its own; Approach, About and
 * Contact finish it. Every project is a concept interior, and nothing claims a before-and-after, a client or an award.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { NO_LINK, choices, facts, projectFields, shots, statusValue } from './common';

const DESCRIPTION = '{siteName} is an independent interior design studio making calm, practical rooms. The projects shown are concept interiors.';

const CONCEPT = statusValue('Concept interior');

export const INTERIORS_KIT: SiteKit = siteKit(
  {
    id: 'mullion-interiors',
    name: 'Interior designer',
    description: 'An interior design studio: rooms first, a page for each project with its materials, services with a page each, the approach and an enquiry form.',
    siteTypes: ['portfolio', 'business'],
    tags: ['interiors', 'interior-design', 'residential', 'commercial-design'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Calm, practical interiors in oak, lime and linen.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Interior design',
          heading: 'Rooms that are easy to live in',
          lead: 'Stillform designs homes and small workplaces from the materials up: oak, lime, linen and stone, chosen to be touched every day.',
          primaryLabel: 'Arrange a consultation',
          primaryLink: pageLink('contact'),
          secondaryLabel: 'See projects',
          secondaryLink: collectionLink('projects'),
          image: sampleImage('in-flat-1', 'A garden-flat living room with a linen sofa, limewashed walls and tall doors to a small garden')
        }),
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'Concept interiors',
          lead: 'Rooms we have designed on paper, each with the materials it is made from.',
          collection: '@collection:projects',
          count: 5,
          columns: '3',
          imageShape: '4/3',
          showExcerpt: false,
          showCategories: true,
          showDate: false,
          showAuthor: false
        }, { variant: { layout: 'grid' } }),
        b.place('content.media', {
          eyebrow: 'Materials first',
          heading: 'We choose what you will touch before we draw what you will see',
          body: ['Every project starts on a table of samples: timber, plaster, fabric, stone. The room follows from what feels right in the hand.', 'It keeps choices honest, and it keeps the finished room calm.'],
          image: sampleImage('in-materials', 'Material samples laid flat on plaster: oak veneer, limewash, linen, stone tile and a brass offcut'),
          actionLabel: 'Our approach',
          actionLink: pageLink('approach'),
          linkLabel: ''
        }, { variant: { layout: 'media-end' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'A room that needs rethinking?', lead: 'Tell us about it and we will suggest a first step.', primaryLabel: 'Arrange a consultation', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'Full interior design, single-room design and consultations.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Services', lead: 'Three ways of working, from a single conversation to a whole home.' }),
        b.place('blog.posts', {
          eyebrow: '',
          heading: '',
          lead: '',
          collection: '@collection:services',
          count: 6,
          columns: '3',
          imageShape: '3/2',
          showExcerpt: true,
          showCategories: false,
          showDate: false,
          showAuthor: false
        }, { variant: { layout: 'grid' } }),
        b.place('cta.banner', { heading: 'Not sure which fits?', lead: 'A consultation is the place to begin, whatever the size of the project.', primaryLabel: 'Arrange a consultation', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { tone: 'muted' } })
      ]),
      kitPage({ key: 'approach', title: 'Approach', route: '/approach/', description: 'How a Stillform project runs, step by step.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Approach', lead: 'Four steps, each ending with something to look at and decide.' }),
        b.place('content.steps', {
          eyebrow: '',
          heading: '',
          lead: '',
          steps: [
            { id: 'st-1', icon: 'message-circle', title: 'Listen', description: 'A visit and a long conversation about how the room is used, and what you would happily leave behind.' },
            { id: 'st-2', icon: 'palette', title: 'Choose materials', description: 'A table of samples and a short palette, so decisions are made with the real thing in your hand.' },
            { id: 'st-3', icon: 'ruler', title: 'Design the room', description: 'Plans, elevations and a schedule of finishes, with lighting and storage settled on paper.' },
            { id: 'st-4', icon: 'sofa', title: 'Make it', description: 'We brief the trades, source the pieces and visit during the work, until the room is handed over.' }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }),
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'On the sample table',
          lead: '',
          images: [{ id: 'g-1', image: sampleImage('in-materials', 'Material samples laid flat on plaster: oak veneer, limewash, linen, stone tile and a brass offcut'), caption: 'Oak veneer, limewash, linen, stone tile and a brass offcut, for a living room.', action: 'image' }]
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', { heading: 'Begin with a consultation', lead: '', primaryLabel: 'Arrange a consultation', primaryLink: pageLink('contact'), secondaryLabel: '' })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The designer behind Stillform Interiors.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'About the studio', lead: 'One designer, a small network of makers and a table of samples.' }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'Quiet rooms, made carefully',
          body: ['Stillform is a one-person studio, working with a few trusted joiners, plasterers and upholsterers. It takes on a handful of projects each year.', 'The studio’s rooms are neutral and warm, built around natural materials and good light, and kept simple enough to be lived in rather than looked at.'],
          image: sampleImage('in-person', 'The designer in a bright room'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: ''
        }),
        b.place('cta.banner', { heading: 'Would you like to talk?', lead: '', primaryLabel: 'Arrange a consultation', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { tone: 'muted' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Arrange a consultation with Stillform Interiors.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Arrange a consultation', lead: 'Tell us about the room and what you would like to change. We reply within three working days.' }),
        b.place('contact.form', {
          eyebrow: '',
          heading: '',
          lead: '',
          fields: [
            { id: 'f-name', label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
            { id: 'f-email', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { id: 'f-service', label: 'Which service interests you?', name: 'service', type: 'select', required: true, options: choices('Full interior design\nSingle-room design\nConsultation and sourcing\nNot sure yet'), placeholder: '' },
            { id: 'f-rooms', label: 'Which rooms?', name: 'rooms', type: 'text', required: false, placeholder: '' },
            { id: 'f-time', label: 'When would you like to begin?', name: 'timing', type: 'select', required: false, options: choices('As soon as possible\nIn the next six months\nWithin a year\nJust exploring'), placeholder: '' },
            { id: 'f-budget', label: 'Budget, if you have one in mind', name: 'budget', type: 'text', required: false, placeholder: '' },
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
            { id: 'c-mail', icon: 'mail', label: 'Email', value: 'hello@stillform.example', link: { type: 'email', target: 'hello@stillform.example' } },
            { id: 'c-place', icon: 'map-pin', label: 'Studio', value: 'Consultations at your home or by video', link: NO_LINK }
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
          taxonomies: { categories: { label: 'Categories', terms: { living: { label: 'Living' }, kitchens: { label: 'Kitchens' }, working: { label: 'Working' } } } },
          fields: projectFields('Status', ['Concept interior']),
          cardFields: ['place', 'status'],
          archivePreset: { layout: 'grid', columns: 3, imageShape: '4/3', show: { categories: true } },
          browse: { search: false, filters: ['terms.categories'] },
          pageSize: 12
        },
        entryLayout: 'project',
        inMenu: true,
        entries: [
          {
            title: 'Garden Flat',
            terms: { categories: ['living'] },
            publishedAt: '2026-10-06',
            draft: false,
            excerpt: 'A garden-level living room opened to the garden, in limewash, linen and oak.',
            featuredImage: sampleRef('in-flat-1'),
            values: {
              place: 'A garden flat (fictional)',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Rooms', 'Living room'], ['Materials', 'Limewash, linen, oak, wool'], ['Palette', 'Chalk, oatmeal, oak'], ['Role', 'Interior design: Stillform']]),
              pictures: shots([
                ['in-flat-1', 'The living room, looking to the garden doors.'],
                ['in-flat-2', 'A low oak table and a ceramic lamp.'],
                ['in-materials', 'The sample table for the room.']
              ])
            },
            body: ['A study for a ground-floor flat with tall doors and a narrow garden. The room is kept calm so the garden is the picture.', 'The palette is chalk, oatmeal and oak, with one deeper tone in the rug to hold the floor.'].join('\n\n')
          },
          {
            title: 'The Oak Kitchen',
            terms: { categories: ['kitchens'] },
            publishedAt: '2026-08-12',
            draft: false,
            excerpt: 'A family kitchen in oak and pale stone, planned around one long window.',
            featuredImage: sampleRef('in-kitchen-1'),
            values: {
              place: 'A family kitchen (fictional)',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Rooms', 'Kitchen'], ['Materials', 'Oak, honed limestone, brass'], ['Palette', 'Oak and stone'], ['Role', 'Interior design: Stillform']]),
              pictures: shots([
                ['in-kitchen-1', 'The kitchen in morning light.'],
                ['in-kitchen-2', 'An oak door with a brass pull, beside the stone worktop.']
              ])
            },
            body: 'The cooking happens on one wall, under the window; the other is storage, hidden behind oak doors. A simple plan, made warm by the detail of the handles and the edge of the stone.'
          },
          {
            title: 'Reading Room',
            terms: { categories: ['living'] },
            publishedAt: '2026-06-24',
            draft: false,
            excerpt: 'A small room of shelves, an armchair and a lamp.',
            featuredImage: sampleRef('in-reading-1'),
            values: {
              place: 'A reading room (fictional)',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Rooms', 'Reading room'], ['Materials', 'Oak, wool, ceramic'], ['Role', 'Interior design: Stillform']]),
              pictures: shots([
                ['in-reading-1', 'The room in the evening.'],
                ['in-reading-2', 'Books and a ceramic bowl on the shelves.'],
                ['in-reading-3', 'The chair and a side table by the window.']
              ])
            },
            body: 'A study for a small room whose only job is to be sat in. The shelves are built in, the lamp is low, and the chair faces the window.'
          },
          {
            title: 'Studio Office',
            terms: { categories: ['working'] },
            publishedAt: '2026-04-15',
            draft: false,
            excerpt: 'A quiet working room with a long oak desk and daylight from one side.',
            featuredImage: sampleRef('in-office-1'),
            values: {
              place: 'A small studio (fictional)',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Rooms', 'Studio office'], ['Materials', 'Oak, plaster, linen'], ['Role', 'Interior design: Stillform']]),
              pictures: shots([
                ['in-office-1', 'The desk under the window.'],
                ['in-office-2', 'A lamp, a notebook and a cup.']
              ])
            },
            body: 'A room for one person to think in. The desk is long enough to spread a drawing on and bare enough to clear in a minute.'
          },
          {
            title: 'Guest Bedroom',
            terms: { categories: ['living'] },
            publishedAt: '2026-02-20',
            draft: false,
            excerpt: 'A restful room in limewash, linen and wool.',
            featuredImage: sampleRef('in-bedroom-1'),
            values: {
              place: 'A guest bedroom (fictional)',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Rooms', 'Bedroom'], ['Materials', 'Limewash, linen, wool, oak'], ['Role', 'Interior design: Stillform']]),
              pictures: shots([
                ['in-bedroom-1', 'The bed against the limewashed wall.'],
                ['in-bedroom-2', 'A bedside table with a lamp.']
              ])
            },
            body: 'A study for a room that guests should want to stay in. Nothing in it is decorative that is not also useful.'
          }
        ]
      },
      {
        key: 'services',
        settings: {
          name: 'Services',
          singularName: 'Service',
          kind: 'structured',
          hasBody: true,
          route: '/service/',
          pages: { detail: true, archive: false },
          fields: projectFields('Suits', ['Whole home', 'One room', 'Advice']),
          cardFields: [],
          pageSize: 12
        },
        entryLayout: 'project',
        entries: [
          {
            title: 'Full interior design',
            publishedAt: '2026-03-03',
            draft: false,
            excerpt: 'A whole home, from first sketch to final styling.',
            featuredImage: sampleRef('in-flat-1'),
            values: {
              status: statusValue('Whole home'),
              facts: facts([['Suits', 'A whole home or a floor of one'], ['Includes', 'Brief, concept, materials, plans, sourcing, site visits'], ['Fee', 'A fixed fee for each stage']]),
              pictures: shots([['in-flat-2', 'A corner of a living room from a whole-home project.']])
            },
            body: ['For a home that needs rethinking as a whole. We design every room together, so the materials and the light run through the house.', 'You will be asked to decide a little at a time, at the end of each stage.'].join('\n\n')
          },
          {
            title: 'Single-room design',
            publishedAt: '2026-03-02',
            draft: false,
            excerpt: 'One room, done carefully.',
            featuredImage: sampleRef('in-reading-1'),
            values: {
              status: statusValue('One room'),
              facts: facts([['Suits', 'A single living room, kitchen or study'], ['Includes', 'Brief, materials, plans, sourcing'], ['Fee', 'A fixed fee']]),
              pictures: shots([['in-reading-3', 'A chair and a side table, from a single-room project.']])
            },
            body: 'For the one room that is not working. You receive a plan, a palette and a schedule of what to buy and what to build, and you can carry it out yourself or ask us to.'
          },
          {
            title: 'Consultation and sourcing',
            publishedAt: '2026-03-01',
            draft: false,
            excerpt: 'A morning at your home, and a short written note.',
            featuredImage: sampleRef('in-materials'),
            values: {
              status: statusValue('Advice'),
              facts: facts([['Suits', 'Deciding what to do, or what to buy'], ['Includes', 'A home visit and a short written note'], ['Fee', 'A fixed fee for the visit']]),
              pictures: shots([['in-office-2', 'A desk detail, from a consultation.']])
            },
            body: 'A morning at your home with a table of samples. You leave with a short written note on what to do first, what to leave alone and where to find it.'
          }
        ]
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Arrange a consultation', ctaLink: pageLink('contact') })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Interior design for homes and small workplaces. Projects shown are concept interiors.',
        copyright: '© {year} {siteName}.',
        contact: [{ id: 'footer-mail', label: 'hello@stillform.example', link: { type: 'email', target: 'hello@stillform.example' } }]
      })
    ]
  }
);
