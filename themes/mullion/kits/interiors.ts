/**
 * The Interior designer kit: Stillform Interiors, a fictional studio. Home leads with a room; Projects is the archive,
 * with a page for each; Services lists three ways of working, each with a page of its own; Approach, About and
 * Contact finish it. Every project is a concept interior, and nothing claims a before-and-after, a client or an award.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { NO_LINK, type NavLink, shellFor, enquiry, choices, facts, projectFields, shots, statusValue, OVER_RULED_LIST } from './common';

const DESCRIPTION = '{siteName} is an independent interior design studio making calm, practical rooms. The projects shown are concept interiors.';

const CONCEPT = statusValue('Concept interior');

const NAV: NavLink[] = [['Projects', collectionLink('projects')], ['Services', pageLink('services')], ['Approach', pageLink('approach')], ['About', pageLink('about')], ['Contact', pageLink('contact')]];
const SHELL = shellFor({ nav: NAV, action: 'Arrange a consultation', actionLink: pageLink('contact'), tagline: 'Interior design for homes and small workplaces. Projects shown are concept interiors.', prompt: 'A room that needs rethinking? Tell us about it.', email: 'hello@stillform.example' });

export const INTERIORS_KIT: SiteKit = siteKit(
  {
    id: 'mullion-interiors',
    name: 'Interior designer',
    description: 'For an interior designer or decorator: opens on a room, then a featured interior and three more with a page for each showing the room and its details, the materials up close, services with a page each, the approach in four steps, an about page and an enquiry form.',
    variation: 'clay',
    siteTypes: ['portfolio', 'business'],
    tags: ['interior designer', 'interior design', 'interiors', 'decorator', 'home renovation', 'kitchen design', 'residential', 'portfolio'],
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Interiors built on colour, daylight and a few good materials.' }, (b) => [
        b.place('hero.split', {
          eyebrow: 'Interior design',
          heading: 'Colour, light, a place to sit',
          lead: 'Rooms for homes and small workplaces, built from one strong colour and very few things.',
          primaryLabel: 'Arrange a consultation',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('in-landing-1', 'A stair landing with a cobalt blue wall, an oxblood red stair and one bentwood chair'),
          captionTitle: 'Blue Landing',
          captionLink: collectionLink('projects'),
          caption: 'Concept interior, 2026',
          detail: sampleImage('in-landing-2', 'The oxblood red handrail against white plaster and the cobalt wall'),
          detailCaption: 'Oxblood steel against cobalt limewash'
        }),
        // The rooms come straight after the opening room: one large, then two more as a pair.
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'Concept interiors',
          lead: 'Rooms we have designed on paper, each with the materials it is made from.',
          collection: '@collection:projects',
          count: 3,
          columns: '3',
          imageShape: 'auto',
          showExcerpt: false,
          showCategories: true,
          showDate: false,
          showAuthor: false,
          linkLabel: 'All projects',
          link: collectionLink('projects')
        }, { variant: { layout: 'sequence' } }),
        // Then the materials up close, on the soft ground: a smaller picture than the rooms, so the page goes from the
        // room to what it is made of.
        b.place('content.media', {
          points: [],
          eyebrow: 'Materials first',
          heading: 'We choose what you will touch before we draw what you will see',
          body: ['Every project starts on a table of samples: timber, plaster, cloth, stone, and the one colour the room will be known by.', 'It keeps the choices honest. The finished room holds nothing that was not on the table.'],
          image: sampleImage('in-materials', 'Material samples laid flat on plaster: oak, cobalt limewash, oxblood linen, stone and a brass offcut'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: 'Our approach',
          link: pageLink('approach')
        }, { variant: { tone: 'muted', layout: 'default' }, overrides: { container: { base: { 'var:pictureShare': 5 } } } }),
        // The three ways of working as a ruled index, each leading to its own page.
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'Ways of working',
          lead: '',
          collection: '@collection:services',
          count: 3,
          columns: '3',
          imageShape: '3/2',
          showExcerpt: true,
          showCategories: false,
          showDate: false,
          showAuthor: false,
          linkLabel: 'Services',
          link: pageLink('services')
        }, { variant: { layout: 'text' } })
      ]),
      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'Full interior design, single-room design and consultations.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Services', lead: 'Three ways of working, from a single conversation to a whole home.' }),
        b.place('blog.posts', {
          eyebrow: '',
          heading: '',
          // No section heading: the page title above is its heading, so each service's name is the next level down.
          headingLevel: 'h1',
          lead: '',
          collection: '@collection:services',
          count: 6,
          columns: '3',
          imageShape: '3/2',
          showExcerpt: true,
          showCategories: false,
          showDate: false,
          showAuthor: false,
          showReadMore: true,
          readMoreLabel: 'What it includes'
        }, { variant: { layout: 'alternating' } })
      ]),
      kitPage({ key: 'approach', title: 'Approach', route: '/approach/', description: 'How a Stillform project runs, step by step.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Approach', lead: 'Four steps, each ending with something to look at and decide.' }, OVER_RULED_LIST),
        b.place('content.steps', {
          eyebrow: '',
          heading: '',
          // No section heading: the page title above is its heading, so each step's title is the next level down.
          headingLevel: 'h1',
          lead: '',
          steps: [
            { id: 'st-1', title: 'Listen', description: 'A visit and a long conversation about how the room is used, and what you would happily leave behind.' },
            { id: 'st-2', title: 'Choose materials', description: 'A table of samples and a short palette, so decisions are made with the real thing in your hand.' },
            { id: 'st-3', title: 'Design the room', description: 'Plans, elevations and a schedule of finishes, with lighting and storage settled on paper.' },
            { id: 'st-4', title: 'Make it', description: 'We brief the trades, source the pieces and visit during the work, until the room is handed over.' }
          ],
          actionLabel: '',
          actionLink: NO_LINK
        }, { variant: { layout: 'default' } }),
        // One picture with its words beside it, rather than a gallery of one that leaves half its band empty.
        b.place('content.media', {
          points: [],
          eyebrow: '',
          heading: 'On the sample table',
          body: ['Each room is decided on a table like this one: the timber, plaster, fabric and stone laid out together, in the light of the room they are for.'],
          image: sampleImage('in-materials', 'Material samples laid flat on plaster: oak, cobalt limewash, oxblood linen, stone and a brass offcut'),
          caption: 'Oak veneer, limewash, linen, stone tile and a brass offcut, for a living room.',
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: ''
        }, { variant: { tone: 'muted', layout: 'media-end' } })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The designer behind Stillform Interiors.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'About the studio', lead: 'One designer, a small network of makers and a table of samples.' }),
        b.place('content.media', {
          points: [],
          eyebrow: '',
          heading: 'Quiet rooms, made carefully',
          body: ['Stillform is a one-person studio, working with a few trusted joiners, plasterers and upholsterers. It takes on a handful of projects each year.', 'The studio’s rooms are neutral and warm, built around natural materials and good light, and kept simple enough to be lived in rather than looked at.'],
          image: sampleImage('in-person', 'The designer in a bright room'),
          actionLabel: '',
          actionLink: NO_LINK,
          linkLabel: ''
        }, {
          // A portrait is upright, so it is shown upright and uncut, the picture and the copy in equal halves.
          overrides: { container: { base: { 'var:pictureShare': 5 } }, media: { base: { aspectRatio: '4/5' } } }
        }),
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'Recent rooms',
          lead: '',
          collection: '@collection:projects',
          count: 3,
          columns: '3',
          imageShape: 'auto',
          showExcerpt: false,
          showCategories: true,
          showDate: false,
          showAuthor: false,
          linkLabel: 'All projects',
          link: collectionLink('projects')
        }, { variant: { layout: 'masonry' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Arrange a consultation with Stillform Interiors.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Arrange a consultation', lead: 'Tell us about the room and what you would like to change. We reply within three working days.' }),
        enquiry(
          b,
          {
            heading: 'Write directly',
            items: [
              { id: 'c-mail', icon: 'mail', label: 'Email', value: 'hello@stillform.example', link: { type: 'email', target: 'hello@stillform.example' } },
              { id: 'c-place', icon: 'map-pin', label: 'Studio', value: 'Consultations at your home or by video', link: NO_LINK }
            ]
          },
          {
            heading: 'Tell us about the room',
            fields: [
              { id: 'f-name', label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
              { id: 'f-email', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
              { id: 'f-service', label: 'Which service interests you?', name: 'service', type: 'select', required: true, options: choices('Full interior design\nSingle-room design\nConsultation and sourcing\nNot sure yet'), placeholder: '' },
              { id: 'f-message', label: 'Which rooms, and what would you like to change?', name: 'message', type: 'textarea', required: true, placeholder: '', hint: 'How the room is used now, what does not work, and the town or area it is in is enough to start.' },
              { id: 'f-time', label: 'When would you like to begin?', name: 'timing', type: 'select', required: false, options: choices('Within three months\nIn three to twelve months\nMore than a year away\nJust exploring'), placeholder: '' },
              { id: 'f-budget', label: 'Budget, if you have one in mind', name: 'budget', type: 'text', required: false, placeholder: '', hint: 'A rough range helps us suggest the right way to work.' }
            ],
            submitLabel: 'Send enquiry'
          }
        )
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
        entryLayout: 'room',
        archiveLayout: 'room-index',
        inMenu: true,
        entries: [
          {
            title: 'Red Galley',
            terms: { categories: ['kitchens'] },
            publishedAt: '2026-11-04',
            draft: false,
            excerpt: 'A one-wall kitchen in oxblood lacquer and terrazzo, with a single cobalt lamp.',
            featuredImage: sampleRef('in-galley-1'),
            values: {
              place: 'Top-floor flat, one long wall',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Year', '2026'], ['Rooms', 'Kitchen'], ['Materials', 'Lacquered doors, terrazzo, oak floor'], ['Palette', 'Oxblood, white, cobalt'], ['Role', 'Interior design: Stillform']]),
              pictures: shots([
                ['in-galley-1', 'The whole kitchen on one wall, in afternoon sun.'],
                ['in-materials', 'The samples it was chosen from.']
              ])
            },
            body: 'A study for a kitchen seen from the sofa. Everything that stores, cooks or washes is behind one colour, so the room has one thing to look at and nothing to tidy.'
          },
          {
            title: 'Blue Landing',
            terms: { categories: ['living'] },
            publishedAt: '2026-01-30',
            draft: false,
            excerpt: 'A stair landing in cobalt limewash, with an oxblood rail and one chair.',
            featuredImage: sampleRef('in-landing-1'),
            values: {
              place: 'Stair landing, town house',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Year', '2026'], ['Rooms', 'Hall and stair'], ['Materials', 'Limewash, painted steel, oak'], ['Palette', 'Cobalt, oxblood, chalk'], ['Role', 'Interior design: Stillform']]),
              pictures: shots([
                ['in-landing-1', 'The landing in late morning, one chair at the turn of the stair.'],
                ['in-landing-2', 'The steel rail against the limewashed wall.']
              ])
            },
            body: 'A study for the part of a house people only pass through. Two colours and the sun do the work, and the chair gives anyone a reason to stop.'
          },
          {
            title: 'Garden Flat',
            terms: { categories: ['living'] },
            publishedAt: '2026-10-06',
            draft: false,
            excerpt: 'A garden-level living room opened to the garden, in limewash, linen and oak.',
            featuredImage: sampleRef('in-flat-1'),
            values: {
              place: 'Ground-floor flat, terraced street',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Year', '2026'], ['Rooms', 'Living room'], ['Materials', 'Limewash, linen, oak, wool'], ['Palette', 'Chalk, oatmeal, oak'], ['Role', 'Interior design: Stillform']]),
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
              place: 'Family house, rear of the ground floor',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Year', '2026'], ['Rooms', 'Kitchen'], ['Materials', 'Oak, honed limestone, brass'], ['Palette', 'Oak and stone'], ['Role', 'Interior design: Stillform']]),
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
            publishedAt: '2026-10-20',
            draft: false,
            excerpt: 'A small room of shelves, an armchair and a lamp.',
            featuredImage: sampleRef('in-reading-1'),
            values: {
              place: 'Upstairs box room, terraced house',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Year', '2026'], ['Materials', 'Oak, wool, ceramic'], ['Role', 'Interior design: Stillform']]),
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
              place: 'Garden outbuilding',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Year', '2026'], ['Materials', 'Oak, plaster, linen'], ['Role', 'Interior design: Stillform']]),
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
              place: 'Second bedroom, cottage',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept interior'], ['Year', '2026'], ['Rooms', 'Bedroom'], ['Materials', 'Limewash, linen, wool, oak'], ['Role', 'Interior design: Stillform']]),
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
          // Under the Services page's own address, so its link stays marked on each service's page.
          route: '/services/',
          pages: { detail: true, archive: false },
          fields: projectFields('Suits', ['Whole home', 'One room', 'Advice']),
          cardFields: [],
          pageSize: 12
        },
        entryLayout: 'service',
        entries: [
          {
            title: 'Full interior design',
            publishedAt: '2026-03-03',
            draft: false,
            excerpt: 'Every room designed together: brief, concept, materials, plans, sourcing and site visits, decided a stage at a time.',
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
            excerpt: 'One living room, kitchen or study: a plan, a palette and a schedule of what to buy, to carry out yourself or with us.',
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
            excerpt: 'A morning at your home with a table of samples, and a short written note on what to do first.',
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
  SHELL
);
