/**
 * Broadsheet's layouts for a collection: the page each entry is read on, and the index that lists them.
 *
 * - Article, the entry layout a new blog starts with: the story's front (its department as the kicker, the headline at
 *   display size, the excerpt as an italic standfirst and the date as the dateline), then the text on the reading
 *   measure with the writer's name over it and a drop cap on the first paragraph. A quote block in the text
 *   is an extract that stays in the article's column (content.text, REVIEW.md D15). The featured picture, when there
 *   is one, is a captioned plate between them; the tags and the previous and next entries close the page. The front
 *   keeps its department as its label: an article head is a lead, not a statement (D12).
 * - Essay: the Article with a pull quote lifted from the piece and set in italic before the text, in the article's
 *   column, read from the collection's own `pullQuote` field (a kit's essays have one), and left out for an entry
 *   without one.
 * - Index, the archive layout: the entries as a newspaper index, a dateline column at the start and the headline,
 *   department, headline, standfirst and byline on the reading measure beside it, rows parted by space and no boxes.
 *   The department is a muted label over each headline, as blog.posts' indexes set it (D58).
 *
 * Every node reads the entry it is shown for through `{ $entry: field }` (an index's rows through `{ $item: field }`),
 * so a new collection starts with a finished page that the author then edits like any page.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { GraphNode } from '@shared/types';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short its text is. */
const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';
/** The page's own column: the theme's content width, inside the gutters. */
const PAGE = { paddingInline: tok('container.gutter') };
const COLUMN = { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' };

/** The one column an entry is read in: its front, its text and its links share both edges. */
const READING = tok('container.reading');

/** The story's front: kicker, headline, standfirst and dateline on the text's own start edge (hero.centered, start-aligned). */
const front = (b: ContentBuilder) =>
  b.place(
    'hero.centered',
    {
      eyebrow: { $entry: 'categories' },
      heading: { $entry: 'title' },
      headingLevel: 'h1',
      lead: { $entry: 'excerpt' },
      note: { $entry: 'publishedAt' }
    },
    // The text follows as the same story: the front keeps its space above and gives the text less below it.
    { variant: { layout: 'start' }, overrides: { root: { base: { paddingBlockEnd: tok('space.xl') } }, container: { base: { maxWidth: READING } } } }
  );

/** The featured picture, square-cornered at 3:2 on the content width; nothing for an entry without one. */
const plate = (b: ContentBuilder) =>
  b.el('plate', 'div', { name: 'Featured picture', when: { $entry: 'featuredImage' }, styles: { base: { ...PAGE, paddingBlockEnd: tok('space.xl') } } }, [
    b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', styles: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } })
  ]);

/** The text on the reading measure, the writer's name over it (D37), a drop cap on the first paragraph: the byline follows
 *  the dateline by the front's own closing space, so the two read as one head. */
const text = (b: ContentBuilder) =>
  b.place('content.text', { eyebrow: { $entry: 'author' }, heading: '', body: { $entry: 'body' } }, { overrides: { root: { base: { paddingBlockStart: '0' } } } });

/** The tags, then the previous and next entries, in the text's column under a hairline. */
const close = (b: ContentBuilder) => {
  // The entry's tags, each linking to its archive while there is one; nothing for an entry without tags.
  const tags = b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } });
  const links = b.el(
    'more-row',
    'div',
    { name: 'Links', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') } } },
    [
      // Their labels already say which way each goes ("Previous: …", "Next: …"); each is a full fingertip tall.
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
    ]
  );
  return b.el('more', 'nav', { name: 'Tags, previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { ...PAGE, paddingBlockEnd: tok('space.section') } } }, [
    b.el('more-column', 'div', { name: 'Column', collapseEmpty: true, styles: { base: { ...COLUMN, maxWidth: READING, gap: tok('space.lg') } } }, [tags, links])
  ]);
};

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'Article',
    description: 'The story’s front (department, headline, italic standfirst and dateline), then the text on the reading measure with the byline over it and a drop cap, and links to the previous and next entries.',
    tags: ['blog', 'post', 'article', 'news', 'journal', 'newsletter', 'report'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [b.el('article', 'article', { name: 'Article' }, [front(b), plate(b), text(b), close(b)])]
);

