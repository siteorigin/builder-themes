/**
 * Octavo's layouts for a collection's entries: the article (also the journal essay), the episode with its show notes,
 * the newsletter edition, the book, the appearance and the person (contributor, guest). All are complete without a
 * picture, and show a fact only while the entry has it.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { DATED, NOTE_COLUMN, SCHEDULED, coverOpening, credits, editionSignup, entryHeader, figure, measure, metaLine, neighbours, onInk, reading, related, wide } from './parts';

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'Article',
    description: 'A header with the topic, headline, deck and a ruled line of byline, date and reading time, an optional cover on the same measure, the text ending on an end mark, a colophon with the tags and the topic, previous and next, and more stories that repeat neither.',
    tags: ['article', 'essay', 'blog', 'magazine', 'news', 'journal', 'story'],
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
      reading(b, { tags: 'Tagged', topics: true }),
      neighbours(b, 'reading', DATED)
    ]),
    related(b, 'More stories')
  ]
);

/** A publication's story: it opens as a magazine does, its picture and its headline a spread across the page. */
export const CONTRIBUTED_ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'contributed-article',
    name: 'Article with contributors',
    description: 'A spread: the picture fills one side of the page and the headline, deck and date stand on cover ink beside it. Then the byline, the text ending on an end mark, links to more by each contributor (the collection\'s tags) and the topic, previous and next, and more stories that repeat neither.',
    tags: ['article', 'magazine', 'publication', 'contributors', 'story'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('article', 'article', { name: 'Article' }, [
      coverOpening(b, {
        ink: 'cover',
        picture: 'start',
        shape: '3 / 2',
        kicker: 'categories',
        facts: [
          { id: 'date', field: 'publishedAt', name: 'Date', datetime: true },
          { id: 'reading-time', field: 'readingTime', name: 'Reading time' }
        ]
      }),
      credits(b, [{ id: 'author', label: 'By', field: 'authors.links' }]),
      reading(b, { tags: 'More by', topics: true }),
      neighbours(b, 'reading', DATED)
    ]),
    related(b, 'More stories', 'grid')
  ]
);

