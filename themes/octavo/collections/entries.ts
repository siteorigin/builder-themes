/**
 * Octavo's layouts for a collection's entries: the article (also the journal essay), the episode with its show notes,
 * the newsletter edition, the book, the appearance and the person (contributor, guest). All are complete without a
 * picture, and show a fact only while the entry has it.
 */
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { DATED, NOTE_COLUMN, MEASURE, SCHEDULED, WAVE, PAGE_EDGE, coverOpening, credits, editionSignup, entryHeader, figure, measure, metaLine, neighbours, onInk, prose, reading, related, saying, startEdge, wide } from './parts';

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
    description: 'A spread: the picture fills one side of the page and the headline, deck and date stand on cover ink beside it. Then the byline, the text ending on an end mark, a last picture from edge to edge when there is one (a picture field named Later: the opening picture again, after what the story tells), the tags (labelled Tagged) and the topic, each a link to its archive while it has one (the byline alone names who wrote it, linked to their archive while they have one), previous and next, and more stories that repeat neither.',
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
      reading(b, { tags: 'Tagged', topics: true, lastPicture: 'field.later' }),
      neighbours(b, 'stacked', DATED)
    ]),
    related(b, 'More stories', 'board')
  ]
);

/** One fact in an episode's margin: its label over its value, shown only while the entry has it. */
const marginFact = (b: ContentBuilder, id: string, label: string, field: string, kind: 'text' | 'date' | 'links' = 'text') =>
  b.el(`${id}-fact`, 'div', { name: label, when: { $entry: field }, styles: { base: { layout: 'stack', gap: 0, customCss: 'flex: 1 1 9rem; min-width: 0' } } }, [
    b.text(`${id}-label`, 'p', label, { name: 'Label', styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
    kind === 'links'
      ? b.rich(id, { $entry: field }, { name: label, styles: { textStyle: tok('text.h4') } })
      : b.text(id, 'p', { $entry: field }, { name: label, ...(kind === 'date' ? { datetime: { $entry: field } } : {}), styles: { textStyle: tok('text.h4') } })
  ]);

/** An episode's artwork: the far side of the opening, its whole height, and on a phone the width of the page. */
const EPISODE_ART = {
  base: { width: '44%', maxWidth: '60%', customCss: 'flex: 0 0 auto; min-width: 0; height: auto; min-height: min(44vw, 52rem); max-height: 52rem; object-fit: cover' },
  tablet: { width: '44%', maxWidth: '60%', customCss: 'flex: 0 0 auto; min-width: 0; height: auto; min-height: 24rem; max-height: none; object-fit: cover' },
  phone: { width: 'fill', maxWidth: '100%', customCss: 'flex: none; height: auto; min-height: 0; max-height: none' }
};

/**
 * A recording's page, not an article's: the title stands over a waveform that runs into the artwork, which fills the far
 * side of the opening, and under it the facts hold the margin while the notes and the conversation run beside them. The room between the two
 * is where the speakers' names hang (base.css.ts).
 */
export const EPISODE_LAYOUT = collectionLayout(
  {
    id: 'episode',
    name: 'Episode',
    description: 'The title (which opens with the episode’s number when it has one, such as “Episode 7 The tide table”, which the lists of episodes set apart) and summary with a drawn waveform running from the page’s edge into the artwork, which fills the other side; then the guest, length, date and topic in the margin, and the show notes and transcript beside them with each speaker’s name at the side; previous and next, and more episodes by number.',
    tags: ['podcast', 'episode', 'show notes', 'transcript', 'audio'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('episode', 'article', { name: 'Episode' }, [
      b.el('header', 'header', { name: 'Opening', styles: { base: { layout: 'row', align: 'stretch', gap: 0, marginBlockEnd: tok('space.2xl'), ...onInk('cover-2') }, phone: { layout: 'stack', marginBlockEnd: tok('space.xl') } } }, [
        b.el('header-column', 'div', { name: 'Headline', styles: {
          base: { layout: 'stack', justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.2xl'), customCss: `flex: 1 1 0; min-width: 0; padding-inline: ${PAGE_EDGE} 0` },
          phone: { paddingBlock: tok('space.xl'), customCss: 'flex: none; min-width: 0; padding-inline: var(--so-container-gutter) 0' }
        } }, [
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.display'), paddingInlineEnd: tok('space.xl'), customCss: 'font-size: min(calc(var(--so-text-display-size) * 1.5), 6vw); line-height: 0.98; text-wrap: balance' }, phone: { paddingInlineEnd: tok('container.gutter'), customCss: 'font-size: min(calc(var(--so-text-display-size) * 1.75), 10.5vw); line-height: 0.96; text-wrap: balance' } } }),
          // The voice starts at the page's edge and runs into the picture.
          b.el('wave', 'div', { name: 'Waveform', styles: { base: { customCss: `${WAVE}; margin-inline-start: calc(-1 * ${PAGE_EDGE})` }, phone: { customCss: `${WAVE}; margin-inline-start: calc(-1 * var(--so-container-gutter))` } } }, []),
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), paddingInlineEnd: tok('space.xl'), customCss: 'max-width: 34em; text-wrap: pretty' } })
        ]),
        // A wide picture may bring a square one for this page.
        b.image('square-art', { $entry: 'field.square' }, { name: 'Square artwork', when: { $entry: 'field.square' }, styles: EPISODE_ART }),
        b.image('art', { $entry: 'featuredImage' }, { name: 'Artwork', when: { $entry: 'featuredImage' }, unless: { $entry: 'field.square' }, styles: EPISODE_ART })
      ]),
      b.el('recording', 'div', { name: 'Notes and facts', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.2xl') } } }, [
        b.el('recording-columns', 'div', { name: 'Columns', styles: {
          base: wide({ layout: 'grid', gridTemplate: 'minmax(0, 18rem) minmax(0, 1fr)', columnGap: '11rem', rowGap: tok('space.xl'), align: 'start' }),
          tablet: { gridTemplate: '13rem minmax(0, 1fr)', columnGap: tok('space.xl') },
          phone: { gridTemplate: 'minmax(0, 1fr)' }
        } }, [
          b.el('margin', 'aside', { name: 'Margin', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg'), position: 'sticky', top: 'calc(var(--so-header-offset, 0px) + 1.5rem)' }, phone: { position: 'static' } } }, [
            b.el('facts', 'div', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.lg'), rowGap: tok('space.md') } } }, [
              marginFact(b, 'guest', 'Guest', 'tags.links', 'links'),
              marginFact(b, 'length', 'Length', 'field.length'),
              marginFact(b, 'date', 'Out on', 'publishedAt', 'date'),
              marginFact(b, 'topic', 'Topic', 'categories.links', 'links')
            ])
          ]),
          b.el('notes', NOTE_COLUMN, { name: 'Notes and transcript', styles: { base: { layout: 'stack', gap: tok('space.xl'), customCss: 'max-width: 44rem; min-width: 0' } } }, [
            b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
            neighbours(b, 'inline', DATED)
          ])
        ])
      ])
    ]),
    // Episode art is square wherever it is listed, so the rows keep it square here too.
    related(b, 'More episodes', 'rows', 3, false, 'square', true)
  ]
);

