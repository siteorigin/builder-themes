/**
 * Mullion's layouts for a collection's index and its category pages: the work as captioned pictures, never boxed
 * cards. Each entry is one link: its picture, then a caption under it set like a gallery label (the title, then a
 * small line of what, where and when). The archive's own heading, filters and page links come before and after.
 *
 * Two hangs. Plates crop every picture to one landscape shape in two wide columns, for practices whose projects are
 * photographed alike (houses, rooms). Hung on a line keeps every picture at its own proportions in three columns, the
 * pictures standing on a common line so each row's captions read across as one, for photographs and artwork, where
 * cropping changes the work. Each reads the entry through `{ $item: field }`, so a new entry needs only its words and
 * its picture; a caption field the entry leaves empty, and its separator, are left out.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** The caption line's fields after the category, in the order a label reads: what, where, when, and its standing. */
type CaptionField = 'place' | 'year' | 'status' | 'availability';

interface Hang {
  /** Columns on a wide screen; a tablet takes two and a phone one. */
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

/** One field of the caption line: its dot and its value, kept together, shown only while the entry has a value. */
function field(b: ContentBuilder, id: string, binding: string): string {
  const value = { $item: binding };
  const dot = b.text(`${id}-dot`, 'span', '·', { name: 'Separator', styles: { base: { customCss: `width: ${DOT}em; text-align: center; flex-shrink: 0` } } });
  const text = b.text(`${id}-value`, 'span', value, { name: 'Value', styles: { base: { minWidth: '0px' } } });
  return b.el(id, 'span', { name: binding.replace('field.', ''), when: value, styles: { base: { layout: 'row', columnGap: `${DOT_GAP}em`, minWidth: '0px' } } }, [dot, text]);
}

/**
 * One entry: its picture, then its title and the caption line, all one link to the entry's page. The entry takes two
 * rows of the list (the picture's and the label's) through a subgrid, so every picture in a row stands on one line
 * and every label starts on the next, however long one title or caption runs; an entry with no picture keeps its
 * label on the labels' line.
 */
function entry(b: ContentBuilder, hang: Hang): string {
  const picture = b.image('picture', { $item: 'featuredImage' }, {
    name: 'Picture',
    when: { $item: 'featuredImage' },
    styles: {
      base: hang.ratio
        ? { width: 'fill', aspectRatio: hang.ratio, objectFit: 'cover', objectPosition: '50% 40%', alignSelf: 'end', pointerEvents: 'auto', transition: 'opacity' }
        : // Its own proportions, no taller than a landscape picture in the row, so an upright one stands narrower
          // rather than towering over its neighbours and leaving them a void above.
          { maxWidth: '100%', maxHeight: '20rem', alignSelf: 'end', pointerEvents: 'auto', transition: 'opacity', customCss: 'width: auto; object-fit: contain; justify-self: start' },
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
        base: { layout: 'stack', gap: tok('space.2xs'), paddingBlockStart: tok('space.sm'), pointerEvents: 'auto', customCss: 'grid-row: 2' }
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
      styles: {
        base: { pointerEvents: 'none', customCss: 'display: grid; grid-template-rows: subgrid; grid-row: span 2; row-gap: 0px; margin-block-end: var(--so-space-3xl)' },
        phone: { customCss: 'display: grid; grid-template-rows: subgrid; grid-row: span 2; row-gap: 0px; margin-block-end: var(--so-space-2xl)' }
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
        base: {
          layout: 'grid',
          columns: hang.columns,
          columnGap: tok('space.xl'),
          // The rows are each entry's picture and label; the room between entries is the entry's own margin.
          rowGap: '0px',
          width: 'fill',
          maxWidth: tok('container.content'),
          marginInline: 'auto'
        },
        ...(hang.columns > 2 ? { tablet: { columns: 2 } } : {}),
        phone: { columns: 1 }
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
            paddingBlockStart: '0px',
            paddingBlockEnd: tok('space.xl'),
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

export const WORK_INDEX_LAYOUT = collectionLayout(
  {
    id: 'work-index',
    name: 'Work, hung on a line',
    description: 'Each project’s picture at its own proportions in three columns, standing on a common line, with its title and a small line of category, place and year under it.',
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
    description: 'Each work shown whole at its own proportions in three columns, standing on a common line, with its title and a small line of series, year and availability under it.',
    tags: ['artwork', 'artist', 'illustration', 'index', 'archive', 'series'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => index(b, { columns: 3, caption: ['year', 'availability'] })
);
