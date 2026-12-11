/**
 * Mullion's layouts for a collection's index and its category pages: the work as captioned pictures, never boxed
 * cards. Each entry is one link: its picture, then a caption under it set like a gallery label (the title, then a
 * small line of what, where and when). The archive's own heading, filters and page links come before and after.
 *
 * Two hangs. Plates crop every picture to one landscape shape in two wide columns, for practices whose projects are
 * photographed alike (houses, rooms). Hung on a line keeps every picture at its own proportions, all at one height,
 * as many to a row as fit, left to right, with one gutter between them and the row's slack at its end (as a wall is
 * hung), so an upright picture is never left in a half-empty column and each row's captions read across as one: for
 * photographs and artwork, where cropping changes the work. Each reads the entry through `{ $item: field }`, so a new entry needs only its words and
 * its picture; a caption field the entry leaves empty, and its separator, are left out.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** The caption line's fields after the category, in the order a label reads: what, where, when, and its standing. */
type CaptionField = 'place' | 'year' | 'status' | 'availability';

interface Hang {
  /** Columns on a wide screen for plates (a tablet takes two and a phone one); a line hang fits as many as its height allows. */
  columns: number;
  /** A shape every picture is cropped to, or none to keep each picture's own. */
  ratio?: string;
  caption: CaptionField[];
}

/**
 * The caption line's dot and the gap either side of it, in em of the small text: every field begins with its own dot,
 * and the line starts this far before its box, which clips it, so the dot that opens each line (the first field's, or
 * the first after a wrap) is cut away and only dots between two values show. A dot never ends a line, and a field the
 * entry leaves empty takes its dot with it.
 */
const DOT = 0.5;
const DOT_GAP = 0.4;

/** The dot's diameter, in em of the small text, centred in its DOT-wide box. */
const DOT_SIZE = 0.2;

/**
 * One field of the caption line: its dot and its value, kept together, shown only while the entry has a value. The dot
 * is drawn, not written, so a screen reader reads the values alone rather than a "middle dot" before each.
 */
function field(b: ContentBuilder, id: string, binding: string): string {
  const value = { $item: binding };
  const dot = b.el(`${id}-dot`, 'span', {
    name: 'Separator',
    styles: {
      base: {
        width: `${DOT_SIZE}em`,
        height: `${DOT_SIZE}em`,
        radius: tok('radius.pill'),
        alignSelf: 'center',
        customCss: `flex-shrink: 0; margin-inline: ${((DOT - DOT_SIZE) / 2).toFixed(2)}em; background-color: currentColor`
      }
    }
  }, []);
  const text = b.text(`${id}-value`, 'span', value, { name: 'Value', styles: { base: { minWidth: '0px' } } });
  return b.el(id, 'span', { name: binding.replace('field.', ''), when: value, styles: { base: { layout: 'row', columnGap: `${DOT_GAP}em`, minWidth: '0px' } } }, [dot, text]);
}

/** A line hang's picture height: three landscape pictures to a desktop row, two to a tablet's. */
const LINE_HEIGHT = { base: '17rem', tablet: '13.5rem' };

/**
 * One entry: its picture, then its title and the caption line, all one link to the entry's page. As plates, the entry
 * takes two rows of the list (the picture's and the label's) through a subgrid, so every picture in a row stands on
 * one line and every label starts on the next, however long one title or caption runs; an entry with no picture keeps
 * its label on the labels' line. Hung on a line, every picture is one height, so the labels start together without
 * one, and the entry is as wide as its picture (its label takes no width of its own and wraps to it), never narrower
 * than 11rem.
 */
