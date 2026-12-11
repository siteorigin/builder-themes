/**
 * Octavo's layouts for a collection's entries: the article (also the journal essay), the episode with its show notes,
 * the newsletter edition, the book, the appearance and the person (contributor, guest). All are complete without a
 * picture, and show a fact only while the entry has it.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { DATED, MEASURE, NOTE_COLUMN, SCHEDULED, editionSignup, entryHeader, figure, measure, metaLine, neighbours, reading, related, wide } from './parts';

/**
 * The article, in two forms that differ only in what the colophon calls the entry's tags: plain tags ("Tagged"), or
 * a publication's contributors ("More by"), where the collection's tags are the people who write for it.
 */
function article(id: string, name: string, tagLabel: string, about: string, tags: string[]) {
  return collectionLayout(
    {
      id,
      name,
      description: `A header with the topic, headline, deck and a ruled line of byline, date and reading time, an optional cover on the same measure, the text ending on an end mark, a colophon with ${about} and the topic, previous and next, and more stories that repeat neither.`,
      tags,
      target: 'entry',
      kind: 'editorial'
    },
    (b) => [
      b.el('article', 'article', { name: 'Article' }, [
        entryHeader(b, {
          kicker: 'categories',
          meta: [
            { id: 'author', field: 'authors.links', name: 'Author', rich: true },
            [
              { id: 'date', field: 'publishedAt', name: 'Date', datetime: true },
              { id: 'reading-time', field: 'readingTime', name: 'Reading time' }
            ]
          ]
        }),
        figure(b),
        reading(b, { tags: tagLabel, topics: true }),
        neighbours(b, 'reading', DATED)
      ]),
      related(b, 'More stories')
    ]
  );
}

export const ARTICLE_LAYOUT = article('article', 'Article', 'Tagged', 'the tags', ['article', 'essay', 'blog', 'magazine', 'news', 'journal', 'story']);

export const CONTRIBUTED_ARTICLE_LAYOUT = article(
  'contributed-article',
  'Article with contributors',
  'More by',
  'links to more by each contributor (the collection\'s tags)',
  ['article', 'magazine', 'publication', 'contributors', 'story']
);

