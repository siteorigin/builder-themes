/**
 * The Open Notebook: an interview podcast about how people keep their notes. Home states the premise, features the
 * latest episode and lists selected ones, then the topics, the host, how to listen and a newsletter. The route plan is:
 *   /                    Home (page)
 *   /episodes/           Episodes (collection index), with /episodes/category/<topic>/ and /episodes/tag/<guest>/
 *   /episodes/<slug>/    Episode detail (entry)
 *   /guests/             Guests (collection index); /guests/<slug>/  Guest detail (entry)
 *   /about/  /listen/  /contact/   About, Listen and Contact (pages)
 * No audio is hosted here: an episode page carries notes and a transcript, and a platform link is shown only when its
 * owner adds one. The site's own feed lists the episode pages; it is not a podcast directory feed.
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { PODCAST_COLLECTIONS } from './podcast-data';
import { colophon, masthead, navLink, termLink } from './helpers';
import { signupSection } from '../sections';

const signup = { endpoint: '', accessKey: '' };
const feed = { type: 'feed', target: '/rss.xml' } as const;

const topics = [
  navLink('topic-habits', 'Habits', termLink('episodes', 'categories', 'habits')),
  navLink('topic-tools', 'Tools', termLink('episodes', 'categories', 'tools')),
  navLink('topic-archives', 'Archives', termLink('episodes', 'categories', 'archives'))
];

export const PODCAST_KIT: SiteKit = siteKit(
  {
    id: 'podcast',
    name: 'The Open Notebook',
    description: 'An interview podcast: the premise and latest episode on Home, episode pages with notes and transcripts, guests, About and Listen.',
    siteTypes: ['publication', 'personal'],
    tags: ['podcast', 'audio', 'interviews', 'show notes', 'transcripts'],
    siteDescription: '{siteName}: conversations about how people keep their notes.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('hero.centered', {
          eyebrow: 'A podcast',
          heading: 'Conversations about how people keep their notes',
          lead: 'Each episode, one guest opens a notebook, a drawer or a folder and talks us through it. Show notes and a transcript come with every episode.',
          primaryLabel: 'Browse the episodes',
          primaryLink: collectionLink('episodes'),
          secondaryLabel: 'How to listen',
          secondaryLink: pageLink('listen'),
          note: ''
        }, { variant: { layout: 'start' } }),
        b.place('nav.topics', { label: 'Browse by topic', links: topics, allLabel: 'All episodes', allLink: collectionLink('episodes') }),
        b.place('blog.featured', { collection: '@collection:episodes', eyebrow: '', heading: 'The latest episode' }, { variant: { layout: 'image-left' } }),
        b.place('blog.posts', { collection: '@collection:episodes', heading: 'Selected episodes', eyebrow: '', count: 4 }, { variant: { layout: 'rows', tone: 'muted' } }),
        b.place('content.media', {
          eyebrow: 'Your host',
          heading: 'Ellis Marlow',
          image: sampleImage('portrait-host', 'Portrait of Ellis Marlow'),
          caption: '',
          credit: '',
          body: ['Ellis Marlow hosts The Open Notebook from a corner of a spare room. He asks every guest the same first question: what is the first thing you write in a new notebook?', 'This is a short sample host profile for a fictional show.'],
          points: [],
          actionLabel: 'About the show',
          actionLink: pageLink('about')
        }, { variant: { layout: 'media-end' } }),
        b.place('content.text', {
          eyebrow: 'Listen',
          heading: 'Where to listen',
          body: ['Every episode has its own page with show notes and, for most, a transcript. Links to listening platforms will appear here when the show’s owner adds them.'],
        }, { variant: { tone: 'muted' } }),
        signupSection(b, { eyebrow: 'Newsletter', heading: 'A note when an episode is out', lead: 'One short email per episode, with its notes. Nothing else.', ...signup })
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'About the show', lead: 'Conversations about the way people keep their notes, one guest at a time.' }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'How an episode works',
          body: ['A guest brings a notebook, a drawer or a folder. We go through it together and talk about why it is the way it is.', 'Every episode has show notes, and most have a transcript.']
        }),
        b.place('team.grid', { eyebrow: 'The host', heading: 'Ellis Marlow', lead: '', people: [{ id: 'p1', portrait: sampleImage('portrait-host', 'Portrait of Ellis Marlow'), name: 'Ellis Marlow', role: 'Host', bio: 'Hosts the show and edits it.', link: { type: 'none', target: '' } }] }, { variant: { tone: 'muted' } })
      ]),
      kitPage({ key: 'listen', title: 'Listen', route: '/listen/', description: 'How to listen to {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Listen', heading: 'How to listen', lead: 'Where to find the show, and how to follow new episodes.' }),
        b.place('content.pages', {
          eyebrow: '',
          heading: 'Ways to listen',
          lead: 'Where to follow new episodes.',
          items: [{ id: 'l1', pageLink: feed, title: 'Episode pages by RSS', description: 'A feed of the show’s episode pages, for a feed reader. It does not carry audio.', group: '' }]
        }),
        b.place('content.text', { eyebrow: '', heading: 'More places', body: ['Add the address of the show on each listening platform here when it has one. Until then, each episode page carries its notes and transcript.'] }, { variant: { tone: 'muted' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', layout: 'contact', description: 'Write to {siteName}.' })
    ],
    collections: PODCAST_COLLECTIONS
  },
  {
    header: (b) => masthead(b, { links: [navLink('n1', 'Episodes', collectionLink('episodes')), navLink('n2', 'Guests', collectionLink('guests')), navLink('n3', 'About', pageLink('about')), navLink('n4', 'Contact', pageLink('contact'))], ctaLabel: 'Listen', ctaLink: pageLink('listen') }),
    footer: (b) => colophon(b, { tagline: 'Conversations about how people keep their notes. A fictional show for this sample kit.', linksHeading: 'The show', links2Heading: '', links: [
      { id: 'f1', label: 'Episodes', link: collectionLink('episodes'), column: '1' },
      { id: 'f2', label: 'Guests', link: collectionLink('guests'), column: '1' },
      { id: 'f3', label: 'Listen', link: pageLink('listen'), column: '1' },
      { id: 'f4', label: 'About', link: pageLink('about'), column: '1' }
    ], contactHeading: 'Write', contact: [{ id: 'c1', label: 'Contact the show', link: pageLink('contact') }], legal: [] })
  }
);