function entry(b: ContentBuilder, hang: Hang): string {
  const picture = b.image('picture', { $item: 'featuredImage' }, {
    name: 'Picture',
    when: { $item: 'featuredImage' },
    styles: {
      base: hang.ratio
        ? { width: 'fill', aspectRatio: hang.ratio, objectFit: 'cover', objectPosition: '50% 40%', alignSelf: 'end', pointerEvents: 'auto', transition: 'opacity' }
        : // Its own proportions at the row's one height, as wide as that makes it.
          // Its width is the picture's own, never a share of the entry's (which takes its width from the picture),
          // up to a 3:1 panorama; a wider one is shown whole inside that, from its start edge.
          { alignSelf: 'start', pointerEvents: 'auto', transition: 'opacity', customCss: `width: auto; height: ${LINE_HEIGHT.base}; max-width: min(100%, ${LINE_HEIGHT.base} * 3); object-fit: contain; object-position: 0% 100%` },
      // One to a row on a phone, an upright picture may be as tall as it needs to fill the column (a 2:3 picture at
      // the phone's measure), so it is not shrunk beside the full-width landscapes above and below it.
      ...(hang.ratio
        ? {}
        : {
            tablet: { customCss: `height: ${LINE_HEIGHT.tablet}; max-width: min(100%, ${LINE_HEIGHT.tablet} * 3)` },
            phone: { maxHeight: '36rem', customCss: 'height: auto; max-width: 100%' }
          }),
      'base:groupHover': { opacity: 0.88 }
    }
  });
  const title = b.text('title', 'h2', { $item: 'title' }, {
    name: 'Title',
    styles: { base: { textStyle: tok('text.body'), fontWeight: 500 }, 'base:groupHover': { textDecorationLine: 'underline' } }
  });
  const fields = [field(b, 'category', 'categories'), ...hang.caption.map((f) => field(b, f, `field.${f}`))];
  const line = b.el(
    'line',
    'span',
    {
      name: 'Caption line',
      styles: { base: { layout: 'row', wrap: true, columnGap: `${DOT_GAP}em`, rowGap: '0px', customCss: `margin-inline-start: -${DOT + DOT_GAP}em` } }
    },
    fields
  );
  const clip = b.el(
    'meta',
    'p',
    { name: 'Caption', collapseEmpty: true, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted'), overflow: 'hidden' } } },
    [line]
  );
  const caption = b.el(
    'caption',
    'div',
    {
      name: 'Label',
      styles: {
        base: { layout: 'stack', gap: tok('space.2xs'), paddingBlockStart: tok('space.sm'), pointerEvents: 'auto', customCss: hang.ratio ? 'grid-row: 2' : 'width: 0px; min-width: 100%' }
      }
    },
    [title, clip]
  );
  return b.el(
    'entry',
    'article',
    {
      name: 'Entry',
      link: { $item: 'entryLink' },
      ariaLabel: { $item: 'title' },
      interactionGroup: true,
      // The room between entries is the entry's margin, outside the link, so the space between two works is not
      // part of either one's click or focus area; and the pointer takes only the picture and its label, not the paper
      // above a picture shorter than its row (the keyboard still reaches the one link).
      styles: hang.ratio
        ? {
            base: { pointerEvents: 'none', customCss: 'display: grid; grid-template-rows: subgrid; grid-row: span 2; row-gap: 0px; margin-block-end: var(--so-space-3xl)' },
            phone: { customCss: 'display: grid; grid-template-rows: subgrid; grid-row: span 2; row-gap: 0px; margin-block-end: var(--so-space-2xl)' }
          }
        : {
            base: { pointerEvents: 'none', customCss: `display: flex; flex-direction: column; width: fit-content; min-width: 11rem; max-width: min(100%, ${LINE_HEIGHT.base} * 3); margin-block-end: var(--so-space-3xl)` },
            tablet: { customCss: `max-width: min(100%, ${LINE_HEIGHT.tablet} * 3)` },
            phone: { customCss: 'width: 100%; max-width: 100%; margin-block-end: var(--so-space-2xl)' }
          }
    },
    [picture, caption]
  );
}

/**
 * The section: the entries the archive page lists, in columns at the page's width under its heading, drawn up close
 * to the heading and filters above (the archive's own header ends on a wide margin; on a phone the theme draws it
 * tighter), and ending a little before the footer's prompt, so an empty result is not left floating in space.
 */
function index(b: ContentBuilder, hang: Hang): string[] {
  const loop = b.repeat('entries', 'entries', [entry(b, hang)], { name: 'Entries on this page' });
  (b.nodes[loop] as { list: unknown }).list = { $archive: true };
  const list = b.el(
    'list',
    'div',
    {
      name: 'Entries list',
      styles: {
        base: hang.ratio
          ? {
              layout: 'grid',
              columns: hang.columns,
              columnGap: tok('space.xl'),
              // The rows are each entry's picture and label; the room between entries is the entry's own margin.
              rowGap: '0px',
              width: 'fill',
              maxWidth: tok('container.content'),
              marginInline: 'auto'
            }
          : {
              layout: 'row',
              wrap: true,
              alignItems: 'start',
              columnGap: tok('space.xl'),
              rowGap: '0px',
              width: 'fill',
              maxWidth: tok('container.content'),
              marginInline: 'auto'
            },
        ...(hang.ratio && hang.columns > 2 ? { tablet: { columns: 2 } } : {}),
        ...(hang.ratio ? { phone: { columns: 1 } } : {})
      }
    },
    [loop]
  );
  return [
    b.el(
      'section',
      'section',
      {
        name: 'Entries',
        styles: {
          base: {
            // The last row's own margin is the room before the footer's prompt, so the section adds none.
            paddingBlockStart: '0px',
            paddingBlockEnd: '0px',
            paddingInline: tok('container.gutter'),
            customCss: 'margin-block-start: calc(var(--so-space-lg) * -1)'
          },
          // A phone's heading band is already tighter (the theme's base stylesheet) and ends 48px under the filters.
          phone: { customCss: 'margin-block-start: 0px' }
        }
      },
      [list]
    )
  ];
}

export const PROJECT_INDEX_LAYOUT = collectionLayout(
  {
    id: 'project-index',
    name: 'Project plates',
    description: 'Each project as a wide plate in two columns, every picture cropped to one landscape shape, with its title and a small line of category, place and status under it.',
    tags: ['projects', 'portfolio', 'architecture', 'interior', 'index', 'archive', 'plates'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => index(b, { columns: 2, ratio: '3/2', caption: ['place', 'status'] })
);

export const ROOM_INDEX_LAYOUT = collectionLayout(
  {
    id: 'room-index',
    name: 'Room plates',
    description: 'Each room as a plate in three columns, every picture cropped to one 4:3 shape, with its title and a small line of category, place and status under it.',
    tags: ['rooms', 'interiors', 'interior design', 'portfolio', 'index', 'archive', 'plates'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => index(b, { columns: 3, ratio: '4/3', caption: ['place', 'status'] })
);

export const WORK_INDEX_LAYOUT = collectionLayout(
  {
    id: 'work-index',
    name: 'Work, hung on a line',
    description: 'Each project’s picture at its own proportions, all at one height and as many to a row as fit, with its title and a small line of category, place and year under it.',
    tags: ['work', 'portfolio', 'photography', 'index', 'archive', 'masonry'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => index(b, { columns: 3, caption: ['place', 'year'] })
);

export const ARTWORK_INDEX_LAYOUT = collectionLayout(
  {
    id: 'artwork-index',
    name: 'Works, hung on a line',
    description: 'Each work shown whole at its own proportions, all at one height and as many to a row as fit, with its title and a small line of series, year and availability under it.',
    tags: ['artwork', 'artist', 'illustration', 'index', 'archive', 'series'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => index(b, { columns: 3, caption: ['year', 'availability'] })
);

/**
 * One essay in the journal's ruled index: a row under a hairline, read across like a contents page. The date and
 * category stand in a narrow rail on the start edge, the title, standfirst and byline in the middle, and the picture,
 * when there is one, closes the row as a small landscape plate, so the words set the pace of the list; an essay without
 * a picture keeps its words in place and leaves the end of its row to the paper. A tablet and a phone fold the rail
 * above the words, the plate beside them. The row is one link, named by the title.
 */
function essay(b: ContentBuilder): string {
  const date = b.text('date', 'p', { $item: 'publishedAt' }, {
    name: 'Date',
    datetime: { $item: 'publishedAt' },
    when: { $item: 'publishedAt' },
    styles: { base: { textStyle: tok('text.small'), customCss: 'font-variant-numeric: tabular-nums' } }
  });
  const category = b.text('category', 'p', { $item: 'categories' }, {
    name: 'Category',
    when: { $item: 'categories' },
    styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } }
  });
  const rail = b.el(
    'rail',
    'div',
    {
      name: 'Date and category',
      styles: {
        base: { layout: 'stack', gap: tok('space.2xs'), customCss: 'grid-column: 1 / span 2; grid-row: 1' },
        tablet: { layout: 'row', wrap: true, columnGap: tok('space.md'), customCss: 'grid-column: 1; grid-row: 1' },
        phone: { layout: 'row', wrap: true, columnGap: tok('space.md'), customCss: 'grid-column: 1 / -1; grid-row: 1' }
      }
    },
    [date, category]
  );
  const title = b.text('title', 'h2', { $item: 'title' }, {
    name: 'Title',
    styles: { base: { textStyle: tok('text.h3'), maxWidth: '24ch' }, 'base:groupHover': { textDecorationLine: 'underline' } }
  });
  const standfirst = b.text('standfirst', 'p', { $item: 'excerpt' }, {
    name: 'Standfirst',
    when: { $item: 'excerpt' },
    styles: { base: { textStyle: tok('text.body'), color: tok('color.muted'), maxWidth: '36em' } }
  });
  const byline = b.el(
    'byline',
    'p',
    { name: 'Byline', collapseEmpty: true, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted'), overflow: 'hidden' } } },
    [
      b.el('byline-line', 'span', { name: 'Byline line', styles: { base: { layout: 'row', wrap: true, columnGap: `${DOT_GAP}em`, customCss: `margin-inline-start: -${DOT + DOT_GAP}em` } } }, [
        field(b, 'author', 'author'),
        field(b, 'reading', 'readingTime')
      ])
    ]
  );
  const words = b.el(
    'words',
    'div',
    {
      name: 'Title and standfirst',
      styles: {
        base: { layout: 'stack', gap: tok('space.xs'), customCss: 'grid-column: 3 / span 6; grid-row: 1' },
        tablet: { customCss: 'grid-column: 1; grid-row: 2' },
        phone: { customCss: 'grid-column: 1; grid-row: 2' }
      }
    },
    [title, standfirst, byline]
  );
  const picture = b.image('picture', { $item: 'featuredImage' }, {
    name: 'Picture',
    when: { $item: 'featuredImage' },
    styles: {
      base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', objectPosition: '50% 50%', transition: 'opacity', customCss: 'grid-column: 11 / -1; grid-row: 1' },
      tablet: { width: '12rem', customCss: 'grid-column: 2; grid-row: 1 / span 2' },
      phone: { width: '6.5rem', customCss: 'grid-column: 2; grid-row: 2; align-self: start' },
      'base:groupHover': { opacity: 0.88 }
    }
  });
  return b.el(
    'entry',
    'article',
    {
      name: 'Entry',
      link: { $item: 'entryLink' },
      ariaLabel: { $item: 'title' },
      interactionGroup: true,
      styles: {
        base: {
          paddingBlock: tok('space.lg'),
          borderBlockStart: tok('border.default'),
          customCss: 'display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); row-gap: var(--so-space-xs); align-items: start'
        },
        // A tablet and a phone keep the words on most of the line and the picture a small plate at its end, in a track
        // sized by the picture, so an essay without one gives its words the whole line. On a tablet the plate spans
        // both rows; the second takes any height it adds, so the date stays tight above the title.
        tablet: { customCss: 'grid-template-columns: minmax(0, 1fr) auto; grid-template-rows: auto 1fr' },
        phone: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--so-space-md); row-gap: var(--so-space-xs)' }
      }
    },
    [rail, words, picture]
  );
}

export const ARTICLE_INDEX_LAYOUT = collectionLayout(
  {
    id: 'article-index',
    name: 'Journal, ruled',
    description: 'Each essay as a ruled row read across like a contents page: the date and category in a narrow rail, the title, standfirst and byline, and a small landscape picture closing the row.',
    tags: ['journal', 'blog', 'articles', 'essays', 'news', 'index', 'archive', 'list'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const loop = b.repeat('entries', 'entries', [essay(b)], { name: 'Entries on this page' });
    (b.nodes[loop] as { list: unknown }).list = { $archive: true };
    const list = b.el(
      'list',
      'div',
      {
        name: 'Entries list',
        styles: { base: { layout: 'stack', gap: '0px', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } }
      },
      [loop]
    );
    return [
      b.el(
        'section',
        'section',
        {
          name: 'Entries',
          styles: {
            base: { paddingBlockStart: '0px', paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter'), customCss: 'margin-block-start: calc(var(--so-space-lg) * -1)' },
            phone: { customCss: 'margin-block-start: 0px' }
          }
        },
        [list]
      )
    ];
  }
);
