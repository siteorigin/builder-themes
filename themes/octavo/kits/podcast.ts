/**
 * The Open Notebook: an interview podcast about how people keep their notes. Home features the
 * latest episode and lists earlier ones with the topics, then one answer from it over a shelf of notebooks, the guests
 * and a newsletter. The route plan is:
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
import { EPISODES, GREEN_COVER_EPISODE, GUESTS, PODCAST_COLLECTIONS } from './podcast-data';
import { entryLink } from './entry';
import { colophon, masthead, navLink, termLink, underAbove } from './helpers';
import { signupSection } from '../sections';

// Each signup also says where to write, so a reader has a way in before the owner connects a form service.
const signup = {
  endpoint: '',
  accessKey: '',
  privacyNotice: ['One address, one list, and every email has a link to leave it. To join by email instead, write to [show@theopennotebook.example](mailto:show@theopennotebook.example).']
};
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
    description: 'For an interview podcast: Home leads with the newest episode and the earlier ones, then one line from a conversation over a shelf of notebooks, the guests and a newsletter. Includes episode pages with show notes and selected transcripts, guest profiles, a page of notes and transcripts, About and Contact. It hosts no audio.',
    siteTypes: ['publication', 'personal'],
    tags: ['podcast', 'interview podcast', 'show notes', 'transcripts', 'episodes', 'guests', 'host'],
    // The show's own look: aubergine-black, apricot and the episode's art at poster size.
    variation: 'evening',
    sampleSiteName: 'The Open Notebook',
    siteDescription: '{siteName}: conversations about how people keep their notes.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        // The newest episode: two microphones fill most of the screen, its number and a voice's waveform stand over the
        // title, and the earlier episodes follow by number.
        b.place('blog.posts', { collection: '@collection:episodes', heading: '', eyebrow: '', headingLevel: 'h1', railLabel: 'Earlier episodes', leadLabel: 'New episode', count: 4, showAuthor: false, showReadMore: true, readMoreLabel: 'Read the notes' }, { variant: { layout: 'feature', side: 'end', rail: 'under', numbers: 'title' } }),
        b.place('nav.topics', { label: 'Browse by topic', links: topics, allLabel: 'All episodes', allLink: collectionLink('episodes') }),
        // Ada's answer in the newest episode's transcript (podcast-data.ts), over the shelf she is talking about.
        b.place('hero.split', {
          eyebrow: '',
          heading: 'It was the year of the green cover, near the back, on the left.',
          headingLevel: 'h2',
          lead: 'Ada Renner, on finding one note among every notebook she has filled.',
          image: sampleImage('notebook-shelf', 'A long shelf of old notebooks in plum, coral and ochre, with a single green one pulled a little way out'),
          caption: '',
          primaryLabel: '',
          secondaryLabel: 'Read the conversation',
          secondaryLink: entryLink(GREEN_COVER_EPISODE)
        }, { variant: { layout: 'scene' }, overrides: { figure: { base: { 'var:pictureFocus': 6 } }, media: { base: { aspectRatio: '1536 / 518' }, phone: { aspectRatio: '3 / 2' } } } }),
        // The people on the show, as large as the stories they brought.
        b.place('blog.posts', { collection: '@collection:guests', heading: 'Whose notebook was it?', eyebrow: '', columns: '3', count: 3, hideWhenEmpty: true, showAuthor: false, showDate: false, showCategories: false, actionLabel: 'All guests', actionLink: collectionLink('guests') }, { variant: { layout: 'grid', thumbnail: 'portrait', tone: 'muted' } }),
        signupSection(b, { eyebrow: 'Episode 7', heading: 'A note when it’s out', lead: 'One idea to a card, and one email to an episode: its notes and the guest’s reading list.', ...signup }, 'cover', undefined, 'card')
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About {siteName}.' }, (b) => [
        // The show is one question and the different ways people answer it, so About asks it. Each answer is the one on that
        // guest's own page (podcast-data.ts), word for word: two of them begin alike and part at the punctuation.
        b.place('testimonials.grid', {
          eyebrow: 'Ellis asks every guest',
          heading: 'What is the first thing you write in a new notebook?',
          headingLevel: 'h1',
          lead: '',
          items: [
            { id: 'a1', quote: 'The date, and a sentence about why I started it. Not a plan, just a sentence.', name: 'Ada Renner', role: 'One paper notebook', source: 'Meet Ada', sourceLink: entryLink(GUESTS.ada), portrait: sampleImage('guest-ada', 'Portrait of Ada Renner'), featured: false },
            { id: 'a2', quote: 'There isn’t one. A card has no first page, so there is nothing to be nervous about.', name: 'Joaquim Bell', role: 'A box of index cards', source: 'Meet Joaquim', sourceLink: entryLink(GUESTS.joaquim), portrait: sampleImage('guest-joaquim', 'Portrait of Joaquim Bell'), featured: false },
            { id: 'a3', quote: 'Nothing, for about a week. Then something I am sure I will not need.', name: 'Suri Hale', role: 'Ten years of old notes', source: 'Meet Suri', sourceLink: entryLink(GUESTS.suri), portrait: sampleImage('guest-suri', 'Portrait of Suri Hale'), featured: false }
          ]
        }, { variant: { layout: 'answers', tone: 'default' } }),
        b.place('content.media', {
          eyebrow: 'Your host',
          heading: 'Then Ellis Marlow asks to see it',
          image: sampleImage('portrait-host', 'Portrait of Ellis Marlow'),
          caption: '',
          credit: '',
          body: [
            'A notebook, a drawer, a folder, a shoebox of cards: guests bring whatever they keep their notes in, and it is opened on the table, page by page.',
            'Ellis records The Open Notebook in the corner of a spare room and edits every episode himself. Each one gets a page here, with notes and, for some, a transcript.'
          ],
          points: []
        }, { variant: { layout: 'poster-end', tone: 'muted' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'What would you write?', lead: 'The chair across the table is for anyone with something to open.', primaryLabel: 'Tell Ellis', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { tone: 'cover' } })
      ]),
      kitPage({ key: 'listen', title: 'Listen', route: '/listen/', description: 'Notes and transcripts from {siteName}.' }, (b) => [
        // What the notes are for: the page opens in the middle of a conversation, on an answer from the fourth transcript.
        b.place('content.text', {
          eyebrow: 'From episode 4, with Suri Hale',
          heading: 'Notes and transcripts',
          headingLevel: 'h1',
          body: [
            '**Ellis**\\\nWhat is the oldest thing in there?',
            '**Suri**\\\nA list of things to do before moving house. Two of them are still not done.',
            '**Ellis**\\\nDoes that bother you?',
            '**Suri**\\\nNo. It is the only proof that I lived there.',
            { type: 'p', spans: [{ text: 'Open the rest of the drawer', link: termLink('episodes', 'categories', 'archives') }] }
          ]
        }, { variant: { layout: 'conversation' } }),
        // The other five, a line from each one's notes (podcast-data.ts), from the first episode to the newest.
        b.place('content.text', {
          eyebrow: '',
          heading: 'And a line from each of the others',
          body: [
            { type: 'p', spans: [
              { text: 'One guest, one notebook, opened on the table.', link: entryLink(EPISODES.first) },
              { text: ' ' },
              { text: 'One idea to a card, and nothing on the back.', link: entryLink(EPISODES.cards) },
              { text: ' ' },
              { text: 'One line a day is enough.', link: entryLink(EPISODES.dull) },
              { text: ' ' },
              { text: 'Three labels do the work of thirty.', link: entryLink(EPISODES.labels) },
              { text: ' ' },
              { text: 'I read it from the beginning, once, and write one page about it.', link: entryLink(GREEN_COVER_EPISODE) }
            ] }
          ]
        }, { variant: { layout: 'lines' } }),
        b.place('content.pages', {
          eyebrow: '',
          heading: 'Other ways in',
          lead: 'The show is not in a listening app yet.',
          items: [
            { id: 'l3', pageLink: collectionLink('episodes'), title: 'Every episode', description: 'Each has a page of its own, with show notes and, where it says so, a transcript.', group: '' },
            { id: 'l1', pageLink: collectionLink('guests'), title: 'By guest', description: 'Who has been on, and what they keep their notes in.', group: '' },
            // Shown once the site publishes its feed: the Builder leaves out a link to a feed the site does not have.
            { id: 'l2', pageLink: feed, title: 'Episode pages by RSS', description: 'A feed of the show’s episode pages, for a feed reader. It does not carry audio.', group: '' }
          ]
        }, { variant: { tone: 'muted' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Write to {siteName}.' }, (b) => [
        // The visitor has the guest's chair: Ellis across the table, and the form laid on it.
        // Not connected to any form service until its owner connects one; the addresses below work meanwhile.
        b.place('contact.form', {
          eyebrow: '',
          heading: 'So, what did you bring?',
          headingLevel: 'h1',
          lead: 'A notebook, a drawer, a shoebox of cards. Tell Ellis what you keep your notes in. It does not have to be tidy.',
          picture: sampleImage('host-table', 'An illustration of Ellis Marlow leaning on a table behind a microphone, listening'),
          endpoint: '',
          accessKey: ''
        }, { variant: { layout: 'table' } }),
        b.place('contact.details', {
          eyebrow: '',
          heading: '',
          lead: '',
          items: [
            { id: 'c1', icon: 'mail', label: 'Suggest a guest', value: 'guests@theopennotebook.example', detail: 'What would they put on the table?', link: { type: 'email', target: 'guests@theopennotebook.example' } },
            { id: 'c2', icon: 'mail', label: 'Correct an episode', value: 'show@theopennotebook.example', detail: 'Include the episode number and the words we should check.', link: { type: 'email', target: 'show@theopennotebook.example' } }
          ]
        }, { variant: { tone: 'muted', layout: 'desks' } })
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
