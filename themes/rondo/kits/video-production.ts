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
 *   /treatment/            Director’s treatment and call sheet for Kiln Season
 *   /kiln-season-transcript/ A descriptive transcript linked from the film, the treatment and Film stills
 *   /journal/              Crew notes, with a page for each
 *   /search/, /privacy/    Search and enquiry privacy in the footer
 *
 * Header: Projects, Film stills, Treatment, Services, Team, Journal and "Send a production brief". The header and footer
 * give their links explicitly so the archive sits first (Studio otherwise lists pages, then collections).
 *
 * The site reads in full with video blocked: nothing here depends on a player. The films are shown as frames
 * (a Video section needs an address, and an empty one draws no player), and a film's "Watch" action appears only
 * when its `watch` field holds a link, which the seed leaves empty.
 */
import type { SiteKit } from '@catalogue/content';
import { type ContentBuilder, collectionLink, kitPage, pageLink, sampleImage, sampleRef, siteKit } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { kilnTranscript } from '../work';
import { journal } from './journal';
import { footerLinks, notice, utilityPages } from './practical';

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

/** A form choice: what the visitor reads is what is sent. */
const options = (...labels: string[]) => labels.map((label, i) => ({ id: `opt-${i + 1}`, label, value: label }));

/** One picture, three times, the focus on each of them in turn. */
const PEOPLE = [
  {
    image: sampleImage('fc-focus-ines', 'Ines listens to an interview in a dark boat workshop, in focus between the camera and the door'),
    phoneImage: sampleImage('fc-focus-ines-tall', 'Ines listens to an interview in a dark boat workshop, in focus between the camera and the door'),
    name: 'Ines Duarte',
    role: 'Director and editor',
    bio: 'I direct the interviews and cut most of our films. I like to leave the camera running after the answer.'
  },
  {
    image: sampleImage('fc-focus-kofi', 'The same moment with the focus on Kofi, talking at the open workshop door'),
    phoneImage: sampleImage('fc-focus-kofi-tall', 'The same moment with the focus on Kofi, talking at the open workshop door'),
    name: 'Kofi Mensah',
    role: 'Producer',
    bio: 'I work out what we can shoot, where we can shoot it and what it will cost. I’m the person who replies to your brief.'
  },
  {
    image: sampleImage('fc-focus-lena', 'The same moment with the focus on Lena, beside her camera'),
    phoneImage: sampleImage('fc-focus-lena-tall', 'The same moment with the focus on Lena, beside her camera'),
    name: 'Lena Voss',
    role: 'Director of photography',
    bio: 'I look at the light in the room before I open the kit. Sometimes all we need to do is move a chair.'
  }
];

const credits = (...lines: string[]) => lines;

