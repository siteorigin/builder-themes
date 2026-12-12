/**
 * Mara Linden: a fictional author's site. Home leads with the featured book and who wrote it, then the other books, an
 * excerpt, the biography, appearances and recent writing, and closes on a newsletter and contact. A book with no buy
 * link shows no Buy button. The route plan is:
 *   /                    Home (page)
 *   /books/              Books (collection index);  /books/<slug>/  Book detail (entry)
 *   /events/             Events (collection index); /events/<slug>/ Event detail (entry)
 *   /journal/            Journal (collection index); /journal/<slug>/ Article detail (entry)
 *   /about/  /contact/   About and Contact (pages)
 */
import type { SiteKit } from '@catalogue/content';
import { collectionLink, kitPage, pageLink, sampleImage, siteKit } from '@catalogue/content-dsl';
import { AUTHOR_COLLECTIONS } from './author-data';
import { colophon, masthead, navLink, termLink, underAbove } from './helpers';
import { signupSection } from '../sections';

const signup = { endpoint: '', accessKey: '' };

// The journal's topics: under Journal in the masthead and in the colophon.
const journalTopics = [
  navLink('topic-writing', 'Writing', termLink('journal', 'categories', 'writing')),
  navLink('topic-reading', 'Reading', termLink('journal', 'categories', 'reading')),
  navLink('topic-places', 'Places', termLink('journal', 'categories', 'places'))
];

