/**
 * The Form & Signal kit: a brand strategy and identity studio (a fictional one). Its site is a case for the studio's
 * thinking as much as its work.
 *
 * Route plan
 *   /                   Home (page): graphic statement, three selected projects, positioning, three services,
 *                       the four-stage process (dark band), what a finished identity contains, the two people, invitation
 *   /studio/            Studio (page): who the studio is, four working principles, the two people in full, invitation
 *   /work/              Work: the `projects` collection's archive (featured first, then a grid; filterable by discipline)
 *   /work/<slug>/       a case study (entry layout `branding-agency-case`)
 *   /services/          Services: the `services` collection's archive (a numbered, ruled index)
 *   /services/<slug>/   a service (entry layout `branding-agency-service`)
 *   /start/             Start a project (page): the brief form, an email fallback and what happens next. Not in the
 *                       menus: the header's action and the footer's contact list lead to it.
 *
 * Menu order (pages, then collections marked inMenu): Home, Studio, Work, Services. Header action: "Start a project".
 *
 * Everything here is demonstration material: the studio, its two people and its four clients are fictional, and the
 * case studies say what was made and decided, never what it earned. Outcomes are optional text, left empty on two of
 * the four projects.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';

/** A secondary section (process, team, what you receive): its head a step down, so the work stays the page's lead. */
const SECONDARY_HEAD = { heading: { base: { textStyle: tok('text.h3') } } };
/** The same for a section with a lead: the lead drops to body size, so the head still leads it. */
const SECONDARY_SECTION = { ...SECONDARY_HEAD, lead: { base: { textStyle: tok('text.body') } } };

const PROJECTS = '@collection:projects';
const SERVICES = '@collection:services';

const EMAIL = { type: 'email', target: 'hello@example.com' } as const;

/** The two people, shared by Home (short) and Studio (in full). */
const people = (full: boolean) => [
  {
    portrait: sampleImage('fs-person-1'),
    name: 'Maya Lindqvist',
    role: 'Creative director',
    bio: full
      ? 'Leads the design from the first sketch to the last file, and answers for every choice in it. She would rather show you three honest options than one polished one.'
      : 'Leads the design from the first sketch to the last file.'
  },
  {
    portrait: sampleImage('fs-person-2'),
    name: 'Tomas Adeyemi',
    role: 'Strategy lead',
    bio: full
      ? 'Runs the interviews, writes the positioning and the words that go with the mark. He asks the question everyone has been avoiding, usually in the first hour.'
      : 'Runs the interviews and writes the positioning and the words.'
  }
];

