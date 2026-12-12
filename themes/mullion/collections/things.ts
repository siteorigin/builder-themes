/**
 * A journal kept as a drawer of things: each essay begins with one object, photographed on white so it lies on the page
 * itself. The index lays them out at unlike sizes, the newest across the whole page and the rest in unequal pairs (the
 * base stylesheet sets the places, so they hold whatever is filtered). An essay opens on its object, and closes after
 * its last paragraph on the picture of what it came to. An essay with ordinary photographs is laid out the same way.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, type ContentBuilder } from '@catalogue/content-dsl';

const PAGE = { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' };
const SMALL = { textStyle: tok('text.small'), color: tok('color.muted') };
const GRID = 'display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--so-grid-gutter)';
/** The text's widest line: under 70 characters of the body text. */
const MEASURE = '33rem';

/** One essay of the index: its object, then the title, the standfirst and who wrote it when, all one link. */
function thing(b: ContentBuilder): string {
  const picture = b.image('picture', { $item: 'featuredImage' }, {
    name: 'Object',
    when: { $item: 'featuredImage' },
    styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'contain', objectPosition: '0% 100%' }, phone: { aspectRatio: 'auto', customCss: 'height: auto' } }
  });
  const title = b.text('title', 'h2', { $item: 'title' }, {
    name: 'Title',
    styles: { base: { textStyle: tok('text.h2'), maxWidth: '18em' }, 'base:groupHover': { textDecorationLine: 'underline' } }
  });
  const standfirst = b.text('standfirst', 'p', { $item: 'excerpt' }, { name: 'Standfirst', when: { $item: 'excerpt' }, styles: { base: { maxWidth: '32em' } } });
  const line = b.el('line', 'div', { name: 'Author and date', collapseEmpty: true, styles: { base: { ...SMALL, layout: 'row', wrap: true, columnGap: tok('space.md'), paddingBlockStart: tok('space.2xs') } } }, [
    b.text('author', 'p', { $item: 'author' }, { name: 'Author', when: { $item: 'author' } }),
    b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' } }),
    b.text('category', 'p', { $item: 'categories' }, { name: 'Category', when: { $item: 'categories' } })
  ]);
  const words = b.el('words', 'div', { name: 'Title and standfirst', styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [title, standfirst, line]);
  const entry = b.el('entry', 'article', {
    name: 'Essay',
    link: { $item: 'entryLink' },
    ariaLabel: { $item: 'title' },
    interactionGroup: true,
    // The picture and the words take two rows shared with the essay beside it, so their titles start on one line.
    styles: { base: { gap: tok('space.md'), customCss: 'display: grid; grid-row: span 2; grid-template-rows: subgrid' }, phone: { customCss: 'display: grid; grid-template-rows: auto auto' } }
  }, [picture, words]);
  return b.el('place', 'li', { name: 'Place', styles: { base: { minWidth: '0px' } } }, [entry]);
}

