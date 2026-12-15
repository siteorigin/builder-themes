/**
 * Oakline Build: a Purlin site kit for a local building and renovation firm (fictional, in the fictional Oakline
 * Valley). Home, Services, Projects (a page that lists the finished jobs, each with a detail page of its own),
 * Process, On site, About and Request a quote.
 *
 * Everything the business "says about itself" here is sample data for the owner to replace: the phone number is a 555
 * number, the hours are invented, and there are no prices, licences, insurance claims, response times or guarantees.
 * The kitchen shows both prints at once. The loft has a movable divider and prints as a labelled pair.
 */
import { extensionStages, kitchenPair } from '../sections';
import type { KitCollection, SiteKit } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import { kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { PROJECT_WORDS, workFields, jobFacts, jobPictures } from './work';

/** An entry as a kit writes it: with the fixed ID (`entryId`) other content links to, which the entry type omits. */
type KitEntry = KitCollection['entries'][number];
/** A link to one of this kit's own entries, by the entry's ID. */
const entryLink = (id: string) => ({ type: 'entry', target: id }) as const;

const PROJECTS = '@collection:projects';
const PHONE = '(555) 010-0124';
const PHONE_LINK = { type: 'tel', target: '+15550100124' };
const EMAIL = 'hello@oakline.example';
const AREAS = 'Oakline, Stonebridge, Westmere and Kingsford';
const HOURS = 'Mon to Fri, 7:30 to 16:30';
const NO_LINK = { type: 'none', target: '' };
const DESCRIPTION = '{siteName} builds extensions and loft conversions and renovates kitchens, bathrooms and whole houses across Oakline Valley.';

const page = (key: string) => pageLink(key);

export const OAKLINE_BUILD_KIT: SiteKit = siteKit(
  {
    id: 'oakline-build',
    name: 'Oakline Build',
    description: 'A builder’s site that opens on a house going from drawing to finished brick. Compare rooms before and after, follow an extension from the garden to handover and plan for life on site.',
    siteTypes: ['business'],
    tags: ['builder', 'general contractor', 'renovation', 'home extension', 'loft conversion', 'kitchen renovation', 'bathroom renovation', 'portfolio', 'before and after'],
    sampleSiteName: 'Oakline Build',
    siteDescription: DESCRIPTION,
    variation: 'site-board',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/', description: '{siteName}: extensions, loft conversions and renovations in Oakline, Stonebridge, Westmere and Kingsford.', inMenu: false }, (b) => [
        b.place('hero.split', {
          eyebrow: '',
          heading: 'From drawing to front door',
          lead: 'Extensions, lofts, kitchens and bathrooms in Oakline Valley, planned with you and built by the people who quoted them.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact'),
          secondaryLabel: '',
          secondaryLink: NO_LINK,
          image: sampleImage('oakline-stages'),
          services: [
            { label: 'Extensions', note: '', link: entryLink('en_obextension') },
            { label: 'Lofts', note: '', link: entryLink('en_obloft') },
            { label: 'Kitchens', note: '', link: entryLink('en_obkitchen') },
            { label: 'Bathrooms', note: '', link: entryLink('en_obbathroom') }
          ]
        }, { variant: { layout: 'stacked' }, overrides: { container: { base: { 'var:headlineScale': 92 } }, figure: { base: { aspectRatio: '2.9 / 1' }, phone: { aspectRatio: '1.5 / 1' } }, media: { phone: { objectPosition: '19% 50%' } } } }),
        b.place('media.before-after', {
          ...kitchenPair,
          eyebrow: 'Example project in Westmere',
          heading: 'A kitchen renovation',
          actionLabel: 'Read the kitchen brief',
          actionLink: entryLink('en_obkitchen')
        }),
        b.place('features.grid', {
          eyebrow: 'What we build',
          heading: 'Five kinds of building work',
          lead: 'See how each job worked out in a local home, from the first brief to the finish.',
          items: [
            { icon: 'house', title: 'House extensions', description: 'More room at the back or the side, tied into the house you have.', linkLabel: 'See an extension', link: entryLink('en_obextension') },
            { icon: 'hammer', title: 'Loft conversions', description: 'An unused roof space turned into a bedroom or an office.', linkLabel: 'See a loft', link: entryLink('en_obloft') },
            { icon: 'layout-grid', title: 'Kitchen renovation', description: 'New layout, units and finishes, with the trades arranged for you.', linkLabel: 'See a kitchen', link: entryLink('en_obkitchen') },
            { icon: 'bath', title: 'Bathroom renovation', description: 'Strip out, rebuild and tile, finished the way you chose it.', linkLabel: 'See a bathroom', link: entryLink('en_obbathroom') },
            { icon: 'wrench', title: 'General refurbishment', description: 'Walls, floors, windows and everything else that does not fit above.', linkLabel: 'See all services', link: pageLink('services') }
          ]
        }, { variant: { tone: 'muted', layout: 'sticky-split' } }),
        b.place('team.grid', {
          eyebrow: 'The team',
          heading: 'Who you will meet',
          lead: '',
          people: [
            { portrait: sampleImage('oakline-team-1'), name: 'Tom Hale', role: 'Lead carpenter', bio: 'Leads the framing, roofs and joinery on each job.' },
            { portrait: sampleImage('oakline-team-2'), name: 'Anna Brook', role: 'Site manager', bio: 'Your contact for schedules, deliveries and the daily plan.' },
            { portrait: sampleImage('oakline-team-3'), name: 'Sam Reid', role: 'Bricklayer', bio: 'Builds the walls, openings and brickwork for extensions.' }
          ]
        }, { variant: { tone: 'inverse', layout: 'rows' } }),
        b.place('faq.list', {
          eyebrow: 'Questions',
          heading: 'Before you get in touch',
          lead: '',
          actionLabel: 'Plan for living with the build',
          actionLink: page('on-site'),
          items: [
            { question: 'How big a job do you take on?', answer: 'From a single room to an extension or a loft conversion. Send a sketch if yours is hard to describe.' },
            { question: 'Do you do the design and the drawings?', answer: 'We can work from your plans or help you get them drawn. Tell us where you are in the process.' },
            { question: 'Can I see a finished job?', answer: 'The projects page shows examples of the kinds of job we take on. Ask us about work near you when we talk.' },
            { question: 'How do I get a quote?', answer: 'Send the project form. We will talk it through and arrange a visit to the site.' },
            { question: 'Do you handle permissions and building control?', answer: 'We tell you what a project needs, and help you with the paperwork where you want us to.' },
            { question: 'Can we live in the house while you work?', answer: 'It depends on the rooms you need. We agree how to get in and out, where to put deliveries and how long the kitchen or bathroom will be out of use.' }
          ]
        }),
        b.place('cta.banner', {
          eyebrow: 'Start here',
          heading: 'Tell us about your project',
          lead: 'Tell us what you want built and where. We can work out the rest when we talk.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: PHONE_LINK
        }, { variant: { tone: 'accent' } })
      ]),

      kitPage({ key: 'services', title: 'Services', route: '/services/', description: 'Extensions, loft conversions, kitchens, bathrooms and refurbishments built by {siteName}.' }, (b) => [
        // The same section through the house five times, the part each kind of work changes filled in.
        b.place('features.bento', {
          eyebrow: '',
          heading: 'Five kinds of building work',
          headingLevel: 'h1',
          lead: 'Each planned around the house you have.',
          featuredTitle: 'House extensions',
          featuredDescription: 'A kitchen that opens to the garden, a bigger living room or a ground-floor bedroom. We build the shell, the roof and the finish.',
          featuredImage: sampleImage('oakline-plan-extension'),
          featuredLinkLabel: 'See the Kingsford extension',
          featuredLink: entryLink('en_obextension'),
          wholePictures: true,
          items: [
            { title: 'Loft conversions', description: 'A roof space turned into a bedroom or office, with new stairs, insulation and a rooflight.', image: sampleImage('oakline-plan-loft'), linkLabel: 'See the Stonebridge loft', link: entryLink('en_obloft') },
            { title: 'Kitchen renovation', description: 'We take the old kitchen out, rebuild the room and fit the new one, arranging the trades as we go.', image: sampleImage('oakline-plan-kitchen'), linkLabel: 'See the Westmere kitchen', link: entryLink('en_obkitchen') },
            { title: 'Bathroom renovation', description: 'Strip out, plaster, plumb and tile. One team, one schedule, one person to ask.', image: sampleImage('oakline-plan-bathroom'), linkLabel: 'See the Oakline bathroom', link: entryLink('en_obbathroom') },
            { title: 'General refurbishment', description: 'Floors, walls, windows, doors and repairs, for a room or a whole house.', image: sampleImage('oakline-plan-house'), linkLabel: 'Plan for work on site', link: page('on-site') }
          ]
        }),
        b.place('content.media', {
          eyebrow: 'Is it a fit?',
          heading: 'Jobs we are right for',
          body: ['We take on work we can stay with from footings to finish. If yours sits outside this, we will say so early.'],
          points: [
            { text: 'Homes in Oakline Valley' },
            { text: 'Projects from one room to a full extension' },
            { text: 'Work with a clear scope we can quote' },
            { text: 'Clients who want one contact on site' }
          ],
          image: sampleImage('oakline-loft-before'),
          actionLabel: 'How a project runs',
          actionLink: page('process')
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: 'Services',
          heading: 'Not sure which one it is?',
          lead: 'Describe what you want and we will tell you how we would approach it.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact'),
          secondaryLabel: 'See our projects',
          secondaryLink: page('projects')
        }, { variant: { tone: 'accent' } })
      ]),

      kitPage({ key: 'projects', title: 'Projects', route: '/projects/', description: 'Examples of the building and renovation projects {siteName} takes on, with before and after pictures.' }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Example work',
          heading: 'Our projects',
          lead: 'Illustrative examples of the work we take on, from a single room to a larger rebuild. Open one for the brief and what we did.'
        }, { variant: { layout: 'stacked' } }),
        b.place('blog.posts', {
          eyebrow: '',
          heading: '',
          lead: '',
          collection: PROJECTS,
          count: 12,
          columns: '2',
          showDate: false,
          showAuthor: false,
          showCategories: true,
          showReadMore: true,
          readMoreLabel: 'See the project'
        }, { variant: { layout: 'grid' }, overrides: { root: { base: { paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.md') } } } }),
        b.place('cta.banner', {
          eyebrow: 'Your project',
          heading: 'Have something to build?',
          lead: 'Tell us what you have in mind and where.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact'),
          secondaryLabel: 'How we work',
          secondaryLink: page('process')
        }, { variant: { tone: 'accent' } })
      ]),

      kitPage({ key: 'process', title: 'Process', route: '/process/', description: 'How a {siteName} project runs, from the first conversation to handover.' }, (b) => [
        // One garden, photographed from one spot at each stage: the next slides over the last as the page is scrolled.
        b.place('content.steps-media', {
          eyebrow: '',
          heading: 'How a project runs',
          lead: 'Four stages, so you know what comes next and what we need from you.',
          steps: extensionStages,
          headingLevel: 'h1'
        }, { variant: { tone: 'inverse', layout: 'built' } }),
        b.place('block.facts', {
          heading: 'What you can expect',
          headingLevel: 'h2',
          items: [
            { label: 'Before the first delivery', value: 'A written scope and a quote you can read at your own pace', link: NO_LINK },
            { label: 'On site', value: 'One person who is your contact for the whole job', link: NO_LINK },
            { label: 'Changes', value: 'Agreed with you and written down before the work changes', link: NO_LINK },
            { label: 'At the end', value: 'A walk round the finished work, and a tidy site', link: NO_LINK }
          ]
        }, { variant: { tone: 'muted' } }),
        b.place('faq.list', {
          eyebrow: '',
          heading: 'What people ask next',
          actionLabel: 'What to agree before work starts',
          actionLink: page('on-site'),
          lead: '',
          items: [
            { question: 'Do I need drawings before I ask?', answer: 'No. Tell us what you want, and we will say whether drawings or permissions are needed.' },
            { question: 'Can I send plans?', answer: 'Yes. We cannot take files through the form here, so reply to our email with them once we have been in touch.' },
            { question: 'How long will it take?', answer: 'It depends on the project. We give you our expected timing with the quote, and tell you early if it changes.' },
            { question: 'Who is on site?', answer: 'Our own team, plus specialist trades where a job needs them. You will know who is coming and when.' }
          ]
        }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'Ready to talk it through?',
          lead: 'Send what you know so far, even if you’re still deciding on the details.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact')
        }, { variant: { tone: 'accent' } })
      ]),

      kitPage({ key: 'on-site', title: 'On site', route: '/on-site/', description: 'Plan for the days when the builders are in. Examples of kitchen and loft work, the rooms it affects and a checklist to agree with {siteName}.' }, (b) => [
        // The temporary props stop at the photograph of the finished kitchen.
        b.place('content.steps-media', {
          eyebrow: 'On site at a kitchen in Westmere',
          heading: 'Living with the build',
          headingLevel: 'h1',
          lead: 'Can you stay at home while we work? That depends on which rooms you’ll lose, and for how long. Here’s what to plan for on a kitchen refit.',
          steps: [
            { title: 'Packing up', description: 'Pick a spot for the kettle and fridge. Keep the things you use every day in one box.' },
            { title: 'Strip out', description: 'We agree a route out for the old units and tell you when the sink will be disconnected.' },
            { title: 'Fitting', description: 'Leave a dry space for the new units. We agree when deliveries can come through.' },
            { title: 'Back in use', description: 'We check the fittings together and show you how to look after the new worktop.', image: kitchenPair.after }
          ]
        }, { variant: { layout: 'props', tone: 'inverse' } }),
        b.place('media.before-after', {
          eyebrow: 'Loft conversion in Stonebridge',
          heading: 'The work reaches downstairs',
          lead: 'The room was up in the roof, but the new stairs came through the landing. We agreed how the family would reach the bedrooms before we opened it up.',
          before: sampleImage('oakline-loft-before'),
          after: sampleImage('oakline-loft-after'),
          beforeNote: 'Bare boards and rafters around the window at the end of the loft.',
          afterNote: 'A bedroom with a new staircase, timber floor and a rooflight above the bed.',
          actionLabel: 'See the loft project',
          actionLink: entryLink('en_obloft')
        }, { variant: { layout: 'reveal', shape: 'wide' } }),
        b.place('content.checklist', {
          eyebrow: 'The week before',
          heading: 'Agree this with us',
          lead: 'Make a note of anything still to settle. We’ll go through it with you before the first delivery.',
          items: [
            { title: 'Keys and a point of contact', detail: 'Who will let the team in and who should we call with a question?' },
            { title: 'Routes through the house', detail: 'Which doors can the team use and where can we leave materials?' },
            { title: 'Rooms you need each day', detail: 'Talk through access to the bathroom, the kitchen and anywhere you work from home.' },
            { title: 'Changes to the plan', detail: 'Agree who can approve a change and how we’ll record the cost and time.' }
          ],
          actionLabel: 'Read about the full process',
          actionLink: page('process')
        }, { variant: { tone: 'muted' } }),
        b.place('cta.banner', {
          eyebrow: '',
          heading: 'What do you need to keep using?',
          lead: 'Tell us about your home and the rooms that matter most while the work is going on.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: PHONE_LINK
        }, { variant: { tone: 'accent' } })
      ]),

      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'The people behind {siteName} and where we work.' }, (b) => [
        b.place('team.grid', {
          eyebrow: 'About',
          heading: 'The people who build it',
          lead: 'You deal with the people who do the work.',
          people: [
            { portrait: sampleImage('oakline-team-1'), name: 'Tom Hale', role: 'Lead carpenter', bio: 'Leads the framing, roofs and joinery on each job.' },
            { portrait: sampleImage('oakline-team-2'), name: 'Anna Brook', role: 'Site manager', bio: 'Your contact for schedules, deliveries and the daily plan.' },
            { portrait: sampleImage('oakline-team-3'), name: 'Sam Reid', role: 'Bricklayer', bio: 'Builds the walls, openings and brickwork for extensions.' }
          ],
          headingLevel: 'h1'
        }, { variant: { tone: 'brand' } }),
        b.place('content.media', {
          eyebrow: 'How we work',
          heading: 'The same people, start to finish',
          body: [
            '{siteName} is a building firm working in Oakline, Stonebridge, Westmere and Kingsford.',
            'We keep the team small so the person who quotes the job is the person who builds it.'
          ],
          points: [
            { text: 'We go through the drawings and the cost with you' },
            { text: 'We keep the site tidy and safe' },
            { text: 'We tell you early if something changes' }
          ],
          image: sampleImage('oakline-site'),
          actionLabel: 'See our projects',
          actionLink: page('projects')
        }, { variant: { layout: 'media-end' } }),
        b.place('cta.banner', {
          eyebrow: 'Get in touch',
          heading: 'Talk to us about your project',
          lead: 'Call or send the project form.',
          primaryLabel: 'Discuss a project',
          primaryLink: page('contact'),
          secondaryLabel: `Call ${PHONE}`,
          secondaryLink: PHONE_LINK
        }, { variant: { tone: 'accent' } })
      ]),

      kitPage({ key: 'contact', title: 'Request a quote', route: '/request-a-quote/', description: 'Tell {siteName} about your project.', inMenu: false }, (b) => [
        b.place('contact.form', {
          eyebrow: 'Request a quote',
          heading: 'Tell us about your project',
          headingLevel: 'h1',
          lead: 'We’ll talk through your plans and arrange a visit before we write your quote.',
          provider: 'endpoint',
          endpoint: '',
          accessKey: '',
          fallbackLabel: `Call ${PHONE}`,
          fallbackLink: PHONE_LINK,
          submitLabel: 'Send request',
          privacyNotice: ['We use these details to discuss your project and arrange a visit. Please leave out access codes and payment details.'],
          fields: [
            {
              label: 'Project type',
              name: 'project-type',
              type: 'choice',
              required: true,
              placeholder: 'Choose one',
              hint: 'Choose one. Questions marked * need an answer.',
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
              label: 'About the project',
              name: 'description',
              type: 'textarea',
              required: true,
              placeholder: '',
              hint: 'Tell us what you’d like built or changed and what you’ve decided so far. You can email plans and photos once we’ve been in touch.'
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
              ],
              hint: 'Somewhere else? Name the town in your notes.'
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
            { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
            { label: 'Phone', name: 'phone', type: 'tel', required: true, placeholder: '' },
            { label: 'Email', name: 'email', type: 'email', required: false, placeholder: '' }
          ]
        }, { variant: { tone: 'muted', frame: 'drawing' } }),
        b.place('block.facts', {
          heading: 'Rather talk it through?',
          headingLevel: 'h2',
          items: [
            { label: 'Phone', value: PHONE, link: PHONE_LINK },
            { label: 'Hours', value: HOURS, link: NO_LINK },
            { label: 'Where we build', value: AREAS, link: NO_LINK },
            { label: 'Email', value: EMAIL, link: { type: 'email', target: EMAIL } }
          ]
        }, { variant: { tone: 'inverse', layout: 'grid' }, anchor: 'call-us' })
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
          fields: workFields({ ...PROJECT_WORDS, lead: 'Send a sketch, an idea or just the address.', action: 'Discuss a project' }),
          // Each project has its own page, linked from the Projects page, which is the one list of them.
          pages: { detail: true, archive: false },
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
            entryId: 'en_obkitchen',
            title: 'Kitchen renovation, Westmere',
            terms: { categories: ['kitchens'] },
            publishedAt: '2026-06-12',
            draft: false,
            excerpt: 'A dated kitchen stripped back and rebuilt in the same footprint, with oak units, a new floor and a pale worktop.',
            featuredImage: sampleRef('oakline-kitchen-after'),
            values: {
              facts: jobFacts([['Where', 'Westmere'], ['Job', 'Kitchen renovation'], ['Size', 'One room, no structural work']]),
              pictures: jobPictures([
                ['oakline-kitchen-before', 'Before: the old units, a worn floor and a tiled splashback.'],
                ['oakline-kitchen-after', 'After: oak units, a pale worktop and a new tiled floor, from the same corner.']
              ])
            },
            body: [
              '## The brief',
              'The kitchen worked, but the units were worn and the floor was tired. The owners wanted a brighter room without moving walls.',
              '## What we did',
              '- Removed the old units, worktop and floor covering\n- Made good the walls and levelled the floor\n- Fitted new oak units, a pale worktop and tiled flooring\n- Arranged the plumber and electrician for the new units',
              '## Scope',
              'A small refurbishment: one room, no structural work. The scale here is illustrative; every project is quoted after we have seen it.'
            ].join('\n\n')
          },
          {
            entryId: 'en_obloft',
            title: 'Loft conversion, Stonebridge',
            terms: { categories: ['lofts'] },
            publishedAt: '2026-05-02',
            draft: false,
            excerpt: 'An empty roof space turned into a bedroom with a plastered sloping ceiling, a rooflight and a timber floor.',
            featuredImage: sampleRef('oakline-loft-after'),
            values: {
              facts: jobFacts([['Where', 'Stonebridge'], ['Job', 'Loft conversion'], ['Size', 'Structural work, new stairs, several trades']]),
              pictures: jobPictures([
                ['oakline-loft-before', 'Before: an empty loft with bare rafters and boards.'],
                ['oakline-loft-after', 'After: a bedroom with a plastered sloping ceiling, a rooflight and a timber floor.']
              ])
            },
            body: [
              '## The brief',
              'The house had an unused loft with exposed rafters and boards. The owners wanted a bedroom without losing the rest of the upstairs.',
              '## What we did',
              '- Strengthened the floor and fitted a new staircase\n- Insulated and boarded the roof slopes and plastered them\n- Fitted a rooflight and a new timber floor\n- Ran lighting and sockets and decorated the room',
              '## Scope',
              'A larger transformation: structural work, new stairs and several trades on site. Timing and cost depend on the house, so we set them out in the quote.',
              '## Working with the owners',
              'We agreed how the stairs would be installed and when the house would be most disturbed, and kept to the plan we set out.'
            ].join('\n\n')
          },
          {
            entryId: 'en_obextension',
            title: 'Rear extension, Kingsford',
            terms: { categories: ['extensions'] },
            publishedAt: '2026-03-18',
            draft: false,
            excerpt: 'A timber-framed extension to the back of a family house, built in stages.',
            featuredImage: sampleRef('oakline-hero'),
            values: {
              facts: jobFacts([['Where', 'Kingsford'], ['Job', 'Rear extension'], ['Size', 'A larger project, built in stages']])
            },
            body: [
              '## The brief',
              'A growing family wanted a bigger kitchen and living space at the back of the house.',
              '## What we did',
              'We set out the foundations, built a timber frame and roof, and tied the new walls into the old house before closing them in.',
              '## Scope',
              'A larger project, built over several stages. We agree each stage with the owners as the work goes on.'
            ].join('\n\n')
          },
          {
            entryId: 'en_obbathroom',
            title: 'Bathroom renovation, Oakline',
            terms: { categories: ['bathrooms'] },
            publishedAt: '2026-02-09',
            draft: false,
            excerpt: 'A family bathroom stripped back, replastered and re-tiled.',
            featuredImage: sampleRef('oakline-bath'),
            values: {
              facts: jobFacts([['Where', 'Oakline'], ['Job', 'Bathroom renovation'], ['Size', 'One room']])
            },
            body: [
              '## The brief',
              'The bathroom had outlived its tiles and its shower tray. The owners wanted a clean, simple room with a walk-in shower.',
              '## What we did',
              'We stripped the room back, replastered, fitted a new tray and tiled the walls.',
              '## Scope',
              'A smaller refurbishment: one room, with plumbing and tiling by our team and trades we arranged.'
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
        arrangement: 'plate',
        surface: 'sign',
        ctaLabel: 'Discuss a project',
        ctaLink: page('contact'),
        ctaStyle: 'home-secondary',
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
          { label: HOURS, link: NO_LINK },
          { label: `Building in ${AREAS}`, link: NO_LINK },
          { label: 'Request a quote', link: page('contact') }
        ]
      })
    ]
  }
);