export const AUTHOR_KIT: SiteKit = siteKit(
  {
    id: 'author',
    name: 'Mara Linden',
    description: 'For a novelist or nonfiction author: Home leads with the new book, an excerpt and the backlist, then a biography, readings and the journal. Includes a books catalogue with a page for each book, an events list, a journal blog, About, Contact and a newsletter signup.',
    siteTypes: ['personal', 'publication'],
    tags: ['author', 'writer', 'novelist', 'books', 'book launch', 'readings', 'events', 'literary'],
    // The author's own look: salmon paper, burgundy ink and open columns.
    variation: 'paper',
    siteDescription: '{siteName}: novels and essays, with news of readings and a journal of short pieces.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('book.feature', {
          eyebrow: 'A new novel by Mara Linden',
          heading: 'The Salt Ledger',
          headingLevel: 'h1',
          subtitle: 'A quiet novel about a family that keeps the tide tables for a small harbour, and the winter one of them stops.',
          cover: sampleImage('cover-salt-ledger', 'Cover of The Salt Ledger: a tidal flat with a small red boat'),
          // The artwork has no lettering, so the jacket's is typeset over it.
          coverTitle: 'The Salt Ledger',
          coverAuthor: 'Mara Linden',
          // The same facts, in the same words, as the book's own page (author-data.ts).
          facts: [
            { id: 'f1', label: 'Format', value: 'Hardback' },
            { id: 'f2', label: 'Length', value: '288 pages' },
            { id: 'f3', label: 'Imprint', value: 'Fictional Press (sample)' },
            { id: 'f4', label: 'Published', value: 'March 12, 2026' }
          ],
          body: [],
          retailers: [],
          // The excerpt follows on this page, so the action goes to the catalogue, where this book leads and each book
          // has its own page. (A kit cannot link to one entry: it has no entry IDs to name.)
          actionLabel: 'Browse the books',
          actionLink: collectionLink('books')
        }, { variant: { layout: 'jacket' } }),
        b.place('content.text', {
          eyebrow: 'An excerpt',
          heading: 'From the first chapter',
          body: [
            'The tables came due in October, as they always had. Ines laid the ledger open on the kitchen table and ran her thumb down the margin, where her father had written the same three words for forty years: check it twice.',
            'She had checked it twice. She had checked it so many times that the numbers had stopped being numbers and become a kind of weather.',
            '*This is a sample excerpt for a fictional book.*'
          ]
        }, { anchor: 'excerpt', variant: { tone: 'muted', layout: 'passage' } }),
        b.place('blog.posts', { collection: '@collection:books', heading: 'Also by Mara Linden', eyebrow: '', columns: '2', count: 3, skip: 1, hideWhenEmpty: true, showExcerpt: true, showDate: true, showAuthor: false }, { variant: { layout: 'grid', thumbnail: 'portrait' } }),
        b.place('content.media', {
          eyebrow: 'The author',
          heading: 'About Mara',
          image: sampleImage('portrait-mara', 'Portrait of Mara Linden'),
          caption: '',
          credit: '',
          body: ['Mara Linden writes novels and essays about small places and the people who keep them going. She lives near the sea and writes in the mornings.', 'This is a short sample biography for a fictional author.'],
          points: [],
          linkLabel: 'More about Mara',
          link: pageLink('about')
        }, { variant: { layout: 'poster-end', tone: 'muted' } }),
        b.place('content.schedule', {
          eyebrow: 'Readings and talks',
          heading: 'Appearances',
          lead: 'Readings, talks and festivals. The two below are sample events.',
          items: [
            // The Events collection's two entries, in its words (author-data.ts). A kit cannot link to one entry, so
            // the section's action leads to the Events list, where each has its page.
            { id: 'e1', day: '', date: '2027-02-18', time: '', title: 'An evening of readings (example event)', details: 'A reading from The Salt Ledger, then questions from the room.', place: 'The Reading Room, Fictional City', status: 'upcoming', linkLabel: '', link: { type: 'none', target: '' } },
            { id: 'e2', day: '', date: '2026-06-02', time: '', title: 'A morning talk on writing small (example event)', details: 'A short talk on cutting a long draft down to a small book, and what goes first.', place: 'Harbour Library, Fictional City', status: 'past', linkLabel: '', link: { type: 'none', target: '' } }
          ],
          actionLabel: 'All appearances',
          actionLink: collectionLink('events')
        }),
        b.place('blog.posts', { collection: '@collection:journal', heading: 'From the journal', eyebrow: '', count: 3, hideWhenEmpty: true }, { variant: { layout: 'rows', tone: 'muted' } }),
        signupSection(b, { eyebrow: 'News', heading: 'New books and readings', lead: 'Occasional news of a new book or a reading: a few emails a year, and no more.', ...signup }, 'inverse')
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'About Mara Linden', lead: 'Novels and essays about small places and the people who keep them going.' }, { variant: { tone: 'cover-2' } }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'A writer by the sea',
          image: sampleImage('portrait-mara', 'Portrait of Mara Linden'),
          caption: '',
          credit: '',
          body: ['Mara has published three books: a novel, a book of linked stories and a collection of essays.', 'This is a short sample biography for a fictional author.'],
          points: []
        }, { variant: { layout: 'poster-end' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Invite Mara to read', lead: 'For readings, talks and workshops, write with a date and a place.', primaryLabel: 'Get in touch', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { tone: 'cover' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', description: 'Write to {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: '', heading: 'Contact', lead: 'For readings, talks, interviews and questions about the books.' }, { variant: { tone: 'cover-2' } }),
        b.place('contact.details', {
          eyebrow: '',
          heading: 'Write to Mara',
          lead: 'Email is quickest. For an event, say when and where it is.',
          items: [
            { id: 'c1', icon: 'mail', label: 'Email', value: 'hello@maralinden.example', link: { type: 'email', target: 'hello@maralinden.example' } },
            { id: 'c2', icon: 'mail', label: 'Readings', value: 'events@maralinden.example', link: { type: 'email', target: 'events@maralinden.example' } },
            { id: 'c3', icon: 'clock', label: 'Replies', value: 'Usually within a week', link: { type: 'none', target: '' } }
          ]
        }),
        // Not connected to any form service until its owner connects one.
        b.place('contact.form', { eyebrow: '', heading: 'Send a message', lead: 'A question about a book, or an invitation to read or talk. Mara answers her own messages.', endpoint: '', accessKey: '' }, { variant: { tone: 'muted' } })
      ])
    ],
    collections: AUTHOR_COLLECTIONS
  },
  {
    header: (b) => masthead(b, {
      tagline: 'Novels, readings and a journal of short pieces.',
      links: [navLink('n2', 'About', pageLink('about')), navLink('n3', 'Events', collectionLink('events')), navLink('n4', 'Journal', collectionLink('journal')), ...underAbove(journalTopics), navLink('n5', 'Contact', pageLink('contact'))],
      ctaLabel: 'The books',
      ctaLink: collectionLink('books'),
      ctaStyle: 'secondary'
    }),
    footer: (b) => colophon(b, { tagline: 'Novels, stories and essays by Mara Linden.', linksHeading: 'Books and writing', links2Heading: 'The journal', links: [
      { id: 'f1', label: 'Books', link: collectionLink('books'), column: '1' },
      { id: 'f2', label: 'Events', link: collectionLink('events'), column: '1' },
      { id: 'f4', label: 'About', link: pageLink('about'), column: '1' },
      { id: 'f3', label: 'Every piece', link: collectionLink('journal'), column: '2' },
      ...journalTopics.map((t) => ({ ...t, id: `f-${t.id}`, column: '2' }))
    ], contactHeading: 'Write', contact: [{ id: 'c1', label: 'Get in touch', link: pageLink('contact') }], legal: [] })
  }
);