/**
 * An edition's opening: its words on the text's own start edge, and beside them the one object the edition is about,
 * lying across the sheet's edge on to the field as far as the window leaves room. A cut-out picture keeps its outline
 * there; any other stands as a picture does. With none, the words have the line.
 */
const editionHeader = (b: ContentBuilder): string => {
  const edge = `calc((100% - ${MEASURE}) / 2)`;
  return b.el('header', 'header', { name: 'Header', styles: {
    base: { layout: 'row', align: 'center', gap: tok('space.lg'), paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.xl'), customCss: `padding-inline-start: ${edge}` },
    phone: { layout: 'stack', align: 'stretch', gap: 0, paddingBlockStart: tok('space.lg'), paddingInline: tok('container.gutter'), customCss: 'padding-inline-start: var(--so-container-gutter)' }
  } }, [
    b.el('header-column', 'div', { name: 'Header column', styles: { base: { layout: 'stack', gap: tok('space.sm'), customCss: `flex: 1 1 0; min-width: 0; max-width: ${MEASURE}` }, phone: { customCss: 'order: 1; min-width: 0' } } }, [
      b.text('kicker', 'p', { $entry: 'field.issue' }, { name: 'Issue', when: { $entry: 'field.issue' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      // Filled line by line rather than balanced, which would break "one-page" at its hyphen to even the lines out.
      b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), customCss: 'text-wrap: pretty' } }),
      b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Deck', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), customCss: 'text-wrap: pretty; margin-block-end: var(--so-space-xs)' } }),
      metaLine(b, 'meta', 'Facts', [
        { id: 'topic', field: 'categories', name: 'Topic' },
        { id: 'author', field: 'authors.links', name: 'Writer', rich: true },
        [
          { id: 'date', field: 'publishedAt', name: 'Date', datetime: true },
          { id: 'reading-time', field: 'readingTime', name: 'Reading time' }
        ]
      ])
    ]),
    b.image('object', { $entry: 'featuredImage' }, { name: 'Object', when: { $entry: 'featuredImage' }, styles: {
      base: { width: '26rem', customCss: 'flex: 0 1 26rem; min-width: 0; max-width: 46%; height: auto; margin-inline-end: calc(-1 * clamp(0rem, (100vw - 64rem) / 2, 8rem))' },
      tablet: { width: '17rem', customCss: 'flex: 0 1 17rem; min-width: 0; max-width: 40%; height: auto; margin-inline-end: calc(-0.5 * var(--so-space-md))' },
      phone: { width: '17rem', customCss: 'flex: none; max-width: 82%; height: auto; align-self: flex-end; margin-block: calc(-1 * var(--so-space-md)) 0' }
    } })
  ]);
};

