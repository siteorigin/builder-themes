/**
 * Broadsheet's layouts for a collection: the page each entry is read on, and the index that lists them.
 *
 * - Article, the entry layout a new blog starts with: the story's front (its department as the kicker, the headline at
 *   display size, the excerpt as an italic standfirst and the date as the dateline), then the text on the reading
 *   measure with the writer's name over it and a drop cap on the first paragraph. A quote block in the text
 *   is an extract that stays in the article's column (content.text, REVIEW.md D15). The featured picture, when there
 *   is one, is a captioned plate between them; the tags and the previous and next entries close the page. The front
 *   keeps its department as its label: an article head is a lead, not a statement (D12).
 * - Essay: a title page on the axis (headline, writer in large italic, standfirst), the text under a red first letter
 *   with the collection's `pullQuote` in the margin beside it, and a printed piece's ending: a mark, the `note` about it,
 *   the `cover` of its issue, and the next piece as a headline.
 * - Letter with a print: the entry as a letter on its own sheet on the dark ground, its picture pasted in the corner,
 *   with the writer's `notebook` line, the `weekend`'s job, a signature and a `postscript`.
 * - Report: the `figure` to remember as large as the page allows, then the findings beside a margin that says who wrote
 *   and checked it and where its figures come from.
 * - Index, the archive layout: the entries as a newspaper index, a dateline column at the start and the headline,
 *   department, headline, standfirst and byline on the reading measure beside it, rows parted by space and no boxes.
 *   The department is a muted label over each headline, as blog.posts' indexes set it (D58).
 * - Contents page: the entries as a magazine's contents, by the page each starts on (`startPage`), in the brand colour.
 *
 * Every node reads the entry it is shown for through `{ $entry: field }` (an index's rows through `{ $item: field }`),
 * so a new collection starts with a finished page that the author then edits like any page.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { GraphNode, StyleProps } from '@shared/types';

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

/** The previous and next entries as two links in a row under a hairline. */
const neighbours = (b: ContentBuilder) =>
  b.el(
    'more-row',
    'div',
    { name: 'Links', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') } } },
    [
      // Their labels already say which way each goes ("Previous: …", "Next: …"); each is a full fingertip tall.
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
    ]
  );

/** The tags, then the previous and next entries, in the text's column under a hairline. */
const close = (b: ContentBuilder) => {
  // The entry's tags, each linking to its archive while there is one; nothing for an entry without tags.
  const tags = b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } });
  return b.el('more', 'nav', { name: 'Tags, previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { ...PAGE, paddingBlockEnd: tok('space.section') } } }, [
    b.el('more-column', 'div', { name: 'Column', collapseEmpty: true, styles: { base: { ...COLUMN, maxWidth: READING, gap: tok('space.lg') } } }, [tags, neighbours(b)])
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

/** A line of small print in the label face. */
const SMALL = { textStyle: tok('text.small'), color: tok('color.muted') };
/** The next and previous entries where one of them is the page's last word: the next in the page's own voice
 *  (`next`, its type), the previous as a link. */
const onward = (b: ContentBuilder, next: Record<string, unknown>, styles: Record<string, unknown> = {}, linkColor?: ReturnType<typeof tok>) =>
  b.el('more', 'nav', { name: 'Next and previous', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.sm'), ...styles } } }, [
    b.el('next-line', 'div', { name: 'Next', when: { $entry: 'nextEntry' }, styles: { base: next as StyleProps } }, [
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'plain', { name: 'Next entry', styles: { customCss: 'display: inline-block; min-height: 44px' } })
    ]),
    b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { ...(linkColor ? { color: linkColor } : {}), customCss: TAP_TARGET } })
  ]);

