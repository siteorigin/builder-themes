/**
 * Mullion's layouts for a collection's index and its category pages: the work as captioned pictures, never boxed
 * cards. Each entry is one link: its picture, then a caption under it set like a gallery label (the title, then a
 * small line of what, where and when). The archive's own heading, filters and page links come before and after.
 *
 * Three hangs. Plates are large pictures in a sequence, most on nine of twelve columns with their label in the margin,
 * on one side and then the other, with a pair and a full-width plate between them, for buildings. In columns keeps every picture at its own proportions, as wide as its column, the columns
 * running down the page: large pictures in two for photographs, smaller ones in three for rooms. Hung on a line keeps
 * every picture at its own proportions, all at one height, as many to a row as fit, with one gutter between them and
 * the row's slack at its end (as a wall is hung), for artwork. Each reads the entry through `{ $item: field }`, so a
 * new entry needs only its words and its picture; a caption field the entry leaves empty, and its separator, are left
 * out.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** The caption line's fields after the category, in the order a label reads: what, where, when, and its standing. */
type CaptionField = 'place' | 'year' | 'status' | 'availability';

/**
 * How an index hangs: `plates`, one large picture to a row with its label in the margin; `columns`, two or three
 * columns that run down the page; `line`, every picture at one height. All keep each picture's own proportions.
 */