export const ESSAY_LAYOUT = collectionLayout(
  {
    id: 'essay',
    name: 'Essay',
    description: 'The Article with a pull quote in italic before the text, from the collection’s Pull quote field: for long essays.',
    tags: ['essay', 'long read', 'feature', 'magazine', 'pull quote'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    // A line from the piece, from the collection's own field; nothing for an entry that leaves it empty. It carries no
    // source: the writer's name stands over the text just under it.
    const quote = b.place('content.pullquote', { quote: { $entry: 'field.pullQuote' }, source: '' }, {
      // Part of the same story: closer to the front above it and the text below than a section of its own would be.
      overrides: { root: { base: { paddingBlock: tok('space.xl') } } }
    });
    const lifted = b.el('pull-quote', 'div', { name: 'Pull quote', when: { $entry: 'field.pullQuote' } }, [quote]);
    return [b.el('article', 'article', { name: 'Essay' }, [front(b), plate(b), lifted, text(b), close(b)])];
  }
);

export const PRINT_LETTER_LAYOUT = collectionLayout(
  {
    id: 'print-letter',
    name: 'Letter with a print',
    description: 'The entry’s date, title and standfirst on the dark ground beside its picture, then the text on the reading measure with the byline over it. With no picture the title runs across the page.',
    tags: ['newsletter', 'letter', 'post', 'picture', 'journal'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const head = b.place(
      'hero.split',
      { eyebrow: { $entry: 'publishedAt' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, image: { $entry: 'featuredImage' }, printed: true },
      { variant: { tone: 'inverse' }, overrides: { media: { base: { aspectRatio: '1/1' } } } }
    );
    // On its own ground the head is a band, so the text under it keeps a section's room (D3).
    const body = b.place('content.text', { eyebrow: { $entry: 'author' }, heading: '', body: { $entry: 'body' } }, { overrides: { root: { base: { paddingBlockStart: tok('space.section') } } } });
    return [b.el('article', 'article', { name: 'Letter' }, [head, body, close(b)])];
  }
);

const indexLayout = (card: { id: string; name: string; description: string; tags: string[] }, pictured: boolean) => collectionLayout(
  {
    ...card,
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const label = { textStyle: tok('text.eyebrow') };
    /** The headline's link is a fingertip tall (WCAG 2.5.5's 44px) however short the title is: its box grows into the
     *  space around it and gives that space back, as blog.posts' headlines do, so a one-line headline keeps its rhythm.
     *  Its focus ring is drawn on that box, so it clears the department over it. */
    const headlineTarget = 'display: inline-block; padding-block: max(0px, calc((44px - 1lh) / 2)); margin-block: min(0px, calc((1lh - 44px) / 2)); outline-offset: 0';
    const date = b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: { ...label, color: tok('color.muted') } });
    // Each row reads as blog.posts' index does (REVIEW.md D58): the department over the headline in the muted ink, a
    // label every row repeats (D32) and plain words as there, the standfirst in the reading face, and the writer's name under it in plain small
    // type in the headline's ink. Nothing in the row is red.
    const department = b.text('categories', 'p', { $item: 'categories' }, { name: 'Department', when: { $item: 'categories' }, styles: { ...label, color: tok('color.muted') } });
    // The entry's own picture under its date, square, as wide as the date column; nothing for an entry without one.
    const print = pictured
      ? b.image('print', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { width: 'fill', maxWidth: '12rem', aspectRatio: '1/1', objectFit: 'cover' } })
      : undefined;
    const byline = pictured ? '' : b.text('author', 'p', { $item: 'author' }, { name: 'Byline', when: { $item: 'author' }, styles: { textStyle: tok('text.small') } });
    const words = b.el('words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xs'), maxWidth: '40rem', minWidth: '0' } } }, [
      department,
      b.el('headline', 'div', { name: 'Headline', styles: { base: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } } }, [
        b.link('title', { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title', styles: { customCss: headlineTarget } })
      ]),
      b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Standfirst', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body') } }),
      ...(pictured ? [] : [byline])
    ]);
    // A dateline column at the start from tablet up, as wide as blog.posts gives its dates, so the longest month's date
    // keeps one line; on a phone the date sits over the headline.
    const row = b.el('entry', 'article', { name: 'Entry', styles: { base: { layout: 'grid', gridTemplate: '12rem minmax(0, 1fr)', columnGap: tok('space.xl'), rowGap: tok('space.xs'), align: 'start' }, phone: { layout: 'stack', gap: tok('space.xs') } } }, [
      pictured ? b.el('margin', 'div', { name: 'Picture and date', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [date, print!]) : date,
      words
    ]);
    // The dateline column and the measure together stand in the middle of the page, as a Home's index does; the
    // archive's heading over them takes the same start edge (base.css, .so-archive__header).
    // The loop draws no element of its own: the column around it sets the rows one under another, parted by space.
    (b.nodes as Record<string, GraphNode>).loop = { id: 'loop', kind: 'repeat', name: 'Entries on this page', list: { $archive: true }, children: [row] } as GraphNode;
    // An index with no entries yet says so under its title. Only a query's loop can carry such a message, so this one
    // looks for a single entry and draws nothing when it finds one.
    const blank = b.el('blank', 'span', { name: 'Nothing', unless: { $item: 'entryLink' } }, []);
    (b.nodes as Record<string, GraphNode>).none = {
      id: 'none',
      kind: 'repeat',
      name: 'When there are no entries',
      list: { $query: { collectionId: '$current', limit: 1 }, empty: 'Nothing has been published here yet. The first piece will appear on this page.' },
      children: [blank]
    } as GraphNode;
    const column = b.el('index-column', 'div', { name: 'Column', styles: { base: { ...COLUMN, maxWidth: 'calc(52rem + var(--so-space-xl))', gap: tok('space.2xl') } } }, ['loop', 'none']);
    // The archive's heading over it already ends with a section's gap, so the rows start straight under that.
    return [b.el('index', 'section', { name: 'Index', styles: { base: { ...PAGE, paddingBlockEnd: tok('space.section') } } }, [column])];
  }
);

export const INDEX_LAYOUT = indexLayout(
  {
    id: 'index',
    name: 'Index',
    description: 'The entries as a newspaper index: a dateline column, then each entry’s department, headline, standfirst and byline on the reading measure, rows parted by space.',
    tags: ['blog', 'archive', 'index', 'contents', 'list']
  },
  false
);

/** The Index with each entry's own picture under its date: a margin of prints beside the list. */
export const PRINTS_LAYOUT = indexLayout(
  {
    id: 'prints',
    name: 'Index with pictures',
    description: 'The newspaper index with each entry’s picture, square, under its date in the start column, for a publication by one writer: no byline. An entry without a picture keeps its date there.',
    tags: ['newsletter', 'archive', 'index', 'pictures', 'list']
  },
  true
);
