/**
 * Mara Linden's sample collections: a fictional author with three books, two example appearances and three short
 * essays. No awards, quotes or sales figures are claimed, and a book with no buy link shows no Buy button.
 */
import type { KitCollection } from '@catalogue/content';
import { sampleRef } from '@catalogue/content-dsl';

const md = (...blocks: string[]) => blocks.join('\n\n');

export const AUTHOR_COLLECTIONS: KitCollection[] = [
  {
    key: 'books',
    settings: {
      name: 'Books',
      singularName: 'Book',
      kind: 'structured',
      route: '/books/',
      pageSize: 12,
      archivePreset: { layout: 'grid', columns: 3, imageShape: '3/4' },
      // A card names the kind of book, its length and its imprint; the binding is on the book's own page.
      cardFields: ['format', 'pages', 'imprint'],
      hasBody: true,
      fields: {
        subtitle: { type: 'string', label: 'Subtitle' },
        format: { type: 'string', label: 'Kind of book' },
        binding: { type: 'string', label: 'Format' },
        pages: { type: 'string', label: 'Length' },
        imprint: { type: 'string', label: 'Imprint' },
        // A book given a bookseller's link and no label still names its button.
        buyLabel: { type: 'string', label: 'Buy button label', default: 'Find a bookseller' },
        buyLink: { type: 'link', label: 'Where to buy' }
      }
    },
    entryLayout: 'book',
    inMenu: true,
    entries: [
      {
        title: 'The Salt Ledger',
        publishedAt: '2026-03-12',
        draft: false,
        excerpt: 'A quiet novel about a family that keeps the tide tables for a small harbour, and the winter one of them stops.',
        featuredImage: sampleRef('cover-salt-ledger'),
        values: { format: 'Novel', binding: 'Hardback', pages: '288 pages', imprint: 'Fictional Press (sample)', buyLabel: 'Find a bookseller' },
        body: md(
          'For four generations the Aldous family has written the tide tables for a harbour too small to appear on most maps. Every autumn the new year’s figures are copied out by hand into a ledger bound in salt-stained cloth.',
          'When the ledger’s keeper, Ines, leaves a single column blank, her brother and daughter must decide whether to fill it in, and what the harbour will do if they do not.',
          'This is a sample description for a fictional book.'
        )
      },
      {
        title: 'A Lamp in the Next Room',
        publishedAt: '2024-09-05',
        draft: false,
        excerpt: 'Linked stories about the people who stay up late in one apartment building.',
        featuredImage: sampleRef('cover-night-window'),
        values: { format: 'Stories', binding: 'Paperback', pages: '214 pages', imprint: 'Fictional Press (sample)' },
        body: md(
          'Eleven stories, one building, one lit window on each floor. A night nurse, a translator, a boy who cannot sleep and a woman who has stopped trying.',
          'This is a sample description for a fictional book.'
        )
      },
      {
        title: 'Small Weather',
        publishedAt: '2022-04-19',
        draft: false,
        excerpt: 'Essays on the weather inside ordinary days: patience, boredom, small kindnesses.',
        featuredImage: sampleRef('cover-small-weather'),
        values: { format: 'Essays', binding: 'Paperback', pages: '176 pages', imprint: 'Fictional Press (sample)' },
        body: md(
          'Fourteen short essays about the weather that does not make the forecast: the patience of waiting rooms, the boredom of long train journeys, the small kindness of a held door.',
          'This is a sample description for a fictional book.'
        )
      }
    ]
  },
  {
    key: 'events',
    settings: {
      name: 'Events',
      singularName: 'Event',
      kind: 'structured',
      route: '/events/',
      pageSize: 12,
      archivePreset: { layout: 'text' },
      cardFields: ['date', 'status', 'venue'],
      hasBody: true,
      fields: {
        date: { type: 'date', label: 'Date' },
        status: { type: 'string', label: 'Status' },
        venue: { type: 'string', label: 'Venue' },
        city: { type: 'string', label: 'City' },
        link: { type: 'link', label: 'Event link' }
      }
    },
    entryLayout: 'event',
    inMenu: true,
    entries: [
      {
        title: 'An evening of readings (example event)',
        publishedAt: '2027-02-18',
        draft: false,
        excerpt: 'A reading from The Salt Ledger, then questions from the room. An example appearance.',
        values: { date: '2027-02-18', status: 'Upcoming', venue: 'The Reading Room', city: 'Fictional City' },
        body: md('Mara reads from the first chapters of The Salt Ledger, then takes questions from the room.', 'This is an example appearance.')
      },
      {
        title: 'A morning talk on writing small (example event)',
        publishedAt: '2026-06-02',
        draft: false,
        excerpt: 'A short talk on cutting a long draft down to a small book, and what goes first.',
        values: { date: '2026-06-02', status: 'Past', venue: 'Harbour Library', city: 'Fictional City' },
        body: md('Mara talked about the drafts of Small Weather, which began at twice its length, and about the essays that were cut first.', 'This is an example of a past appearance.')
      }
    ]
  },
  {
    key: 'journal',
    settings: {
      name: 'Journal',
      singularName: 'Essay',
      kind: 'editorial',
      route: '/journal/',
      pageSize: 9,
      archivePreset: { layout: 'text', show: { categories: true } },
      rss: true,
      taxonomies: {
        categories: { label: 'Topics', terms: { writing: { label: 'Writing' }, reading: { label: 'Reading' }, places: { label: 'Places' } } }
      }
    },
    entryLayout: 'article',
    inMenu: true,
    entries: [
      {
        title: 'Writing at the speed of a tide table',
        terms: { categories: ['writing'] },
        publishedAt: '2026-11-12',
        draft: false,
        authors: [{ credit: 'Mara Linden' }],
        excerpt: 'What a book about slow figures taught me about a slow draft.',
        body: md(
          'The book I have just finished is about a family that copies out numbers by hand. I did not expect it to change how I draft.',
          'I used to write fast and revise slowly. The tide tables taught me the reverse: the figures are checked twice before they are copied once.'
        )
      },
      {
        title: 'Three books for a long train journey',
        terms: { categories: ['reading'] },
        publishedAt: '2026-10-03',
        draft: false,
        authors: [{ credit: 'Mara Linden' }],
        excerpt: 'Short, absorbing and easy to put down at a station.',
        body: md(
          'A good train book is one you can leave at a station and pick up again without losing your place.',
          'I choose short chapters, a clear voice and nothing that needs a dictionary. The rest is up to the weather.'
        )
      },
      {
        title: 'The harbour that inspired a harbour',
        terms: { categories: ['places'] },
        publishedAt: '2026-08-22',
        draft: false,
        authors: [{ credit: 'Mara Linden' }],
        excerpt: 'Where the novel’s harbour came from, and where it did not.',
        body: md(
          'The harbour in the book is invented, but it borrows from three places I have loved: a breakwater, a slipway and a bench with a view of the bar.',
          'None of them is the harbour. All of them are in it.'
        )
      }
    ]
  }
];
