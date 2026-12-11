/**
 * Frame Current: a small film production studio (commercial, documentary and brand-film briefs). Every person, client
 * and film in it is fictional demonstration material.
 *
 * Route plan
 *   /                     Home (static)      positioning + reel poster, selected projects, capabilities, process, team, brief action
 *   /reel/                Reel (static)      the reel's poster, the films it draws from, captions and transcripts
 *   /projects/            Projects (collection archive, in the menu)
 *   /projects/<slug>/     a film's page (collection entry layout `video-production-project`)
 *   /services/            Services (static)  three services, delivery formats (16:9 and 9:16), what moves the cost, questions
 *   /team/                Team (static)      the three roles, how a project is crewed
 *   /contact/             Contact (static)   production brief (no uploads), reply time, email fallback
 *
 * Header: Projects, Reel, Services, Team, and the action "Send a production brief" (Contact). The header and footer
 * give their links explicitly so the archive sits first (the Builder otherwise lists pages, then collections).
 *
 * The site reads in full with video blocked: nothing here depends on a player. The reel is a poster with an honest
 * note (a Video section needs an address, and an empty one draws no player), and a film's "Watch" action appears only
 * when its `watch` field holds a link, which the seed leaves empty.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
/** A secondary section (process, team, what you receive): its head a step down, so the work stays the page's lead. */
const SECONDARY_HEAD = { heading: { base: { textStyle: tok('text.h3') } } };
/** The same for a section with a lead: the lead drops to body size, so the head still leads it. */
const SECONDARY_SECTION = { ...SECONDARY_HEAD, lead: { base: { textStyle: tok('text.body') } } };

const PROJECTS = '@collection:projects';
const EMAIL = { type: 'email', target: 'hello@example.com' } as const;

/** A table in the form the project stores it: columns by ID, each row's cells under them. */
const table = (columns: string[], rows: string[][]) => {
  const ids = columns.map((_, i) => `col_${i + 1}`);
  return {
    columns: columns.map((label, i) => ({ id: ids[i], label })),
    rows: rows.map((cells, r) => ({ id: `row_${r + 1}`, cells: Object.fromEntries(cells.map((text, i) => [ids[i], [{ text }]])) }))
  };
};

/** A form choice: what the visitor reads is what is sent. */
const options = (...labels: string[]) => labels.map((label, i) => ({ id: `opt-${i + 1}`, label, value: label }));

/** The three people, with the portraits the kit shows. */
const PEOPLE = [
  {
    portrait: sampleImage('fc-person-1', 'Portrait of Ines Duarte, director'),
    name: 'Ines Duarte',
    role: 'Director',
    bio: 'Directs the documentary and brand work and cuts most of what she shoots. Starts every project by asking what the film is not for.'
  },
  {
    portrait: sampleImage('fc-person-2', 'Portrait of Kofi Mensah, producer'),
    name: 'Kofi Mensah',
    role: 'Producer',
    bio: 'Holds the schedule, the permissions and the budget, and is the person you hear from before, during and after the shoot.'
  },
  {
    portrait: sampleImage('fc-person-3', 'Portrait of Lena Voss, director of photography'),
    name: 'Lena Voss',
    role: 'Director of photography',
    bio: 'Shoots on a small kit that moves quickly and lights with what is already in the room, adding only what is missing.'
  }
];

const credits = (...lines: string[]) => lines;