export const ESSAY_LAYOUT = collectionLayout(
  {
    id: 'essay',
    name: 'Essay',
    description: 'A title page: the headline, its writer in large italic and the standfirst on the page’s axis, then its picture across the page and the text under a red first letter with the collection’s Pull quote in the margin on a wide screen. It ends as a printed piece does, with a mark, a note about the essay, the issue’s cover and the next piece.',
    tags: ['essay', 'long read', 'feature', 'magazine', 'pull quote'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const opening = b.el('opening', 'header', { name: 'Title page', styles: { base: { ...PAGE, paddingBlockStart: tok('space.section'), paddingBlockEnd: tok('space.2xl'), textAlign: 'center' }, phone: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.xl') } } }, [
      b.el('opening-column', 'div', { name: 'Column', styles: { base: { ...COLUMN, align: 'center', gap: tok('space.lg') }, phone: { gap: tok('space.md') } } }, [
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.display'), maxWidth: '62rem', customCss: 'text-wrap: balance' } } }),
        b.text('author', 'p', { $entry: 'author' }, { name: 'Writer', when: { $entry: 'author' }, styles: { base: { textStyle: tok('text.story'), customCss: 'font-style: italic; font-weight: 400' } } }),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Standfirst', when: { $entry: 'excerpt' }, styles: { base: { textStyle: tok('text.lead'), maxWidth: '36rem', paddingBlockStart: tok('space.lg'), customCss: 'text-wrap: pretty' }, phone: { paddingBlockStart: tok('space.xs') } } })
      ])
    ]);
    // The line lifted from the piece stands in the margin beside the text that says it. A narrower page has
    // no margin, and the line is in the text, so it is not said twice there. An entry without one leaves the margin clear.
    const quote = b.el('pull-quote', 'aside', { name: 'Pull quote', when: { $entry: 'field.pullQuote' }, styles: { base: { maxWidth: '15rem', paddingBlockStart: '19rem', customCss: 'grid-column: 1; grid-row: 1; justify-self: end' }, tablet: { hidden: true }, phone: { hidden: true } } }, [
      b.text('quote', 'p', { $entry: 'field.pullQuote' }, { name: 'Quote', styles: { base: { textStyle: tok('text.story'), color: tok('color.brand'), customCss: 'font-style: italic; font-weight: 400; text-wrap: pretty' } } })
    ]);
    // The end of a printed piece: a square in the second ink, the note about it, the issue it ran in, all on the text's own edge.
    const end = b.el('end', 'footer', { name: 'End of the essay', styles: { base: { layout: 'stack', gap: tok('space.2xl'), paddingBlockStart: tok('space.lg') } } }, [
      b.el('end-mark', 'span', { name: 'End mark', styles: { base: { background: tok('color.brand'), width: '0.8rem', height: '0.8rem' } } }, []),
      b.el('colophon', 'div', { name: 'Issue and note', styles: { base: { layout: 'row', gap: tok('space.lg'), align: 'end' } } }, [
        b.image('cover', { $entry: 'field.cover' }, { name: 'Issue cover', when: { $entry: 'field.cover' }, styles: { base: { aspectRatio: '4/5', objectFit: 'cover', width: '8.5rem', customCss: 'flex: none' }, phone: { width: '6.5rem' } } }),
        b.el('colophon-words', 'div', { name: 'Note', styles: { base: { layout: 'stack', gap: tok('space.xs'), minWidth: '0' } } }, [
          b.text('note', 'p', { $entry: 'field.note' }, { name: 'About the essay', when: { $entry: 'field.note' }, styles: { base: { textStyle: tok('text.body'), customCss: 'font-style: italic; text-wrap: pretty' } } }),
          b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: SMALL }),
          b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small') } })
        ])
      ]),
      onward(b, { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' }, { paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') })
    ]);
    const words = b.el('words', 'div', { name: 'Text', styles: { base: { minWidth: '0', customCss: 'grid-column: 2; grid-row: 1' }, tablet: { customCss: 'grid-column: auto; grid-row: auto' }, phone: { customCss: 'grid-column: auto; grid-row: auto' } } }, [
      b.place('content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { variant: { initial: 'large' }, overrides: { root: { base: { paddingBlock: '0', paddingInline: '0' } } } }),
      end
    ]);
    // The essay's plate runs the width of the page between its title and its first line, whole: its edges are the paper's.
    const drawn = b.el('plate', 'div', { name: 'Featured picture', when: { $entry: 'featuredImage' }, styles: { base: { paddingBlockEnd: tok('space.3xl') }, phone: { paddingBlockEnd: tok('space.xl') } } }, [
      b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', styles: { width: 'fill', maxWidth: '120rem', height: 'auto', maxHeight: '85vh', objectFit: 'cover', marginInline: 'auto' } })
    ]);
    const spread = b.el('spread', 'div', { name: 'Essay', styles: { base: { ...PAGE, paddingBlockEnd: tok('space.section') } } }, [
      b.el('spread-columns', 'div', { name: 'Columns', styles: { base: { layout: 'grid', customCss: 'grid-template-columns: minmax(13rem, 1fr) minmax(0, var(--so-container-reading)) minmax(0, 1fr)', columnGap: tok('space.2xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, tablet: { layout: 'stack', gap: tok('space.2xl'), maxWidth: READING }, phone: { layout: 'stack', gap: tok('space.xl'), maxWidth: READING } } }, [quote, words])
    ]);
    return [b.el('article', 'article', { name: 'Essay' }, [opening, drawn, spread])];
  }
);

export const PRINT_LETTER_LAYOUT = collectionLayout(
  {
    id: 'print-letter',
    name: 'Letter with a print',
    description: 'The entry as a letter on its own sheet of paper, lying on the dark ground: the date and the title with its picture pasted in the corner, then a greeting, the text, a job to do, the writer’s signature and a postscript. Reads the collection’s Greeting, Notebook, This weekend, Postscript and Picture caption fields, and leaves out those an entry has none of.',
    tags: ['newsletter', 'letter', 'post', 'picture', 'journal'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const italic = 'font-style: italic; font-weight: 400';
    // The date and the subject beside the print, which is pasted a little askew past the writing's edge; on a phone the
    // subject takes the whole width under both.
    const head = b.el('letterhead', 'header', { name: 'Letterhead', styles: { base: { layout: 'grid', columnGap: tok('space.xl'), rowGap: tok('space.lg'), align: 'start', customCss: 'grid-template-columns: minmax(0, 1fr) auto; grid-template-rows: auto 1fr' }, phone: { columnGap: tok('space.md'), customCss: 'grid-template-rows: auto auto' } } }, [
      b.el('letterhead-date', 'div', { name: 'Date and notebook', styles: { base: { layout: 'stack', gap: tok('space.2xs'), minWidth: '0' } } }, [
        b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { textStyle: tok('text.small'), customCss: 'font-weight: 600' } }),
        b.text('notebook', 'p', { $entry: 'field.notebook' }, { name: 'Notebook', when: { $entry: 'field.notebook' }, styles: { base: { ...SMALL, maxWidth: '19rem' } } })
      ]),
      b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h2'), minWidth: '0', customCss: 'grid-column: 1; grid-row: 2; text-wrap: balance' }, phone: { customCss: 'grid-column: 1 / -1' } } }),
      b.el('print', 'figure', { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { base: { layout: 'stack', gap: tok('space.sm'), width: '19rem', customCss: 'grid-column: 2; grid-row: 1 / span 2; margin: 0; margin-inline-end: calc(-1 * var(--so-space-2xl))' }, tablet: { width: '16rem', customCss: 'margin-inline-end: calc(-1 * var(--so-space-md))' }, phone: { width: '9.5rem', customCss: 'grid-row: 1; margin-inline-end: calc(-1 * var(--so-space-2xs))' } } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', styles: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover', customCss: 'rotate: 1.2deg' } }),
        b.text('caption', 'figcaption', { $entry: 'field.printCaption' }, { name: 'About the picture', when: { $entry: 'field.printCaption' }, styles: { base: { ...SMALL, customCss: 'text-wrap: pretty' } } })
      ])
    ]);
    const greeting = b.text('greeting', 'p', { $entry: 'field.greeting' }, { name: 'Greeting', when: { $entry: 'field.greeting' }, styles: { base: { textStyle: tok('text.story'), customCss: italic } } });
    const text = b.place('content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { variant: { initial: 'plain' }, overrides: { root: { base: { paddingBlock: '0', paddingInline: '0', background: 'transparent' } } } });
    const job = b.el('job', 'aside', { name: 'This weekend', when: { $entry: 'field.weekend' }, styles: { base: { layout: 'stack', gap: tok('space.sm'), paddingBlock: tok('space.lg'), customCss: 'border-style: double none; border-width: 3px 0; border-color: currentColor' } } }, [
      b.text('job-title', 'h2', 'This weekend', { name: 'Title', styles: { textStyle: tok('text.h3') } }),
      b.text('job-text', 'p', { $entry: 'field.weekend' }, { name: 'Job', styles: { base: { textStyle: tok('text.lead'), customCss: 'text-wrap: pretty' } } })
    ]);
    const sign = b.el('sign-off', 'div', { name: 'Signature and postscript', styles: { base: { layout: 'stack', gap: tok('space.lg') } } }, [
      b.text('signature', 'p', { $entry: 'author' }, { name: 'Signature', when: { $entry: 'author' }, styles: { base: { textStyle: tok('text.h1'), customCss: italic } } }),
      b.text('postscript', 'p', { $entry: 'field.postscript' }, { name: 'Postscript', when: { $entry: 'field.postscript' }, styles: { base: { textStyle: tok('text.body'), customCss: 'font-style: italic' } } })
    ]);
    const sheet = b.el('sheet', 'article', { name: 'Letter', styles: { base: { layout: 'stack', gap: tok('space.2xl'), width: 'fill', maxWidth: 'calc(var(--so-container-reading) + 12rem)', marginInline: 'auto', background: tok('color.surface'), color: tok('color.text'), paddingBlock: tok('space.2xl'), paddingInline: '6rem' }, tablet: { paddingInline: tok('space.2xl') }, phone: { gap: tok('space.xl'), paddingInline: tok('space.md'), paddingBlock: tok('space.lg') } } }, [
      head,
      b.el('writing', 'div', { name: 'Greeting and text', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [greeting, text]),
      job, sign
    ]);
    const after = b.el('after', 'div', { name: 'After the letter', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg'), width: 'fill', maxWidth: READING, marginInline: 'auto' } } }, [onward(b, { textStyle: tok('text.lead'), customCss: 'font-style: italic' }, {}, tok('color.accent'))]);
    return [b.el('desk', 'section', { name: 'Letter on the dark ground', styles: { base: { layout: 'stack', gap: tok('space.2xl'), background: tok('color.inverse'), color: tok('color.on-inverse'), paddingInline: tok('container.gutter'), paddingBlock: tok('space.section') }, phone: { paddingInline: tok('space.sm'), paddingBlockStart: tok('space.lg') } } }, [sheet, after])];
  }
);

export const REPORT_LAYOUT = collectionLayout(
  {
    id: 'report',
    name: 'Report',
    description: 'The finding drawn across the page when the entry has a picture, then the figure to remember, as large as the page allows, with what it means beside it and the title under them; then the findings beside a margin that says who wrote the report, who checked it and where its figures come from. Reads the collection’s Key figure, Checked by, Source and Tables fields, and leaves out those an entry has none of.',
    tags: ['report', 'research', 'data', 'findings', 'policy'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const figure = b.el('finding', 'p', { name: 'Key figure', when: { $entry: 'field.figure' }, styles: { base: { layout: 'row', wrap: true, align: 'baseline', gap: tok('space.md'), color: tok('color.brand') } } }, [
      b.text('figure', 'span', { $entry: 'field.figure' }, { name: 'Figure', styles: { base: { textStyle: tok('text.display'), customCss: 'font-size: calc(var(--so-text-display-size) * 3); line-height: 1; font-variant-numeric: lining-nums; margin-inline-start: -0.03em' }, phone: { customCss: 'font-size: min(calc(var(--so-text-display-size) * 2.2), 21vw); line-height: 1; font-variant-numeric: lining-nums; margin-inline-start: -0.03em' } } }),
      b.text('unit', 'span', { $entry: 'field.figureUnit' }, { name: 'Unit', when: { $entry: 'field.figureUnit' }, styles: { textStyle: tok('text.h2') } })
    ]);
    const opening = b.el('opening', 'header', { name: 'Finding', styles: { base: { ...PAGE, paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('opening-column', 'div', { name: 'Column', styles: { base: { ...COLUMN, gap: tok('space.xs') } } }, [
        // The figure and what it is are one statement across the page, so a short figure leaves no half of it empty; a long one has its meaning under it.
        b.el('statement', 'div', { name: 'Figure and meaning', styles: { base: { layout: 'row', wrap: true, align: 'end', rowGap: tok('space.xs'), columnGap: tok('space.2xl') }, phone: { layout: 'stack', align: 'start', gap: tok('space.sm') } } }, [
          figure,
          b.text('meaning', 'p', { $entry: 'field.figureMeaning' }, { name: 'What the figure is', when: { $entry: 'field.figureMeaning' }, styles: { base: { textStyle: tok('text.h1'), minWidth: '0', paddingBlockEnd: tok('space.md'), customCss: 'flex: 1 1 26rem; font-weight: 400; font-style: italic; text-wrap: balance' }, tablet: { textStyle: tok('text.h2'), customCss: 'flex: 1 1 26rem; font-weight: 400; font-style: italic; text-wrap: balance' }, phone: { textStyle: tok('text.h2'), paddingBlockEnd: '0', customCss: 'flex: none; font-weight: 400; font-style: italic; text-wrap: balance' } } })
        ]),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h1'), paddingBlockStart: tok('space.xl'), maxWidth: '56rem', customCss: 'text-wrap: balance' } } })
      ])
    ]);
    const fact = (id: string, label: string, field: string, narrow: Record<string, StyleProps> = {}) =>
      b.el(id, 'div', { name: label, when: { $entry: field }, styles: { base: { layout: 'stack', gap: tok('space.2xs') }, ...narrow } }, [
        b.text(`${id}-label`, 'p', label, { name: 'Label', styles: SMALL }),
        b.text(`${id}-value`, 'p', { $entry: field }, { name: label, styles: { textStyle: tok('text.small'), customCss: 'text-wrap: pretty' } })
      ]);
    const margin = b.el('margin', 'aside', { name: 'How to check it', styles: { base: { layout: 'stack', gap: tok('space.lg'), paddingBlockStart: tok('space.xs'), customCss: 'grid-column: 1; grid-row: 1' }, tablet: { layout: 'grid', columns: 2, paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default'), customCss: 'grid-column: auto; grid-row: auto' }, phone: { layout: 'grid', columns: 2, gap: tok('space.md'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default'), customCss: 'grid-column: auto; grid-row: auto' } } }, [
      fact('written', 'Written by', 'author'),
      fact('checked', 'Checked by', 'field.checkedBy'),
      fact('published', 'Published', 'publishedAt'),
      fact('source', 'Source', 'field.source', { phone: { customCss: 'grid-column: 1 / -1' } }),
      b.link('tables', { $entry: 'field.tables' }, 'See the tables', 'link', { name: 'Tables', when: { $entry: 'field.tables' }, styles: { customCss: TAP_TARGET } })
    ]);
    const main = b.el('main', 'div', { name: 'Report', styles: { base: { layout: 'stack', gap: tok('space.xl'), minWidth: '0', maxWidth: '48rem', customCss: 'grid-column: 2; grid-row: 1' }, tablet: { customCss: 'grid-column: auto; grid-row: auto' }, phone: { customCss: 'grid-column: auto; grid-row: auto' } } }, [
      b.text('summary', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { base: { textStyle: tok('text.h3'), customCss: 'font-weight: 400; text-wrap: pretty' } } }),
      b.place('content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { variant: { initial: 'plain' }, overrides: { root: { base: { paddingBlock: '0', paddingInline: '0' } }, body: { base: { maxWidth: 'none', marginInline: '0' } } } }),
      b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small') } })
    ]);
    // The next report is the page's last word, after who to ask about this one.
    const next = b.el('onward', 'div', { name: 'Next report', styles: { base: { customCss: 'grid-column: 2; grid-row: 2' }, tablet: { customCss: 'grid-column: auto; grid-row: auto' }, phone: { customCss: 'grid-column: auto; grid-row: auto' } } }, [
      onward(b, { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' }, { paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') })
    ]);
    // A picture is the finding drawn, so it leads: the width of the page and whole, because what it shows is measured
    // across it. The figure comes straight after.
    const drawn = b.el('drawing', 'div', { name: 'Picture of the finding', when: { $entry: 'featuredImage' } }, [
      b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', styles: { width: 'fill', maxWidth: '120rem', height: 'auto', maxHeight: '80vh', objectFit: 'cover', marginInline: 'auto' } })
    ]);
    return [b.el('article', 'article', { name: 'Report' }, [
      drawn,
      opening,
      b.el('findings', 'div', { name: 'Findings', styles: { base: { ...PAGE, paddingBlockEnd: tok('space.section') } } }, [
        b.el('findings-columns', 'div', { name: 'Columns', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 3fr) minmax(0, 9fr)', columnGap: tok('space.2xl'), rowGap: tok('space.2xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, tablet: { layout: 'stack', gap: tok('space.2xl') }, phone: { layout: 'stack', gap: tok('space.xl') } } }, [main, margin, next])
      ])
    ])];
  }
);

export const INDEX_LAYOUT = collectionLayout(
  {
    id: 'index',
    name: 'Index',
    description: 'The entries as a newspaper index: a dateline column, then each entry’s department, headline, standfirst and byline on the reading measure, rows parted by space.',
    tags: ['blog', 'archive', 'index', 'contents', 'list'],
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
    const byline = b.text('author', 'p', { $item: 'author' }, { name: 'Byline', when: { $item: 'author' }, styles: { textStyle: tok('text.small') } });
    const words = b.el('words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xs'), maxWidth: '40rem', minWidth: '0' } } }, [
      department,
      b.el('headline', 'div', { name: 'Headline', styles: { base: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } } }, [
        b.link('title', { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title', styles: { customCss: headlineTarget } })
      ]),
      b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Standfirst', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body') } }),
      byline
    ]);
    // A dateline column at the start from tablet up, as wide as blog.posts gives its dates, so the longest month's date
    // keeps one line; on a phone the date sits over the headline.
    const row = b.el('entry', 'article', { name: 'Entry', styles: { base: { layout: 'grid', gridTemplate: '12rem minmax(0, 1fr)', columnGap: tok('space.xl'), rowGap: tok('space.xs'), align: 'start' }, phone: { layout: 'stack', gap: tok('space.xs') } } }, [
      date,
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

/** A headline's link, a fingertip tall however short the title is, giving back the space it takes. */
const HEADLINE_LINK = 'display: inline-block; padding-block: max(0px, calc((44px - 1lh) / 2)); margin-block: min(0px, calc((1lh - 44px) / 2)); outline-offset: 0';

/** The rows of an archive page, then the words for a collection with nothing in it. Only a query's loop can carry such
 *  words, so a second one looks for a single entry and draws nothing when it finds one. */
function archiveRows(b: ContentBuilder, row: string): string[] {
  const nodes = b.nodes as Record<string, GraphNode>;
  nodes.loop = { id: 'loop', kind: 'repeat', name: 'Entries on this page', list: { $archive: true }, children: [row] } as GraphNode;
  const blank = b.el('blank', 'span', { name: 'Nothing', unless: { $item: 'entryLink' } }, []);
  nodes.none = {
    id: 'none',
    kind: 'repeat',
    name: 'When there are no entries',
    list: { $query: { collectionId: '$current', limit: 1 }, empty: 'Nothing has been published here yet. The first piece will appear on this page.' },
    children: [blank]
  } as GraphNode;
  return ['loop', 'none'];
}

/** The letters as one sheet of prints: the pictures edge to edge across the page, each over its letter. A week without
 *  one keeps its place as a sheet of the same dark with the headline on it. */
export const PRINTS_LAYOUT = collectionLayout(
  {
    id: 'prints',
    name: 'Index with pictures',
    description: 'The entries’ pictures edge to edge across the whole page, three to a row, each over its headline, standfirst and date. An entry without a picture keeps its place as a dark sheet with its headline on it, and a last sheet in the brand color fills the end of the last row. For a publication by one writer: no byline.',
    tags: ['newsletter', 'archive', 'index', 'pictures', 'grid'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const headline = (id: string, styles: StyleProps) => b.el(id, 'div', { name: 'Headline', styles: { base: styles } }, [
      b.link(`${id}-link`, { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title', styles: { customCss: HEADLINE_LINK } })
    ]);
    const print = b.image('print', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover' }, phone: { aspectRatio: '4/3' } } });
    // The sheet with no print on it: the dark tone's own ground, so beside the prints the row stays one sheet.
    const sheet = b.el('sheet', 'div', { name: 'Sheet without a picture', unless: { $item: 'featuredImage' } }, [
      b.place('layout.section', {}, {
        variant: { tone: 'inverse', spacing: 'none' },
        overrides: {
          root: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.xl'), aspectRatio: '1/1', customCss: 'display: grid; align-content: end' }, phone: { aspectRatio: '4/3' } }
        },
        slots: { content: [headline('sheet-headline', { textStyle: tok('text.h2'), customCss: 'text-wrap: balance; overflow-wrap: anywhere' })] }
      })
    ]);
    const words = b.el('words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.sm'), paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.lg') }, phone: { paddingBlockStart: tok('space.md') } } }, [
      b.el('headline-place', 'div', { name: 'Headline', when: { $item: 'featuredImage' } }, [headline('headline', { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' })]),
      b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Standfirst', when: { $item: 'excerpt' }, styles: { base: { textStyle: tok('text.body'), customCss: 'text-wrap: pretty' } } }),
      b.el('filed', 'div', { name: 'Date and season', styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), rowGap: '0' } } }, [
        b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: SMALL }),
        b.text('categories', 'p', { $item: 'categories' }, { name: 'Department', when: { $item: 'categories' }, styles: SMALL })
      ])
    ]);
    const row = b.el('entry', 'article', { name: 'Entry', styles: { base: { width: '33.333%', minWidth: '0' }, tablet: { width: '50%' }, phone: { width: 'fill' } } }, [print, sheet, words]);
    const [rows, none] = archiveRows(b, row);
    // The sheet after the last one takes whatever its row has left, as tall as the pictures beside it.
    const next = b.el('next', 'div', { name: 'Last sheet', styles: { base: { minWidth: '0', customCss: 'flex: 1 1 33%' }, tablet: { customCss: 'flex: 1 1 50%' }, phone: { customCss: 'flex: 1 1 100%' } } }, [
      b.place('layout.section', {}, {
        variant: { tone: 'brand', spacing: 'none' },
        overrides: { root: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.xl'), customCss: 'display: grid; align-content: end; min-height: 33.333cqi' }, tablet: { customCss: 'display: grid; align-content: end; min-height: 50cqi' }, phone: { customCss: 'display: grid; align-content: end; min-height: 75cqi' } } },
        slots: { content: [b.text('next-words', 'p', 'The next one is not printed yet. It comes by email, like the rest.', { name: 'Words', styles: { base: { textStyle: tok('text.h2'), maxWidth: '26rem', customCss: 'font-style: italic; font-weight: 400; text-wrap: balance' } } })] }
      })
    ]);
    const grid = b.el('index-sheet', 'div', { name: 'Prints', styles: { base: { layout: 'row', wrap: true, align: 'start', columnGap: '0', rowGap: tok('space.3xl') }, phone: { rowGap: tok('space.2xl') } } }, [rows, next]);
    // The words for an archive with nothing in it keep the page's margins, which the prints run past.
    const nothing = b.el('index-nothing', 'div', { name: 'When there are no entries', styles: { base: PAGE } }, [none]);
    return [b.el('index', 'section', { name: 'Index', styles: { base: { paddingBlockEnd: tok('space.section') } } }, [grid, nothing])];
  }
);

/** The reports by what they found: the finding is the headline and the report is where it comes from. */
export const FINDINGS_LAYOUT = collectionLayout(
  {
    id: 'findings',
    name: 'Findings',
    description: 'Each entry opens on its picture, the width of the page, then its key figure, large in the brand color, and what the figure is, with the report it comes from beside it: its title, standfirst, writers and date. Reads the collection’s Key figure, Key figure’s unit and What the figure is fields; an entry without a figure opens on its title.',
    tags: ['reports', 'research', 'archive', 'index', 'figures'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const numerals = 'font-variant-numeric: lining-nums; line-height: 0.95';
    const finding = b.el('finding', 'div', { name: 'Finding', when: { $item: 'field.figure' }, styles: { base: { layout: 'stack', gap: tok('space.sm'), minWidth: '0' } } }, [
      b.el('figure-line', 'p', { name: 'Key figure', styles: { base: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.sm'), rowGap: '0', color: tok('color.brand') } } }, [
        b.text('figure', 'span', { $item: 'field.figure' }, { name: 'Figure', styles: { base: { textStyle: tok('text.display'), customCss: `font-size: calc(var(--so-text-display-size) * 1.6); ${numerals}; margin-inline-start: -0.03em` } } }),
        b.text('unit', 'span', { $item: 'field.figureUnit' }, { name: 'Unit', when: { $item: 'field.figureUnit' }, styles: { textStyle: tok('text.h3') } })
      ]),
      b.text('meaning', 'p', { $item: 'field.figureMeaning' }, { name: 'What the figure is', when: { $item: 'field.figureMeaning' }, styles: { base: { textStyle: tok('text.h3'), maxWidth: '26rem', customCss: 'font-weight: 400; text-wrap: balance' } } })
    ]);
    const words = b.el('words', 'div', { name: 'Report', styles: { base: { layout: 'stack', gap: tok('space.xs'), minWidth: '0', customCss: 'grid-column: 2' }, phone: { customCss: 'grid-column: 1' } } }, [
      b.el('headline', 'div', { name: 'Headline', styles: { base: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } } }, [
        b.link('title', { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title', styles: { customCss: HEADLINE_LINK } })
      ]),
      b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Standfirst', when: { $item: 'excerpt' }, styles: { base: { textStyle: tok('text.body'), customCss: 'text-wrap: pretty' } } }),
      b.el('filed', 'div', { name: 'Writers and date', styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), rowGap: '0', paddingBlockStart: tok('space.2xs') } } }, [
        b.text('author', 'p', { $item: 'author' }, { name: 'Byline', when: { $item: 'author' }, styles: { textStyle: tok('text.small') } }),
        b.text('categories', 'p', { $item: 'categories' }, { name: 'Department', when: { $item: 'categories' }, styles: SMALL }),
        b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: SMALL })
      ])
    ]);
    // The finding drawn leads, whole, because what it shows is counted across it. The words keep the page's margins.
    const drawing = b.el('drawing', 'div', { name: 'Picture of the finding', when: { $item: 'featuredImage' }, styles: { base: { paddingBlockEnd: tok('space.lg') }, phone: { paddingBlockEnd: tok('space.md') } } }, [
      b.image('drawing-image', { $item: 'featuredImage' }, { name: 'Picture', styles: { width: 'fill', maxWidth: '120rem', height: 'auto', maxHeight: '80vh', objectFit: 'cover', marginInline: 'auto' } })
    ]);
    const report = b.el('report', 'div', { name: 'Finding and report', styles: { base: PAGE } }, [
      b.el('report-columns', 'div', { name: 'Columns', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', columnGap: tok('space.lg'), align: 'start', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, phone: { layout: 'stack', gap: tok('space.md') } } }, [finding, words])
    ]);
    const row = b.el('entry', 'article', { name: 'Entry' }, [drawing, report]);
    const [rows, none] = archiveRows(b, row);
    const list = b.el('index-column', 'div', { name: 'Reports', styles: { base: { layout: 'stack', gap: tok('space.section') }, phone: { gap: tok('space.2xl') } } }, [rows]);
    const nothing = b.el('index-nothing', 'div', { name: 'When there are no entries', styles: { base: PAGE } }, [none]);
    return [b.el('index', 'section', { name: 'Findings', styles: { base: { paddingBlockEnd: tok('space.section') } } }, [list, nothing])];
  }
);

/** The contents page of a printed issue: each piece by the page it starts on. */
export const CONTENTS_LAYOUT = collectionLayout(
  {
    id: 'contents',
    name: 'Contents page',
    description: 'The entries as a magazine’s contents page: the page each piece starts on, large in the brand color, beside its headline, its writer in italic and its standfirst, with the department and date in small type under them and its picture across from them, or over them on a phone. Reads the collection’s Page it starts on field; an entry without one leaves the number out.',
    tags: ['magazine', 'contents', 'archive', 'index', 'essays'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const italic = 'font-style: italic; font-weight: 400';
    const number = b.el('folio', 'div', { name: 'Page number', styles: { base: { minWidth: '0' } } }, [
      b.text('page', 'p', { $item: 'field.startPage' }, { name: 'Page', when: { $item: 'field.startPage' }, styles: { base: { textStyle: tok('text.display'), color: tok('color.brand'), customCss: 'font-variant-numeric: lining-nums tabular-nums; line-height: 0.9; white-space: nowrap' }, tablet: { textStyle: tok('text.h1') }, phone: { textStyle: tok('text.h2'), customCss: 'line-height: 1' } } })
    ]);
    const words = b.el('words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xs'), minWidth: '0' } } }, [
      b.el('headline', 'div', { name: 'Headline', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' }, phone: { textStyle: tok('text.story') } } }, [
        b.link('title', { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title', styles: { customCss: 'display: inline-block; padding-block: max(0px, calc((44px - 1lh) / 2)); margin-block: min(0px, calc((1lh - 44px) / 2)); outline-offset: 0' } })
      ]),
      b.text('author', 'p', { $item: 'author' }, { name: 'Writer', when: { $item: 'author' }, styles: { textStyle: tok('text.lead'), customCss: italic } }),
      b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Standfirst', when: { $item: 'excerpt' }, styles: { base: { textStyle: tok('text.body'), maxWidth: '36rem', paddingBlockStart: tok('space.xs'), customCss: 'text-wrap: pretty' } } }),
      b.el('filed', 'div', { name: 'Department and date', styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), rowGap: '0' } } }, [
        b.text('categories', 'p', { $item: 'categories' }, { name: 'Department', when: { $item: 'categories' }, styles: SMALL }),
        b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: SMALL })
      ])
    ]);
    // The piece's own plate: across the page from the words on a desktop, over them on a phone. It leads the source, so it is
    // over its headline wherever there is one column.
    const plateOf = b.el('entry-plate', 'div', { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { minWidth: '0', customCss: 'grid-column: 3; grid-row: 1' }, phone: { paddingBlockEnd: tok('space.md'), customCss: 'grid-column: 1 / -1; grid-row: auto' } } }, [
      b.image('entry-image', { $item: 'featuredImage' }, { name: 'Picture', styles: { width: 'fill', aspectRatio: '2/1', objectFit: 'cover' } })
    ]);
    const row = b.el('entry', 'article', { name: 'Entry', styles: { base: { layout: 'grid', gridTemplate: '7rem minmax(0, 1fr) minmax(0, 1.1fr)', columnGap: tok('space.lg'), align: 'start' }, tablet: { customCss: 'grid-template-columns: 5rem minmax(0, 1fr) minmax(0, 1fr)' }, phone: { columnGap: tok('space.sm'), customCss: 'grid-template-columns: 3.25rem minmax(0, 1fr)' } } }, [plateOf, number, words]);
    const nodes = b.nodes as Record<string, GraphNode>;
    nodes.loop = { id: 'loop', kind: 'repeat', name: 'Entries on this page', list: { $archive: true }, children: [row] } as GraphNode;
    // As on the Index: a collection with nothing in it says so.
    const blank = b.el('blank', 'span', { name: 'Nothing', unless: { $item: 'entryLink' } }, []);
    nodes.none = {
      id: 'none',
      kind: 'repeat',
      name: 'When there are no entries',
      list: { $query: { collectionId: '$current', limit: 1 }, empty: 'Nothing has been published here yet. The first piece will appear on this page.' },
      children: [blank]
    } as GraphNode;
    const column = b.el('index-column', 'div', { name: 'Column', styles: { base: { ...COLUMN, maxWidth: tok('container.content'), gap: tok('space.2xl') } } }, ['loop', 'none']);
    return [b.el('index', 'section', { name: 'Contents', styles: { base: { ...PAGE, paddingBlockEnd: tok('space.section') } } }, [column])];
  }
);
