/**
 * Frame Current: a film production studio (commercial, documentary and brand-film briefs). Every person, client
 * and film in it is fictional demonstration material.
 *
 * Route plan
 *   /                     Home (static)      a still edge to edge, the four films cut together by runtime, three kinds of film in tabs, brief action
 *   /reel/                Film stills (static) frames from the films, what their pages hold, captions and transcripts
 *   /projects/            Projects (collection archive, in the menu)
 *   /projects/<slug>/     a film's page (collection entry layout `video-production-project`)
 *   /services/            Services (static)  three services in three proportions, five gates, delivery formats, the cost, questions
 *   /team/                Team (static)      the three roles, how a project is crewed
 *   /contact/             Contact (static)   production brief opening on one moment, with a route for existing footage
 *
 * Header: Projects, Film stills, Services, Team, and the action "Send a production brief" (Contact). The header and footer
 * give their links explicitly so the archive sits first (the Builder otherwise lists pages, then collections).
 *
 * The site reads in full with video blocked: nothing here depends on a player. The films are shown as frames
 * (a Video section needs an address, and an empty one draws no player), and a film's "Watch" action appears only
 * when its `watch` field holds a link, which the seed leaves empty.
 */
import type { SiteKit } from '@catalogue/content';
import { type ContentBuilder, collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';

const NO_LINK = { type: 'none', target: '' } as const;
const EMAIL = { type: 'email', target: 'hello@example.com' } as const;

/** Fills a Sequence with the collection's films, newest first: the runtime as its time, then the title, words, still and link. */
const programme = (id: string, b: ContentBuilder) => {
  Object.assign(b.nodes[id], {
    listSources: {
      frames: {
        query: { collectionId: 'projects', limit: 4, sort: [{ field: 'publishedAt', direction: 'desc' }] },
        fields: { time: 'field.runtime', title: 'title', caption: 'excerpt', image: 'featuredImage', link: 'entryLink' }
      }
    }
  });
  return id;
};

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
      'For a film or video production company: it leads with a film still and selected films, with project pages carrying credits and stills, services with delivery formats, the production process, a team page and a production brief form.',
    variation: 'mono',
    siteTypes: ['business', 'portfolio'],
    tags: ['video production', 'film production', 'production company', 'videographer', 'documentary', 'brand film', 'showreel', 'commercials'],
    siteDescription:
      '{siteName} is a film production studio making commercial, documentary and brand films, from a lit wheelhouse to a bakery at three in the morning.',
    pages: [
      kitPage(
        { key: 'home', title: 'Home', route: '/', description: '{siteName}: documentary, brand and commercial films, planned in the open and delivered in every shape you need.' },
        (b) => [
          // Opens on the footage: one still edge to edge, the black page stepping up into it with the statement.
          b.place(
            'hero.screenshot',
            {
              eyebrow: 'Film production studio',
              heading: 'Films about real places and people.',
              lead: 'Commercial, documentary and brand films, planned with you and cut for every screen.',
              primaryLabel: 'Send a production brief',
              primaryLink: pageLink('contact'),
              secondaryLabel: 'See the stills',
              secondaryLink: pageLink('reel'),
              image: sampleImage('fc-cabin'),
              frameTitle: '',
              caption: ''
            },
            { variant: { frame: 'full' }, overrides: { content: { base: { 'var:headingShare': 8 } } } }
          ),
          // The programme: the newest films cut edge to edge, each beside how long it runs. The rows are the collection's own.
          programme(
            b.place('media.sequence', { eyebrow: '', heading: 'Four films in 37 minutes', lead: '' }),
            b
          ),
          b.place('tabs.showcase', {
            eyebrow: 'What we make',
            heading: 'Three ways in',
            lead: 'If your film sits between two of these, say so and we will shape the job around it.',
            tabIcons: false,
            tabs: [
              {
                label: 'Documentary',
                heading: 'People at work, left to get on with it',
                copy: ['Observational shorts and portraits. We agree what we will and will not show before the camera comes out.'],
                actionLabel: 'How we film on location',
                actionLink: pageLink('services'),
                image: sampleImage('fc-set')
              },
              {
                label: 'Brand',
                heading: 'Thirty seconds to three minutes',
                copy: ['Written with you, shot in one to three days and cut for the screen it will actually play on.'],
                actionLabel: 'What you receive',
                actionLink: pageLink('services'),
                image: sampleImage('fc-kiln')
              },
              {
                label: 'Cut-downs',
                heading: 'The film you have, re-framed',
                copy: ['16:9, 9:16 and 1:1, with captions and a still frame for each version.'],
                actionLabel: 'See the formats',
                actionLink: pageLink('services'),
                image: sampleImage('fc-tidewater-still')
              }
            ]
          }),
          b.place('cta.banner', {
            eyebrow: 'Production brief',
            heading: 'What is the film for?',
            lead: 'A production brief takes about ten minutes: format, audience, location, timing and scope. We reply within three working days, and nobody asks you to upload anything.',
            primaryLabel: 'Send a production brief',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'Email the studio',
            secondaryLink: EMAIL,
            image: sampleImage('fc-reel')
          }, { variant: { layout: 'still' } })
        ]
      ),
      kitPage(
        { key: 'reel', title: 'Film stills', route: '/reel/', description: 'Frames from four films by {siteName}, what each page about them holds, and how captions and transcripts work.' },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Film stills',
            heading: 'Four films, held still',
            lead: 'An empty deck, a shelf of bowls, a harbour wall and flour in the light.',
            showBreadcrumbs: false,
            image: sampleImage('fc-nightshift')
          }, { variant: { tone: 'default', layout: 'cover' } }),
          // The films first, as frames: nothing here pretends to play.
          b.place('media.gallery', {
            eyebrow: '',
            heading: '',
            lead: '',
            images: [
              { image: sampleImage('fc-ferry'), caption: 'The Last Ferry: a deckhand at first light', action: 'image', link: NO_LINK },
              { image: sampleImage('fc-ferry-still'), caption: 'The Last Ferry: wet benches and one thermos', action: 'image', link: NO_LINK },
              { image: sampleImage('fc-kiln-still'), caption: 'Kiln Season: a shelf waiting for the glaze', action: 'image', link: NO_LINK },
              { image: sampleImage('fc-braze'), caption: 'Kiln Season: the last of the heat', action: 'image', link: NO_LINK },
              { image: sampleImage('fc-tidewater'), caption: 'Tidewater Co-op: the scales, before the stall opens', action: 'image', link: NO_LINK },
              { image: sampleImage('fc-tidewater-still'), caption: 'Tidewater Co-op: the harbour wall', action: 'image', link: NO_LINK },
              { image: sampleImage('fc-nightshift-still'), caption: 'Night Shift: flour, and the second batch', action: 'image', link: NO_LINK }
            ]
          }, { variant: { shape: 'natural' } }),
          b.place('content.text', {
            eyebrow: 'Captions and transcripts',
            heading: 'Every film can be read as well as watched',
            body: [
              'Every film we deliver ships with captions, and films with speech come with a transcript. On a project page the transcript is a link beside the film, shown when the film has one.',
              'If you need a film in another form, say so in your brief: an audio description, a shorter cut, a version without music.'
            ]
          }),
          b.place('cta.banner', {
            eyebrow: 'Production brief',
            heading: 'Have a film in mind?',
            lead: 'Send a brief and we will show you the relevant films, with the crew who made them, on a call.',
            primaryLabel: 'Send a production brief',
            primaryLink: pageLink('contact'),
            secondaryLabel: 'Read about the four films',
            secondaryLink: collectionLink('projects')
          }, { variant: { layout: 'line' } })
        ]
      ),
      kitPage(
        { key: 'services', title: 'Services', route: '/services/', description: 'What {siteName} makes, the formats every film is delivered in, what moves the cost, and the questions producers ask first.' },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Services',
            heading: 'Wide, tall or square',
            lead: 'Three kinds of film, framed for where they will be watched. Each is quoted from your brief, because the shoot days decide most of it.',
            showBreadcrumbs: false
          }, { variant: { tone: 'default', layout: 'split' } }),
          b.place('features.alternating', {
            eyebrow: '',
            heading: '',
            lead: '',
            items: [
              {
                eyebrow: 'Documentary and interviews',
                title: 'We arrive before the camera does',
                text: 'Time on location first, then an agreement about what we will and will not show. The people in the film see the cut before you do.',
                image: sampleImage('fc-ferry-still'),
                side: 'end',
                linkLabel: 'Brief a documentary',
                link: pageLink('contact')
              },
              {
                eyebrow: 'Commercial and brand films',
                title: 'One idea, held for thirty seconds',
                text: 'A treatment before anything is booked, a fixed quote for the shoot days, and a cut built for a venue screen, a landing page or the seconds before a feature.',
                image: sampleImage('fc-braze'),
                side: 'start',
                linkLabel: 'Brief a brand film',
                link: pageLink('contact')
              },
              {
                eyebrow: 'Cut-downs and social edits',
                title: 'A second life for the film you have',
                text: 'Re-framed shot by shot for phones, feeds and foyers, with open captions and a poster frame. Send links to the footage, not the files.',
                image: sampleImage('fc-nightshift-still'),
                side: 'end',
                linkLabel: 'Brief a re-cut',
                link: pageLink('contact')
              }
            ]
          }, { variant: { shape: 'mixed' } }),
          // The five gates, each saying what the client provides there. Revision rules sit in Post.
          b.place(
            'content.steps',
            {
              eyebrow: 'Production process',
              heading: 'Five decisions before the final cut',
              lead: 'Each gate ends with something you can approve. Work on the next one starts when you have.',
              steps: [
                {
                  icon: 'clipboard-list',
                  title: 'Brief',
                  description: 'What the film is for, who watches it and where it plays. You name the date and who signs off.'
                },
                {
                  icon: 'map-pin',
                  title: 'Planning',
                  description: 'Treatment, shot list, locations and permissions. You approve the treatment and open the doors.'
                },
                {
                  icon: 'camera',
                  title: 'Shoot',
                  description: 'A small crew for one to three days, producer on set. You send someone who can decide.'
                },
                {
                  icon: 'scissors',
                  title: 'Post',
                  description: 'Rough cut, fine cut, grade, mix and captions. You send two rounds of notes, then one.'
                },
                {
                  icon: 'download',
                  title: 'Delivery',
                  description: 'Every shape you asked for, with captions and a poster frame. You say where the files go.'
                }
              ],
              actionLabel: '',
              actionLink: NO_LINK
            },
            { variant: { tone: 'inverse' } }
          ),
          b.place(
            'data.table',
            {
              eyebrow: 'Deliverables',
              heading: 'What you are handed at the end',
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
            { variant: { tone: 'muted', narrow: 'stack' } }
          ),
          b.place('content.text', {
            eyebrow: 'What moves the cost',
            heading: 'Five things decide the quote',
            body: [
              '**Shoot days.** One day on one location is a different job from three days across a region.',
              '**Locations and permissions.** Public places, private premises and anywhere a permit is needed are quoted in the brief.',
              '**Crew.** The three of us is one price; a sound recordist, a gaffer and a second camera is another.',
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
                  answer: ['The five gates above list it. In short: a clear audience and sign-off at the brief, access at planning, a decision-maker on the shoot day, consolidated notes in post and a delivery destination at the end.']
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
            primaryLink: pageLink('contact'),
            image: sampleImage('fc-tidewater')
          }, { variant: { layout: 'still' } })
        ]
      ),
      kitPage(
        { key: 'team', title: 'Team', route: '/team/', description: 'The director, producer and director of photography at {siteName}, and how a project is crewed.' },
        (b) => [
          b.place('intro.page', {
            eyebrow: 'Team',
            heading: 'Director, producer, camera',
            lead: 'The person who answers your brief is on the shoot and in the edit.',
            showBreadcrumbs: false
          }, { variant: { tone: 'default' } }),
          // The faces straight under the title, as opening credits run.
          b.place('team.grid', {
            eyebrow: '',
            heading: '',
            lead: '',
            people: PEOPLE
          }),
          // Then the credits, as a film ends on them: the three who are always there, and who is booked for the film.
          b.place('layout.section', {}, {
            variant: { tone: 'muted' },
            slots: {
              content: [
                b.place('block.facts', {
                  heading: 'On every shoot',
                  headingLevel: 'h2',
                  items: [
                    { label: 'Direction, edit', value: 'Ines Duarte', link: NO_LINK },
                    { label: 'Production', value: 'Kofi Mensah', link: NO_LINK },
                    { label: 'Photography', value: 'Lena Voss', link: NO_LINK }
                  ]
                }, { variant: { layout: 'credits' } }),
                b.place('block.facts', {
                  heading: 'Booked for the film',
                  headingLevel: 'h2',
                  items: [
                    { label: 'Sound', value: 'A recordist, when anyone speaks', link: NO_LINK },
                    { label: 'Light', value: 'A gaffer, when it is dark', link: NO_LINK },
                    { label: 'Second camera', value: 'For anything that happens once', link: NO_LINK },
                    { label: 'Grade, mix, music', value: 'Booked per project, named in the quote', link: NO_LINK }
                  ]
                }, { variant: { layout: 'credits' } })
              ]
            }
          }),
          b.place('cta.banner', {
            eyebrow: 'Production brief',
            heading: 'Start with the brief.',
            lead: 'It goes to all three of us. Kofi replies within three working days.',
            primaryLabel: 'Send a production brief',
            primaryLink: pageLink('contact'),
            image: sampleImage('fc-crew')
          }, { variant: { layout: 'still' } })
        ]
      ),
      kitPage(
        { key: 'contact', title: 'Contact', route: '/contact/', description: 'Tell {siteName} about one moment we could film, or send a link to existing footage. Kofi replies within three working days.' },
        (b) => [
          b.place(
            'contact.form',
            {
              eyebrow: 'Production brief',
              heading: 'What could we film you doing?',
              headingLevel: 'h1',
              lead: '',
              image: sampleImage('fc-braze'),
              fields: [
                {
                  label: 'Describe one moment',
                  name: 'moment',
                  type: 'textarea',
                  required: true,
                  placeholder: 'I braze the last joint on a frame.'
                },
                {
                  label: 'Kind of film',
                  name: 'film-type',
                  type: 'select',
                  required: true,
                  options: options('Commercial or brand film', 'Documentary or interview', 'Cut-downs or social edits', 'Not sure yet')
                },
                { label: 'Who is the film for?', name: 'audience', type: 'text', required: true },
                { label: 'Where would we film? (optional)', name: 'location', type: 'text' },
                { label: 'When must it be finished? (optional)', name: 'finish', type: 'text' },
                {
                  label: 'What should the film do, and what exists already?',
                  name: 'scope',
                  type: 'textarea',
                  required: true,
                  hint: 'Include a rough length if you know it. Send references as links, never attachments.'
                },
                { label: 'Organisation (optional)', name: 'organisation', type: 'text' },
                { label: 'Your name', name: 'name', type: 'text', required: true },
                { label: 'Email', name: 'email', type: 'email', required: true }
              ],
              endpoint: '',
              accessKey: '',
              directHeading: 'Already have footage?',
              details: [
                { label: '', value: 'hello@example.com', link: EMAIL },
                { label: '', value: 'Email a link and tell us where to start watching.', link: NO_LINK }
              ],
              actionNote: 'Kofi reads every brief and replies within three working days.',
              submitLabel: 'Send the brief',
              successMessage: 'Thank you. Your brief has reached the studio, and Kofi will reply within three working days.',
              errorMessage: 'We could not confirm that the brief arrived. Try again in a moment, or email the same details.'
            },
            { variant: { layout: 'brief' }, overrides: { heading: { base: { textStyle: tok('text.display') } } } }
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
          description: 'Four demonstration films by {siteName}: what each was for, our role and the credits.',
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
                time: { type: 'string', label: 'Time in the film', default: '' },
                caption: { type: 'string', label: 'What is heard', default: '' },
                image: { type: 'image', label: 'Image', default: { assetId: null, alt: '' } }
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
            excerpt: 'A winter on an estuary’s last passenger crossing, told from the deck.',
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
                { time: '0:20', caption: 'Boots on wet steel. No voices.', image: sampleImage('fc-ferry-ramp') },
                { time: '6:05', caption: 'The rope creaks. The engine drops a note.', image: sampleImage('fc-ferry-rope') },
                { time: '11:40', caption: 'A heater, ticking.', image: sampleImage('fc-ferry-still') },
                { time: '22:10', caption: 'Water, and nothing else.', image: sampleImage('fc-ferry-wake') }
              ]
            },
            body: [
              'The Last Ferry is a demonstration documentary. The ferry company, the crossing and the people on it are fictional, written to show how a project page on this site reads.',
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
            excerpt: 'One firing at a family pottery, and the wait before the lid comes off.',
            featuredImage: sampleRef('fc-kiln'),
            values: {
              client: 'Cinderhill Pottery (fictional)',
              year: '2026',
              runtime: '3 min',
              studioRole: 'Direction, camera and edit',
              deliverables: '16:9 master; 9:16 and 1:1 cut-downs; silent versions for the market-stall screen',
              synopsis: 'One firing, one day, no voice-over. The film follows a bowl from the shelf to the kiln and back out, and lets the glow and the waiting do the talking.',
              credits: credits('**Director and edit:** Ines Duarte', '**Producer:** Kofi Mensah', '**Director of photography:** Lena Voss'),
              stills: [
                { time: '0:08', caption: 'A radio, two rooms away.', image: sampleImage('fc-kiln-still') },
                { time: '0:52', caption: 'Breathing. The kiln hums.', image: sampleImage('fc-kiln-wait') },
                { time: '1:47', caption: 'The lid grates. One line of speech.', image: sampleImage('fc-kiln-lid') },
                { time: '2:41', caption: 'The glaze pings as it cools.', image: sampleImage('fc-kiln-cool') }
              ]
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
            title: 'Tidewater Co‑op',
            slug: 'tidewater-co-op',
            terms: { categories: ['commercial'] },
            publishedAt: '2026-06-24',
            draft: false,
            authors: [{ credit: 'Kofi Mensah' }],
            excerpt: 'Two spots for a market stall and a local cinema, shot in one sunrise.',
            featuredImage: sampleRef('fc-tidewater'),
            values: {
              client: 'Tidewater Fish Co-op (fictional)',
              year: '2026',
              runtime: '30 s, 15 s',
              studioRole: 'Direction, production, camera and edit',
              deliverables: '16:9 spots with captions; 9:16 versions',
              synopsis: 'A harbour market at first light: ice, crates and the first customers of the day. Two spots, one shoot, built so the shorter one stands alone.',
              credits: credits('**Director:** Ines Duarte', '**Producer:** Kofi Mensah', '**Director of photography:** Lena Voss', '**Music:** library track, licensed for the stall and the cinema'),
              stills: [
                { time: '0:02', caption: 'Crates down, hard.', image: sampleImage('fc-tidewater-still') },
                { time: '0:09', caption: 'Ice.', image: sampleImage('fc-tidewater-ice') },
                { time: '0:24', caption: 'Paper, a fold, a nod.', image: sampleImage('fc-tidewater-wrap') }
              ]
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
            excerpt: 'A bakery at three in the morning. One baker, no talking.',
            featuredImage: sampleRef('fc-nightshift'),
            values: {
              client: 'Self-initiated',
              year: '2026',
              runtime: '9 min',
              studioRole: 'Direction, camera, edit and sound',
              deliverables: '16:9 master with captions',
              synopsis: 'From the first light in the bakery window to the first bread on the shelf, with nobody speaking and every sound left in.',
              credits: credits('**Director:** Ines Duarte', '**Producer:** Kofi Mensah', '**Director of photography:** Lena Voss', '**Sound:** recorded on location by the crew'),
              stills: [
                { time: '0:00', caption: 'Rain.', image: sampleImage('fc-nightshift-street') },
                { time: '2:30', caption: 'The oven fan. It never stops.', image: sampleImage('fc-nightshift-still') },
                { time: '4:15', caption: 'Dough on steel, four turns.', image: sampleImage('fc-nightshift-hands') },
                { time: '8:20', caption: 'A bolt, a door, the first bus.', image: sampleImage('fc-nightshift-door') }
              ]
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
          { label: 'Film stills', link: pageLink('reel') },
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
        linksHeading: 'Films',
        links2Heading: 'Studio',
        links: [
          { label: 'Projects', link: collectionLink('projects'), column: '1' },
          { label: 'Film stills', link: pageLink('reel'), column: '1' },
          { label: 'Services', link: pageLink('services'), column: '2' },
          { label: 'Team', link: pageLink('team'), column: '2' }
        ],
        contactHeading: 'Briefs',
        contact: [
          { label: 'Send a production brief', link: pageLink('contact') },
          { label: 'hello@example.com', link: EMAIL }
        ],
        copyright: '© {year} {siteName}.'
      }, { variant: { layout: 'credits' } })
    ]
  }
);