export const EPISODE_LAYOUT = collectionLayout(
  {
    id: 'episode',
    name: 'Episode',
    description: 'A header with the topic, title and summary, then the episode artwork as a small square beside the date, length, number and guests, the show notes and transcript in one reading column, the topic links, previous and next, and more episodes.',
    tags: ['podcast', 'episode', 'show notes', 'transcript', 'audio'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('episode', 'article', { name: 'Episode' }, [
      entryHeader(b, {
        kicker: 'categories',
        meta: [
          { id: 'date', field: 'publishedAt', name: 'Date', datetime: true },
          { id: 'length', field: 'field.length', name: 'Length' },
          { id: 'number', field: 'field.number', name: 'Episode number' }
        ],
        sleeve: 'featuredImage',
        credit: { label: 'With', field: 'tags.links' }
      }),
      reading(b, { topics: true }),
      neighbours(b, 'reading', DATED)
    ]),
    // Episode art is square wherever it is shown, so the rows keep it square here too.
    related(b, 'More episodes', 'rows', 3, false, 'square')
  ]
);

export const EDITION_LAYOUT = collectionLayout(
  {
    id: 'edition',
    name: 'Edition',
    description: 'A newsletter edition as a page: the issue number, title, summary, writer and date, the full text in one reading column, its topics, then the signup the sample has earned, previous and next, and more editions.',
    tags: ['newsletter', 'edition', 'issue', 'archive'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('edition', 'article', { name: 'Edition' }, [
      entryHeader(b, {
        kicker: 'field.issue',
        meta: [
          { id: 'topic', field: 'categories', name: 'Topic' },
          { id: 'author', field: 'authors.links', name: 'Writer', rich: true },
          [
            { id: 'date', field: 'publishedAt', name: 'Date', datetime: true },
            { id: 'reading-time', field: 'readingTime', name: 'Reading time' }
          ]
        ]
      }),
      reading(b, { topics: true }),
      editionSignup(b),
      neighbours(b, 'reading', DATED)
    ]),
    related(b, 'More editions', 'ledger', 3, false)
  ]
);

export const BOOK_LAYOUT = collectionLayout(
  {
    id: 'book',
    name: 'Book',
    description: 'A book on its own page: the cover beside one column holding the title, deck, facts, the buy link and the description. The buy link shows only while the book has one.',
    tags: ['book', 'author', 'novel', 'publication'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('book', 'article', { name: 'Book' }, [
      b.el('book-band', 'div', { name: 'Book', styles: { base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
        // Cover and text are centred as a pair, as every other entry page centres its column; on a phone they stack from the start.
        b.el('book-grid', 'div', { name: 'Cover and text', styles: { base: wide({ layout: 'row', wrap: true, gap: tok('space.xl'), align: 'start', justify: 'center' }), phone: { justify: 'start' } } }, [
          // On a phone the cover is a compact one above the title, so the book is named within the first screen.
          b.image('cover', { $entry: 'featuredImage' }, { name: 'Cover', when: { $entry: 'featuredImage' }, styles: { base: { width: '300px', aspectRatio: '2 / 3', customCss: 'max-width: 100%; flex: 0 0 auto' }, phone: { width: '9rem' } } }),
          // Title, deck, facts, the buy link and the description share one column beside the cover, at the one reading
          // measure every entry page keeps, so the page reads straight down without a second axis under it.
          b.el('book-text', NOTE_COLUMN, { name: 'Title and description', styles: { base: { layout: 'stack', gap: tok('space.sm'), customCss: `flex: 1 1 20rem; min-width: 0; max-width: ${MEASURE}` } } }, [
            b.text('kicker', 'p', { $entry: 'field.format' }, { name: 'Kicker', when: { $entry: 'field.format' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
            b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
            b.text('subtitle', 'p', { $entry: 'field.subtitle' }, { name: 'Subtitle', when: { $entry: 'field.subtitle' }, styles: { textStyle: tok('text.h4'), color: tok('color.muted') } }),
            b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Deck', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead') } }),
            // The facts hang from a hairline, as every entry header's do.
            b.el('facts-rule', 'div', { name: 'Facts', collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.sm'), borderBlockStart: tok('border.default') } } }, [
              metaLine(b, 'facts', 'Facts list', [
                { id: 'binding', field: 'field.binding', name: 'Format' },
                { id: 'pages', field: 'field.pages', name: 'Length' },
                { id: 'publisher', field: 'field.imprint', name: 'Imprint' },
                { id: 'published', field: 'publishedAt', name: 'Published', datetime: true }
              ])
            ]),
            b.link('buy', { $entry: 'field.buyLink' }, { $entry: 'field.buyLabel' }, 'primary', { name: 'Where to buy', when: { $entry: 'field.buyLink' }, styles: { customCss: 'align-self: flex-start' } }),
            b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' }, styles: { customCss: 'padding-block-start: var(--so-space-md)' } }),
            neighbours(b, 'inline', DATED)
          ])
        ])
      ])
    ])
  ]
);

export const EVENT_LAYOUT = collectionLayout(
  {
    id: 'event',
    name: 'Appearance',
    description: 'A reading, talk or appearance on its own page: the date, title, place and status, then the details, with the link shown only while there is one.',
    tags: ['event', 'appearance', 'reading', 'talk'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('event', 'article', { name: 'Appearance' }, [
      entryHeader(b, {
        kicker: 'field.status',
        meta: [
          { id: 'date', field: 'field.date', name: 'Date', datetime: true },
          { id: 'venue', field: 'field.venue', name: 'Venue' },
          { id: 'city', field: 'field.city', name: 'City' }
        ]
      }),
      reading(b, { endMark: false }),
      b.el('event-link', 'div', { name: 'Link', collapseEmpty: true, styles: { base: { paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('event-link-column', 'div', { name: 'Column', collapseEmpty: true, styles: { base: measure() } }, [
          b.link('details', { $entry: 'field.link' }, 'Event details', 'primary', { name: 'Event details', when: { $entry: 'field.link' }, styles: { customCss: 'align-self: flex-start' } })
        ])
      ]),
      neighbours(b, 'reading', SCHEDULED)
    ])
  ]
);

export const PERSON_LAYOUT = collectionLayout(
  {
    id: 'person',
    name: 'Contributor',
    description: 'A contributor, guest or host: a square portrait, the name and role, and a short biography in one reading column. Complete with no portrait.',
    tags: ['contributor', 'author', 'guest', 'profile', 'team'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('person', 'article', { name: 'Contributor' }, [
      b.el('person-band', 'header', { name: 'Header', styles: { base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.lg'), paddingInline: tok('container.gutter') } } }, [
        b.el('person-grid', 'div', { name: 'Portrait and name', styles: { base: measure({ layout: 'row', wrap: true, gap: tok('space.lg'), align: 'center' }) } }, [
          b.image('portrait', { $entry: 'featuredImage' }, { name: 'Portrait', when: { $entry: 'featuredImage' }, styles: { width: '160px', aspectRatio: '1 / 1', customCss: 'max-width: 100%; flex: 0 0 auto' } }),
          b.el('person-text', 'div', { name: 'Name and role', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'flex: 1 1 14rem; min-width: 0' } } }, [
            b.text('role', 'p', { $entry: 'field.role' }, { name: 'Role', when: { $entry: 'field.role' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
            b.text('title', 'h1', { $entry: 'title' }, { name: 'Name', styles: { textStyle: tok('text.h1') } }),
            b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead') } })
          ])
        ])
      ]),
      reading(b, { endMark: false }),
      neighbours(b)
    ])
  ]
);