export const VIDEO_PRODUCTION_KIT: SiteKit = siteKit(
  {
    id: 'video-production',
    name: 'Frame Current',
    description:
      'A production studio with a stills reel, a director’s treatment, a timecoded transcript, film credits, crew notes and a brief form. The work reads in full without a player.',
    variation: 'mono',
    siteTypes: ['business', 'portfolio'],
    tags: ['video production', 'film production', 'production company', 'videographer', 'documentary', 'brand film', 'showreel', 'commercials', 'transcript', 'treatment'],
    sampleSiteName: 'Frame Current',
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
          // A phone has no room for a summary beside its still, so there each still runs wide over its words.
          programme(
            b.place('media.sequence', { eyebrow: '', heading: 'Four films, from a spot to a short', lead: '' }, { variant: { mobile: 'wide' } }),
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
              { image: sampleImage('fc-kiln-lid'), caption: 'Kiln Season: the lid lifts', action: 'image', link: NO_LINK },
              { image: sampleImage('fc-tidewater'), caption: 'Tidewater Co-op: the scales, before the stall opens', action: 'image', link: NO_LINK },
              { image: sampleImage('fc-tidewater-still'), caption: 'Tidewater Co-op: the harbour wall', action: 'image', link: NO_LINK },
              { image: sampleImage('fc-nightshift-still'), caption: 'Night Shift: flour, and the second batch', action: 'image', link: NO_LINK }
            ]
          }, { variant: { shape: 'natural' } }),
          b.place('content.text', {
            eyebrow: 'Captions and transcripts',
            heading: 'Every film can be read as well as watched',
            body: [
              'We deliver captions with every film. For Kiln Season, the transcript describes the action and the sounds around the one spoken line.',
              'If you need audio description, a shorter cut or a version without music, tell us in your brief.'
            ],
            actionLabel: 'Read the Kiln Season transcript', actionLink: pageLink('transcript')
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
          // One still with the shapes it is delivered in ruled on it, cropped round the deckhand.
          b.place('media.frames', {
            heading: 'One shot, three frames',
            headingLevel: 'h1',
            lead: 'We make documentaries, brand films and shorter cuts, framed for the screens you use.',
            image: sampleImage('fc-ferry'),
            wideLabel: 'Wide 16:9',
            frames: [
              { ratio: '1:1', label: 'Square 1:1' },
              { ratio: '9:16', label: 'Upright 9:16' }
            ]
          }, { overrides: { shot: { base: { 'var:subject': 41 } } } }),
          b.place('features.grid', {
            eyebrow: '',
            heading: '',
            lead: '',
            items: [
              { icon: 'camera', title: 'Documentaries', description: 'We spend time on location before we film, and agree what we will not show. The people in it see the cut before you do.', linkLabel: '', link: NO_LINK },
              { icon: 'clapperboard', title: 'Brand films', description: 'We agree a treatment before anything is booked and a fixed price for the shoot days.', linkLabel: 'Read a sample treatment', link: pageLink('treatment') },
              { icon: 'scissors', title: 'Shorter cuts', description: 'Your existing film reframed shot by shot for phones, feeds and foyers. Send a link to the footage.', linkLabel: '', link: NO_LINK }
            ]
          }, { variant: { layout: 'large' } }),
          b.place(
            'faq.list',
            {
              eyebrow: '',
              heading: 'Questions',
              lead: '',
              items: [
                {
                  question: 'How do you make a film?',
                  answer: [
                    '**Brief.** What it is for, who watches it and where it plays. You name the date and who signs off.',
                    '**Planning.** Treatment, shot list, locations and permissions. You approve the treatment.',
                    '**Shoot.** A small crew for one to three days. You send someone who can decide.',
                    '**Post.** Rough cut, fine cut, grade, mix and captions. You send notes on both cuts.',
                    '**Delivery.** Every shape you asked for, with captions and a poster frame.'
                  ]
                },
                {
                  question: 'What do we receive?',
                  answer: [
                    '**Wide, 16:9.** The master film, for your site, venues and presentations, with a captions file and a poster frame.',
                    '**Upright, 9:16.** For stories and phones held upright, with open captions and a first shot made for the small screen.',
                    '**Square, 1:1.** For feeds and newsletters, with open captions.',
                    '**A trailer, if you want one.** Cut from the master, as long as the placement allows.'
                  ]
                },
                {
                  question: 'What changes the quote?',
                  answer: [
                    '**Shoot days.** One day in one place, or three across a region.',
                    '**Locations.** Private premises, and anywhere that needs a permit.',
                    '**Crew.** The three of us, or a sound recordist, a gaffer and a second camera as well.',
                    '**Music and licences.** Library music, a composer or archive footage, each on its own line.',
                    '**Versions.** Every extra shape, language or length is more time in the edit.'
                  ]
                },
                {
                  question: 'How many rounds of revisions are included?',
                  answer: ['Two rounds of notes on the rough cut and one on the fine cut, each sent as a single consolidated document. A further round is quoted before it starts, not after.']
                },
                {
                  question: 'What do you need from us at each stage?',
                  answer: ['A clear audience and sign-off at the brief, access at planning, a decision-maker on the shoot day, consolidated notes in post and a delivery destination at the end.']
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
            { variant: { tone: 'muted' } }
          ),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Send us your brief.',
            lead: '',
            primaryLabel: 'Send a production brief',
            primaryLink: pageLink('contact')
          }, { variant: { layout: 'line' } })
        ]
      ),
      kitPage(
        { key: 'team', title: 'Team', route: '/team/', description: 'The director, producer and director of photography at {siteName}, and how a project is crewed.' },
        (b) => [
          // One picture of the three at work, held while their words pass under it and the focus moves to each.
          b.place('team.focus', {
            heading: 'The crew',
            headingLevel: 'h1',
            people: PEOPLE
          }),
          b.place('content.text', {
            eyebrow: '',
            heading: 'Who else comes?',
            body: [
              'A sound recordist for interviews. A gaffer when we need more light. A second camera for anything that happens only once.',
              'We name everyone in your quote.'
            ]
          }, { variant: { tone: 'muted' }, overrides: { body: { base: { textStyle: tok('text.lead') } } } }),
          b.place('cta.banner', {
            eyebrow: '',
            heading: 'Tell us what you want to film.',
            lead: '',
            primaryLabel: 'Send a production brief',
            primaryLink: pageLink('contact')
          }, { variant: { layout: 'line' } })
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
              privacyNotice: notice('We use your brief to plan a first conversation about the film.'),
              submitLabel: 'Send the brief',
              successMessage: 'Thank you. Your brief has reached the studio, and Kofi will reply within three working days.',
              errorMessage: 'We could not confirm that the brief arrived. Try again in a moment, or email the same details.'
            },
            { variant: { layout: 'brief' }, overrides: { heading: { base: { textStyle: tok('text.display') } } } }
          )
        ]
      ),
      kitPage({
        key: 'treatment', title: 'Treatment', route: '/treatment/',
        description: 'Read a sample treatment for Kiln Season, from the opening image to the sound of the last scene.'
      }, (b) => [
        b.place('intro.page', {
          eyebrow: 'Director’s treatment', heading: 'The wait is the film.',
          lead: 'Kiln Season, a sample treatment for a short film about a family pottery. Three minutes, one bowl and a long stretch of quiet.',
          image: sampleImage('fc-kiln-wait')
        }, { variant: { layout: 'above', tone: 'default' } }),
        b.place('portfolio.brief', {
          eyebrow: 'Approach', heading: 'Stay in the room.',
          lead: 'Cinderhill needs a film that can hold your eye across a busy market.',
          body: [
            'We open on a row of bowls. A hand takes one away and leaves a circle in the dust. We will hold that shot until you start to look for the bowl.',
            'The only cut we need to hurry is the move from the dark workshop to the light of the kiln. Everything else can take the time the potter takes.'
          ],
          items: [
            { label: 'Director', value: 'Ines Duarte' },
            { label: 'Audience', value: 'Visitors at the stall and on the website' },
            { label: 'Location', value: 'One room at Cinderhill Pottery' },
            { label: 'Sound', value: 'The room, the kiln and the cooling glaze' }
          ]
        }, { variant: { layout: 'margin', tone: 'muted' } }),
        b.place('media.frames', {
          heading: 'Keep the bowl in view.',
          lead: 'The wide shot holds both hands. The upright and square cuts follow the bowl, just right of centre.',
          image: sampleImage('fc-kiln'), wideLabel: 'Website / 16:9',
          frames: [{ ratio: '9:16', label: 'Phone / 9:16' }, { ratio: '1:1', label: 'Feed / 1:1' }]
        }, { variant: { layout: 'proofs' }, overrides: { shot: { base: { 'var:subject': 61 } }, heading: { base: { textStyle: tok('text.h1') } } } }),
        b.place('content.schedule', {
          eyebrow: 'The shoot', heading: 'A day at the pottery',
          lead: 'The potter sets the pace. Our call sheet follows the firing.',
          items: [
            { day: 'Before the shoot', time: 'Recce', title: 'Walk the workshop', speaker: 'Kofi and Lena', details: 'Agree where we can stand with the potter. Check the window light and the size of the stall screen.' },
            { day: 'On location', time: 'Morning', title: 'Record the room', speaker: 'Ines', details: 'Leave time for the sounds between shots. A radio in the distance, feet on the boards, a bowl lifted from a shelf.' },
            { day: 'On location', time: 'Firing', title: 'Hold the wide shot', speaker: 'Lena', details: 'Let the potter cross the frame. We need to see the distance between the stool and the kiln.' },
            { day: 'On location', time: 'Last light', title: 'Stay for the last ping', speaker: 'Ines and Lena', details: 'Keep the camera on the bench after the hands have left the frame. Listen for the glaze.' }
          ],
          actionLabel: 'Read the finished transcript', actionLink: pageLink('transcript')
        }, { variant: { layout: 'programme', tone: 'inverse' } }),
        b.place('cta.banner', {
          eyebrow: 'Your film', heading: 'What should we stay for?',
          lead: 'Tell us about a place, a person and a moment you want on film.',
          primaryLabel: 'Send a production brief', primaryLink: pageLink('contact'),
          secondaryLabel: 'Meet the crew', secondaryLink: pageLink('team')
        }, { variant: { layout: 'line' } })
      ]),
      kitPage({
        key: 'transcript', title: 'Kiln Season transcript', route: '/kiln-season-transcript/', inMenu: false,
        description: 'A descriptive transcript of Kiln Season, including the action, speech, titles and sounds at each timecode.'
      }, (b) => [
        kilnTranscript(b, 'h1'),
        b.place('cta.banner', {
          eyebrow: 'Behind the film', heading: 'See how we planned it.',
          lead: 'Read the director’s first idea and see the different frames for the cut.',
          primaryLabel: 'Read the treatment', primaryLink: pageLink('treatment'), secondaryLabel: 'All films', secondaryLink: collectionLink('projects')
        }, { variant: { layout: 'band', tone: 'muted' } })
      ]),
      ...utilityPages(EMAIL.target,
        'We read your outline, dates and intended audience to see who from the crew should join the first conversation. We use your contact details to arrange it. Please leave names and contact details for contributors out of the brief.')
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
              transcript: pageLink('transcript'),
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
      },
      journal('Notes from the crew at {siteName} on recce days, light, sound and the cut.', [
        {
          title: 'The sound before the rope',
          author: 'Ines Duarte', date: '2026-11-19', subject: 'Edit', picture: 'fc-ferry-rope',
          excerpt: 'At six minutes into The Last Ferry the engine changes pitch. In the first cut I had almost taken that breath out.',
          body: [
            'I had a beautiful close shot of the deckhand’s glove, the rope dark with water, the turn around the cleat. I cut straight to it from the wide shot of the quay.',
            '## Put the headphones on',
            'Watching the rushes back, I heard the engine drop a note just before the glove came into frame. The deckhand looked up, waited for that sound and only then reached for the rope.',
            'I let the engine come in under the wide shot and held the empty frame for a beat. Now you get to wait with him. In the captioned version the change in pitch has a line of its own.'
          ]
        },
        {
          title: 'The last frame at the market',
          author: 'Lena Voss', date: '2026-09-01', subject: 'Camera', picture: 'fc-kiln-cool',
          excerpt: 'A quiet shot of a bowl on a bench had to work on a screen the size of a paperback.',
          body: [
            'The first time I framed it there was a whole workshop behind the bowl. On the big screen you could pick out the reflection of the window in the glaze. On the stall screen you could just about pick out the bowl.',
            '## Take the small screen with you',
            'The potter lent us the screen for the afternoon. We put it beside the camera, turned the sound off and stood back the distance a customer would stand.',
            'I moved in until the bench filled the frame. We kept the gloves at the edge. They gave the bowl a scale and carried a little of the work of the last shot into this one.'
          ]
        },
        {
          title: 'A night with the camera packed',
          author: 'Kofi Mensah', date: '2026-05-14', subject: 'Production', picture: 'fc-nightshift-hands',
          excerpt: 'There was room for three people and a tray in the bakery. We needed to know where the tray went.',
          body: [
            'The baker starts at one end of the bench and works towards the window. The empty trays travel in the opposite direction. In the daytime the space beside the scales looked ideal for a camera.',
            'By two in the morning that spot was full of flour sacks. Every few minutes someone needed the scales.',
            '## A plan for the second night',
            'On a rough drawing of the room I marked the routes in pencil. A narrow strip beside the window stayed clear until the first loaves came out. We agreed a time to move, worked out where the bags could go and went home smelling of bread.'
          ]
        }
      ])
    ]
  },
  {
    header: (b) => [
      b.place('shell.header', {
        siteName: '{siteName}',
        links: [
          { label: 'Projects', link: collectionLink('projects') },
          { label: 'Film stills', link: pageLink('reel') },
          { label: 'Treatment', link: pageLink('treatment') },
          { label: 'Services', link: pageLink('services') },
          { label: 'Team', link: pageLink('team') },
          { label: 'Journal', link: collectionLink('journal') }
        ],
        ctaLabel: 'Send a production brief',
        ctaLink: pageLink('contact')
      })
    ],
    footer: (b) => [
      b.place('shell.footer', {
        legal: footerLinks(),
        siteName: '{siteName}',
        tagline: 'Documentary, brand and commercial films, planned in the open.',
        linksHeading: 'Films',
        links2Heading: 'Studio',
        links: [
          { label: 'Projects', link: collectionLink('projects'), column: '1' },
          { label: 'Film stills', link: pageLink('reel'), column: '1' },
          { label: 'Treatment', link: pageLink('treatment'), column: '1' },
          { label: 'Transcript', link: pageLink('transcript'), column: '1' },
          { label: 'Services', link: pageLink('services'), column: '2' },
          { label: 'Team', link: pageLink('team'), column: '2' },
          { label: 'Journal', link: collectionLink('journal'), column: '2' }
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
