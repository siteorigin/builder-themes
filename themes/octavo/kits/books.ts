/** The novelist and her publisher share the same editions and jackets. Only the way to order differs. */
import type { KitCollection } from '@catalogue/content';
import { pageLink, sampleImage, sampleRef } from '@catalogue/content-dsl';
import { entry } from './entry';

const md = (...blocks: string[]) => blocks.join('\n\n');

export const BOOKS = {
  ledger: 'en_octavoledger',
  lamp: 'en_octavolamp',
  weather: 'en_octavoweather'
} as const;

export function booksFor(site: 'author' | 'press'): KitCollection {
  const order = (label?: string) => {
    if (site === 'press') return { buyLabel: 'Order for a bookshop', buyLink: pageLink('trade') };
    return label ? { buyLabel: label, buyLink: pageLink('contact') } : {};
  };

  return {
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
      entry(BOOKS.ledger, {
        title: 'The Salt Ledger',
        publishedAt: '2026-03-12',
        draft: false,
        excerpt: 'A quiet novel about a family that keeps the tide tables for a forgotten harbour, and the winter one of them stops.',
        featuredImage: sampleRef('book-salt-ledger'),
        values: { format: 'Novel', binding: 'Hardback', pages: '288 pages', imprint: 'Quay Row Press', scene: sampleImage('ledger-pen', 'A fountain pen with its cap on, laid down in the column left blank'), ...order('Ask Mara for a signed copy') },
        body: md(
          // The unfilled column in the ledger precedes the story. The sample has its own reading view.
          '| October | High water | Low water |\n| --- | --- | --- |\n| 14 | 6.12 | |\n| 15 | 6.58 | |\n| 16 | 7.46 | |\n| 17 | 8.35 | |\n| 18 | 9.26 | |',
          '## This winter, Ines has left a column blank.',
          'For four generations the Aldous family has written the tide tables for a harbour too small to appear on most maps. Every autumn the new year’s figures are copied out by hand into a ledger bound in salt-stained cloth.',
          'Now her brother and her daughter must decide whether to fill it in, and what the harbour will do if they do not.',
          '> “You never used to think. You used to copy.”',
          '[Read the first three pages of The Salt Ledger](/sample/)'
        )
      }),
      entry(BOOKS.lamp, {
        title: 'A Lamp in the Next Room',
        publishedAt: '2024-09-05',
        draft: false,
        excerpt: 'Linked stories about the people who stay up late in one apartment building.',
        featuredImage: sampleRef('cover-night-window'),
        // The building itself, with the windows the stories are about.
        values: { format: 'Stories', binding: 'Paperback', pages: '214 pages', imprint: 'Quay Row Press', scene: sampleImage('eleven-floors', 'An apartment building at night: eleven floors of dark windows, and one lit window on each'), ...order() },
        body: md(
          '## One building, one lit window on each floor.',
          'Eleven stories. A night nurse, a translator, a boy who cannot sleep and a woman who has stopped trying.',
          'All of them can see a light across the courtyard. Only one knows who keeps it on.',
          '> On the ninth floor, the child wedged his book open with a shoe. That way he could read and still have both hands free to wave.'
        )
      }),
      entry(BOOKS.weather, {
        title: 'Small Weather',
        publishedAt: '2022-04-19',
        draft: false,
        excerpt: 'Essays on the weather inside ordinary days: patience, boredom, small kindnesses.',
        featuredImage: sampleRef('cover-small-weather'),
        values: { format: 'Essays', binding: 'Paperback', pages: '176 pages', imprint: 'Quay Row Press', ...order() },
        body: md(
          // The forecast the book leaves to the reader, in the order of its blurb.
          '| Today | Outlook |\n| --- | --- |\n| Waiting rooms | Patience, settled |\n| Long train journeys | Boredom, clearing |\n| A held door | Sudden kindness |',
          '## The weather that does not make the forecast.',
          'Fourteen short essays on the patience of waiting rooms, the boredom of long train journeys and the small kindness of a held door.',
          '> I was too far from the door for her to hold it. She held it anyway. We were both embarrassed, so I did the little run.'
        )
      })
    ]
  };
}
