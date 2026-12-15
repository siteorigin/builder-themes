/**
 * The Architect kit: Fieldline Architecture, a fictional small practice. Home opens on a project; Projects is the
 * archive, with a page for each; Process leads to a first visit and an illustrated plan. Journal holds the
 * practice's writing; Contact finishes it. Every project is a concept study and says so: nothing here is built, and no
 * client, award or completed work is claimed.
 */
import { tok } from '@catalogue/dsl';
import type { SiteKit } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { InstanceNode } from '@shared/types';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { NO_LINK, type NavLink, shellFor, choices, paragraph, facts, projectFields, shots, statusValue, entry, entryLink } from './common';

/** The projects whose pictures open pages, which their captions lead to. */
const MOOR_HOUSE = 'en_mullionmoorhouse';
const ORCHARD_PAVILION = 'en_mullionorchardpavilion';
const MEADOW_HOUSE = 'en_mullionmeadowhouse';

const DESCRIPTION = '{siteName} is a two-person architecture practice designing houses, extensions and village buildings. The projects shown are concept studies.';

const CONCEPT = statusValue('Concept study');

const NAV: NavLink[] = [['Projects', collectionLink('projects')], ['Practice', pageLink('practice')], ['Services', pageLink('services')], ['Process', pageLink('process')], ['First visit', pageLink('visit'), 'sub'], ['Reading a plan', pageLink('plan'), 'sub'], ['Journal', collectionLink('journal')], ['Contact', pageLink('contact')]];
const SHELL = shellFor({ nav: NAV, action: 'Discuss your project', actionLink: pageLink('contact'), tagline: 'Architecture for houses and village buildings. Projects shown are concept studies.', prompt: 'Thinking about a house or an extension? Tell us about the site.', email: 'studio@fieldline.example', plainHeader: true });

/**
 * The three drawings share one height side by side, so they stand on one ground line under one sky. Stacked on a phone
 * the sky between them is only empty: each frame is cut down to its drawing's own height, from the ground up, at the
 * same width, so the lines keep their size and each drawing stays over its words. A replacement picture is cut the
 * same way, from its foot. The placement keeps the line stacked up to tablet for the same reason.
 */
function drawnToTheirHeight(b: ContentBuilder, id: string): string {
  const frame = (aspectRatio: string) => ({ phone: { aspectRatio } });
  const foot = { phone: { objectPosition: '50% 100%' } };
  (b.nodes[id] as InstanceNode).itemOverrides = {
    imageFrame: { list: 'items', items: { 'order-2': frame('3/1'), 'order-3': frame('4/1') } },
    cardImage: { list: 'items', items: { 'order-2': foot, 'order-3': foot } }
  };
  return id;
}

