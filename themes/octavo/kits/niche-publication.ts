/**
 * Field Notes Quarterly: a small specialist publication about everyday design and places. The home page opens with
 * the topic routes and a lead-story group, then two topic sections and the contributors; articles, contributors,
 * About and Contact are the rest. The route plan is:
 *   /                      Home (page)
 *   /articles/             Articles (collection index), with /articles/category/<topic>/ and /articles/tag/<person>/
 *   /articles/<slug>/      Article detail (entry)
 *   /contributors/         Contributors (collection index)
 *   /contributors/<slug>/  Contributor detail (entry)
 *   /about/  /contact/     About and Contact (pages)
 *   /search/               Search (page), linked from the footer's topics
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, siteKit } from '@catalogue/content-dsl';
import { PUBLICATION_COLLECTIONS, SHELTER_STORY, STORIES } from './publication-data';
import { colophon, homeSection, masthead, navLink, termLink, underAbove } from './helpers';
import { signupSection } from '../sections';
import { entryLink } from './entry';
import { sampleImage } from '@catalogue/content-dsl';

const ARTICLES = '@collection:articles';

// Both pictures of the shelter keep the bench and the dog in view on a phone.
const SHELTER_FOCUS = { figure: { base: { 'var:pictureFocus': 68 } } };

const topics = [
  navLink('topic-objects', 'Objects', termLink('articles', 'categories', 'objects')),
  navLink('topic-streets', 'Streets', termLink('articles', 'categories', 'streets')),
  navLink('topic-rooms', 'Rooms', termLink('articles', 'categories', 'rooms'))
];

// Each card opens that writer's stories: the articles filed under their name in the Contributors list. Each bio is the
// one their profile in the Contributors collection carries (publication-data.ts), word for word.
const person = (id: string, name: string, role: string, bio: string, picture: string, term: string) => ({ id, portrait: sampleImage(picture, `Portrait of ${name}`), name, role, bio, link: termLink('articles', 'tags', term) });

const CONTRIBUTORS = [
  person('p1', 'Nell Okafor', 'walks the streets', 'Writes about streets and the details that change how a place feels.', 'portrait-nell', 'nell-okafor'),
  person('p2', 'Tomas Reyes', 'tries the handles', 'Tests ordinary objects the slow way and writes down what he finds.', 'portrait-tomas', 'tomas-reyes'),
  person('p3', 'Dara Quill', 'opens the drawers', 'Writes short notes about rooms, drawers and the things households keep.', 'portrait-dara', 'dara-quill')
];

export const NICHE_PUBLICATION_KIT: SiteKit = siteKit(
  {
    id: 'niche-publication',
    name: 'Field Notes Quarterly',
    description: 'For a small specialist magazine or blog: Home leads with topic navigation and a lead story beside a rail of more stories, then topic sections and contributors. Includes articles filed by topic, contributor profiles, About, Contact and an email signup.',
    siteTypes: ['publication'],
    tags: ['magazine', 'blog', 'online magazine', 'journal', 'articles', 'editorial', 'contributors', 'independent publication'],
    sampleSiteName: 'Field Notes Quarterly',
    siteDescription: '{siteName}: short, careful writing about everyday design and the places we share.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('nav.topics', { label: 'Everyday design, by topic', links: topics, allLabel: 'All stories', allLink: collectionLink('articles') }, { variant: { rule: 'none' } }),
        // The lead story's headline is the front page's one Heading 1; the rest sit under it. The rail holds the stories
        // after the lead group, so it is named for what it holds rather than for being newest.
        b.place('blog.posts', { collection: ARTICLES, heading: '', eyebrow: '', headingLevel: 'h1', railLabel: 'More stories', count: 7 }, { variant: { layout: 'lead' } }),
        // Topic sections pass over the stories the front page already shows (its lead group and the rail beside it), so a
        // reader meets each story once. Each repeats the front page's two levels, one large story and a rail, the second
        // with its picture right across the page.
        b.place('blog.posts', { collection: ARTICLES, category: 'streets', skip: 3, heading: 'Streets', eyebrow: '', railLabel: 'Also in Streets', count: 6, hideWhenEmpty: true, actionLabel: 'More in Streets', actionLink: termLink('articles', 'categories', 'streets') }, { variant: { layout: 'feature', tone: 'muted' } }),
        b.place('blog.posts', { collection: ARTICLES, category: 'rooms', skip: 1, heading: 'Rooms', eyebrow: '', railLabel: 'Also in Rooms', count: 4, hideWhenEmpty: true, actionLabel: 'More in Rooms', actionLink: termLink('articles', 'categories', 'rooms') }, { variant: { layout: 'feature', side: 'across' } }),
        // One sentence for each writer, their face at the front of it. What each one writes is on their own page.
        b.place('team.grid', { eyebrow: '', heading: 'Who writes here', lead: '', people: CONTRIBUTORS.map((p) => ({ ...p, bio: '' })) }, { variant: { tone: 'muted', layout: 'lines' } }),
        signupSection(b, { eyebrow: '', heading: 'Cut here for the next issue', lead: 'One email on the day each quarterly issue comes out.', endpoint: '', accessKey: '', privacyNotice: ['Your address is used only to announce new issues, and every email has a link to unsubscribe. To join by email instead, write to [subscribe@fieldnotes.example](mailto:subscribe@fieldnotes.example).'] }, 'cover-3', 'subscribe', 'coupon')
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'What {siteName} is, and how it looks at ordinary things.' }, (b) => [
        // The magazine's promise, kept on the page: one shelter as it was drawn, then the same one as it is used, in the
        // same place. The details are those of "What the bus shelter taught the town" (publication-data.ts).
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Look once.',
          lead: 'A roof, two panes of glass and a post for the timetable.',
          image: sampleImage('shelter-plan', 'An architect’s line drawing of a bus shelter, with a bench dotted in'),
          caption: 'Seat if budget allows',
          primaryLabel: '',
          secondaryLabel: ''
        }, { variant: { layout: 'scene' }, overrides: SHELTER_FOCUS }),
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Look again.',
          headingLevel: 'h2',
          lead: 'The budget allowed, just. Nobody drew the neighbours, the homework or the dog.',
          image: sampleImage('shelter-life', 'The same bus shelter at dusk: two neighbours talking on the bench, a boy doing his homework on its arm and a dog waiting for a bus'),
          caption: '',
          primaryLabel: 'Read the story',
          primaryLink: entryLink(SHELTER_STORY),
          secondaryLabel: ''
        }, { variant: { tone: 'cover-3', layout: 'scene' }, overrides: SHELTER_FOCUS }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'That is the whole magazine',
          body: [
            'We look twice at ordinary things: once at what was planned, and again at what people made of it. Objects, streets and rooms, in short pieces, four times a year.',
            { type: 'p', spans: [{ text: 'Meet the three people who do the looking', link: collectionLink('contributors') }] }
          ]
        }, { variant: { layout: 'passage' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Write to {siteName}.' }, (b) => [
        // The letterbox stands on its own marigold wall, so the field and the picture are one.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'Post it to the right desk',
          lead: 'Pitches, corrections and subscriptions each have someone who opens them.',
          image: sampleImage('letterbox', 'An illustration of a red letterbox with an envelope half posted'),
          caption: '',
          primaryLabel: '',
          secondaryLabel: ''
        }, { variant: { tone: 'cover-3' } }),
        b.place('contact.details', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { id: 'c1', icon: 'mail', label: 'Pitch a story', value: 'pitches@fieldnotes.example', detail: 'Tell us what you noticed and where. A paragraph is enough.', link: { type: 'email', target: 'pitches@fieldnotes.example' } },
            { id: 'c2', icon: 'mail', label: 'Correct something', value: 'corrections@fieldnotes.example', detail: 'Send the story title and the line we should check.', link: { type: 'email', target: 'corrections@fieldnotes.example' } },
            { id: 'c3', icon: 'mail', label: 'Ask about a subscription', value: 'subscribe@fieldnotes.example', detail: 'Name the issue you have a question about.', link: { type: 'email', target: 'subscribe@fieldnotes.example' } }
          ]
        }, { variant: { layout: 'desks' } }),
        // Not connected to any form service until its owner connects one; the desks above take email meanwhile.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'What did you notice today?',
          lead: 'A drawer that sticks, a good door handle, a street we ought to walk down.',
          picture: sampleImage('long-pencil', 'A very long red pencil, sharpened with a knife'),
          // The noticing first; who noticed it after.
          fields: [
            { id: 'noticed', label: 'Tell the editors', name: 'message', type: 'textarea', required: true, placeholder: '' },
            { id: 'name', label: 'Your name', name: 'name', type: 'text', required: true, placeholder: '' },
            { id: 'email', label: 'Your email', name: 'email', type: 'email', required: true, placeholder: '' }
          ],
          submitLabel: 'Send it to the editors',
          endpoint: '',
          accessKey: ''
        }, { variant: { tone: 'muted', layout: 'question' } })
      ]),
      // A reader remembers a story as "something about a bench", so the search is that line, with the rest left to write.
      kitPage({ key: 'search', title: 'Search', route: '/search/', description: 'Find a story in {siteName}.' }, (b) => [
        b.place('site.search', { eyebrow: '', heading: 'Something about', headingLevel: 'h1', lead: '', label: 'What the story is about', placeholder: 'a bench', buttonLabel: 'Find it', noResultsMessage: 'Try the thing itself: a bench, a drawer, a key.' }, { variant: { layout: 'sentence', ink: 'second' } }),
        // The same line, answered: six stories as a reader would remember them.
        b.place('media.gallery', {
          eyebrow: '',
          heading: 'Or one of these',
          lead: '',
          images: [
            { id: 'drawer', caption: 'a drawer', image: sampleImage('kitchen-drawer', 'An open kitchen drawer full of odds and ends'), action: 'link', link: entryLink(STORIES.drawer) },
            { id: 'keys', caption: 'some keys', image: sampleImage('door-keys', 'Keys by a front door'), action: 'link', link: entryLink(STORIES.keys) },
            { id: 'evening', caption: 'a street at dusk', image: sampleImage('evening-street', 'A street in the evening'), action: 'link', link: entryLink(STORIES.evening) },
            { id: 'pencil', caption: 'a pencil', image: sampleImage('pencil', 'A pencil on a desk'), action: 'link', link: entryLink(STORIES.pencil) },
            { id: 'handles', caption: 'door handles', image: sampleImage('door-handles', 'Door handles of different kinds'), action: 'link', link: entryLink(STORIES.handles) },
            { id: 'market', caption: 'a market at six', image: sampleImage('market-morning', 'A market square early in the morning'), action: 'link', link: entryLink(STORIES.market) }
          ]
        }, { variant: { layout: 'words' } })
      ])
    ],
    collections: PUBLICATION_COLLECTIONS
  },
  {
    header: (b) => masthead(b, {
      tagline: 'Everyday design and the places we share, in short, careful pieces.',
      links: [navLink('n1', 'Articles', collectionLink('articles')), ...underAbove(topics), navLink('n2', 'Contributors', collectionLink('contributors')), navLink('n3', 'About', pageLink('about')), navLink('n4', 'Contact', pageLink('contact'))],
      ctaLabel: 'Subscribe',
      ctaLink: homeSection('subscribe')
    }),
    footer: (b) => colophon(b, { tagline: 'Short, careful writing about everyday design and the places we share.', linksHeading: 'Topics', links2Heading: 'The publication', links: [
      { id: 'f1', label: 'Objects', link: termLink('articles', 'categories', 'objects'), column: '1' },
      { id: 'f2', label: 'Streets', link: termLink('articles', 'categories', 'streets'), column: '1' },
      { id: 'f3', label: 'Rooms', link: termLink('articles', 'categories', 'rooms'), column: '1' },
      { id: 'f6', label: 'All stories', link: collectionLink('articles'), column: '1' },
      { id: 'f8', label: 'Find a story', link: pageLink('search'), column: '1' },
      { id: 'f4', label: 'Contributors', link: collectionLink('contributors'), column: '2' },
      { id: 'f5', label: 'About', link: pageLink('about'), column: '2' },
      { id: 'f7', label: 'Subscribe', link: homeSection('subscribe'), column: '2' }
    ], contactHeading: 'Write to us', contact: [{ id: 'c1', label: 'Contact the editors', link: pageLink('contact') }], legal: [] })
  }
);
