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
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, siteKit } from '@catalogue/content-dsl';
import { PUBLICATION_COLLECTIONS } from './publication-data';
import { colophon, homeSection, masthead, navLink, termLink, underAbove } from './helpers';
import { signupSection } from '../sections';
import { sampleImage } from '@catalogue/content-dsl';

const ARTICLES = '@collection:articles';

const topics = [
  navLink('topic-objects', 'Objects', termLink('articles', 'categories', 'objects')),
  navLink('topic-streets', 'Streets', termLink('articles', 'categories', 'streets')),
  navLink('topic-rooms', 'Rooms', termLink('articles', 'categories', 'rooms'))
];

// Each card opens that writer's stories: the articles filed under their name in the Contributors list. Each bio is the
// one their profile in the Contributors collection carries (publication-data.ts), word for word.
const person = (id: string, name: string, role: string, bio: string, picture: string, term: string) => ({ id, portrait: sampleImage(picture, `Portrait of ${name}`), name, role, bio, link: termLink('articles', 'tags', term) });

const CONTRIBUTORS = [
  person('p1', 'Nell Okafor', 'Contributing writer', 'Writes about streets and the small things that change how a place feels.', 'portrait-nell', 'nell-okafor'),
  person('p2', 'Tomas Reyes', 'Contributing writer', 'Tests ordinary objects the slow way and writes down what he finds.', 'portrait-tomas', 'tomas-reyes'),
  person('p3', 'Dara Quill', 'Contributing writer', 'Writes short notes about rooms, drawers and the things households keep.', 'portrait-dara', 'dara-quill')
];

export const NICHE_PUBLICATION_KIT: SiteKit = siteKit(
  {
    id: 'niche-publication',
    name: 'Field Notes Quarterly',
    description: 'For a small specialist magazine or blog: Home leads with topic navigation and a lead story beside a rail of more stories, then topic sections and contributors. Includes articles filed by topic, contributor profiles, About, Contact and an email signup.',
    siteTypes: ['publication'],
    tags: ['magazine', 'blog', 'online magazine', 'journal', 'articles', 'editorial', 'contributors', 'independent publication'],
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
        b.place('team.grid', { eyebrow: 'Contributors', heading: 'Who writes here', lead: 'Three writers, each on their own beat.', people: CONTRIBUTORS }, { variant: { tone: 'muted' } }),
        signupSection(b, { eyebrow: '', heading: 'Get the next issue', lead: 'One email when a new issue is out.', endpoint: '', accessKey: '' }, 'inverse', 'subscribe')
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'What {siteName} is and who writes it.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'About', lead: 'A small magazine about everyday design: the objects, streets and rooms people use without noticing.' }, { variant: { tone: 'cover-2' } }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'What we cover',
          image: sampleImage('market-morning', 'An illustration of an empty market square at dawn'),
          caption: 'A market square at dawn: a sample illustration.',
          credit: '',
          body: [
            'Field Notes Quarterly looks closely at ordinary things: why a bench is the height it is, how a stop works on a market day, what collects on a kitchen shelf.',
            'Each issue gathers a handful of short, careful pieces under three topics: objects, streets and rooms. This is sample copy for a fictional magazine.'
          ],
          points: [],
          actionLabel: '',
          linkLabel: 'Read the stories',
          link: collectionLink('articles')
        }, { variant: { layout: 'media-end' } }),
        b.place('team.grid', { eyebrow: '', heading: 'Contributors', lead: 'Three writers, each on their own beat.', people: CONTRIBUTORS }, { variant: { tone: 'muted' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', layout: 'contact', description: 'Write to {siteName}.' })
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
      { id: 'f4', label: 'Contributors', link: collectionLink('contributors'), column: '2' },
      { id: 'f5', label: 'About', link: pageLink('about'), column: '2' },
      { id: 'f7', label: 'Subscribe', link: homeSection('subscribe'), column: '2' }
    ], contactHeading: 'Write to us', contact: [{ id: 'c1', label: 'Contact the editors', link: pageLink('contact') }], legal: [] })
  }
);