export const EPISODE_LAYOUT = collectionLayout(
  {
    id: 'episode',
    name: 'Episode',
    description: 'The title (which opens with the episode’s number), summary, length and date on a field of cover ink, the artwork filling the other side of the page; then the guests, the show notes and transcript in one reading column, the topic links, previous and next, and more episodes by number.',
    tags: ['podcast', 'episode', 'show notes', 'transcript', 'audio'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('episode', 'article', { name: 'Episode' }, [
      coverOpening(b, {
        ink: 'cover-2',
        picture: 'end',
        shape: 'auto',
        wave: true,
        // Its title opens with its number, which every list draws as a numeral, so the band says it once.
        facts: [
          { id: 'length', field: 'field.length', name: 'Length' },
          { id: 'date', field: 'publishedAt', name: 'Date', datetime: true }
        ]
      }),
      credits(b, [{ id: 'guest', label: 'With', field: 'tags.links' }]),
      reading(b, { topics: true }),
      neighbours(b, 'reading', DATED)
    ]),
    // Episode art is square wherever it is shown, so the rows keep it square here too.
    related(b, 'More episodes', 'rows', 3, false, 'square', true)
  ]
);

export const EDITION_LAYOUT = collectionLayout(
  {
    id: 'edition',
    name: 'Edition',
    description: 'A newsletter edition as the letter it was: one sheet of paper on a field of cover ink, with the issue number, title, summary, writer and date, the full text in one reading column, its topics, then the signup the sample has earned, previous and next, and more editions.',
    tags: ['newsletter', 'edition', 'issue', 'archive'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('edition', 'article', { name: 'Edition', styles: { base: { paddingBlockStart: tok('space.xl'), paddingInline: tok('container.gutter'), background: tok('color.cover') }, phone: { paddingBlockStart: tok('space.md'), paddingInline: tok('space.sm') } } }, [
      // The edition as it arrives: one sheet of paper on the cover's field, running off its foot.
      b.el('sheet', 'div', { name: 'Sheet', styles: { base: { layout: 'stack', width: 'fill', maxWidth: '60rem', marginInline: 'auto', background: tok('color.surface'), color: tok('color.text') } } }, [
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
      ])
    ]),
    related(b, 'More editions', 'ledger', 3, false)
  ]
);

export const BOOK_LAYOUT = collectionLayout(
  {
    id: 'book',
    name: 'Book',
    description: 'A book on its own page: the cover standing on a field of cover ink beside the title, deck and facts, then the description at the reading measure and the buy link. The buy link shows only while the book has one.',
    tags: ['book', 'author', 'novel', 'publication'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('book', 'article', { name: 'Book' }, [
      b.el('book-band', 'header', { name: 'Book', styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter'), marginBlockEnd: tok('space.2xl'), ...onInk('cover-2') }, phone: { paddingBlockStart: tok('space.lg') } } }, [
        b.el('book-grid', 'div', { name: 'Cover and title', styles: { base: wide({ layout: 'row', wrap: true, columnGap: tok('space.2xl'), rowGap: tok('space.lg'), align: 'end' }) } }, [
          // The cover stands on the band's foot and a little over it, as a book does on a table's edge.
          b.image('cover', { $entry: 'featuredImage' }, { name: 'Cover', when: { $entry: 'featuredImage' }, styles: { base: { width: '26rem', aspectRatio: '2 / 3', shadow: tok('shadow.lg'), customCss: 'max-width: 100%; flex: 0 1 26rem; min-width: 0; margin-block-end: -3rem; position: relative' }, tablet: { width: '18rem', customCss: 'max-width: 100%; flex: 0 1 18rem; min-width: 0; margin-block-end: -3rem; position: relative' }, phone: { width: '12rem', customCss: 'max-width: 100%; flex: 0 0 auto' } } }),
          b.el('book-text', 'div', { name: 'Title and facts', styles: { base: { layout: 'stack', gap: tok('space.sm'), paddingBlockEnd: tok('space.2xl'), customCss: 'flex: 1 1 22rem; min-width: 0' }, phone: { paddingBlockEnd: tok('space.lg') } } }, [
            b.text('kicker', 'p', { $entry: 'field.format' }, { name: 'Kicker', when: { $entry: 'field.format' }, styles: { textStyle: tok('text.eyebrow') } }),
            b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' } }),
            b.text('subtitle', 'p', { $entry: 'field.subtitle' }, { name: 'Subtitle', when: { $entry: 'field.subtitle' }, styles: { textStyle: tok('text.h4') } }),
            b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Deck', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), customCss: 'max-width: 32em; text-wrap: pretty' } }),
            b.el('facts-rule', 'div', { name: 'Facts', collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.sm') } } }, [
              metaLine(b, 'facts', 'Facts list', [
                { id: 'binding', field: 'field.binding', name: 'Format' },
                { id: 'pages', field: 'field.pages', name: 'Length' },
                { id: 'publisher', field: 'field.imprint', name: 'Imprint' },
                { id: 'published', field: 'publishedAt', name: 'Published', datetime: true }
              ], true)
            ])
          ])
        ])
      ]),
      reading(b, { endMark: false }),
      b.el('buy-band', 'div', { name: 'Where to buy', collapseEmpty: true, styles: { base: { paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('buy-column', 'div', { name: 'Column', collapseEmpty: true, styles: { base: measure() } }, [
          b.link('buy', { $entry: 'field.buyLink' }, { $entry: 'field.buyLabel' }, 'primary', { name: 'Where to buy', when: { $entry: 'field.buyLink' }, styles: { customCss: 'align-self: flex-start' } })
        ])
      ]),
      neighbours(b, 'reading', DATED)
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
      // The date is what a reader came for, so it is the largest thing on the page.
      b.el('header', 'header', { name: 'Header', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), marginBlockEnd: tok('space.2xl'), ...onInk('cover') }, phone: { paddingBlock: tok('space.xl') } } }, [
        b.el('header-column', 'div', { name: 'Header column', styles: { base: wide({ gap: tok('space.lg') }) } }, [
          b.text('status', 'p', { $entry: 'field.status' }, { name: 'Status', when: { $entry: 'field.status' }, styles: { textStyle: tok('text.eyebrow') } }),
          b.text('date', 'p', { $entry: 'field.date' }, { name: 'Date', when: { $entry: 'field.date' }, datetime: { $entry: 'field.date' }, styles: { textStyle: tok('text.display'), customCss: 'font-size: min(calc(var(--so-text-display-size) * 1.7), 10.5vw); line-height: 0.95; text-wrap: balance' } }),
          b.el('header-foot', 'div', { name: 'Title and place', styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.2xl'), rowGap: tok('space.sm'), align: 'baseline', justify: 'space-between' } } }, [
            b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h2'), customCss: 'flex: 1 1 20rem; max-width: 22em; text-wrap: balance' } }),
            b.el('place', 'div', { name: 'Place', collapseEmpty: true, styles: { base: { layout: 'stack', gap: 0, textStyle: tok('text.lead') } } }, [
              b.text('venue', 'p', { $entry: 'field.venue' }, { name: 'Venue', when: { $entry: 'field.venue' } }),
              b.text('city', 'p', { $entry: 'field.city' }, { name: 'City', when: { $entry: 'field.city' } })
            ])
          ])
        ])
      ]),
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
    description: 'A contributor, guest or host: a large portrait at the page\'s edge with the name, role and summary beside it, and a short biography in one reading column. Complete with no portrait.',
    tags: ['contributor', 'author', 'guest', 'profile', 'team'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('person', 'article', { name: 'Contributor' }, [
      b.el('person-band', 'header', { name: 'Header', styles: { base: { layout: 'row', wrap: true, align: 'stretch', gap: 0, marginBlockEnd: tok('space.2xl'), background: tok('color.surface-alt') } } }, [
        b.image('portrait', { $entry: 'featuredImage' }, { name: 'Portrait', when: { $entry: 'featuredImage' }, styles: { base: { aspectRatio: '1 / 1', customCss: 'flex: 1 1 min(100%, 24rem); min-width: 0; max-width: 36rem; height: auto; object-fit: cover' }, phone: { customCss: 'flex: 1 1 100%; min-width: 0; max-width: 100%; height: auto; object-fit: cover' } } }),
        b.el('person-text', 'div', { name: 'Name and role', styles: { base: { layout: 'stack', gap: tok('space.sm'), justify: 'end', paddingBlock: tok('space.2xl'), customCss: 'flex: 1 1 24rem; min-width: 0; padding-inline: var(--so-space-xl) var(--so-container-gutter)' }, phone: { paddingBlock: tok('space.lg'), customCss: 'flex: 1 1 100%; min-width: 0; padding-inline: var(--so-container-gutter)' } } }, [
          b.text('role', 'p', { $entry: 'field.role' }, { name: 'Role', when: { $entry: 'field.role' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Name', styles: { textStyle: tok('text.display'), customCss: 'font-size: min(calc(var(--so-text-display-size) * 1.4), 13vw); line-height: 0.98' } }),
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), customCss: 'max-width: 32em; text-wrap: pretty' } })
        ])
      ]),
      reading(b, { endMark: false }),
      neighbours(b)
    ])
  ]
);
