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
import { colophon, masthead, navLink, termLink, underAbove } from './helpers';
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
    description: 'For an interview podcast: Home leads with the show’s premise and newest episode, then earlier episodes, the host and a newsletter. Includes episode pages with show notes and selected transcripts, guest profiles, a Listen page, About and Contact. It hosts no audio.',
    siteTypes: ['publication', 'personal'],
    tags: ['podcast', 'interview podcast', 'show notes', 'transcripts', 'episodes', 'guests', 'host'],
    // The show's own look: aubergine-black, apricot and the episode's art at poster size.
    variation: 'evening',
    siteDescription: '{siteName}: conversations about how people keep their notes.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // The newest episode as a poster: its square art fills one side of the screen, the earlier ones list beside it.
        b.place('blog.posts', { collection: '@collection:episodes', heading: '', eyebrow: '', headingLevel: 'h1', railLabel: 'Earlier episodes', leadLabel: 'Latest episode', count: 3, showAuthor: false, showReadMore: true, readMoreLabel: 'Read the episode notes' }, { variant: { layout: 'feature', thumbnail: 'square', side: 'end' } }),
        b.place('nav.topics', { label: 'Browse by topic', links: topics, allLabel: 'All episodes', allLink: collectionLink('episodes') }),
        b.place('blog.posts', { collection: '@collection:episodes', heading: 'From the archive', eyebrow: '', count: 6, skip: 3, hideWhenEmpty: true, showAuthor: false, actionLabel: 'All episodes', actionLink: collectionLink('episodes') }, { variant: { layout: 'text', tone: 'muted' } }),
        b.place('content.media', {
          eyebrow: 'Your host',
          heading: 'Ellis Marlow',
          image: sampleImage('portrait-host', 'Portrait of Ellis Marlow'),
          caption: '',
          credit: '',
          body: ['Ellis Marlow hosts The Open Notebook from a corner of a spare room. He asks every guest the same first question: what is the first thing you write in a new notebook?', 'This is a short sample host profile for a fictional show.'],
          points: [],
          linkLabel: 'About the show',
          link: pageLink('about')
        }, { variant: { layout: 'poster' } }),
        b.place('content.text', {
          eyebrow: 'Listen',
          heading: 'Where new episodes appear',
          body: ['Every episode has a page of its own here, with its [notes and a transcript](/listen/) where there is one. The show is not in a listening app yet.'],
        }, { variant: { tone: 'muted' } }),
        signupSection(b, { eyebrow: 'Newsletter', heading: 'A note when an episode is out', lead: 'One short email per episode, with its notes. Nothing else.', ...signup }, 'inverse')
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'About the show', lead: 'Conversations about the way people keep their notes, one guest at a time.' }, { variant: { tone: 'cover' } }),
        b.place('content.text', {
          eyebrow: '',
          heading: 'How an episode works',
          body: ['A guest brings a notebook, a drawer or a folder. We go through it together and talk about why it is the way it is.', 'Every episode has show notes, and some have a transcript.']
        }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'The host',
          image: sampleImage('portrait-host', 'Portrait of Ellis Marlow'),
          caption: '',
          credit: '',
          body: ['Ellis Marlow hosts the show and edits every episode himself, from a corner of a spare room.', 'This is a short sample profile for a fictional host.'],
          points: []
        }, { variant: { layout: 'poster', tone: 'muted' } })
      ]),
      kitPage({ key: 'listen', title: 'Listen', route: '/listen/', description: 'How to listen to {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'Listen', heading: 'Episode notes and transcripts', lead: 'Every episode is on this site, with its notes and, where there is one, a transcript. The show is not in a listening app yet.' }, { variant: { tone: 'cover' } }),
        // The notes themselves, newest first, so the masthead's Show notes lands on them rather than on a signpost.
        b.place('blog.posts', { collection: '@collection:episodes', heading: 'Latest episodes', eyebrow: '', count: 3, showAuthor: false, readMoreLabel: 'Read the notes' }, { variant: { layout: 'rows', thumbnail: 'square' } }),
        b.place('content.pages', {
          eyebrow: '',
          heading: 'The archive and the feed',
          lead: '',
          items: [
            { id: 'l1', pageLink: collectionLink('episodes'), title: 'Every episode, newest first', description: 'Browse the archive by date, or by topic: habits, tools and archives.', group: '' },
            // Shown once the site publishes its feed: the Builder leaves out a link to a feed the site does not have.
            { id: 'l2', pageLink: feed, title: 'Episode pages by RSS', description: 'A feed of the show’s episode pages, for a feed reader. It does not carry audio.', group: '' }
          ]
        }, { variant: { tone: 'muted' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Write to {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Contact', lead: 'Suggest a guest, correct an episode or ask a question.' }, { variant: { tone: 'cover' } }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Write to the show',
          lead: 'Ellis reads every message. Guest ideas are welcome, with a line on what the guest keeps their notes in.',
          items: [
            { id: 'c1', icon: 'mail', label: 'Email', value: 'show@theopennotebook.example', link: { type: 'email', target: 'show@theopennotebook.example' } },
            { id: 'c2', icon: 'mail', label: 'Guest ideas', value: 'guests@theopennotebook.example', link: { type: 'email', target: 'guests@theopennotebook.example' } },
            { id: 'c3', icon: 'clock', label: 'Replies', value: 'Usually within a week', link: { type: 'none', target: '' } }
          ]
        }),
        // Not connected to any form service until its owner connects one.
        b.place('contact.form', { eyebrow: '', heading: 'Send a message', lead: 'Guest ideas, corrections and questions about an episode are all welcome.', endpoint: '', accessKey: '' }, { variant: { tone: 'muted' } })
      ])
    ],
    collections: PODCAST_COLLECTIONS
  },
  {
    header: (b) => masthead(b, {
      tagline: 'An interview podcast about how people keep their notes.',
      links: [navLink('n1', 'Episodes', collectionLink('episodes')), ...underAbove(topics), navLink('n2', 'Guests', collectionLink('guests')), navLink('n3', 'About', pageLink('about')), navLink('n5', 'Contact', pageLink('contact'))],
      // The Listen page offers notes and transcripts, not audio, so the action says what it leads to.
      ctaLabel: 'Show notes',
      ctaLink: pageLink('listen'),
      // Outlined, so the newest episode under it stays the first screen's one strong thing.
      ctaStyle: 'secondary'
    }),
    footer: (b) => colophon(b, { tagline: 'Conversations about how people keep their notes, hosted by Ellis Marlow.', linksHeading: 'The show', links2Heading: 'Topics', links: [
      { id: 'f1', label: 'Episodes', link: collectionLink('episodes'), column: '1' },
      { id: 'f2', label: 'Guests', link: collectionLink('guests'), column: '1' },
      { id: 'f3', label: 'Notes and transcripts', link: pageLink('listen'), column: '1' },
      { id: 'f4', label: 'About', link: pageLink('about'), column: '1' },
      ...topics.map((t) => ({ ...t, id: `f-${t.id}`, column: '2' }))
    ], contactHeading: 'Write', contact: [{ id: 'c1', label: 'Contact the show', link: pageLink('contact') }], legal: [] })
  }
);
