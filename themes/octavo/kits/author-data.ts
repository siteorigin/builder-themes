/**
 * Mara Linden's sample collections: a fictional author with three books, two example appearances and three short
 * essays. No awards, quotes or sales figures are claimed, and a book with no buy link shows no Buy button.
 */
import type { KitCollection } from '@catalogue/content';
import { pageLink, sampleImage, sampleRef } from '@catalogue/content-dsl';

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
      archivePreset: { layout: 'featured', columns: 2, imageShape: '3/4' },
      // A card names the kind of book, its length and its imprint; the binding is on the book's own page.
      cardFields: ['format', 'pages', 'imprint'],
      hasBody: true,
      fields: {
        subtitle: { type: 'string', label: 'Subtitle' },
        format: { type: 'string', label: 'Kind of book' },
        binding: { type: 'string', label: 'Format' },
        pages: { type: 'string', label: 'Length' },
        imprint: { type: 'string', label: 'Imprint' },
        scene: { type: 'image', label: 'Picture across the page' },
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
        excerpt: 'A quiet novel about a family that keeps the tide tables for a forgotten harbour, and the winter one of them stops.',
        featuredImage: sampleRef('book-salt-ledger'),
        values: { format: 'Novel', binding: 'Hardback', pages: '288 pages', imprint: 'Quay Row Press', scene: sampleImage('ledger-pen', 'A fountain pen with its cap on, laid down in the column left blank'), buyLabel: 'Ask Mara for a signed copy', buyLink: pageLink('contact') },
        body: md(
          // The ledger itself, with the column Ines did not fill in, then the story and one printed page of the first chapter.
          '| October | High water | Low water |\n| --- | --- | --- |\n| 14 | 6.12 | |\n| 15 | 6.58 | |\n| 16 | 7.46 | |\n| 17 | 8.35 | |\n| 18 | 9.26 | |',
          '## This winter, Ines has left a column blank.',
          'For four generations the Aldous family has written the tide tables for a harbour too small to appear on most maps. Every autumn the new year’s figures are copied out by hand into a ledger bound in salt-stained cloth.',
          'Now her brother and her daughter must decide whether to fill it in, and what the harbour will do if they do not.',
          '> **One**',
          '> The tables came due in October, as they always had. Ines laid the ledger open on the kitchen table and ran her thumb down the margin, where her father had written the same three words for forty years: check it twice.',
          '> She had checked it twice. She had checked it so many times that the numbers had stopped being numbers and become a kind of weather.',
          '> “You’ve stopped,” her brother said. He had coal on his hands and did not come in past the door.',
          '> “I’m thinking.”',
          '> “You never used to think. You used to copy.”',
          '> Outside, the boats had begun to lean, the way they did before the mud took them, one after another, as though someone were walking along the harbour and telling them the news. She wrote the date. She wrote the hour of the high water and blotted it. Then she put the cap back on the pen, turned the ledger round so that he could see the column for himself, and'
        )
      },
      {
        title: 'A Lamp in the Next Room',
        publishedAt: '2024-09-05',
        draft: false,
        excerpt: 'Linked stories about the people who stay up late in one apartment building.',
        featuredImage: sampleRef('cover-night-window'),
        // The building itself, with the windows the stories are about.
        values: { format: 'Stories', binding: 'Paperback', pages: '214 pages', imprint: 'Quay Row Press', scene: sampleImage('eleven-floors', 'An apartment building at night: eleven floors of dark windows, and one lit window on each') },
        body: md(
          '## One building, one lit window on each floor.',
          'Eleven stories. A night nurse, a translator, a boy who cannot sleep and a woman who has stopped trying.'
        )
      },
      {
        title: 'Small Weather',
        publishedAt: '2022-04-19',
        draft: false,
        excerpt: 'Essays on the weather inside ordinary days: patience, boredom, small kindnesses.',
        featuredImage: sampleRef('cover-small-weather'),
        values: { format: 'Essays', binding: 'Paperback', pages: '176 pages', imprint: 'Quay Row Press' },
        body: md(
          // The forecast the book leaves to the reader, in the order of its blurb.
          '| Today | Outlook |\n| --- | --- |\n| Waiting rooms | Patience, settled |\n| Long train journeys | Boredom, clearing |\n| A held door | Sudden kindness |',
          '## The weather that does not make the forecast.',
          'Fourteen short essays: the patience of waiting rooms, the boredom of long train journeys, the small kindness of a held door.'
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
      {
        title: 'An evening of readings',
        publishedAt: '2027-02-18',
        draft: false,
        excerpt: 'A reading from The Salt Ledger, then questions from the room.',
        featuredImage: sampleRef('reading-room'),
        values: { date: '2027-02-18', status: 'Upcoming', venue: 'The Reading Room', city: 'Harbour Town' },
        body: md('Mara reads from the first chapters of The Salt Ledger, then takes questions from the room.', 'To ask about the evening, or to invite her to another, [write to Mara](/contact/).')
      },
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