export const ARCHITECT_KIT: SiteKit = siteKit(
  {
    id: 'mullion-architect',
    name: 'Architect',
    description: 'One house fills the window. Ink drawings show the weather at each site. A small practice introduces its team, services and process with project studies, a journal, a printable site walk, an illustrated plan and an enquiry form.',
    variation: 'bright',
    siteTypes: ['portfolio', 'business'],
    tags: ['architect', 'architecture', 'architecture practice', 'residential architect', 'house extension', 'new build', 'journal', 'portfolio', 'floor plan', 'site visit'],
    sampleSiteName: 'Fieldline Architecture',
    siteDescription: DESCRIPTION,
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: 'Houses, extensions and village buildings in brick, timber and lime.' }, (b) => [
        // One building, the whole width of the window, under a single line of type.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: 'Houses for open ground',
          lead: '',
          primaryLabel: 'Discuss your project',
          primaryLink: pageLink('contact'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('ar-moor-1', 'A long house of near-black brick under a tall square chimney on a snowy moor, one person walking past'),
          frameTitle: '',
          captionTitle: 'Moor House',
          captionLink: entryLink(MOOR_HOUSE),
          caption: 'Unbuilt study in black brick, 2026'
        }, {
          variant: { width: 'full' },
          // Tall enough to hold the chimney against the sky; a phone crops to the chimney, the door and the person passing.
          overrides: { content: { base: { 'var:headingShare': 8 } }, frame: { base: { aspectRatio: '11/5' }, phone: { aspectRatio: '1/1' } }, media: { base: { objectPosition: '30% 100%' }, phone: { objectPosition: '32% 100%' } } }
        }),
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'Concept projects',
          lead: 'New houses, extensions and village buildings in brick, timber and lime. Each is an unbuilt study.',
          collection: '@collection:projects',
          count: 3,
          columns: '3',
          imageShape: 'auto',
          showExcerpt: true,
          showReadMore: false,
          showCategories: false,
          showDate: false,
          showAuthor: false,
          linkLabel: 'All projects',
          link: collectionLink('projects')
        }, { variant: { layout: 'sequence' } }),
        // The order the practice works in, drawn along one ground line: the field, the model, and only then the plan.
        drawnToTheirHeight(b, b.place('features.grid', {
          eyebrow: '',
          heading: 'Site first, model second, plan last',
          lead: '',
          items: [
            { id: 'order-1', icon: 'compass', image: sampleImage('ar-first-site', 'One person alone on an empty field holds a string level to a peg, under the dotted path of the sun'), title: 'Site', description: 'We start with the light, the ground and how your household moves through a day.', linkLabel: '', link: NO_LINK },
            { id: 'order-2', icon: 'box', image: sampleImage('ar-second-model', 'Two people bend down to look through a small model of a house on a trestle table'), title: 'Model', description: 'Then a model, small enough to pick up and rough enough to cut.', linkLabel: '', link: NO_LINK },
            { id: 'order-3', icon: 'ruler', image: sampleImage('ar-third-plan', 'A person walks away unrolling a long strip of paper, a floor plan drawn on the end they have left standing'), title: 'Plan', description: 'Only then do we draw rooms. Every study here began that way.', linkLabel: 'The four stages of a project', link: pageLink('process') }
          ]
        }, {
          variant: { layout: 'line', tone: 'muted' },
          // Stacked for every phone width, so the cut-down frames never stand side by side off one ground line.
          overrides: { grid: { phone: { gridTemplate: 'minmax(0, 1fr)' } }, imageFrame: { base: { aspectRatio: '50/27' } } }
        })),
        b.place('blog.posts', {
          eyebrow: '',
          heading: 'From the journal',
          lead: '',
          collection: '@collection:journal',
          count: 3,
          columns: '3',
          imageShape: 'auto',
          showExcerpt: true,
          showReadMore: false,
          showCategories: true,
          showDate: true,
          showAuthor: false,
          linkLabel: 'All journal entries',
          link: collectionLink('journal')
        }, {
          variant: { layout: 'text' },
          // The essays stand close under their heading. The band joins the note's above it, as neighbouring sections on
          // one ground do.
          overrides: { container: { base: { gap: tok('space.lg') } } }
        })
      ]),
      kitPage({ key: 'practice', title: 'Practice', route: '/practice/', description: 'Who is behind Fieldline Architecture and how the practice works.' }, (b) => [
        b.place('hero.screenshot', {
          eyebrow: 'Practice',
          heading: 'Two people, a few houses at a time',
          lead: 'Two drawing boards, one worktable. The people you meet are the people who draw.',
          image: sampleImage('ar-through-model', 'Ines Calder and Tomas Wren looking in through the window openings of a card model, a small card table on its floor'),
          captionTitle: '',
          captionLink: NO_LINK,
          caption: ''
        }, { variant: { width: 'full' }, overrides: { root: { base: { paddingBlockEnd: '0px' } }, frame: { phone: { aspectRatio: '5/4' } } } }),
        // Who they are, each under the window they look in by.
        b.place('team.grid', {
          eyebrow: '',
          heading: '',
          headingLevel: 'h1',
          lead: '',
          people: [
            { id: 'p-1', portrait: { assetId: null, alt: '' }, name: 'Ines Calder', role: 'Architect, founder', bio: 'Leads design and the first conversation with every client.', link: NO_LINK },
            { id: 'p-2', portrait: { assetId: null, alt: '' }, name: 'Tomas Wren', role: 'Architect', bio: 'Leads technical design and works with builders on site.', link: NO_LINK }
          ]
        }, { overrides: { root: { base: { paddingBlockStart: tok('space.md') } }, container: { base: { maxWidth: '59vw' }, phone: { maxWidth: 'none' } }, grid: { base: { columns: 2 } }, name: { base: { textStyle: tok('text.h3') } } } }),
        // The heading in the margin and the text beside it, so the opening statement sits on the grid rather than
        // leaving most of its band empty.
        b.place('content.text', {
          eyebrow: '',
          heading: 'How we work',
          body: ['Fieldline is a two-person practice. We take on a few projects at a time so each is designed, not processed.', 'We prefer materials that age well: brick, timber, lime and zinc. We prefer plans that make daily life easier before they make a good picture.', 'The projects on this site are concept studies. We use them to test ideas openly, and we label them as unbuilt wherever they appear.'].join('\n\n')
        }, { overrides: { root: { base: { paddingBlockEnd: tok('space.xl') } } } }),
        // A few houses at a time, drawn: one being carried, the next two waiting. The page ends on its ground line.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: '',
          lead: '',
          primaryLabel: '',
          secondaryLabel: '',
          image: sampleImage('ar-carry', 'Two people walk along carrying a small house between them on poles, two more houses waiting behind'),
          frameTitle: '',
          captionTitle: '',
          captionLink: NO_LINK,
          caption: ''
        }, { variant: { width: 'full' }, overrides: { root: { base: { paddingBlockStart: '0px', paddingBlockEnd: tok('space.2xl') } }, frame: { base: { aspectRatio: 'auto' }, phone: { aspectRatio: '5/3' } }, media: { base: { objectPosition: '50% 100%' }, phone: { objectPosition: '86% 100%' } } } })
      ]),
      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'What Fieldline Architecture can do for a house, an extension or a village hall.' }, (b) => [
        // One question the practice settled, drawn: the roof reaches as far as it must to keep the rain off the benches.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: '',
          lead: '',
          primaryLabel: '',
          secondaryLabel: '',
          image: sampleImage('ar-section', 'An ink cross-section of the Orchard Pavilion in hard rain, the rain stopping at its eaves and two people dry at the table under it'),
          frameTitle: '',
          captionTitle: 'Orchard Pavilion',
          captionLink: entryLink(ORCHARD_PAVILION),
          caption: 'Section through the table, unbuilt study, 2025'
        }, { variant: { width: 'full' }, overrides: { root: { base: { paddingBlock: '0px' } }, frame: { phone: { aspectRatio: '6/5' } } } }),
        b.place('hero.centered', {
          eyebrow: '',
          heading: 'How far should the roof go?',
          lead: 'Far enough to keep the rain off the benches. We settle questions like that one from first sketch to final visit, and the work can be taken in stages or as a whole.',
          primaryLabel: '',
          primaryLink: NO_LINK,
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          note: ''
        }, { variant: { layout: 'start' }, overrides: { root: { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.xl') } } } }),
        b.place('features.grid', {
          eyebrow: '',
          heading: '',
          // No section heading: the page title above is its heading, so each row's title is the next level down.
          headingLevel: 'h1',
          lead: '',
          items: [
            { id: 's-1', icon: 'compass', image: { assetId: null, alt: '' }, title: 'Feasibility and brief', description: 'A survey of the site, a conversation about how you live, and a written brief with a realistic range of cost and time.', linkLabel: '', link: NO_LINK },
            { id: 's-2', icon: 'ruler', image: { assetId: null, alt: '' }, title: 'Concept and planning', description: 'Models, sketches and drawings that settle the design and support a planning application.', linkLabel: '', link: NO_LINK },
            { id: 's-3', icon: 'hammer', image: { assetId: null, alt: '' }, title: 'Technical design and site', description: 'Drawings a builder can price and build from, and visits during construction to see them followed.', linkLabel: '', link: NO_LINK },
            { id: 's-4', icon: 'file-text', image: { assetId: null, alt: '' }, title: 'Advice by the hour', description: 'A second opinion on a plan, a builder’s quote or a planning decision, without commissioning a full design.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { layout: 'line' }, overrides: { root: { base: { paddingBlockStart: tok('space.xl') } }, cardIcon: { base: { hidden: true } } } }),
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: '',
          lead: '',
          primaryLabel: '',
          secondaryLabel: '',
          image: sampleImage('ar-small-model', 'One tiny black card model of a porch, a paper figure under it, alone on a huge empty table beside a ruler'),
          frameTitle: '',
          captionTitle: 'A porch',
          captionLink: NO_LINK,
          caption: 'The smallest model on the table'
        }, { variant: { width: 'full' }, overrides: { root: { base: { paddingBlockStart: '0px', paddingBlockEnd: tok('space.2xl') } }, frame: { phone: { aspectRatio: '1/1' } }, media: { phone: { objectPosition: '74% 50%' } } } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'Questions',
          lead: '',
          items: [
            { id: 'q-1', question: 'How are fees set?', answer: paragraph('As a fixed fee for each stage, agreed before the stage begins, so you can decide stage by stage whether to go on.') },
            { id: 'q-2', question: 'Do you work on small jobs?', answer: paragraph('Yes. An extension or a loft can be as interesting as a new house, and a good plan matters more the less space there is.') },
            { id: 'q-3', question: 'Can you work outside your own area?', answer: paragraph('Within reason. Site visits are part of the work, so the first conversation covers travel.') }
          ],
          structuredData: false
        }, { variant: { layout: 'columns' } })
      ]),
      kitPage({ key: 'process', title: 'Process', route: '/process/', description: 'The four stages of a Fieldline project.' }, (b) => [
        // One house on the worktable: opened, at full size, then the four stages that led to it, each with what it leaves.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'A model before a plan',
          lead: 'Every stage ends with something you can hold and decide on.',
          primaryLabel: '',
          primaryLink: NO_LINK,
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('ar-moor-5', 'A card model of a long near-black house with its roof lifted off, the rooms inside made in pale wood'),
          captionTitle: 'Moor House',
          captionLink: entryLink(MOOR_HOUSE),
          caption: 'The resolved model, roof off'
        }, { variant: { width: 'full' } }),
        b.place('features.grid', {
          eyebrow: '',
          heading: 'One house, four stages',
          lead: '',
          items: [
            { id: 'st-1', icon: 'compass', image: sampleImage('ar-moor-3', 'A grey card model of a bare moor, four pins and a white thread marking out one long rectangle'), title: 'Brief', description: 'We visit the site, listen, and write down what the building has to do. You receive a short brief, and a range for cost and time.', linkLabel: 'For the first visit', link: pageLink('visit') },
            { id: 'st-2', icon: 'box', image: sampleImage('ar-moor-4', 'Three rough black card models: one long house on the site, two other shapes beside it'), title: 'Concept', description: 'Study models test two or three ideas, rough enough to cut up. You choose one to develop.', linkLabel: '', link: NO_LINK },
            { id: 'st-3', icon: 'ruler', image: sampleImage('ar-moor-6', 'An ink drawing of the long house on a worktable, its front above and its plan below'), title: 'Design development', description: 'We agree on plans, sections and a palette of materials, then prepare the planning application.', linkLabel: 'Read a plan', link: pageLink('plan') },
            { id: 'st-4', icon: 'hammer', image: sampleImage('ar-moor-2', 'The doorway and slot window of the near-black brick house, its long wall running away across snow'), title: 'Delivery', description: 'Drawings for the builder, then regular visits to see the work built as drawn.', linkLabel: '', link: NO_LINK }
          ]
        }, { variant: { layout: 'two-columns' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'What you keep',
          body: paragraph('Each stage leaves you with something of your own: the brief, the model, the drawings. You can stop after any of them, build later, or take the drawings to a builder you already know.')
        }, { overrides: { root: { base: { paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.xl') } } } }),
        // The model takes the passenger seat.
        b.place('hero.screenshot', {
          eyebrow: '',
          heading: '',
          lead: '',
          primaryLabel: '',
          secondaryLabel: '',
          image: sampleImage('ar-seatbelt', 'A black card model of a house on its contoured base, belted into the passenger seat of a car on a wet day'),
          frameTitle: '',
          captionTitle: 'Moor House',
          captionLink: entryLink(MOOR_HOUSE),
          caption: 'The study model, belted in for the trip'
        }, { variant: { width: 'full' }, overrides: { root: { base: { paddingBlockStart: '0px', paddingBlockEnd: tok('space.2xl') } }, frame: { phone: { aspectRatio: '5/4' } }, media: { base: { objectPosition: '50% 46%' } } } })
      ]),
      kitPage({ key: 'visit', title: 'First visit', route: '/first-visit/', description: 'Walk the site with Fieldline. A printable list of things to bring, places to stop and questions to ask.' }, (b) => {
        const contact = b.place('block.facts', {
          heading: 'Fieldline Architecture',
          items: [
            { id: 'visit', label: 'Arrange a visit', value: 'studio@fieldline.example', link: { type: 'email', target: 'studio@fieldline.example' } },
            { id: 'weather', label: 'On the day', value: 'Bring shoes for wet ground. We’ll bring the tape and a notebook.' }
          ]
        }, { variant: { layout: 'compact' } });
        return [
          b.place('hero.screenshot', {
            eyebrow: 'First visit',
            heading: 'Walk the rooms before we draw them',
            lead: 'On an open site we take a piece of string and four pegs. In an existing house we start at the door you use most.',
            image: sampleImage('ar-site'),
            captionTitle: 'Meadow House',
            captionLink: entryLink(MEADOW_HOUSE),
            caption: 'Setting out the first rectangle, concept study'
          }, { variant: { width: 'full' }, overrides: { frame: { base: { aspectRatio: '3/1' }, phone: { aspectRatio: '2/1' } } } }),
          b.place('content.checklist', {
            eyebrow: 'Site notes',
            heading: 'For the first visit',
            lead: 'Bring what you have. A few observations about an ordinary day tell us as much as a drawing.',
            progressLabel: 'Gathered',
            printLabel: 'Print my list',
            printMarks: true,
            items: [
              { id: 'plans', group: 'Before we arrive', title: 'Find an old plan', detail: 'A survey, an estate agent’s drawing or a sketch on the back of an envelope will do.' },
              { id: 'time', title: 'Compare two times of day', detail: 'Take a picture from the same spot in the morning and again in the evening.' },
              { id: 'keep', title: 'Name one thing to keep', detail: 'A tree, a view from the sink, a table that seats twelve. We’ll start by finding room for it.' },
              { id: 'route', group: 'On the walk', title: 'Show us a familiar route', detail: 'Try the way in with a bicycle or a bag of shopping. Where do you put it down?' },
              { id: 'limits', title: 'Set the limits', detail: 'Tell us about any fixed dates and what the budget needs to cover. We can agree what to explore first.' }
            ],
            note: 'The printed list keeps your ticks. They disappear when you reload the page.'
          }, { slots: { resources: [contact] }, variant: { layout: 'wide' } }),
          b.place('content.media', {
            heading: 'A peg is easy to move',
            image: sampleImage('ar-thing-pin'),
            caption: 'A bent survey pin from the studio',
            body: paragraph('Move it a pace and the long room catches the last of the sun. We record the options in a short brief for you to read before we make a model.'),
            points: [],
            linkLabel: 'See the four stages',
            link: pageLink('process')
          }, { variant: { layout: 'media-end', fit: 'contain' }, overrides: { root: { base: { paddingBlockStart: tok('space.lg') } } } })
        ];
      }),
      kitPage({ key: 'plan', title: 'Reading a plan', route: '/reading-a-plan/', description: 'Look closely at a two-bedroom house plan. Follow the swing of a door, try a seat at the table and find the windows.' }, (b) => [
        // The three details all refer to the one drawing. The guide moves with the selected enlargement.
        b.place('media.detail', {
          eyebrow: 'Drawing room',
          heading: 'Reading a plan',
          headingLevel: 'h1',
          lead: 'Come in through the front door and walk around this small house on paper. Where would you leave a wet coat?',
          image: sampleImage('ar-plan', 'Plan of a two-bedroom house. The entrance at the foot of the drawing opens into a living room with the kitchen at the far end.'),
          caption: 'Two bedrooms and one long room, concept study',
          selector: 'titles',
          details: [
            { id: 'door', title: 'Door', x: 49, y: 79, zoom: 3, note: 'A quarter circle traces the swing of the front door. Follow the arc with a finger. Anything inside that curve will get in the way.' },
            { id: 'table', title: 'Table', x: 71, y: 38, zoom: 2.5, note: 'The thin lines show six chairs tucked in. Pull the two nearest the sink back a little. Can someone still get to the tap?' },
            { id: 'window', title: 'Window', x: 28, y: 16, zoom: 4, note: 'Two fine lines cross a break in the thick outside wall. That window is right above the bed. How high should the sill be?' }
          ]
        }, { overrides: { root: { base: { paddingBlockStart: tok('space.xl') } } } }),
        b.place('content.media', {
          heading: 'How high is the window?',
          body: paragraph('A plan gives us the width. For the height we go back to the model. We cut a slot in the wall, bring an eye down to pillow level and see how much sky comes in.'),
          image: sampleImage('ar-model'),
          caption: 'A window study in card and timber',
          points: [],
          linkLabel: 'How we work',
          link: pageLink('process')
        }, { variant: { fit: 'contain', tone: 'muted' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Discuss a project with Fieldline Architecture.' }, (b) => [
        // The enquiry is set out where a house would be: pegs and string on the empty site every project starts from.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'Start with the site',
          headingLevel: 'h1',
          lead: 'A few lines about the place and what you would like to change are enough. We reply within three working days.',
          directNote: 'Or write to the studio',
          directLabel: 'studio@fieldline.example',
          directLink: { type: 'email', target: 'studio@fieldline.example' },
          image: sampleImage('ar-ground', ''),
          privacyNotice: paragraph('We use your contact details and site notes to reply and discuss the project. We’ll check with you before sharing them with a builder or consultant.'),
          endpoint: '',
          accessKey: '',
          fields: [
            { id: 'f-name', label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
            { id: 'f-email', label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
            { id: 'f-site', label: 'Where is the site?', name: 'site', type: 'text', required: false, placeholder: '', hint: 'A town or village is enough.' },
            { id: 'f-type', label: 'Type of project', name: 'type', type: 'select', required: true, options: choices('New house\nExtension or alteration\nVillage or commercial building\nAdvice only'), placeholder: '' },
            { id: 'f-message', label: 'What would you like to build or change?', name: 'message', type: 'textarea', required: true, placeholder: '', hint: 'The site, the brief, and a rough budget if you have one. If a project here is close, name it.' },
            { id: 'f-time', label: 'When would you like to begin?', name: 'timing', type: 'select', required: false, options: choices('Within three months\nIn three to twelve months\nMore than a year away\nJust exploring'), placeholder: '' },
            { id: 'f-phone', label: 'Telephone, if you prefer a call', name: 'phone', type: 'tel', required: false, placeholder: '' }
          ],
          submitLabel: 'Send enquiry'
        }, { variant: { layout: 'site' } })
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
          taxonomies: { categories: { label: 'Building type', terms: { residential: { label: 'Residential' }, commercial: { label: 'Commercial' }, community: { label: 'Community' } } } },
          fields: {
            front: { type: 'image', label: 'Front, drawn at the scale all the fronts share', default: { assetId: null, alt: '' } },
            drawing: { type: 'image', label: 'Weather drawing', default: { assetId: null, alt: '' } },
            plate: { type: 'string', label: 'Study number and subject', default: '' },
            weather: { type: 'string', label: 'Weather note', default: '' },
            view: { type: 'string', label: 'Featured picture caption', default: '' },
            ...projectFields('Status', ['Concept study'])
          },
          cardFields: ['place', 'status'],
          archivePreset: { layout: 'grid', columns: 3, imageShape: '3/2', show: { categories: true } },
          browse: { search: false, filters: ['terms.categories'] },
          pageSize: 12
        },
        entryLayout: 'study',
        archiveLayout: 'project-index',
        inMenu: true,
        entries: [
          entry(MOOR_HOUSE, {
            title: 'Moor House',
            terms: { categories: ['residential'] },
            publishedAt: '2026-02-12',
            draft: false,
            excerpt: 'A long brick house under one flat roof, low enough to sit out the wind.',
            featuredImage: sampleRef('ar-moor-1'),
            values: {
              front: sampleImage('ar-front-moor'),
              drawing: sampleImage('ar-weather-moor'),
              plate: 'Study 06, wind',
              weather: 'The wind clears the chimney and curls back on itself, leaving a patch of still air at the end of the house.',
              view: 'The house from the track, first snow.',
              place: 'Open moorland',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Year', '2026'], ['Type', 'New house'], ['Site', 'Open moorland'], ['Materials', 'Black brick, steel windows, lime plaster'], ['Role', 'Fieldline, concept design']]),
              pictures: shots([['ar-moor-2', 'The door, cut into the wall at the foot of the chimney.']])
            },
            body: 'We pulled the door back into the thickness of the brickwork. There is room to stand out of the wind while you look for a key. Inside, a single line of rooms faces the moor through a long slot in the wall.'
          }),
          entry(MEADOW_HOUSE, {
            title: 'Meadow House',
            terms: { categories: ['residential'] },
            publishedAt: '2026-10-02',
            draft: false,
            excerpt: 'Long, low and narrow, with light on two sides of every room.',
            featuredImage: sampleRef('ar-long-1'),
            values: {
              front: sampleImage('ar-front-long'),
              drawing: sampleImage('ar-weather-long'),
              plate: 'Study 01, low sun',
              weather: 'Low sun reaches under the eaves from one side of the meadow in the morning and the other in the evening.',
              view: 'The house from the meadow at dusk.',
              place: 'Sloping meadow, edge of a village',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Year', '2026'], ['Type', 'New house'], ['Site', 'A sloping meadow'], ['Materials', 'Larch cladding, timber frame, zinc roof'], ['Area', 'About 180 square metres'], ['Role', 'Fieldline, concept design']]),
              pictures: shots([['ar-cat', 'Four o’clock. The cat has already moved.']])
            },
            body: 'We kept the house one room deep so the family can follow the light across it. The roof runs well past the glass, shading the long room when the sun is high.'
          }),
          {
            title: 'Courtyard Extension',
            terms: { categories: ['residential'] },
            publishedAt: '2026-08-21',
            draft: false,
            excerpt: 'A glazed room turns the end of a brick terrace into a courtyard.',
            featuredImage: sampleRef('ar-court-1'),
            values: {
              front: sampleImage('ar-front-court'),
              drawing: sampleImage('ar-weather-court'),
              plate: 'Study 02, rain',
              weather: 'Rain falls between the old brick wall and the new glass, straight into the crown of the tree.',
              view: 'The extension from the garden.',
              place: 'End-of-terrace brick house',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Year', '2026'], ['Type', 'Extension'], ['Materials', 'Brick, lime plaster, steel-framed glazing'], ['Area', 'About 28 square metres'], ['Role', 'Fieldline, concept design']]),
              pictures: shots([['ar-court-rain', 'A shower, from the table in the old house.']])
            },
            body: 'We left a piece of the garden open to the sky and wrapped the kitchen and dining room around it. From the table in the old house you can watch a shower darken the leaves.'
          },
          {
            title: 'Terrace House',
            terms: { categories: ['residential'] },
            publishedAt: '2026-06-30',
            draft: false,
            excerpt: 'The house steps down the hill, and each room opens onto a terrace of its own.',
            featuredImage: sampleRef('ar-terrace-1'),
            values: {
              front: sampleImage('ar-front-terrace'),
              drawing: sampleImage('ar-weather-terrace'),
              plate: 'Study 03, runoff',
              weather: 'Rain collects in the planted roofs and spills over each lip in turn on its way down the hill.',
              view: 'The house stepping down the slope.',
              place: 'Steep south-facing slope',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Year', '2026'], ['Type', 'New house'], ['Site', 'A steep south-facing slope'], ['Materials', 'Board-formed concrete, timber, planted roofs'], ['Role', 'Fieldline, concept design']]),
              pictures: shots([['ar-terrace-2', 'The main stair and terrace, late afternoon.']])
            },
            body: 'We set each room back from the edge of the roof below. The planting takes the first of the rain, leaving space next to the glass for a sheltered walk from the room to the stair.'
          },
          {
            title: 'Corner Bakery',
            terms: { categories: ['commercial'] },
            publishedAt: '2026-05-09',
            draft: false,
            excerpt: 'A shopfront that is mostly window, with a lime plaster counter behind it.',
            featuredImage: sampleRef('ar-corner-1'),
            values: {
              front: sampleImage('ar-front-corner'),
              drawing: sampleImage('ar-weather-corner'),
              plate: 'Study 04, breeze',
              weather: 'When the door opens, a draught carries the smell of warm bread around the corner.',
              view: 'The corner shopfront at dusk.',
              place: 'High street corner',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Year', '2026'], ['Type', 'Shopfront and interior'], ['Materials', 'Oak, lime plaster, brass'], ['Role', 'Fieldline, concept design']]),
              pictures: shots([['ar-passer', 'Ten to seven, from behind the counter.']])
            },
            body: 'We set the counter back from the window and left a clear path between the oven and the door. A passer-by can look along it and see the next batch coming out.'
          },
          {
            title: 'Workshop Studio',
            terms: { categories: ['commercial'] },
            publishedAt: '2026-03-18',
            draft: false,
            excerpt: 'A studio lifted clear of a working yard, under a single zinc roof.',
            featuredImage: sampleRef('ar-studio-1'),
            values: {
              front: sampleImage('ar-front-studio'),
              drawing: sampleImage('ar-weather-studio'),
              plate: 'Study 05, roof light',
              weather: 'Sunlight slips through a slit in the ridge and spreads across the worktable.',
              view: 'The studio above the yard.',
              place: 'Former joinery yard',
              year: '2026',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Year', '2026'], ['Type', 'Studio building'], ['Materials', 'Timber frame, plywood lining, zinc roof'], ['Role', 'Fieldline, concept design']]),
              pictures: shots([['ar-studio-2', 'The long worktable under the rooflight.']])
            },
            body: 'The yard has to stay clear for the joiners. We lifted the drawing room above it and put the table directly under the rooflight so that people on either side can work without casting a shadow over the drawings.'
          },
          entry(ORCHARD_PAVILION, {
            title: 'Orchard Pavilion',
            terms: { categories: ['community'] },
            publishedAt: '2025-12-04',
            draft: false,
            excerpt: 'An oak roof, a long table and no walls, in a village orchard.',
            featuredImage: sampleRef('ar-orchard-1'),
            values: {
              front: sampleImage('ar-front-orchard'),
              drawing: sampleImage('ar-weather-orchard'),
              plate: 'Study 07, driving rain',
              weather: 'Rain blows in under the roof but stops short of the people at the ends of the table.',
              view: 'The pavilion in the orchard, evening.',
              place: 'Edge of a village, among fruit trees',
              year: '2025',
              status: CONCEPT,
              facts: facts([['Status', 'Concept study, unbuilt'], ['Year', '2025'], ['Type', 'Community pavilion'], ['Materials', 'Oak frame, timber roof, gravel floor'], ['Role', 'Fieldline, concept design']]),
              pictures: shots([['ar-orchard-2', 'A pegged joint at the top of a column.']])
            },
            body: 'We drew the table first, then the benches pulled out as far as they would go. That gave us the dry ground we needed for a harvest supper and told us how far to carry the roof past the last oak posts.'
          })
        ]
      },
      {
        key: 'journal',
        settings: {
          name: 'Journal',
          singularName: 'Article',
          kind: 'editorial',
          route: '/journal/',
          fields: {
            closing: { type: 'image', label: 'Closing picture', default: { assetId: null, alt: '' } },
            closingCaption: { type: 'string', label: 'Closing caption', default: '' }
          },
          taxonomies: { categories: { label: 'Categories', terms: { practice: { label: 'Practice' }, materials: { label: 'Materials' } } } },
          archivePreset: { layout: 'standard', imageShape: '3/2', show: { excerpt: true, date: true, categories: true } },
          pageSize: 10
        },
        entryLayout: 'thing-article',
        archiveLayout: 'thing-index',
        inMenu: true,
        entries: [
          {
            title: 'Why we draw the plan last',
            terms: { categories: ['practice'] },
            publishedAt: '2026-11-03',
            draft: false,
            authors: [{ credit: 'Ines Calder' }],
            excerpt: 'A plan is the last thing to settle, not the first.',
            featuredImage: sampleRef('ar-thing-pin'),
            values: { closing: sampleImage('ar-plan'), closingCaption: 'The plan, drawn last.' },
            body: [
              'Most people expect an architect to start with a plan. We start with a model, a section and a walk around the site.',
              'A plan shows rooms. A model shows light, mass and the way a building meets the ground: where the morning sun reaches, how far the roof has to reach to keep the rain off a door, what you see from the kitchen sink. Those are the things a household lives with every day, and they are much harder to change once the rooms are drawn.',
              'So the first weeks of a project are spent on the site and on the table. We walk the boundary at different times of day, note the trees and the neighbours’ windows, and build a rough card model of the ground. Then we try two or three ways of setting a building on it, each as a simple block, and look at them in a low light.',
              'Only when one of those blocks feels right do we start dividing it into rooms. By then most of the hard decisions are made, and the plan nearly draws itself. It also tends to be shorter: fewer corridors, because the building was shaped around how people move before anyone drew a door.',
              'It is a slower start, and we say so in the first conversation. The decisions it settles are the ones that are most expensive to change once a builder is on site.'
            ].join('\n\n')
          },
          {
            title: 'Lime plaster, honestly',
            terms: { categories: ['materials'] },
            publishedAt: '2026-09-10',
            draft: false,
            authors: [{ credit: 'Tomas Wren' }],
            excerpt: 'What lime plaster is good at, what it is not, and why we keep specifying it.',
            featuredImage: sampleRef('ar-thing-plaster'),
            values: { closing: sampleImage('ar-court-2'), closingCaption: 'The one wall that catches the light, in the Courtyard Extension study.' },
            body: [
              'Lime plaster breathes, ages gracefully and takes light well. It also marks, needs a skilled plasterer and cannot be rushed.',
              'What it is good at: walls in old buildings that need to let moisture out, and walls that light falls across. A lime finish is never perfectly flat, so a low sun picks out a soft texture that gypsum plaster does not have. It also mends well; a chip can be filled and will blend in within a season.',
              'What it is not: quick or cheap. Each coat has to cure before the next, so a room takes weeks rather than days, and the work needs a plasterer who has done it before. It scuffs more easily than paint on plasterboard, which matters in a hallway where bicycles live.',
              'So we specify it where the wall will be looked at closely and left alone: a courtyard, a stair, a counter, the wall behind a bed. Elsewhere a good paint on a sound wall does the job, and the money goes further on windows and insulation.',
              'If a client asks for lime everywhere, we talk through the time and the upkeep first. Lime throughout is a fair choice for a household that accepts the care it needs; lime on the one wall that catches the light is often the better one.'
            ].join('\n\n')
          },
          {
            title: 'Small buildings, long tables',
            terms: { categories: ['practice'] },
            publishedAt: '2026-07-14',
            draft: false,
            authors: [{ credit: 'Ines Calder' }],
            excerpt: 'How the Orchard Pavilion study began with one table for forty under one roof.',
            featuredImage: sampleRef('ar-thing-joint'),
            values: { closing: sampleImage('ar-orchard-1'), closingCaption: 'The table, and only as much roof as it needed.' },
            body: [
              'A table is the smallest building a community needs. The Orchard Pavilion study began as one: a table long enough for forty people at a harvest supper, and the question of what it would take to keep the rain off it.',
              'Starting from the table changes the order of the decisions. The size of the roof comes from the number of people and the room to pull a bench out, not from a floor area on a brief. The columns stand where they will not meet a knee. The open sides face the way people arrive, so nobody walks in behind someone eating.',
              'It also keeps the building honest about what it is for. Every time the study wanted to grow (a kitchen, a store, a wall against the wind) we asked whether the table needed it. Usually the answer was a smaller thing: a dresser at one end, a canvas that rolls down on one side.',
              'We think the same habit is useful in a house. Start with the table, the bed or the desk where the day actually happens, and let the rooms grow out from there only as far as the use demands.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  SHELL
);