export const VIDEO_PRODUCTION_KIT: SiteKit = siteKit(
  {
    id: 'video-production',
    name: 'Frame Current',
    description:
      'A small film studio’s site: a typographic opening with the reel poster, selected projects with credits and stills, services with delivery formats, the production process gate by gate, the team and a production brief with no uploads.',
    siteTypes: ['business', 'portfolio'],
    tags: ['creative', 'video', 'film', 'production', 'documentary', 'brand film', 'studio', 'expressive'],
    siteDescription:
      '{siteName} is a small film production studio making commercial, documentary and brand films, and saying plainly what each stage needs from you.',
    pages: [
      kitPage(
        { key: 'home', title: 'Home', route: '/', description: '{siteName}: documentary, brand and commercial films, planned in the open and delivered in every shape you need.' },
        (b) => [
          // The statement first, with the reel as a poster beneath it: the proposition reads before anything plays.
          b.place(
            'hero.screenshot',
            {
              eyebrow: 'Film production studio',
              heading: 'Films about real places and the people in them.',
              lead: 'Frame Current is a small production studio. We take commercial, documentary and brand-film briefs, say what each stage needs from you, and deliver the cut in every shape it will be shown in.',
              primaryLabel: 'Send a production brief',
              primaryLink: pageLink('contact'),
              secondaryLabel: 'About the reel',
              secondaryLink: pageLink('reel'),
              image: sampleImage('fc-reel', 'Film crew silhouettes setting up a camera on a shingle beach at blue hour'),
              frameTitle: '',
              caption: 'Reel poster: a crew setting up on a shingle beach at blue hour. The reel itself is not published in this demo.'
            },
            { variant: { frame: 'plain' } }
          ),
          b.place('blog.posts', {
            eyebrow: 'Selected projects',
            heading: 'Four films, four kinds of brief',
            lead: 'Every project page holds the synopsis, our role, the credits and the stills, whether or not the film can be played where you are reading.',
            collection: PROJECTS,
            count: 4,
            columns: '2',
            imageShape: '16/9',
            showExcerpt: true,
            showDate: false,
            showAuthor: false,
            showCategories: true,
            showReadMore: true,
            readMoreLabel: 'Project details'
          }, { variant: { layout: 'grid' } }),
          b.place(
            'features.grid',
            {
              eyebrow: 'What we make',
              heading: 'Three ways to brief us',
              lead: 'Most briefs fit one of these. If yours sits between two, say so in the form and we will shape the job around it.',
              items: [
                {
                  icon: 'clapperboard',
                  title: 'Commercial and brand films',
                  description: 'Thirty seconds to three minutes, written with you, shot in one to three days and cut for where it will actually play.',
                  linkLabel: 'What you receive',
                  link: pageLink('services')
                },
                {
                  icon: 'film',
                  title: 'Documentary and interviews',
                  description: 'Observational shorts and portraits of people at work. We agree what we will and will not show before the camera comes out.',
                  linkLabel: 'How we work on location',
                  link: pageLink('services')
                },
                {
                  icon: 'scissors',
                  title: 'Cut-downs and social edits',
                  description: 'A film you already have, re-cut as 16:9, 9:16 and 1:1, with captions and a still frame for each version.',
                  linkLabel: 'Delivery formats',
                  link: pageLink('services')
                }
              ]
            },
            { variant: { tone: 'muted', opening: 'inset' } }
          ),
          // The five gates, each saying what the client provides there. Revision rules sit in Post.
          b.place(
            'content.steps',
            {
              eyebrow: 'Production process',
              heading: 'Five gates from brief to delivery',
              lead: 'Each gate ends with something you can approve. Work on the next one starts when you have.',
              steps: [
                {
                  icon: 'clipboard-list',
                  title: 'Brief',
                  description: 'A call and a one-page brief: what the film is for, who watches it, where it plays. You provide the audience, the date that matters and who signs off.'
                },
                {
                  icon: 'map-pin',
                  title: 'Pre-production',
                  description: 'Treatment, shot list, schedule, locations and permissions, agreed in writing before a day is booked. You provide access to people and places, and approval of the treatment.'
                },
                {
                  icon: 'camera',
                  title: 'Shoot',
                  description: 'A small crew for one to three days, with the producer on set to keep the day to the plan. You provide someone who can make decisions on the day.'
                },
                {
                  icon: 'scissors',
                  title: 'Post',
                  description: 'Rough cut, fine cut, then grade, mix and captions. Two rounds of notes on the rough cut and one on the fine cut, each as a single document. You provide consolidated notes by the agreed date.'
                },
                {
                  icon: 'download',
                  title: 'Delivery',
                  description: 'Masters and cut-downs in the shapes you asked for, with captions, a poster frame and delivery notes. You provide final sign-off and where the files should go.'
                }
              ],
              actionLabel: 'Read the questions we are asked most',
              actionLink: pageLink('services')
            },
            // The split layout: the heading holds its column while the five gates run beside it, so this home's process
            // is not the same stair as the other kits'.
            { variant: { tone: 'default', layout: 'split' }, overrides: SECONDARY_SECTION }
          ),
          b.place('team.grid', {
            eyebrow: 'Credits and team',
            heading: 'Three people hold every film from brief to delivery',
            lead: 'Sound, grade and music are booked for each project and credited on its page.',
            people: PEOPLE
          }, { variant: { tone: 'muted' }, overrides: SECONDARY_SECTION }),
          b.place('cta.banner', {
            eyebrow: 'Production brief',
            heading: 'What is the film for?',
            lead: 'A production brief takes about ten minutes: format, audience, location, timing and scope. We reply within three working days, and nobody asks you to upload anything.',
            primaryLabel: 'Send a production brief',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'Email the studio',
            secondaryLink: EMAIL
          })
        ]
      ),
      kitPage(
        { key: 'reel', title: 'Reel', route: '/reel/', description: 'The {siteName} demonstration reel: its poster, the films it draws on, and how captions and transcripts work.' },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Reel',
            heading: 'The reel',
            lead: 'A reel is the quickest way to judge a crew, so it sits one click from every page. It is also the first thing a blocked network or a slow phone loses, so everything it shows is written down below.',
            showBreadcrumbs: false
          }, { variant: { tone: 'default' } }),
          b.place('content.media', {
            eyebrow: 'Demonstration reel',
            heading: 'Not published in this demo',
            points: [],
            body: [
              'The reel is not published in this demo. Its poster is shown here: a crew setting up a camera on a shingle beach at blue hour, shot as a still, not cut from a film.',
              'The four films on the Projects page carry the same work. Each has its synopsis, our role, the credits and stills, and a Watch action wherever a film has somewhere to play.'
            ],
            image: sampleImage('fc-reel', 'Film crew silhouettes setting up a camera on a shingle beach at blue hour'),
            actionLabel: 'See the projects',
            actionLink: collectionLink('projects'),
            linkLabel: 'Send a production brief',
            link: pageLink('contact')
          }, { variant: { layout: 'default' } }),
          b.place('blog.posts', {
            eyebrow: 'Films the reel draws from',
            heading: 'Four projects, in order',
            collection: PROJECTS,
            count: 4,
            showExcerpt: true,
            showDate: false,
            showAuthor: false,
            showCategories: true
          }, { variant: { layout: 'text', tone: 'muted' } }),
          b.place('content.text', {
            eyebrow: 'Captions and transcripts',
            heading: 'Every film is readable without sound or picture',
            body: [
              'Every film we deliver ships with captions, and films with speech come with a transcript. On a project page the transcript is a link beside the poster, shown when the film has one.',
              'A film that cannot play, because of a blocked player, a slow connection or a locked-down office network, still has a page: the poster, the synopsis, the credits and the stills. That page is the film’s fallback, not an afterthought.',
              'If you need a film in another form, say so in your brief: an audio description, a shorter cut, a version without music.'
            ]
          }),
          b.place('cta.banner', {
            eyebrow: 'Production brief',
            heading: 'Want to see the work in motion?',
            lead: 'Send a brief and we will show you the relevant films, with the crew who made them, on a call.',
            primaryLabel: 'Send a production brief',
            primaryLink: pageLink('contact')
          })
        ]
      ),
      kitPage(
        { key: 'services', title: 'Services', route: '/services/', description: 'What {siteName} makes, the formats every film is delivered in, what moves the cost, and the questions producers ask first.' },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Services',
            heading: 'What we make, and what you receive',
            lead: 'Three kinds of job, each with a fixed set of deliverables. Prices are quoted from your brief, never from a rate card, because the shoot days decide most of it.',
            showBreadcrumbs: false
          }, { variant: { tone: 'default' } }),
          b.place('features.grid', {
            eyebrow: 'Three services',
            heading: 'Pick the nearest, then tell us where it differs',
            lead: 'Each one ends in the same set of files, so the cost of a job is about the shoot and the edit, not the formats.',
            items: [
              {
                icon: 'clapperboard',
                title: 'Commercial and brand films',
                description:
                  'Thirty seconds to three minutes for a launch, a campaign or an about page. You get a treatment before we book anything, a fixed quote for the shoot days, and a cut built for where it will play: a venue screen, a landing page or the pre-roll before a local screening.',
                linkLabel: 'Send a brief for this',
                link: pageLink('contact')
              },
              {
                icon: 'film',
                title: 'Documentary and interviews',
                description:
                  'Observational shorts, interview-led portraits and event films. We spend time on location before we film, agree what we will and will not show, and let the people in the film see the cut before you do.',
                linkLabel: 'Send a brief for this',
                link: pageLink('contact')
              },
              {
                icon: 'scissors',
                title: 'Cut-downs and social edits',
                description:
                  'Your existing film, re-cut for the places it lives: 16:9 for the site, 9:16 for stories and short video, 1:1 for feeds. Open captions and a poster frame come with each version. Send links to the footage, not the files.',
                linkLabel: 'Send a brief for this',
                link: pageLink('contact')
              }
            ]
          }),
          b.place(
            'data.table',
            {
              eyebrow: 'Deliverables',
              heading: 'The shapes a film leaves in',
              lead: 'Aspect ratios are agreed in the brief, not discovered in the edit. Ask for the ones you need and no others.',
              caption: 'Delivery formats and what comes with each',
              table: table(
                ['Format', 'Aspect ratio', 'Where it plays', 'Comes with'],
                [
                  ['Master film', '16:9', 'Your site, venue screens, presentations', 'A captions file and a poster frame'],
                  ['Vertical cut', '9:16', 'Stories, short video, phones held upright', 'Open captions and a first shot made for the small screen'],
                  ['Square cut', '1:1', 'Feeds and newsletters', 'Open captions'],
                  ['Trailer', '16:9 or 9:16', 'Invitations and launch posts', 'A short cut from the master, as long as the placement allows']
                ]
              ),
              rowHeaders: true
            },
            { variant: { tone: 'muted' } }
          ),
          b.place('content.text', {
            eyebrow: 'What moves the cost',
            heading: 'Five things decide the quote',
            body: [
              '**Shoot days.** One day on one location is a different job from three days across a region.',
              '**Locations and permissions.** Public places, private premises and anywhere a permit is needed are quoted in the brief.',
              '**Crew.** A director and a camera operator is one price; a producer on set, sound and a second camera is another.',
              '**Music and licences.** Library music, a commissioned composer and archive footage are each quoted as their own line.',
              '**Versions.** Every extra aspect ratio, language or length is more edit time, so it is listed, not assumed.'
            ]
          }),
          b.place(
            'faq.list',
            {
              eyebrow: 'Questions',
              heading: 'What producers ask before they brief us',
              lead: 'If yours is not here, put it in the brief and we will answer it in the reply.',
              items: [
                {
                  question: 'How many rounds of revisions are included?',
                  answer: ['Two rounds of notes on the rough cut and one on the fine cut, each sent as a single consolidated document. A further round is quoted before it starts, not after.']
                },
                {
                  question: 'What do you need from us at each stage?',
                  answer: ['The Home page lists it gate by gate. In short: a clear audience and sign-off at the brief, access at pre-production, a decision-maker on the shoot day, consolidated notes in post and a delivery destination at the end.']
                },
                {
                  question: 'Who owns the finished film?',
                  answer: ['The terms are written down before work starts. By default you own the finished film and its versions, and we keep the project files and ask before showing it in our own work.']
                },
                {
                  question: 'Do you handle music and licences?',
                  answer: ['Yes. We either clear library music or work with a composer, and the quote says which. Every licence is listed in the delivery notes.']
                },
                {
                  question: 'Do you shoot outside your own region?',
                  answer: ['Yes. Travel and permits are quoted per brief, so tell us the location, even if it is only approximate.']
                },
                {
                  question: 'Do you caption your films?',
                  answer: ['Every film ships with captions, and films with speech ship with a transcript.']
                },
                {
                  question: 'We do not have a date yet. Can we still send a brief?',
                  answer: ['Yes. A brief with no date is still a brief. Leave the timing open and we will tell you what the schedule would need.']
                }
              ]
            },
            { variant: { tone: 'muted', opening: 'stepped' } }
          ),
          b.place('cta.banner', {
            eyebrow: 'Production brief',
            heading: 'Brief us in ten minutes.',
            lead: 'Format, audience, location, timing and scope. No uploads, and a reply within three working days.',
            primaryLabel: 'Send a production brief',
            primaryLink: pageLink('contact')
          })
        ]
      ),
      kitPage(
        { key: 'team', title: 'Team', route: '/team/', description: 'The director, producer and director of photography at {siteName}, and how a project is crewed.' },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Team',
            heading: 'Three roles, three people you will actually talk to',
            lead: 'A small studio means the person who answers your brief is on the shoot and in the edit. For anything beyond these three, we book a specialist and credit them on the project page.',
            showBreadcrumbs: false
          }, { variant: { tone: 'default' } }),
          b.place('team.grid', {
            eyebrow: 'The studio',
            heading: 'Director, producer, director of photography',
            lead: 'Each role is named on every project page, with the name beside it.',
            people: PEOPLE
          }, { variant: { opening: 'inset' } }),
          b.place(
            'content.text',
            {
              eyebrow: 'How we crew a project',
              heading: 'Who is on a shoot, and who is not',
              body: [
                'Most shoots run with the three of us and one specialist: a sound recordist, a gaffer or a second camera, whichever the film needs. We say who in the quote.',
                'Colour grade, sound mix and music are done by people we book per project. They are credited on the project page with their role, and listed in the delivery notes if they are one of the licences you hold.',
                'You will have one point of contact, Kofi, from the first reply to the last file.'
              ]
            },
            { variant: { tone: 'muted' } }
          ),
          b.place('cta.banner', {
            eyebrow: 'Production brief',
            heading: 'Start with the brief.',
            lead: 'It goes to all three of us. Kofi replies within three working days.',
            primaryLabel: 'Send a production brief',
            primaryLink: pageLink('contact')
          })
        ]
      ),
      kitPage(
        { key: 'contact', title: 'Contact', route: '/contact/', description: 'Send {siteName} a production brief: format, audience, location, timing and scope. No uploads; we reply within three working days.' },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Contact',
            heading: 'Send a production brief',
            lead: 'Five answers are enough to start: what the film is, who it is for, where it will be shot, when you need it and how big the job feels. We reply within three working days.',
            showBreadcrumbs: false
          }, { variant: { tone: 'default' } }),
          b.place('contact.details', {
            eyebrow: 'Prefer to write?',
            heading: 'hello@example.com',
            lead: 'The form and the email reach the same inbox. Send links to references and footage, never attachments.',
            items: [
              { icon: 'mail', label: 'Email', value: 'hello@example.com', link: EMAIL },
              { icon: 'clock', label: 'Reply time', value: 'Within three working days' },
              { icon: 'map-pin', label: 'Shoots', value: 'On location, in the region and beyond. Travel and permits are quoted per brief.' }
            ],
            actionLabel: 'Email the studio',
            actionLink: EMAIL
          }),
          // Not connected to a form service until the owner connects one. No uploads: references go in as links.
          b.place(
            'contact.form',
            {
              eyebrow: 'Production brief',
              heading: 'Tell us about the film',
              lead: 'Every field is plain text or a choice. Where you do not know yet, say so: an honest “not decided” helps more than a guess.',
              fields: [
                { label: 'Your name', name: 'name', type: 'text', required: true },
                { label: 'Email', name: 'email', type: 'email', required: true },
                { label: 'Organisation', name: 'organisation', type: 'text' },
                {
                  label: 'Kind of film',
                  name: 'film-type',
                  type: 'select',
                  required: true,
                  options: options('Commercial or brand film', 'Documentary or interview', 'Cut-downs or social edits', 'Not sure yet')
                },
                {
                  label: 'Formats you need',
                  name: 'formats',
                  type: 'checkboxes',
                  options: options('16:9 (site, screens)', '9:16 (stories, phones)', '1:1 (feeds)', 'A trailer', 'Not sure yet'),
                  hint: 'Tick all that apply.'
                },
                { label: 'Who is the film for?', name: 'audience', type: 'text', required: true, hint: 'Customers, staff, funders, a festival. One line is enough.' },
                { label: 'Where would it be shot?', name: 'location', type: 'text', hint: 'A town, a region or “we do not know yet”.' },
                {
                  label: 'Timing',
                  name: 'timing',
                  type: 'select',
                  options: options('A fixed date', 'Within two months', 'Later this year', 'Not decided')
                },
                { label: 'The date, if it is fixed', name: 'date', type: 'date', hint: 'When the film has to be finished, not when it is shot.' },
                {
                  label: 'Scope and what exists already',
                  name: 'scope',
                  type: 'textarea',
                  required: true,
                  hint: 'What the film should do, how long it might be, and any footage or references you have. Paste links; please do not attach files.'
                }
              ],
              endpoint: '',
              accessKey: '',
              submitLabel: 'Send the brief',
              successMessage: 'Thank you. Your brief has reached the studio, and Kofi will reply within three working days.',
              errorMessage: 'The brief did not send. Please email hello@example.com with the same details instead.'
            },
            { variant: { tone: 'muted' } }
          )
        ]
      )
    ],
    collections: [
      {
        key: 'projects',
        settings: {
          name: 'Projects',
          singularName: 'Project',
          route: '/projects/',
          kind: 'structured',
          description: 'Four demonstration films by {siteName}: what each was for, our role, the credits and the stills.',
          taxonomies: {
            categories: {
              label: 'Format',
              terms: {
                documentary: { label: 'Documentary' },
                'brand-film': { label: 'Brand film' },
                commercial: { label: 'Commercial' }
              }
            }
          },
          fields: {
            client: { type: 'string', label: 'Client', default: '' },
            year: { type: 'string', label: 'Year', default: '' },
            runtime: { type: 'string', label: 'Runtime', default: '' },
            studioRole: { type: 'string', label: 'Our role', default: '' },
            deliverables: { type: 'string', label: 'Delivered as', default: '' },
            synopsis: { type: 'string', label: 'Synopsis', default: '', multiline: true },
            credits: { type: 'richtext', label: 'Credits', default: [] },
            watch: { type: 'link', label: 'Watch the film', default: { type: 'none', target: '' } },
            transcript: { type: 'link', label: 'Transcript', default: { type: 'none', target: '' } },
            stills: {
              type: 'list',
              label: 'Stills',
              itemLabel: 'Still',
              titleField: 'caption',
              default: [],
              fields: {
                image: { type: 'image', label: 'Image', default: { assetId: null, alt: '' } },
                caption: { type: 'string', label: 'Caption', default: '' }
              }
            }
          },
          archiveSort: { field: 'publishedAt', direction: 'desc' },
          cardFields: ['runtime', 'year'],
          browse: { filters: ['terms.categories'] }
        },
        entryLayout: 'video-production-project',
        archiveLayout: 'video-production-projects',
        inMenu: false,
        entries: [
          {
            title: 'The Last Ferry',
            terms: { categories: ['documentary'] },
            publishedAt: '2026-09-18',
            draft: false,
            authors: [{ credit: 'Ines Duarte' }],
            excerpt: 'A winter on the last passenger crossing of a small estuary, told from the deck: one deckhand, one thermos and the regulars who plan their week around the timetable.',
            featuredImage: sampleRef('fc-ferry'),
            values: {
              client: 'Harbourline Ferries (fictional)',
              year: '2026',
              runtime: '24 min',
              studioRole: 'Direction, camera, edit and sound mix',
              deliverables: '16:9 master with captions; 9:16 trailer',
              synopsis: 'The 06:40 crossing carries the same handful of passengers every weekday. Over one winter we rode it every morning and let the deck, not an interviewer, set the pace.',
              credits: credits('**Director:** Ines Duarte', '**Producer:** Kofi Mensah', '**Director of photography:** Lena Voss', '**Edit and sound mix:** Ines Duarte'),
              stills: [
                { image: sampleImage('fc-ferry-still'), caption: 'Wet passenger benches and a thermos in the first light.' },
                { image: sampleImage('fc-set'), caption: 'Setting up on the quay before the first crossing.' }
              ]
            },
            body: [
              'The Last Ferry is a demonstration documentary. The ferry company, the crossing and the people on it are fictional, written to show how a Frame Current project page reads.',
              '## The brief',
              'Harbourline Ferries wanted one film it could show at the harbour office and a regional museum: honest about the crossing, short enough to play on a loop, and captioned for a room where nobody turns the sound up.',
              '## How we made it',
              'Three mornings of recce before the camera was switched on, so the deckhand knew us and we knew where the light fell. Lena shot on a single lens to keep the kit light enough to move around a working deck. Kofi arranged access with the harbour office and kept the crew out of the way of the crossing. We recorded sound ourselves and mixed it in the same room as the edit.',
              '## What we delivered',
              'A 24-minute film at 16:9 with a captions file, a 90-second trailer cut at 9:16, and the transcript as a text file. The client supplied the timetable and the introductions; the studio held the edit and the last word on picture.'
            ].join('\n\n')
          },
          {
            title: 'Kiln Season',
            terms: { categories: ['brand-film'] },
            publishedAt: '2026-08-05',
            draft: false,
            authors: [{ credit: 'Ines Duarte' }],
            excerpt: 'A brand film for a family pottery, shot over a single firing: hands, heat and the pause before the lid comes off.',
            featuredImage: sampleRef('fc-kiln'),
            values: {
              client: 'Cinderhill Pottery (fictional)',
              year: '2026',
              runtime: '3 min',
              studioRole: 'Direction, camera and edit',
              deliverables: '16:9 master; 9:16 and 1:1 cut-downs; silent versions for the market-stall screen',
              synopsis: 'One firing, one day, no voice-over. The film follows a bowl from the shelf to the kiln and back out, and lets the glow and the waiting do the talking.',
              credits: credits('**Director and edit:** Ines Duarte', '**Producer:** Kofi Mensah', '**Director of photography:** Lena Voss'),
              stills: [{ image: sampleImage('fc-kiln-still'), caption: 'Unglazed bowls on the workshop shelves, waiting for the firing.' }]
            },
            body: [
              'Kiln Season is a demonstration brand film. Cinderhill Pottery and its people are fictional.',
              '## The brief',
              'The pottery wanted a film for its About page and for a screen on the market stall, where the sound is always off. It had no wish to explain the process in words: the films it admired let the work show.',
              '## How we made it',
              'We shot on the day of a real firing, kiln-side, with no lights of our own. The glow of the kiln sets the exposure, so Lena held it low and let the shadows fall away. Ines directed from beside the camera and asked the potter to carry on as she would on any other firing.',
              '## What we delivered',
              'A three-minute master at 16:9 with captions for the one line of speech, a 9:16 cut and a 1:1 cut for the shop’s feed, and a silent loop for the market stall. The client chose the order of the final images from three versions of the edit.'
            ].join('\n\n')
          },
          {
            title: 'Tidewater Co-op',
            terms: { categories: ['commercial'] },
            publishedAt: '2026-06-24',
            draft: false,
            authors: [{ credit: 'Kofi Mensah' }],
            excerpt: 'A thirty-second and a fifteen-second spot for a harbour co-operative’s market stall, shot at sunrise and cut for a stall screen and a local cinema.',
            featuredImage: sampleRef('fc-tidewater'),
            values: {
              client: 'Tidewater Fish Co-op (fictional)',
              year: '2026',
              runtime: '30 s and 15 s',
              studioRole: 'Production, camera and edit',
              deliverables: '16:9 spots with captions; 9:16 versions',
              synopsis: 'A harbour market at first light: ice, crates and the first customers of the day. Two spots, one shoot, built so the shorter one stands alone.',
              credits: credits('**Director:** Ines Duarte', '**Producer:** Kofi Mensah', '**Director of photography:** Lena Voss', '**Music:** library track, licensed for the stall and the cinema'),
              stills: [{ image: sampleImage('fc-tidewater-still'), caption: 'Blue crates stacked on the harbour wall.' }]
            },
            body: [
              'Tidewater Co-op is a demonstration commercial. The co-operative and everyone in it are fictional.',
              '## The brief',
              'The co-operative needed a spot for the screen above its market stall and a longer one for a local cinema. Both had to work without sound at the stall and with it in the cinema, and both had to be ready before the summer market opened.',
              '## How we made it',
              'One sunrise shoot, planned the day before around the harbour’s tide table and the stall holders’ first deliveries. Kofi agreed with each trader what could be filmed and what could not. Lena shot everything for 16:9 with a safe area marked for the 9:16 versions, so the vertical cuts were framed, not cropped, in the edit.',
              '## What we delivered',
              'A thirty-second and a fifteen-second spot at 16:9, each with a captions file, and 9:16 versions of both. A licence note for the library track went into the delivery notes with the files.'
            ].join('\n\n')
          },
          {
            title: 'Night Shift',
            terms: { categories: ['documentary'] },
            publishedAt: '2026-04-10',
            draft: false,
            authors: [{ credit: 'Lena Voss' }],
            excerpt: 'A bakery at three in the morning, one baker and no talking: a self-initiated observational study in flour dust and window light.',
            featuredImage: sampleRef('fc-nightshift'),
            values: {
              client: 'Self-initiated',
              year: '2026',
              runtime: '9 min',
              studioRole: 'Direction, camera, edit and sound',
              deliverables: '16:9 master with captions',
              synopsis: 'From the first light in the bakery window to the first bread on the shelf, with nobody speaking and every sound left in.',
              credits: credits('**Director:** Ines Duarte', '**Producer:** Kofi Mensah', '**Director of photography:** Lena Voss', '**Sound:** recorded on location by the crew'),
              stills: [{ image: sampleImage('fc-nightshift-still'), caption: 'Flour dust in the light over a steel bench.' }]
            },
            body: [
              'Night Shift is a demonstration film made by the studio for itself. The bakery and the baker are fictional.',
              '## The idea',
              'We wanted to test how little a documentary needs. No interview, no voice-over, no music: only the room, the work and the order it happens in.',
              '## How we made it',
              'Three nights in the same room. The first was for the baker to stop noticing us; the second and third were for filming. Lena shot with the window light and a single practical lamp, and the sound was recorded from the bench so every tool and every door is heard where it happens.',
              '## What we delivered',
              'A nine-minute film at 16:9 with a captions file describing the sounds, since there is no speech to caption. It is the film we send first when a producer asks how we work without a script.'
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
        links: [
          { label: 'Projects', link: collectionLink('projects') },
          { label: 'Reel', link: pageLink('reel') },
          { label: 'Services', link: pageLink('services') },
          { label: 'Team', link: pageLink('team') }
        ],
        ctaLabel: 'Send a production brief',
        ctaLink: pageLink('contact')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        siteName: '{siteName}',
        tagline: 'Documentary, brand and commercial films, planned in the open.',
        linksHeading: 'Explore',
        links: [
          { label: 'Projects', link: collectionLink('projects'), column: '1' },
          { label: 'Reel', link: pageLink('reel'), column: '1' },
          { label: 'Services', link: pageLink('services'), column: '1' },
          { label: 'Team', link: pageLink('team'), column: '1' }
        ],
        contactHeading: 'Briefs',
        contact: [
          { label: 'Send a production brief', link: pageLink('contact') },
          { label: 'hello@example.com', link: EMAIL }
        ],
        copyright: '© {year} {siteName}.'
      })
    ]
  }
);