export const EDITION_LAYOUT = collectionLayout(
  {
    id: 'edition',
    name: 'Edition',
    description: 'A newsletter edition as the letter it was: one sheet of paper on a field of cover ink, with the issue number, title, summary, writer and date beside a picture of the object it is about, the full text in one reading column, its topics, then the signup the sample has earned, previous and next, and more editions.',
    tags: ['newsletter', 'edition', 'issue', 'archive'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('edition', 'article', { name: 'Edition', styles: { base: { paddingBlockStart: tok('space.xl'), paddingInline: tok('container.gutter'), background: tok('color.cover') }, phone: { paddingBlockStart: tok('space.md'), paddingInline: tok('space.sm') } } }, [
      // The edition as it arrives: one sheet of paper on the cover's field, running off its foot.
      b.el('sheet', 'div', { name: 'Sheet', styles: { base: { layout: 'stack', width: 'fill', maxWidth: '60rem', marginInline: 'auto', background: tok('color.surface'), color: tok('color.text') } } }, [
        editionHeader(b),
        reading(b, { topics: true }),
        editionSignup(b),
        neighbours(b, 'reading', DATED)
      ])
    ]),
    related(b, 'More editions', 'grid', 3, false, 'square')
  ]
);

export const BOOK_LAYOUT = collectionLayout(
  {
    id: 'book',
    name: 'Book',
    description: 'A book on its own page: the cover standing on a field of cover ink beside the title, deck and facts, then its text and the buy link. A table that opens the text is set across the page at the size of a headline, a picture field named Scene runs from edge to edge above it or lies on a table that has a place left blank, and quotations that follow one another are set as a printed page of the book. The buy link shows only while the book has one.',
    tags: ['book', 'author', 'novel', 'publication'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('book', 'article', { name: 'Book' }, [
      b.el('book-band', 'header', { name: 'Book', styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter'), ...onInk('cover-2') }, phone: { paddingBlockStart: tok('space.lg') } } }, [
        b.el('book-grid', 'div', { name: 'Cover and title', styles: { base: wide({ layout: 'row', wrap: true, columnGap: tok('space.2xl'), rowGap: tok('space.lg'), align: 'end' }) } }, [
          // The cover stands on the band's foot and a little over it, as a book does on a table's edge.
          b.image('cover', { $entry: 'featuredImage' }, { name: 'Cover', when: { $entry: 'featuredImage' }, styles: { base: { width: '26rem', aspectRatio: '2 / 3', shadow: tok('shadow.lg'), position: 'relative', customCss: 'max-width: 100%; flex: 0 1 26rem; min-width: 0; margin-block-end: -1.5rem' }, tablet: { width: '18rem', customCss: 'max-width: 100%; flex: 0 1 18rem; min-width: 0; margin-block-end: -1.5rem' }, phone: { width: '12rem', customCss: 'max-width: 100%; flex: 0 0 auto; margin-block-end: 0' } } }),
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
      b.image('book-scene', { $entry: 'field.scene' }, { name: 'Picture across the page', when: { $entry: 'field.scene' }, styles: { base: { width: '100%', height: 'auto' } } }),
      // The text is a division inside a section, which is how the base stylesheet knows a book's page: there an opening
      // table carries the band on, and quotations in a row are one printed page (base.css.ts, "A book's page").
      b.el('book-reading', 'section', { name: 'About the book', collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('book-column', 'div', { name: 'Reading column', collapseEmpty: true, styles: { base: measure() } }, [b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })])
      ]),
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
    description: 'A reading, talk or appearance on its own page: the room across the page, the date very large on a slip laid over its foot with the title, place and status, then the details, with the link shown only while there is one.',
    tags: ['event', 'appearance', 'reading', 'talk'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('event', 'article', { name: 'Appearance' }, [
      // The room first, the whole width of the page; then the announcement, a slip of the cover's ink laid over its foot
      // with the date set largest, since the date is what a reader came for. With no picture the slip is the opening.
      b.el('header', 'header', { name: 'Header', styles: { base: { marginBlockEnd: tok('space.2xl'), ...onInk('cover') } } }, [
        b.image('room', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: {
          base: { width: 'fill', aspectRatio: '2 / 1', customCss: 'display: block; max-height: min(44rem, 76svh); object-fit: cover; object-position: 50% 62%; margin-block-end: calc(-1 * clamp(4rem, 9vw, 8rem))' },
          phone: { aspectRatio: '4 / 3', customCss: 'display: block; object-fit: cover; margin-block-end: calc(-1 * var(--so-space-lg))' }
        } }),
        b.el('header-band', 'div', { name: 'Band', styles: { base: { paddingInline: tok('container.gutter') } } }, [
          b.el('header-column', 'div', { name: 'Header column', styles: { base: wide() } }, [
            b.el('slip', 'div', { name: 'Announcement', styles: {
              base: { layout: 'stack', gap: tok('space.md'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.2xl'), background: tok('color.cover'), position: 'relative', customCss: 'align-self: flex-start; width: fit-content; max-width: calc(100% + 2 * var(--so-container-gutter)); margin-inline-start: calc(-1 * var(--so-container-gutter)); padding-inline: var(--so-container-gutter) var(--so-space-2xl)' },
              phone: { paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.xl'), position: 'relative', customCss: 'align-self: stretch; margin-inline: calc(-1 * var(--so-container-gutter)); padding-inline: var(--so-container-gutter)' }
            } }, [
              b.text('date', 'p', { $entry: 'field.date' }, { name: 'Date', when: { $entry: 'field.date' }, datetime: { $entry: 'field.date' }, styles: { textStyle: tok('text.display'), customCss: 'font-size: min(calc(var(--so-text-display-size) * 1.7), 10.5vw); line-height: 0.95; text-wrap: balance' } }),
              b.el('header-foot', 'div', { name: 'Title and place', styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
                b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h2'), customCss: 'max-width: 22em; text-wrap: balance' } }),
                b.el('place', 'div', { name: 'Place', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), rowGap: 0, textStyle: tok('text.lead') } } }, [
                  b.text('venue', 'p', { $entry: 'field.venue' }, { name: 'Venue', when: { $entry: 'field.venue' } }),
                  b.text('city', 'p', { $entry: 'field.city' }, { name: 'City', when: { $entry: 'field.city' } }),
                  b.text('status', 'p', { $entry: 'field.status' }, { name: 'Status', when: { $entry: 'field.status' } })
                ])
              ])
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

/** A person's page: the portrait at the page's edge, the name and summary beside it, then a note in one column. */
const person = (b: ContentBuilder, name: string, after: string[] = [], said = false): string[] => [
  b.el('person', 'article', { name }, [
    b.el('person-band', 'header', { name: 'Header', styles: { base: { layout: 'row', wrap: true, align: 'stretch', gap: 0, marginBlockEnd: tok('space.2xl'), background: tok('color.surface-alt') } } }, [
      b.image('portrait', { $entry: 'featuredImage' }, { name: 'Portrait', when: { $entry: 'featuredImage' }, styles: { base: { aspectRatio: '1 / 1', customCss: 'flex: 1 1 min(100%, 24rem); min-width: 0; max-width: 36rem; height: auto; object-fit: cover' }, phone: { customCss: 'flex: 1 1 100%; min-width: 0; max-width: 100%; height: auto; object-fit: cover' } } }),
      startEdge(b),
      b.el('person-text', 'div', { name: 'Name and role', styles: { base: { layout: 'stack', gap: tok('space.sm'), justify: 'end', paddingBlock: tok('space.2xl'), customCss: 'flex: 1 1 24rem; min-width: 0; padding-inline: var(--so-space-xl) var(--so-container-gutter)' }, phone: { paddingBlock: tok('space.lg'), customCss: 'flex: 1 1 100%; min-width: 0; padding-inline: var(--so-container-gutter)' } } }, [
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Name', styles: { textStyle: tok('text.display'), customCss: 'font-size: min(calc(var(--so-text-display-size) * 1.4), 13vw); line-height: 0.98' } }),
        // Read on from the name: "Ada Renner keeps one paper notebook".
        b.text('role', 'p', { $entry: 'field.role' }, { name: 'Role', when: { $entry: 'field.role' }, styles: { textStyle: tok('text.h2'), color: tok('color.brand'), customCss: 'font-size: min(calc(var(--so-text-display-size) * 0.8), 8vw); line-height: 1.05; text-wrap: balance' } }),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), customCss: 'max-width: 32em; text-wrap: pretty' } })
      ])
    ]),
    said ? saying(b) : reading(b, { endMark: false }),
    ...after,
    neighbours(b)
  ])
];

export const PERSON_LAYOUT = collectionLayout(
  {
    id: 'person',
    name: 'Contributor',
    description: 'A contributor, guest or host: a large portrait at the page\'s edge with the name, role and summary beside it, and a short biography in one reading column. Complete with no portrait.',
    tags: ['contributor', 'author', 'guest', 'profile', 'team'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => person(b, 'Contributor')
);

/** Someone who was on the show: their page is the way to their recordings, so the sleeves stand on it. */
export const GUEST_LAYOUT = collectionLayout(
  {
    id: 'guest',
    name: 'Guest',
    description: 'Someone who was on the show: a large portrait at the page\'s edge with the name and summary beside it, what they said in one reading column, then every episode tagged with their name, its artwork large.',
    tags: ['guest', 'podcast', 'interview', 'profile'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => person(b, 'Guest', [
    b.place('blog.posts', { heading: 'On the show', eyebrow: '', collection: 'episodes', tag: { $entry: 'title' }, columns: '2', count: 4, hideWhenEmpty: true, showAuthor: false, showExcerpt: true }, { id: 'recordings', variant: { layout: 'grid', thumbnail: 'square' } })
  ])
);

/** Someone who writes for a publication: one sentence of theirs across the page, then what they have written. */
export const CONTRIBUTOR_LAYOUT = collectionLayout(
  {
    id: 'contributor',
    name: 'Contributor and their stories',
    description: 'Someone who writes for a publication: a large portrait at the page\'s edge with the name, role and summary beside it, a sentence of theirs set across the page, then the articles tagged with their name, the newest leading.',
    tags: ['contributor', 'author', 'writer', 'magazine', 'profile'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => person(b, 'Contributor', [
    b.place('blog.posts', { heading: 'Stories', eyebrow: '', collection: 'articles', tag: { $entry: 'title' }, railLabel: 'Earlier', count: 4, hideWhenEmpty: true, showAuthor: false, showExcerpt: true }, { id: 'stories', variant: { layout: 'feature' } })
  ], true)
);

/** A short piece by a writer of books, set as a page of prose: no deck, no byline, nothing beside the words. */
export const ESSAY_LAYOUT = collectionLayout(
  {
    id: 'essay',
    name: 'Essay',
    description: 'A page of prose: the title alone and centred, the picture from edge to edge under it when there is one (a picture field named Standing stands beside the words instead, the height of the page), then the text large with its paragraphs indented, ending on an end mark. The date and the topic close it, and the previous and next pieces follow.',
    tags: ['essay', 'journal', 'author', 'diary', 'prose'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('article', 'article', { name: 'Essay' }, [
      b.el('spread', 'div', { name: 'Picture and words', styles: { base: { layout: 'row', align: 'stretch', gap: 0 }, tablet: { layout: 'stack' }, phone: { layout: 'stack' } } }, [
        b.image('standing', { $entry: 'field.standing' }, { name: 'Tall picture', when: { $entry: 'field.standing' }, styles: {
          base: { width: '42%', height: 'auto', customCss: 'flex: 0 0 42%; min-width: 0; min-height: 42rem; max-height: 60rem; object-fit: cover; object-position: 50% 92%' },
          tablet: { width: '100%', aspectRatio: '1 / 1', customCss: 'flex: none; min-width: 0; min-height: 0; max-height: 40rem; object-fit: cover; object-position: 50% 92%' },
          phone: { width: '100%', aspectRatio: '1 / 1', customCss: 'flex: none; min-width: 0; min-height: 0; max-height: none; object-fit: cover; object-position: 50% 92%' }
        } }),
        b.el('words', 'div', { name: 'Words', styles: { base: { layout: 'stack', justify: 'center', gap: 0, customCss: 'flex: 1 1 0; min-width: 0' }, tablet: { customCss: 'flex: none; min-width: 0' }, phone: { customCss: 'flex: none; min-width: 0' } } }, [
          b.el('header', 'header', { name: 'Title', styles: { base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') }, phone: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.xl') } } }, [
            b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.display'), textAlign: 'center', marginInline: 'auto', customCss: 'max-width: 14em; text-wrap: balance' } })
          ]),
          b.image('image', { $entry: 'featuredImage' }, {
            name: 'Picture',
            when: { $entry: 'featuredImage' },
            styles: {
              base: { width: 'fill', height: 'auto', marginBlockEnd: tok('space.2xl'), customCss: 'max-height: 42rem; object-fit: cover' },
              phone: { aspectRatio: '3 / 2', marginBlockEnd: tok('space.xl'), customCss: 'max-height: none; object-fit: cover; object-position: 85% 50%' }
            }
          }),
          prose(b),
          neighbours(b, 'reading', DATED)
        ])
      ])
    ])
  ]
);