export const BRANDING_AGENCY_KIT: SiteKit = siteKit(
  {
    id: 'branding-agency',
    name: 'Form & Signal',
    description: 'A brand strategy and identity studio: selected projects as case studies, three services, the studio and a brief form. Large type, stepped columns, one violet field.',
    siteTypes: ['business', 'portfolio'],
    tags: ['creative', 'agency', 'branding', 'expressive', 'identity', 'strategy', 'design studio', 'case studies'],
    siteDescription: '{siteName} is a brand strategy and identity studio. See the work, the thinking behind it, and how to start a project.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: brand strategy and identity for organisations with something to say.' }, (b) => [
        // 1. The graphic statement.
        b.place('hero.split', {
          eyebrow: 'Brand strategy and identity',
          heading: 'We make small organisations look like what they are.',
          lead: '{siteName} is a small studio. We work out what you stand for, then draw the mark, the voice and the system that say it, in that order.',
          primaryLabel: 'Start a project',
          primaryLink: pageLink('start'),
          secondaryLabel: 'See the work',
          secondaryLink: collectionLink('projects'),
          image: sampleImage('fs-wall')
        }, { variant: { layout: 'media-start' } }),
        // 2. Three selected projects, from the collection.
        b.place(
          'blog.posts',
          {
            eyebrow: 'Selected work',
            heading: 'Three projects, three different starting points',
            lead: 'Demonstration projects for fictional clients, shown the way we show real ones: what was asked, what we decided, what was made.',
            collection: PROJECTS,
            count: 3,
            columns: '3',
            imageShape: '4/3',
            showExcerpt: true,
            showDate: false,
            showAuthor: false,
            showCategories: true,
            showReadMore: false
          },
          { variant: { layout: 'grid' } }
        ),
        // 3. The positioning statement.
        b.place(
          'content.text',
          {
            eyebrow: 'Our position',
            heading: 'A logo is the smallest part of the job.',
            body: [
              'Anyone can draw a mark. The harder work comes first: deciding what an organisation should be known for, saying it in words its own people would use, and building a system the next person to open the files can follow.',
              'So we start with questions, not sketches. Who is this for? What do you do that nobody else does? What is the current look getting in the way of? The drawing follows from the answers, and every choice can be traced back to one.'
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        // 4. The three services, as the collection's own ruled index, each row going to its page.
        b.place(
          'blog.posts',
          {
            eyebrow: 'What we do',
            heading: 'Three ways to work with us',
            lead: 'Take one on its own, or all three in order. Each has a page that says what is in it and what you get at the end.',
            collection: SERVICES,
            count: 3,
            showExcerpt: true,
            showDate: false,
            showAuthor: false,
            showCategories: false,
            showReadMore: false,
            readMoreLabel: 'See what is included'
          },
          { variant: { layout: 'text', opening: 'inset' } }
        ),
        // 5. The process, on the muted ground (the page's one solid field is its call to action).
        b.place(
          'content.steps',
          {
            eyebrow: 'How a project runs',
            heading: 'Four stages, each ending in something you can hold.',
            lead: 'You see the working at every stage, with the reasoning attached. Nothing is drawn until the thinking is agreed.',
            steps: [
              { icon: 'message-square', title: 'Listen', description: 'Interviews, a look at what exists and a day with your team. We write down what we heard and ask you to correct it.' },
              { icon: 'target', title: 'Position', description: 'One page that says who you are for, what you offer and how you sound. It is agreed before a single mark is drawn.' },
              { icon: 'pen-tool', title: 'Design', description: 'Marks, type, colour and a first set of applications, shown on real things: a door, a bag, a leaflet, a screen.' },
              { icon: 'package', title: 'Hand over', description: 'Guidelines short enough to read, files organised for the person who inherits them, and a session to get your team using them.' }
            ]
          },
          { variant: { tone: 'muted' }, overrides: SECONDARY_SECTION }
        ),
        // 6. The working shown: what a finished identity contains (a demonstration of deliverables, with no claims).
        b.place(
          'content.media',
          {
            eyebrow: 'What you receive',
            heading: 'The working shown, not only the result.',
            body: [
              'You see sketches, colour chips and tracing-paper studies as the identity takes shape, with the reasoning written beside them. At the end you get the files and a short document. A finished identity usually holds these.'
            ],
            points: [
              { text: 'A positioning page: who you are for, what you offer, how you sound' },
              { text: 'A mark and a wordmark, with the rules for using them' },
              { text: 'Type and colour, checked for print and for contrast on screen' },
              { text: 'Applications drawn on real things: signs, packaging, print, screens' },
              { text: 'Guidelines short enough to be read, and files named for whoever inherits them' }
            ],
            image: sampleImage('fs-process'),
            actionLabel: '',
            linkLabel: ''
          },
          { variant: { layout: 'media-end' }, overrides: { ...SECONDARY_HEAD, body: { base: { textStyle: tok('text.body') } } } }
        ),
        // 7. The two people.
        b.place('team.grid', {
          eyebrow: 'The studio',
          heading: 'The two people you will work with',
          lead: 'No account managers between you and the work. Maya and Tomas are in the first conversation and the last.',
          people: people(false)
        }, { overrides: SECONDARY_SECTION }),
        // 8. The invitation: the page's one violet field.
        b.place('cta.banner', {
          eyebrow: 'Start a project',
          heading: 'Tell us what you are making and what is in the way.',
          lead: 'A short brief is enough: who you are, what you need, roughly when. We reply within three working days, with questions or a suggested first call.',
          primaryLabel: 'Start a project',
          primaryLink: pageLink('start'),
          secondaryLabel: 'Or email hello@example.com',
          secondaryLink: EMAIL
        })
      ]),

      kitPage({ key: 'studio', title: 'Studio', route: '/studio/', description: 'The people, the principles and the way of working behind {siteName}.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Studio',
          heading: 'A small studio that argues with the brief first.',
          lead: 'We would rather spend a week on the right question than a month on the wrong answer. That is most of what we do differently.'
        }),
        b.place(
          'content.media',
          {
            eyebrow: 'Who we are',
            heading: 'Two people, one desk, no hand-offs.',
            body: [
              '{siteName} is a brand strategy and identity studio of two. Tomas asks the questions and writes the positioning; Maya draws what the answers describe. Between them they take a project from the first conversation to the files you hand to a printer.',
              'We keep the studio small on purpose. The people in the first meeting are the people making the work, and nothing you tell us is passed through anyone else.'
            ],
            points: [{ text: 'The same two people from first call to final files' }, { text: 'Sketches and options shown at every stage, with the reasoning' }, { text: 'Files organised for whoever inherits them' }],
            image: sampleImage('ar-desk'),
            actionLabel: '',
            linkLabel: ''
          },
          { variant: { layout: 'default' } }
        ),
        b.place(
          'features.grid',
          {
            eyebrow: 'How we work',
            heading: 'Four things we hold to.',
            lead: '',
            items: [
              { icon: 'message-square', title: 'Say it plainly', description: 'If a positioning line needs explaining, it is not finished. We write for the people you are trying to reach, not for a panel of judges.' },
              { icon: 'target', title: 'Use less', description: 'One typeface doing the work of three, one colour that means something, a mark that survives the photocopier.' },
              { icon: 'package', title: 'Design for the second person', description: 'Whoever inherits your files in three years should not need us to use them. The guidelines are written for them.' },
              { icon: 'eye', title: 'Show the working', description: 'You see sketches and options at every stage, with the reasoning attached, so each decision is yours and none is a surprise.' }
            ]
          },
          { variant: { tone: 'muted' } }
        ),
        b.place('team.grid', {
          eyebrow: 'The people',
          heading: 'Maya and Tomas.',
          lead: 'Both are in every project. If you send a brief, one of them reads it.',
          people: people(true)
        }),
        b.place('cta.banner', {
          eyebrow: 'Start a project',
          heading: 'Have something that needs saying clearly?',
          lead: 'Send us a short brief. If we are not the right studio, we will say so and suggest who might be.',
          primaryLabel: 'Start a project',
          primaryLink: pageLink('start'),
          secondaryLabel: 'See the work',
          secondaryLink: collectionLink('projects')
        })
      ]),

      // Not in the menus: the header's action and the footer's contact list lead here.
      kitPage({ key: 'start', title: 'Start a project', route: '/start/', description: 'Send {siteName} a short brief: who you are, what you need and roughly when.', inMenu: false }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Start a project',
          heading: 'Tell us what you are making.',
          lead: 'A page is plenty. Say who you are, what you need and when you would like it done. Maya or Tomas reads every brief and replies within three working days.'
        }),
        b.place(
          'contact.form',
          {
            eyebrow: 'The brief',
            heading: 'Your brief',
            lead: 'Only your name, an email address and the brief itself are needed. The rest helps us reply with something useful.',
            fields: [
              { label: 'Your name', name: 'name', type: 'text', required: true },
              { label: 'Email', name: 'email', type: 'email', required: true, hint: 'This is where we reply.' },
              { label: 'Company or organisation', name: 'company', type: 'text', required: false },
              {
                label: 'Project type',
                name: 'project_type',
                type: 'select',
                required: false,
                options: [
                  { id: 'type-strategy', label: 'Brand strategy', value: 'Brand strategy' },
                  { id: 'type-identity', label: 'Identity and visual system', value: 'Identity and visual system' },
                  { id: 'type-guidelines', label: 'Guidelines and rollout', value: 'Guidelines and rollout' },
                  { id: 'type-all', label: 'A bit of everything', value: 'A bit of everything' },
                  { id: 'type-unsure', label: 'Not sure yet', value: 'Not sure yet' }
                ]
              },
              {
                label: 'When would you like to start?',
                name: 'timing',
                type: 'select',
                required: false,
                options: [
                  { id: 'when-now', label: 'As soon as possible', value: 'As soon as possible' },
                  { id: 'when-3m', label: 'In the next three months', value: 'In the next three months' },
                  { id: 'when-later', label: 'Later this year or next', value: 'Later this year or next' },
                  { id: 'when-looking', label: 'Just exploring', value: 'Just exploring' }
                ]
              },
              {
                label: 'Budget range (optional)',
                name: 'budget',
                type: 'select',
                required: false,
                hint: 'In your own currency. Leave it blank if you would rather talk first.',
                options: [
                  { id: 'budget-1', label: 'Under 10,000', value: 'Under 10,000' },
                  { id: 'budget-2', label: '10,000 to 25,000', value: '10,000 to 25,000' },
                  { id: 'budget-3', label: '25,000 to 50,000', value: '25,000 to 50,000' },
                  { id: 'budget-4', label: '50,000 or more', value: '50,000 or more' },
                  { id: 'budget-5', label: 'I would rather talk first', value: 'I would rather talk first' }
                ]
              },
              { label: 'Your brief', name: 'brief', type: 'textarea', required: true, hint: 'Who you are, what you need, what is not working now. A few lines is fine, and links are welcome.' }
            ],
            endpoint: '',
            accessKey: '',
            formName: 'brief',
            submitLabel: 'Send the brief',
            successMessage: 'Thank you. Your brief has reached us. Maya or Tomas will read it and reply within three working days, either with questions or with a suggested first call.',
            errorMessage: 'Your brief did not send, so nothing has reached us yet. Try again in a moment, or email it to hello@example.com and we will pick it up from there.'
          },
          {}
        ),
        b.place('faq.list', {
          eyebrow: 'Before you send it',
          heading: 'Questions we are usually asked.',
          lead: '',
          items: [
            { question: 'Do I need a budget in mind?', answer: 'No. The budget field is optional. If you give a range we can suggest a scope that fits it; if you do not, we will ask in the first call.' },
            { question: 'What happens after I send this?', answer: 'One of us reads it and replies within three working days, with questions or a suggested first call. The first conversation is for finding out whether we are the right studio for you, and whether you are the right client for us.' },
            { question: 'Can I send files or a presentation?', answer: 'Send a link in the brief. The form does not take attachments, and a link is enough for us to see what you have now.' },
            { question: 'We have no brief, only a feeling that something is off.', answer: 'That is a brief. Describe what is not working and who it is not working for, and we will start there.' }
          ]
        }),
        // The close: a large invitation with the practical details beside it.
        b.place(
          'contact.details',
          {
            eyebrow: 'Or write to us',
            heading: 'Prefer to write to us?',
            lead: 'If a form is not your thing, write to us directly. Say what you are making and we will reply the same way.',
            items: [
              { icon: 'mail', label: 'Email', value: 'hello@example.com', link: EMAIL },
              { icon: 'clock', label: 'Reply time', value: 'Within three working days' },
              { icon: 'message-square', label: 'What happens next', value: 'Questions, or a suggested first call' }
            ],
            actionLabel: 'Email us',
            actionLink: EMAIL
          },
          { variant: { tone: 'inverse' } }
        )
      ])
    ],
    collections: [
      {
        key: 'projects',
        settings: {
          name: 'Work',
          singularName: 'Project',
          route: '/work/',
          kind: 'editorial',
          description: 'Selected projects by {siteName}: the brief, the thinking and what was made. Demonstration projects for fictional clients.',
          taxonomies: {
            categories: {
              label: 'Disciplines',
              terms: {
                strategy: { label: 'Strategy' },
                identity: { label: 'Identity' },
                packaging: { label: 'Packaging' },
                wayfinding: { label: 'Wayfinding' },
                print: { label: 'Print' },
                guidelines: { label: 'Guidelines' }
              }
            }
          },
          fields: {
            clientLabel: { type: 'string', label: 'Client', default: '', description: 'The client, or a demonstration label for a fictional one.' },
            sector: { type: 'string', label: 'Sector', default: '' },
            year: { type: 'string', label: 'Year', default: '' },
            brief: { type: 'string', label: 'The brief', default: '', multiline: true, description: 'What was asked, in a sentence or two. It opens the case study.' },
            approach: { type: 'string', label: 'Approach', default: '', multiline: true, description: 'What was decided and why, in a short paragraph.' },
            outcome: {
              type: 'string',
              label: 'Outcome (optional)',
              default: '',
              multiline: true,
              description: 'What the work came to, in your own words. Leave it empty and the section is left out. Add only what you can stand behind.'
            },
            detail: { type: 'image', label: 'Detail picture', default: { assetId: null, alt: '' }, description: 'A second picture of the work in use, shown wide after the approach.' },
            detailCaption: { type: 'string', label: 'Detail caption', default: '' },
            process: { type: 'image', label: 'Process picture (optional)', default: { assetId: null, alt: '' }, description: 'Sketches, studies or working shown beside the finished piece.' },
            processCaption: { type: 'string', label: 'Process caption', default: '' },
            gallery: { type: 'gallery', label: 'More pictures (optional)', default: [] }
          },
          browse: { filters: ['terms.categories'] },
          authorArchives: false,
          rss: false,
          pageSize: 12
        },
        entryLayout: 'branding-agency-case',
        archiveLayout: 'branding-agency-work',
        inMenu: true,
        entries: [
          {
            title: 'Kettle & Fold',
            slug: 'kettle-and-fold',
            publishedAt: '2026-09-18',
            draft: false,
            authors: [{ credit: 'Maya Lindqvist' }],
            excerpt: 'An identity and packaging system for a neighbourhood bakery, drawn from the fold of a paper bag.',
            featuredImage: sampleRef('fs-kettle-cover'),
            terms: { categories: ['identity', 'packaging'] },
            values: {
              clientLabel: 'Kettle & Fold, a bakery (demonstration client)',
              sector: 'Food and drink',
              year: '2026',
              brief: 'A neighbourhood bakery with a loyal queue and a sign nobody could read from across the street. It wanted something as warm as the bread smelled, and something a baker could use on a Sunday without calling us.',
              approach: 'We took the fold of the paper bag as the mark: one geometric shape that can be stamped, printed or cut from card. The palette of oat, rye and burnt crust came from the ovens, not from a mood board.',
              outcome: 'One shape, stamped by hand or printed on a box. The shop’s bags, cards and boxes now come from one short set of files.',
              detail: sampleImage('fs-kettle-detail'),
              detailCaption: 'Before the work: the croissant stamp and brush-marked price card the shop had been making do with.'
            },
            body: [
              '## What the shop had',
              'Kettle & Fold had good bread, a queue out of the door on Saturdays and a hand-painted sign that had faded to the colour of the brick behind it. Its packaging was whatever the supplier had in stock, with a croissant stamp on top.',
              'Tomas spent a morning behind the counter before we wrote anything down. The staff already described the place in three words, warm, quick and a bit messy, and none of the three was visible from the pavement.',
              '## What we drew',
              'The bakers fold every bag the same way, a quick double crease that closes the top. That fold became the mark: an upright and two folded leaves, the shop’s initial, drawn to be read at the size of a thumbnail and cut from a single piece of card. It works as a stamp, a sticker, a sign and a die for the box.',
              'The type is one sturdy grotesque in two weights. The colour comes from the things on the shelves: oat for paper, rye for ink, and a burnt-crust brown kept for the stamp so it always feels hand-applied.',
              '## What we handed over',
              'The shop got the mark in every format a printer or a stamp-maker asks for, a one-page guide to the palette and the type, and a set of price cards and bag templates the staff can print themselves. The guide is short enough to pin up next to the till.'
            ].join('\n\n')
          },
          {
            title: 'Marrow Health Co-op',
            slug: 'marrow-health-co-op',
            publishedAt: '2026-07-30',
            draft: false,
            authors: [{ credit: 'Tomas Adeyemi' }],
            excerpt: 'A calm identity and a set of pictograms for a health co-operative that people read in a hurry.',
            featuredImage: sampleRef('fs-marrow-cover'),
            terms: { categories: ['strategy', 'identity', 'wayfinding'] },
            values: {
              clientLabel: 'Marrow Health Co-op, a community health co-operative (demonstration client)',
              sector: 'Community health',
              year: '2026',
              brief: 'A new health co-operative, owned by its members, opening in a converted shop. It needed a look that did not feel like a clinic, and signs that work for people reading in a second language or in a hurry.',
              approach: 'Three short sessions with staff and members came before any drawing, and every one ended in the same answer: be plain. A clear name on the door, a few pictograms drawn to be understood in half a second, one calm colour.',
              process: sampleImage('fs-process'),
              processCaption: 'Sketches, colour chips and tracing paper from the pictogram stage.',
              detail: sampleImage('fs-marrow-detail'),
              detailCaption: 'Pictogram wayfinding signs along a corridor wall.'
            },
            body: [
              '## Starting with the people who would use it',
              'Marrow is run by its members, so the first job was to ask them. Tomas held three short sessions, two with staff and one with members, in the empty shop before the fit-out began. We asked what they were nervous about when they walked into a health building. The same things came up each time: not knowing where to go, not understanding the form, and feeling like a number.',
              '## Plain, then warm',
              'That list became the brief. The identity is built from one rounded wordmark and one soft green that appears on signs, cards and the door. Nothing is clinical white and nothing is cartoon. The leaflet, appointment card and entrance sign all use the same grid, so a person who has seen one can read the others.',
              'The wayfinding is a set of pictograms drawn on a heavy outline, each tested with members in the corridor itself. If someone had to stop and ask what a sign meant, we redrew it.',
              '## What we handed over',
              'The co-op received the identity, a pictogram set with the rules for adding new ones, and templates for leaflets and appointment cards that the front desk can edit and print. The rules for adding pictograms are one page, so the set can grow without us.'
            ].join('\n\n')
          },
          {
            title: 'Lowtide Cycles',
            slug: 'lowtide-cycles',
            publishedAt: '2026-05-12',
            draft: false,
            authors: [{ credit: 'Maya Lindqvist' }],
            excerpt: 'A stencil identity for a bicycle repair collective, made to be painted on a shutter and printed on a tag.',
            featuredImage: sampleRef('fs-lowtide-cover'),
            terms: { categories: ['identity', 'print'] },
            values: {
              clientLabel: 'Lowtide Cycles, a repair collective (demonstration client)',
              sector: 'Retail and repair',
              year: '2025',
              brief: 'A bicycle repair collective working out of a lock-up near the water, with more regulars than shelf space. It needed a mark that could go on a shutter, an apron and a repair tag, and survive all three.',
              approach: 'Everything at Lowtide is cut, stencilled or stamped, so the identity is too. The mark is built from three stencil cuts and one orange that can be bought as spray paint. The stickers are the cheap part and the way word gets round.',
              outcome: 'One stencil, cut once, paints the shutter and prints the tags. The collective can make new stickers and aprons itself without calling a designer.',
              process: sampleImage('fs-wall'),
              processCaption: 'Stencil and mark studies pinned up in the studio.',
              detail: sampleImage('fs-lowtide-detail'),
              detailCaption: 'The orange stencil mark on the workshop shutter.'
            },
            body: [
              '## A shutter first',
              'The most important surface at Lowtide is the shutter. It is the shop front when the lock-up is closed, and when it is open it frames the workshop. We started there, with a ladder and a roll of lining paper, working out how big the mark had to be to be read from the far side of the road.',
              '## Cut, not drawn',
              'The answer was a mark built from three stencil cuts, a wheel, a spanner head and a gap that does the work of a spoke. Because it is a stencil it has bridges, the little connecting strips, and we kept them. They are what make it look made rather than designed, and they mean the same file can be cut in vinyl, card or plywood.',
              'Orange is the only colour. It is a standard spray-paint orange, so repainting the shutter every other winter is an afternoon, not a brief.',
              '## Things people take home',
              'Repair tags, apron badges and stickers came next. The tags are a simple two-column form so a mechanic can fill one in with a pen in thirty seconds, and the stickers are three sizes of the same stencil. We left the collective the stencil files, the colour reference and a one-page guide to adding new products.'
            ].join('\n\n')
          },
          {
            title: 'Orchard Row',
            slug: 'orchard-row',
            publishedAt: '2026-03-04',
            draft: false,
            authors: [{ credit: 'Tomas Adeyemi' }, { credit: 'Maya Lindqvist' }],
            excerpt: 'Door plates, letters and an annual report for a housing association, brought into one plain voice.',
            featuredImage: sampleRef('fs-orchard-cover'),
            terms: { categories: ['strategy', 'identity', 'print', 'guidelines'] },
            values: {
              clientLabel: 'Orchard Row, a housing association (demonstration client)',
              sector: 'Housing',
              year: '2025',
              brief: 'A housing association with a good local reputation and an annual report nobody finished reading. It wanted its letters, door plates and newsletter to feel as though they came from one organisation.',
              approach: 'We began with the thing every resident touches: the door number. A calm green, an embossed numeral and a plain way of explaining things then carried through to the letters, the newsletter and the annual report.',
              detail: sampleImage('fs-orchard-detail'),
              detailCaption: 'Embossed door-number plates on a painted green door.'
            },
            body: [
              '## Starting at the door',
              'Residents of Orchard Row meet the association in two places: the door of their home and the letters that arrive through it. Both had grown by accident. The door plates came from three different suppliers, and the letters from at least four different templates, each with its own idea of what a heading was.',
              '## One voice',
              'Tomas rewrote a sample of letters with the housing officers who sent them. The rule was simple: say what is happening, say what happens next, say who to call. Maya drew the typography around that rule, so the structure of a letter is the same whether it is about a repair or a rent review.',
              'The door plate came last and set everything else. An embossed numeral on a green plate, in the same grotesque as the letters, so the home and the post it receives clearly belong together.',
              '## What we handed over',
              'The association has a short guidelines booklet, letter and newsletter templates its own team can edit, and a specification for the plates that any supplier can quote against. The annual report is laid out on the same grid, in the same two colours, and is considerably shorter than the one before.'
            ].join('\n\n')
          }
        ]
      },
      {
        key: 'services',
        settings: {
          name: 'Services',
          singularName: 'Service',
          route: '/services/',
          kind: 'editorial',
          description: 'What {siteName} does: brand strategy, identity and visual system, and guidelines and rollout.',
          fields: {
            scope: { type: 'string', label: 'Scope', default: '', multiline: true, description: 'What the service covers, in a sentence or two.' },
            deliverables: { type: 'richtext', label: 'What you receive', default: [], description: 'A short list of what the client receives at the end.' },
            bestFor: { type: 'string', label: 'Best for', default: '', multiline: true },
            timescale: { type: 'string', label: 'Timescale', default: '' }
          },
          archivePreset: { layout: 'text', show: { excerpt: true, date: false, author: false, categories: false, readMore: true } },
          authorArchives: false,
          rss: false,
          pageSize: 12
        },
        entryLayout: 'branding-agency-service',
        inMenu: true,
        entries: [
          {
            title: 'Brand strategy',
            slug: 'brand-strategy',
            publishedAt: '2026-02-03',
            draft: false,
            excerpt: 'Who you are for, what you offer and how you sound, on one page you can agree before anything is drawn.',
            featuredImage: sampleRef('fs-process'),
            values: {
              scope: 'Interviews with your team and, where you can arrange it, your customers; a review of what exists; a positioning workshop; and one written page of positioning and voice.',
              deliverables: [
                '- A one-page positioning: audience, offer and difference',
                '- A voice guide, with examples of what we would and would not say',
                '- A short report of what we heard in the interviews',
                '- A recommended scope for the identity work, if you want it'
              ].join('\n'),
              bestFor: 'Organisations whose look no longer matches what they do, or that are about to change what they do.',
              timescale: 'Usually four to six weeks.'
            },
            body: [
              '## Listening first',
              'We interview the people who know the organisation best, and where possible the people it is for. We ask what you do, who for, and what you would be embarrassed to be mistaken for.',
              '## One page, agreed',
              'What we heard becomes a single page: who you serve, what you offer, what makes it different and how you sound. We read it back to you until it is right, and nothing is drawn until you have agreed it.'
            ].join('\n\n')
          },
          {
            title: 'Identity and visual system',
            slug: 'identity-and-visual-system',
            publishedAt: '2026-02-02',
            draft: false,
            excerpt: 'A mark, type, colour and a first set of applications, drawn together and tested on real things.',
            featuredImage: sampleRef('fs-wall'),
            values: {
              scope: 'Marks and wordmarks, typefaces, colour, layout rules and a first set of applications on the things you will use most: signs, packaging, print or screens.',
              deliverables: [
                '- A mark and wordmark in every format you need',
                '- Typefaces, with licences sorted out',
                '- A colour palette checked for print and for contrast on screen',
                '- Three to five applications designed in full',
                '- Working files, organised and named'
              ].join('\n'),
              bestFor: 'Organisations that know who they are and need to look the part, or whose current look has aged out from under them.',
              timescale: 'Usually six to ten weeks.'
            },
            body: [
              '## Drawn on real things',
              'We do not show marks floating on white. Every option is drawn on the things you will actually make: a door, a bag, a leaflet, a screen. If it only works on a slide, it does not work.',
              '## Fewer, better choices',
              'We would rather give you one typeface and one colour that mean something than a palette of eight. The system is built to be used by people who are not designers, on a busy Tuesday.'
            ].join('\n\n')
          },
          {
            title: 'Guidelines and rollout',
            slug: 'guidelines-and-rollout',
            publishedAt: '2026-02-01',
            draft: false,
            excerpt: 'Rules short enough to be read, files organised for whoever inherits them, and a session to get your team using them.',
            featuredImage: sampleRef('fs-orchard-cover'),
            values: {
              scope: 'A guidelines document sized to your organisation, templates for the things you make every week, and a working session with the people who will use them.',
              deliverables: [
                '- Guidelines in a form your team will open, not a hundred-page PDF',
                '- Templates for documents, presentations and social posts',
                '- A file library, named and organised',
                '- A working session with your team, in person or on a call'
              ].join('\n'),
              bestFor: 'Organisations that already have an identity and are losing it on the way to paper, screens and signs.',
              timescale: 'Usually three to five weeks.'
            },
            body: [
              '## Short on purpose',
              'Guidelines are only useful if people open them. Ours run to a few pages and lead with what to do, not what to avoid. Anything that needs more detail goes in a template, where it is used.',
              '## A session, not a handover email',
              'We run a working session with the people who will use the system, and leave when someone who was not in the project has made something with it. That is how we know it is finished.'
            ].join('\n\n')
          }
        ]
      }
    ]
  },
  {
    header: (b) => [b.place('shell.header', { siteName: '{siteName}', ctaLabel: 'Start a project', ctaLink: pageLink('start') })],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Brand strategy and identity for organisations with something to say.',
        contactHeading: 'Contact',
        contact: [
          { label: 'hello@example.com', link: EMAIL },
          { label: 'Start a project', link: pageLink('start') }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