export const THING_INDEX_LAYOUT = collectionLayout(
  {
    id: 'thing-index',
    name: 'Journal, one object each',
    description: 'Each essay under a picture of one object: the newest across the whole page, the rest in unequal pairs, with the title, standfirst, author and date under each.',
    tags: ['journal', 'blog', 'articles', 'essays', 'index', 'archive', 'objects', 'pictures'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const loop = b.repeat('entries', 'entries', [thing(b)], { name: 'Entries on this page' });
    (b.nodes[loop] as { list: unknown }).list = { $archive: true };
    const list = b.el('list', 'ul', { name: 'Essays', styles: { base: { ...PAGE, customCss: 'margin-block: 0px; padding: 0px; list-style-type: none' } } }, [loop]);
    return [
      b.el('section', 'section', {
        name: 'Entries',
        styles: {
          base: { paddingBlockStart: '0px', paddingBlockEnd: tok('space.3xl'), paddingInline: tok('container.gutter'), customCss: 'margin-block-start: calc(var(--so-space-lg) * -1)' },
          phone: { paddingBlockEnd: tok('space.2xl'), customCss: 'margin-block-start: 0px' }
        }
      }, [list])
    ];
  }
);

/** The object across the page, then the title as large as the page allows beside who wrote it and when. */
function opening(b: ContentBuilder): string {
  const object = b.image('object', { $entry: 'featuredImage' }, {
    name: 'Object',
    when: { $entry: 'featuredImage' },
    styles: {
      // Whole, however tall it is, on the title's own edge.
      base: { width: 'fill', objectFit: 'contain', objectPosition: '0% 50%', customCss: 'height: auto; max-height: 64vh' }
    }
  });
  const title = b.text('title', 'h1', { $entry: 'title' }, {
    name: 'Title',
    styles: { base: { textStyle: tok('text.display'), customCss: 'grid-column: 1 / span 8; text-wrap: balance' }, tablet: { customCss: 'grid-column: 1 / -1; text-wrap: balance' }, phone: { customCss: 'grid-column: 1 / -1; text-wrap: balance' } }
  });
  const fact = (id: string, name: string, value: string, date = false) =>
    b.text(id, 'p', { $entry: value }, { name, when: { $entry: value }, ...(date ? { datetime: { $entry: value } } : {}) });
  const by = b.el('by', 'div', {
    name: 'Author, date and reading time',
    collapseEmpty: true,
    styles: {
      base: { ...SMALL, layout: 'stack', gap: '0px', customCss: 'grid-column: 10 / -1; align-self: end; padding-block-end: 0.35em' },
      tablet: { layout: 'row', wrap: true, columnGap: tok('space.md'), customCss: 'grid-column: 1 / -1' },
      phone: { layout: 'row', wrap: true, columnGap: tok('space.md'), customCss: 'grid-column: 1 / -1' }
    }
  }, [fact('author', 'Author', 'author'), fact('date', 'Date', 'publishedAt', true), fact('minutes', 'Reading time', 'readingTime')]);
  return b.el('opening', 'header', { name: 'Object and title', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.md') }, phone: { paddingBlockStart: '0px' } } }, [
    b.el('opening-page', 'div', { name: 'Columns', styles: { base: { ...PAGE, rowGap: tok('space.lg'), customCss: GRID }, phone: { rowGap: tok('space.sm') } } }, [
      b.el('object-frame', 'div', { name: 'Picture', styles: { base: { customCss: 'grid-column: 1 / -1' } } }, [object]),
      title,
      by
    ])
  ]);
}

/** The essay, its standfirst a step larger at the start of the same column, hung on the seventh of twelve. */
function reading(b: ContentBuilder): string {
  const column = { customCss: 'grid-column: 1 / -1' };
  return b.el('reading', 'div', { name: 'Essay', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.2xl') }, phone: { paddingBlock: tok('space.lg') } } }, [
    b.el('reading-page', 'div', { name: 'Columns', styles: { base: { ...PAGE, rowGap: tok('space.lg'), customCss: GRID } } }, [
      b.text('standfirst', 'p', { $entry: 'excerpt' }, {
        name: 'Standfirst',
        when: { $entry: 'excerpt' },
        styles: { base: { textStyle: tok('text.h3'), maxWidth: '18em', customCss: 'grid-column: 1 / span 5; text-wrap: balance' }, tablet: column, phone: column }
      }),
      b.el('text', 'div', { name: 'Reading column', styles: { base: { width: 'fill', maxWidth: MEASURE, customCss: 'grid-column: 7 / -1' }, tablet: column, phone: column } }, [
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
      ])
    ])
  ]);
}

/** What the essay came to, after its last paragraph. */
function closing(b: ContentBuilder): string {
  return b.el('closing', 'div', { name: 'Closing picture', when: { $entry: 'field.closing' }, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.2xl') } } }, [
    b.el('closing-figure', 'figure', { name: 'Picture and caption', styles: { base: { ...PAGE, layout: 'stack', gap: tok('space.sm') } } }, [
      b.image('closing-picture', { $entry: 'field.closing' }, { name: 'Closing picture', styles: { base: { width: 'fill', customCss: 'height: auto; max-height: 92vh; object-fit: contain; object-position: 0% 50%' } } }),
      b.text('closing-caption', 'figcaption', { $entry: 'field.closingCaption' }, { name: 'Caption', when: { $entry: 'field.closingCaption' }, styles: { base: SMALL } })
    ])
  ]);
}

/** The essays on either side, the next one named large. */
function onward(b: ContentBuilder): string {
  const way = (id: 'next' | 'prev', label: string, style: 'text.h2' | 'text.body', column: string) =>
    b.el(id, 'div', { name: label, when: { $entry: `${id}Entry` }, styles: { base: { customCss: `grid-column: ${column}` }, phone: { customCss: 'grid-column: 1 / -1' } } }, [
      b.text(`${id}-label`, 'p', label, { name: 'Label', styles: { base: SMALL } }),
      b.link(`${id}-link`, { $entry: `${id}Entry` }, { $entry: `${id}Entry.title` }, 'plain', { name: 'Title', styles: { base: { textStyle: tok(style), customCss: 'display: inline-flex; align-items: center; min-height: 44px' } } })
    ]);
  return b.el('onward', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, when: { $entry: 'entryNavLabel' }, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.2xl') } } }, [
    b.el('onward-page', 'div', { name: 'Columns', styles: { base: { ...PAGE, rowGap: tok('space.md'), paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.strong'), customCss: GRID } } }, [
      way('next', 'Next essay', 'text.h2', '1 / span 6'),
      way('prev', 'Previous essay', 'text.body', '7 / -1')
    ])
  ]);
}

export const THING_ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'thing-article',
    name: 'Article that opens on an object',
    description: 'One object across the page, the title as large as the page allows, the standfirst beside the text at a reading measure, and after the last paragraph a picture of what the essay came to.',
    tags: ['journal', 'article', 'post', 'essay', 'object', 'insight'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [b.el('article', 'article', { name: 'Article' }, [opening(b), reading(b), closing(b), onward(b)])]
);