interface Hang {
  kind: 'plates' | 'columns' | 'line';
  /** How many columns, for `columns` (a tablet takes two and a phone one). */
  columns?: number;
  /** Whether a plate's margin shows the project's `front`, every one drawn at the same scale. */
  front?: boolean;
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

/** A line hang's picture height: a few pictures to a desktop row, two to a tablet's. */
const LINE_HEIGHT = { base: '18rem', tablet: '10.25rem' };

/**
 * One entry: its picture, then its title and the caption line, all one link to the entry's page. Hung on a line, the
 * entry is as wide as its picture (its label takes no width of its own and wraps to it), never narrower than 9rem.
 */
function entry(b: ContentBuilder, hang: Hang): string {
  const own = hang.kind === 'line';
  const picture = b.image('picture', { $item: 'featuredImage' }, {
    name: 'Picture',
    when: { $item: 'featuredImage' },
    styles: {
      base: own
        ? // Its own proportions at the row's one height, as wide as that makes it.
          // Its width is the picture's own, never a share of the entry's (which takes its width from the picture),
          // up to a 3:1 panorama; a wider one is shown whole inside that, from its start edge.
          { alignSelf: 'start', pointerEvents: 'auto', transition: 'opacity', customCss: `width: auto; height: ${LINE_HEIGHT.base}; max-width: min(100%, ${LINE_HEIGHT.base} * 3); object-fit: contain; object-position: 0% 100%` }
        : // As wide as its column at its own proportions; an upright picture in a wide one is cut at the screen's height.
          { width: 'fill', objectFit: 'cover', objectPosition: '50% 40%', pointerEvents: 'auto', transition: 'opacity', customCss: hang.kind === 'plates' ? 'height: auto; max-height: 46rem' : 'height: auto' },
      // One to a row on a phone, an upright picture may be as tall as it needs to fill the column (a 2:3 picture at
      // the phone's measure), so it is not shrunk beside the full-width landscapes above and below it.
      ...(!own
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
        base: { layout: 'stack', gap: tok('space.2xs'), paddingBlockStart: tok('space.sm'), pointerEvents: 'auto', customCss: { plates: hang.front ? 'order: 1; margin-block-end: -0.3em' : 'margin-block-end: -0.3em', columns: 'width: 100%', line: 'width: 0px; min-width: 100%' }[hang.kind] }
      }
    },
    [title, clip]
  );
  // A building's front stands over its label in the margin, its ground line the rule above the title. Every front is
  // drawn on the same measure of ground, so all of them down the page are at one scale. A phone sets it beside the words.
  const front = hang.front
    ? [
        b.image('front', { $item: 'field.front' }, {
          name: 'Front',
          when: { $item: 'field.front' },
          styles: {
            // The width of the margin, wherever it stands: a wider place never makes a building bigger.
            base: { objectFit: 'contain', pointerEvents: 'auto', customCss: 'height: auto; width: calc((min(100vw, var(--so-container-content) + 2 * var(--so-container-gutter)) - 2 * var(--so-container-gutter) - 3 * var(--so-grid-gutter)) / 4)' },
            tablet: { customCss: 'width: 16rem' },
            phone: { customCss: 'width: 64%' }
          }
        })
      ]
    : [];
  const margin = hang.front
    ? [
        b.el('margin', 'div', {
          name: 'Front and label',
          styles: {
            base: { layout: 'stack', gap: '0px', minWidth: '0px' },
            tablet: { paddingBlockStart: tok('space.md') },
            phone: { paddingBlockStart: tok('space.md') }
          }
        }, [...front, caption])
      ]
    : [caption];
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
      styles: hang.kind === 'columns'
        ? {
            // An inline block is never split between two columns.
            base: { pointerEvents: 'none', paddingBlockEnd: tok('space.3xl'), customCss: 'display: inline-block; width: 100%; vertical-align: top' },
            phone: { paddingBlockEnd: tok('space.2xl') }
          }
        : hang.kind === 'plates'
        ? {
            // A plate takes nine of the twelve columns with its label in the other three, on its foot. The base
            // stylesheet hangs the sequence over this (.so-archive + section > section).
            base: { pointerEvents: 'none', customCss: 'display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 1fr); column-gap: var(--so-grid-gutter); align-items: end; margin-block-end: var(--so-space-3xl)' },
            tablet: { customCss: 'grid-template-columns: minmax(0, 1fr)' },
            phone: { customCss: 'grid-template-columns: minmax(0, 1fr); margin-block-end: var(--so-space-2xl)' }
          }
        : {
            base: { pointerEvents: 'none', customCss: `display: flex; flex-direction: column; width: fit-content; min-width: 9rem; max-width: min(100%, ${LINE_HEIGHT.base} * 3); margin-block-end: var(--so-space-3xl)` },
            tablet: { customCss: `max-width: min(100%, ${LINE_HEIGHT.tablet} * 3)` },
            phone: { customCss: 'width: 100%; max-width: 100%; margin-block-end: var(--so-space-2xl)' }
          }
    },
    [picture, ...margin]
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
    // The base stylesheet knows a list of plates by its element.
    hang.kind === 'plates' ? 'section' : 'div',
    {
      name: 'Entries list',
      styles: {
        base:
          hang.kind === 'line'
            ? { layout: 'row', wrap: true, alignItems: 'start', columnGap: tok('space.xl'), rowGap: '0px', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }
            : { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...(hang.kind === 'columns' ? { customCss: `columns: ${hang.columns ?? 2}; column-gap: var(--so-space-xl)` } : {}) },
        ...(hang.kind === 'columns' ? { tablet: { customCss: 'columns: 2' }, phone: { customCss: 'columns: 1' } } : {}),
        ...(hang.kind === 'line' ? { tablet: { columnGap: tok('space.md') } } : {})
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
    name: 'Project plates, labels in the margin',
    description: 'Large plates at their own proportions, hung in a sequence: at the start, at the end, two unequal ones on a line, one across the page. The building’s front, when it is drawn, and the project’s title with a small line of category, place and status stand beside or under each.',
    tags: ['projects', 'portfolio', 'architecture', 'interior', 'index', 'archive', 'plates'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => index(b, { kind: 'plates', front: true, caption: ['place', 'status'] })
);

export const ROOM_INDEX_LAYOUT = collectionLayout(
  {
    id: 'room-index',
    name: 'Rooms, in columns',
    description: 'Each room’s picture at its own proportions in three columns that run down the page, with its title and a small line of category and place under it.',
    tags: ['rooms', 'interiors', 'interior design', 'portfolio', 'index', 'archive', 'plates'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => index(b, { kind: 'columns', columns: 3, caption: ['place'] })
);

export const WORK_INDEX_LAYOUT = collectionLayout(
  {
    id: 'work-index',
    name: 'Work, in two columns',
    description: 'Each project’s picture large and at its own proportions, in two columns that run down the page, with its title and a small line of category, place and year under it.',
    tags: ['work', 'portfolio', 'photography', 'index', 'archive', 'masonry'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => index(b, { kind: 'columns', columns: 2, caption: ['place', 'year'] })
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
  (b) => index(b, { kind: 'line', caption: ['year', 'availability'] })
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
        // One element further in than an index of works, which the base stylesheet hangs by how many there are.
        [b.el('rows', 'div', { name: 'Rows', styles: { base: { width: 'fill' } } }, [list])]
      )
    ];
  }
);

/**
 * Works at one scale: each print is as wide as its own centimetres make it, on a wall two metres across, hung on one
 * centre line, so the widest and the smallest are seen for what they are. A series page hangs its own the same way.
 */
export const SCALE_INDEX_LAYOUT = collectionLayout(
  {
    id: 'scale-index',
    name: 'Works, at one scale',
    description: 'Every work hung at the same scale from its own width and height, so a small print is small beside a large one, with its title, size, series and availability under it.',
    tags: ['artwork', 'artist', 'illustration', 'prints', 'index', 'archive', 'scale', 'size'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const availability = b.text('availability', 'p', { $item: 'field.availability' }, { name: 'Availability', when: { $item: 'field.availability' } });
    const work = b.place('media.work', {
      image: { $item: 'featuredImage' },
      width: { $item: 'field.width' },
      height: { $item: 'field.height' },
      heading: { $item: 'title' },
      series: { $item: 'categories' },
      link: { $item: 'entryLink' }
    }, { name: 'Work', slots: { details: [availability] } });
    const loop = b.repeat('entries', 'entries', [work], { name: 'Works on this page' });
    (b.nodes[loop] as { list: unknown }).list = { $archive: true };
    const wall = b.el(
      'wall',
      'div',
      {
        name: 'Wall',
        styles: {
          base: { layout: 'row', wrap: true, columnGap: tok('space.xl'), rowGap: tok('space.3xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', align: 'center', containerType: 'inline-size' },
          phone: { columnGap: tok('space.md'), rowGap: tok('space.2xl') }
        }
      },
      [loop]
    );
    return [
      b.el(
        'section',
        'section',
        {
          name: 'Works',
          styles: {
            base: { paddingBlockStart: '0px', paddingBlockEnd: tok('space.3xl'), paddingInline: tok('container.gutter'), customCss: 'margin-block-start: calc(var(--so-space-lg) * -1)' },
            phone: { paddingBlockEnd: tok('space.2xl'), customCss: 'margin-block-start: 0px' }
          }
        },
        [wall]
      )
    ];
  }
);

/** Rooms as bands of colour from edge to edge: each one's picture, then its main finish, its second and its accent. */
export const PALETTE_INDEX_LAYOUT = collectionLayout(
  {
    id: 'palette-index',
    name: 'Rooms, by their finishes',
    description: 'Each room as a band across the window, its picture and then its main finish, its second and its accent side by side, with its name and place under it.',
    tags: ['rooms', 'interiors', 'interior design', 'materials', 'colour', 'finishes', 'index', 'archive'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const room = b.place('media.room', {
      image: { $item: 'featuredImage' },
      mainFinish: { $item: 'field.mainFinish' },
      secondFinish: { $item: 'field.secondFinish' },
      accentFinish: { $item: 'field.accentFinish' },
      heading: { $item: 'title' },
      note: { $item: 'field.place' },
      link: { $item: 'entryLink' }
    }, { name: 'Room' });
    const loop = b.repeat('entries', 'entries', [room], { name: 'Rooms on this page' });
    (b.nodes[loop] as { list: unknown }).list = { $archive: true };
    return [
      b.el(
        'section',
        'section',
        {
          name: 'Rooms',
          styles: {
            base: { layout: 'stack', gap: tok('space.xl'), paddingBlockStart: '0px', paddingBlockEnd: tok('space.3xl'), customCss: 'margin-block-start: calc(var(--so-space-lg) * -1)' },
            phone: { paddingBlockEnd: tok('space.2xl'), customCss: 'margin-block-start: 0px' }
          }
        },
        [loop]
      )
    ];
  }
);

/** Stories as pairs: the picture everybody sat still for, and the one just after, whole and on one line. */
export const SEQUEL_INDEX_LAYOUT = collectionLayout(
  {
    id: 'sequel-index',
    name: 'Work, the pose and just after',
    description: 'Each story as two whole pictures side by side on one line, the first and the one after it, with its name and place over them and what was happening under each.',
    tags: ['work', 'portfolio', 'photography', 'stories', 'moments', 'pairs', 'index', 'archive'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const story = b.place('media.sequel', {
      image: { $item: 'field.before' },
      firstNote: { $item: 'field.beforeNote' },
      nextImage: { $item: 'field.after' },
      nextNote: { $item: 'field.afterNote' },
      heading: { $item: 'title' },
      note: { $item: 'field.place' },
      link: { $item: 'entryLink' }
    }, { name: 'Story' });
    const loop = b.repeat('entries', 'entries', [story], { name: 'Stories on this page' });
    (b.nodes[loop] as { list: unknown }).list = { $archive: true };
    const list = b.el('list', 'div', {
      name: 'Stories',
      styles: {
        base: { layout: 'stack', gap: tok('space.3xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' },
        phone: { gap: tok('space.2xl') }
      }
    }, [loop]);
    return [
      b.el('section', 'section', {
        name: 'Work',
        styles: {
          base: { paddingBlockStart: '0px', paddingBlockEnd: tok('space.3xl'), paddingInline: tok('container.gutter'), customCss: 'margin-block-start: calc(var(--so-space-lg) * -1)' },
          phone: { paddingBlockEnd: tok('space.2xl'), customCss: 'margin-block-start: 0px' }
        }
      }, [list])
    ];
  }
);
