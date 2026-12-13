/**
 * Mara Linden's sample collections: a fictional author with three books, two example appearances and three short
 * essays. No awards, quotes or sales figures are claimed, and a book with no buy link shows no Buy button.
 */
import type { KitCollection } from '@catalogue/content';
import { sampleImage, sampleRef } from '@catalogue/content-dsl';
import { booksFor } from './books';
import { entry } from './entry';

const md = (...blocks: string[]) => blocks.join('\n\n');

export const READING = 'en_octavoreading';

export const AUTHOR_COLLECTIONS: KitCollection[] = [
  booksFor('author'),
  {
    key: 'events',
    settings: {
      name: 'Events',
      singularName: 'Event',
      kind: 'structured',
      route: '/events/',
      pageSize: 12,
      archivePreset: { layout: 'image-left' },
      cardFields: ['date', 'venue', 'status'],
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
      entry(READING, {
        title: 'An evening of readings',
        publishedAt: '2027-02-18',
        draft: false,
        excerpt: 'A reading from The Salt Ledger, then questions from the room.',
        featuredImage: sampleRef('reading-room'),
        values: { date: '2027-02-18', status: 'Upcoming', venue: 'The Reading Room', city: 'Harbour Town' },
        body: md('Mara reads from the first chapters of The Salt Ledger, then takes questions from the room.', 'To ask about the evening, or to invite her to another, [write to Mara](/contact/).')
      }),
      {
        title: 'A morning talk on writing small',
        publishedAt: '2026-06-02',
        draft: false,
        excerpt: 'A short talk on cutting a long draft down to a short book, and what goes first.',
        featuredImage: sampleRef('morning-talk'),
        values: { date: '2026-06-02', status: 'Past', venue: 'Harbour Library', city: 'Harbour Town' },
        body: md('Mara talked about the drafts of Small Weather, which began at twice its length, and about the essays that were cut first.')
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
      archivePreset: { layout: 'full', show: { author: false, categories: true } },
      rss: true,
      fields: { standing: { type: 'image', label: 'Tall picture beside the words' } },
      taxonomies: {
        categories: { label: 'Topics', terms: { writing: { label: 'Writing' }, reading: { label: 'Reading' }, places: { label: 'Places' } } }
      }
    },
    entryLayout: 'essay',
    inMenu: true,
    entries: [
      {
        title: 'Writing at the speed of a tide table',
        terms: { categories: ['writing'] },
        publishedAt: '2026-08-22',
        draft: false,
        authors: [{ credit: 'Mara Linden' }],
        excerpt: 'What a book about slow figures taught me about a slow draft.',
        values: { standing: sampleImage('tide-gauge', 'A painted tide gauge on a harbour wall, green with weed below the high-water line, and a gull on the post beside it') },
        body: md(
          'My latest book is about a family that copies out numbers by hand. I did not expect it to change how I draft.',
          'I used to write fast and revise slowly. The tide tables taught me the reverse: the figures are checked twice before they are copied once.'
        )
      },
      {
        title: 'What I take to read on the train',
        terms: { categories: ['reading'] },
        publishedAt: '2026-10-03',
        draft: false,
        authors: [{ credit: 'Mara Linden' }],
        excerpt: 'Short, absorbing and easy to put down at a station.',
        featuredImage: sampleRef('train-window'),
        body: md(
          'A good train book is one you can leave at a station and pick up again without losing your place.',
          'I choose short chapters, a clear voice and nothing that needs a dictionary. The rest is up to the weather.'
        )
      },
      {
        title: 'The harbour that inspired a harbour',
        terms: { categories: ['places'] },
        publishedAt: '2026-11-12',
        draft: false,
        authors: [{ credit: 'Mara Linden' }],
        excerpt: 'Where the novel’s harbour came from, and where it did not.',
        featuredImage: sampleRef('harbour'),
        body: md(
          'The harbour in the book is invented, but it borrows from three places I have loved: a breakwater, a slipway and a bench with a view of the bar.',
          'None of them is the harbour. All of them are in it.'
        )
      }
    ]
  }
];
