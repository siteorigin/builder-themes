/**
 * Broadsheet's layouts for a collection: the page each entry is read on, and the index that lists them.
 *
 * - Article, the entry layout a new blog starts with: the story's front (its department as the kicker, the headline at
 *   display size, the excerpt as an italic standfirst and the date as the dateline), then the text on the reading
 *   measure with the writer's name in the start rail and a drop cap on the first paragraph. A quote block in the text
 *   is an extract that stays in the article's column (content.text, REVIEW.md D15). The featured picture, when there
 *   is one, is a captioned plate between them; the tags and the previous and next entries close the page. The front
 *   keeps its department as its label: an article head is a lead, not a statement (D12).
 * - Essay: the Article with a pull quote lifted from the piece and set in italic before the text, in the article's
 *   column, read from the collection's own `pullQuote` field (a kit's essays have one), and left out for an entry
 *   without one.
 * - Index, the archive layout: the entries as a newspaper index, a dateline column at the start and the headline,
 *   standfirst and meta line (the department and the byline) on the reading measure beside it, rows parted by space
 *   and no boxes. The department rides in the meta line, never as a kicker over each headline (D11).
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

/** The story's front: kicker, headline, standfirst and dateline, all on one start edge (hero.centered, start-aligned). */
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
    { variant: { layout: 'start' }, overrides: { root: { base: { paddingBlockEnd: tok('space.xl') } } } }
  );

/** The featured picture, square-cornered at 3:2 on the content width; nothing for an entry without one. */
const plate = (b: ContentBuilder) =>
  b.el('plate', 'div', { name: 'Featured picture', when: { $entry: 'featuredImage' }, styles: { base: { ...PAGE, paddingBlockEnd: tok('space.xl') } } }, [
    b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', styles: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } })
  ]);

/** The text on the reading measure, the writer's name in the start rail, a drop cap on the first paragraph. */
const text = (b: ContentBuilder) =>
  b.place('content.text', { eyebrow: { $entry: 'author' }, heading: '', body: { $entry: 'body' } }, { overrides: { root: { base: { paddingBlockStart: tok('space.xl') } } } });

/** The tags, then the previous and next entries, on the content width under a hairline. */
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
    b.el('more-column', 'div', { name: 'Column', collapseEmpty: true, styles: { base: { ...COLUMN, gap: tok('space.lg') } } }, [tags, links])
  ]);
};

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'Article',
    description: 'The story’s front (department, headline, italic standfirst and dateline), then the text on the reading measure with the byline in the margin and a drop cap, and links to the previous and next entries.',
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
    // A line from the piece and its source, from the collection's own fields; nothing for an entry that leaves it empty.
    const quote = b.place('content.pullquote', { quote: { $entry: 'field.pullQuote' }, source: { $entry: 'author' } }, {
      // Part of the same story: closer to the front above it and the text below than a section of its own would be.
      overrides: { root: { base: { paddingBlock: tok('space.xl') } } }
    });
    const lifted = b.el('pull-quote', 'div', { name: 'Pull quote', when: { $entry: 'field.pullQuote' } }, [quote]);
    return [b.el('article', 'article', { name: 'Essay' }, [front(b), plate(b), lifted, text(b), close(b)])];
  }
);

export const INDEX_LAYOUT = collectionLayout(
  {
    id: 'index',
    name: 'Index',
    description: 'The entries as a newspaper index: a dateline column, then each entry’s headline, standfirst, department and byline on the reading measure, rows parted by space.',
    tags: ['blog', 'archive', 'index', 'contents', 'list'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const label = { textStyle: tok('text.eyebrow') };
    /** The headline's link fills a 44px tap target (WCAG 2.5.5) however short the title is. */
    const headlineTarget = 'display: inline-flex; align-items: center; min-height: 44px';
    const date = b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: { ...label, color: tok('color.muted') } });
    // The meta line under the standfirst, as blog.posts sets it: the department in red, then the byline.
    const meta = b.el('meta', 'div', { name: 'Meta line', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, gap: tok('space.sm'), ...label } } }, [
      b.rich('categories', { $item: 'categories.links' }, { name: 'Department', when: { $item: 'categories' }, styles: { ...label, color: tok('color.brand') } }),
      b.text('author', 'p', { $item: 'author' }, { name: 'Byline', when: { $item: 'author' }, styles: { ...label } })
    ]);
    const words = b.el('words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xs'), maxWidth: '40rem', minWidth: '0' } } }, [
      b.el('headline', 'div', { name: 'Headline', styles: { base: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } } }, [
        b.link('title', { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title', styles: { customCss: headlineTarget } })
      ]),
      b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Standfirst', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body'), fontStyle: 'italic' } }),
      meta
    ]);
    // A dateline column at the start from tablet up; on a phone the date sits over the headline.
    const row = b.el('entry', 'article', { name: 'Entry', styles: { base: { layout: 'grid', gridTemplate: '10rem minmax(0, 1fr)', columnGap: tok('space.xl'), rowGap: tok('space.xs'), align: 'start' }, phone: { layout: 'stack', gap: tok('space.xs') } } }, [
      date,
      words
    ]);
    // The loop draws no element of its own: the column around it sets the rows one under another, parted by space.
    (b.nodes as Record<string, GraphNode>).loop = { id: 'loop', kind: 'repeat', name: 'Entries on this page', list: { $archive: true }, children: [row] } as GraphNode;
    const column = b.el('index-column', 'div', { name: 'Column', styles: { base: { ...COLUMN, gap: tok('space.2xl') } } }, ['loop']);
    return [b.el('index', 'section', { name: 'Index', styles: { base: { ...PAGE, paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.section') } } }, [column])];
  }
);
