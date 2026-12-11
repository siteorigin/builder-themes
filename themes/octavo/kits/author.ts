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
import { colophon, masthead, navLink } from './helpers';
import { signupSection } from '../sections';

const signup = { endpoint: '', accessKey: '' };

export const AUTHOR_KIT: SiteKit = siteKit(
  {
    id: 'author',
    name: 'Mara Linden',
    description: 'An author’s site: the featured book, the books, an excerpt, a biography, appearances and a journal.',
    siteTypes: ['personal'],
    tags: ['author', 'books', 'writer', 'novelist', 'events'],
    siteDescription: '{siteName}: novels and essays, with news of readings and a journal of short pieces.',
    pages: [
      kitPage({ key: 'home', title: 'Home', route: '/' }, (b) => [
        b.place('book.feature', {
          eyebrow: 'New novel',
          heading: 'The Salt Ledger',
          subtitle: 'A quiet novel about a family that keeps the tide tables for a small harbour, and the winter one of them stops.',
          cover: sampleImage('cover-salt-ledger', 'Cover of The Salt Ledger: a tidal flat with a small red boat'),
          facts: [
            { id: 'f1', label: 'Format', value: 'Novel' },
            { id: 'f2', label: 'Pages', value: '288' },
            { id: 'f3', label: 'Imprint', value: 'Fictional Press (sample)' },
            { id: 'f4', label: 'Published', value: '12 March 2026' }
          ],
          body: [
            'For four generations the Aldous family has written the tide tables for a harbour too small to appear on most maps. Every autumn the new year’s figures are copied out by hand into a ledger bound in salt-stained cloth.',
            'When the ledger’s keeper, Ines, leaves a single column blank, her brother and daughter must decide whether to fill it in, and what the harbour will do if they do not.'
          ],
          retailers: [],
          actionLabel: 'About the book',
          actionLink: collectionLink('books')
        }),
        b.place('blog.posts', { collection: '@collection:books', heading: 'The books', eyebrow: '', count: 3, showExcerpt: true, showDate: true }, { variant: { layout: 'ledger', tone: 'muted' } }),
        b.place('content.text', {
          eyebrow: 'An excerpt',
          heading: 'From The Salt Ledger',
          body: [
            'The tables came due in October, as they always had. Ines laid the ledger open on the kitchen table and ran her thumb down the margin, where her father had written the same three words for forty years: check it twice.',
            'She had checked it twice. She had checked it so many times that the numbers had stopped being numbers and become a kind of weather.',
            '*This is a sample excerpt for a fictional book.*'
          ]
        }),
        b.place('content.media', {
          eyebrow: 'The author',
          heading: 'About Mara',
          image: sampleImage('portrait-mara', 'Portrait of Mara Linden'),
          caption: '',
          credit: '',
          body: ['Mara Linden writes novels and essays about small places and the people who keep them going. She lives near the sea and writes in the mornings.', 'This is a short sample biography for a fictional author.'],
          points: [],
          actionLabel: 'More about Mara',
          actionLink: pageLink('about')
        }, { variant: { layout: 'media-end', tone: 'muted' } }),
        b.place('content.schedule', {
          eyebrow: 'Readings and talks',
          heading: 'Appearances',
          lead: 'Two example entries: replace them with real events.',
          items: [
            { id: 'e1', day: '', date: '2027-02-18', time: '', title: 'An evening of readings (example event)', details: 'A reading and a conversation.', place: 'The Reading Room, Fictional City', status: 'upcoming', linkLabel: '', link: { type: 'none', target: '' } },
            { id: 'e2', day: '', date: '2026-06-02', time: '', title: 'A morning talk on writing small (example event)', details: 'A past appearance, kept to show how earlier events read.', place: 'Harbour Library, Fictional City', status: 'past', linkLabel: '', link: { type: 'none', target: '' } }
          ],
          actionLabel: 'All appearances',
          actionLink: collectionLink('events')
        }),
        b.place('blog.posts', { collection: '@collection:journal', heading: 'From the journal', eyebrow: '', count: 3 }, { variant: { layout: 'rows', tone: 'muted' } }),
        signupSection(b, { eyebrow: 'News', heading: 'Occasional news about new books and readings', lead: 'A few emails a year, and no more.', ...signup }, 'inverse')
      ]),
      kitPage({ key: 'about', title: 'About', route: '/about/', description: 'About {siteName}.' }, (b) => [
        b.place('intro.page', { eyebrow: 'About', heading: 'About Mara Linden', lead: 'Novels and essays about small places and the people who keep them going.' }),
        b.place('content.media', {
          eyebrow: '',
          heading: 'A writer by the sea',
          image: sampleImage('portrait-mara', 'Portrait of Mara Linden'),
          caption: '',
          credit: '',
          body: ['Mara has published three books: a novel, a book of linked stories and a collection of essays.', 'This is a short sample biography for a fictional author. Replace it with your own.'],
          points: []
        }, { variant: { layout: 'media-end' } }),
        b.place('cta.banner', { eyebrow: '', heading: 'Invite Mara to read', lead: 'For readings, talks and workshops, write with a date and a place.', primaryLabel: 'Get in touch', primaryLink: pageLink('contact'), secondaryLabel: '' }, { variant: { tone: 'muted' } })
      ]),
      kitPage({ key: 'contact', title: 'Contact', route: '/contact/', layout: 'contact', description: 'Write to {siteName}.' })
    ],
    collections: AUTHOR_COLLECTIONS
  },
  {
    header: (b) => masthead(b, { links: [navLink('n1', 'Books', collectionLink('books')), navLink('n2', 'About', pageLink('about')), navLink('n3', 'Events', collectionLink('events')), navLink('n4', 'Journal', collectionLink('journal')), navLink('n5', 'Contact', pageLink('contact'))], ctaLabel: 'View the book', ctaLink: collectionLink('books') }),
    footer: (b) => colophon(b, { tagline: 'Novels and essays by Mara Linden. A fictional author for this sample kit.', linksHeading: 'Explore', links2Heading: '', links: [
      { id: 'f1', label: 'Books', link: collectionLink('books'), column: '1' },
      { id: 'f2', label: 'Events', link: collectionLink('events'), column: '1' },
      { id: 'f3', label: 'Journal', link: collectionLink('journal'), column: '1' },
      { id: 'f4', label: 'About', link: pageLink('about'), column: '1' }
    ], contactHeading: 'Write', contact: [{ id: 'c1', label: 'Get in touch', link: pageLink('contact') }], legal: [] })
  }
);
