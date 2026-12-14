/**
 * Mullion's layouts for a collection of projects, works and services, hung like a monograph: the title close above the
 * first picture, the pictures at their own proportions, then the notes beside the facts, the previous and next entry
 * and more of the work. Every section reads the entry it is shown for through `{ $entry: field }`, so a new entry only
 * needs its words and pictures.
 *
 * Projects, rooms and services use plates and pairs. A photographer tells a session frame by frame. Each reads
 * `pictures` with their captions. An artwork hangs on the wall and opens for inspection from the same featured
 * picture. Its `details` point to places on the print or carry pictures from the studio.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';

/** The previous and next links: the entry's last line, ruled off, before more of the work. */
function neighbours(b: ContentBuilder): string {
  const row = b.el(
    'more-row',
    'div',
    {
      name: 'Links',
      collapseEmpty: true,
      styles: {
        base: {
          layout: 'row',
          wrap: true,
          justify: 'space-between',
          // Wrapped on a phone, the two lines stay one bar: the 44px targets already keep them apart.
          columnGap: tok('space.lg'),
          rowGap: '0px',
          width: 'fill',
          maxWidth: tok('container.content'),
          marginInline: 'auto',
          paddingBlockStart: tok('space.md'),
          borderBlockStart: tok('border.default')
        }
      }
    },
    [
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
      // Next always keeps the end of the line, as a book's next page does, alone or wrapped under Previous on a phone.
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: `${TAP_TARGET}; margin-inline-start: auto; text-align: end` } })
    ]
  );
  return b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter') } } }, [row]);
}

/**
 * The title block: the category and title at the start of the row and the one line at its end, close above the first
 * picture, so the work is on the first screen. The facts wait beside the notes.
 */
function header(b: ContentBuilder): string {
  return b.place(
    'intro.page',
    { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: false },
    {
      name: 'Title',
      // The first picture's edge is the line under the title, so the title block's own rule goes.
      overrides: {
        root: { base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.xl') }, phone: { paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.lg') } },
        content: { base: { borderBlockEnd: 'none', paddingBlockEnd: '0px' } }
      }
    }
  );
}

/** The facts as compact ruled rows, as a gallery label or a drawing's title block; left out with none. */
function factRows(b: ContentBuilder): string {
  const id = b.place('block.facts', { heading: '', headingLevel: 'h2', items: { $entry: 'field.facts' } }, { name: 'Facts', variant: { layout: 'compact' } });
  (b.nodes[id] as { when?: unknown }).when = { $entry: 'field.facts' };
  return id;
}

/** The pictures, straight after the title block; the notes after them bring their own room. */
function pictures(b: ContentBuilder, fit: 'crop' | 'contain'): string {
  return b.place(
    'media.gallery',
    { eyebrow: '', heading: '', lead: '', images: { $entry: 'field.pictures' } },
    { variant: { layout: 'sequence', fit }, name: 'Pictures', overrides: { root: { base: { paddingBlockStart: '0px', paddingBlockEnd: '0px' } } } }
  );
}

/** The words a kind of entry is told in: the label over its text, and the heading over more of its kind. */
interface Wording {
  notes: string;
  more: string;
}
const WORK: Wording = { notes: 'Notes', more: 'More work' };
const SERVICE: Wording = { notes: 'How it works', more: 'Other services' };

/** The share of twelve columns the notes take beside the facts. */
const NOTES_SHARE = 7;

/** The entry's text under its label, beside its facts: what the pictures were for, then the particulars. */
function notes(b: ContentBuilder, label: string): string {
  const text = b.place('content.text', { eyebrow: label, heading: '', body: { $entry: 'body' } }, { name: 'Notes', variant: { layout: 'stacked' } });
  // An entry with no text of its own shows no Notes label over nothing.
  (b.nodes[text] as { when?: unknown }).when = { $entry: 'body' };
  return b.place('layout.split', {}, {
    name: 'Notes and facts',
    slots: { primary: [text], secondary: [factRows(b)] },
    variant: { side: 'start', divider: 'none' },
    overrides: {
      root: { base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.3xl') }, phone: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.2xl') } },
      container: { base: { 'var:primaryShare': NOTES_SHARE }, phone: { rowGap: tok('space.xl') } }
    }
  });
}

/**
 * The way on: the previous and next links first, then up to three other entries as captioned pictures at their own
 * proportions (the list leaves out the entry it is on). A collection of one shows neither.
 */
function more(b: ContentBuilder, heading: string): string[] {
  const list = b.place(
    'blog.posts',
    {
      eyebrow: '',
      heading,
      headingLevel: 'h2',
      lead: '',
      collection: '',
      count: 3,
      columns: '3',
      imageShape: 'auto',
      showExcerpt: false,
      showDate: false,
      showAuthor: false,
      showCategories: true
    },
    { name: heading, variant: { layout: 'masonry', phone: 'rows' }, overrides: { root: { base: { paddingBlockStart: tok('space.2xl') }, phone: { paddingBlockStart: tok('space.xl') } } } }
  );
  (b.nodes[list] as { when?: unknown }).when = { $entry: 'entryNavLabel' };
  return [neighbours(b), list];
}

/** A project (or a service): the title, the pictures, the notes beside the facts, more of the same. */
function entry(b: ContentBuilder, words: Wording): string[] {
  return [header(b), pictures(b, 'crop'), notes(b, words.notes), ...more(b, words.more)];
}

/**
 * An artwork: hung on a wall at its true size over a table of a known width, its name and label under it; then the
 * same work as large as the screen allows, the artist's note, the previous and next works and more of them.
 */
function artwork(b: ContentBuilder): string[] {
  const wall = b.place(
    'media.wall',
    {
      heading: { $entry: 'title' },
      headingLevel: 'h1',
      facts: { $entry: 'field.facts' },
      image: { $entry: 'featuredImage' },
      width: { $entry: 'field.width' },
      height: { $entry: 'field.height' },
      furniture: sampleImage('ac-table'),
      furnitureWidth: 140,
      scaleNote: 'Table shown at the same scale',
      showFurnitureWidth: true,
      year: { $entry: 'field.year' },
      linkLabel: 'Ask about this work',
      link: pageLink('contact')
    },
    { name: 'On the wall', overrides: { labelBand: { base: { paddingBlockEnd: tok('space.xs') } } } }
  );
  // The availability is a choice, which only text shows as its label (a text property takes text alone), so it closes
  // the label from just under the wall's paper, set as the label's own lines: in their column from the width at which
  // the wall sets them beside the heading (its 44rem container query, the column's width and gutters), at the start
  // below it.
  const availability = b.el(
    'availability',
    'div',
    {
      name: 'Availability',
      when: { $entry: 'field.availability' },
      styles: { base: { background: tok('color.surface'), color: tok('color.text'), paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.2xl') } }
    },
    [
      b.el('availability-column', 'div', { name: 'Label column', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
        b.text('availability-value', 'p', { $entry: 'field.availability' }, {
          name: 'Availability',
          styles: {
            base: {
              width: '24em',
              maxWidth: '100%',
              marginInlineStart: 'clamp(0px, calc((100% + 2 * var(--so-container-gutter) - 44rem) * 1000), calc(100% - 24em))',
              textStyle: tok('text.body')
            }
          }
        })
      ])
    ]
  );
  const close = b.place(
    'media.detail',
    {
      eyebrow: '',
      heading: '',
      headingLevel: 'h1',
      lead: '',
      image: { $entry: 'featuredImage' },
      caption: { $entry: 'title' },
      details: { $entry: 'field.details' },
      listLabel: 'Details of the work'
    },
    {
      name: 'Up close',
      variant: { layout: 'side' },
      overrides: { root: { base: { background: tok('color.surface'), paddingBlockStart: '0px', paddingBlockEnd: tok('space.3xl') } } }
    }
  );
  const note = b.place('content.text', { eyebrow: '', heading: { $entry: 'excerpt' }, body: { $entry: 'body' } }, { name: 'Note', variant: { layout: 'default' }, overrides: { container: { base: { 'var:headingShare': 6 } } } });
  (b.nodes[note] as { when?: unknown }).when = { $entry: 'body' };
  return [wall, availability, close, note, ...more(b, WORK.more)];
}

/** The photographer's own note after the last frame, large, with the place and the year under it. */
function afterword(b: ContentBuilder): string {
  const imprint = b.el(
    'imprint',
    'div',
    { name: 'Place and year', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), rowGap: '0px', textStyle: tok('text.small'), color: tok('color.muted') } } },
    [b.text('place', 'span', { $entry: 'field.place' }, { name: 'Place', when: { $entry: 'field.place' } }), b.text('year', 'span', { $entry: 'field.year' }, { name: 'Year', when: { $entry: 'field.year' } })]
  );
  const inner = b.el(
    'afterword-inner',
    'div',
    { name: 'Note and imprint', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } },
    [b.rich('note', { $entry: 'body' }, { name: 'Note', when: { $entry: 'body' }, styles: { base: { textStyle: tok('text.h2'), maxWidth: '26em', customCss: 'text-wrap: pretty' }, phone: { textStyle: tok('text.lead') } } }), imprint]
  );
  return b.el('afterword', 'div', { name: 'Photographer’s note', collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.3xl') }, phone: { paddingBlockStart: '0px', paddingBlockEnd: tok('space.2xl') } } }, [inner]);
}

/** The sessions before and after, by name, as large as a headline: the next story is the way on. */
function onward(b: ContentBuilder): string {
  const step = (side: 'prev' | 'next', name: string) =>
    b.link(side, { $entry: `${side}Entry` }, { $entry: `${side}Entry.title` }, 'plain', {
      name,
      when: { $entry: `${side}Entry` },
      ariaLabel: { $entry: `${side}Entry.label` },
      icon: side === 'prev' ? 'arrow-left' : 'arrow-right',
      iconPosition: side === 'prev' ? 'start' : 'end',
      styles: { base: { textStyle: tok('text.h1'), customCss: `${TAP_TARGET}${side === 'next' ? '; margin-inline-start: auto; text-align: end' : ''}` }, phone: { textStyle: tok('text.h3') } }
    });
  const row = b.el(
    'onward-row',
    'div',
    { name: 'Links', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, justify: 'space-between', columnGap: tok('space.lg'), rowGap: tok('space.xs'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') } } },
    [step('prev', 'Previous session'), step('next', 'Next session')]
  );
  return b.el('onward', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, when: { $entry: 'entryNavLabel' }, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.2xl') } } }, [row]);
}

/**
 * A photographer's session, told in the order it happened: the first frame across the window, the title and its line after
 * it, then each later frame after the words that lead to it. The photographer's note closes it, with the sessions either
 * side named large.
 */
function session(b: ContentBuilder): string[] {
  const story = b.place(
    'media.gallery',
    { eyebrow: '', heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, images: { $entry: 'field.pictures' } },
    { variant: { layout: 'story' }, name: 'The session' }
  );
  return [story, afterword(b), onward(b)];
}

export const PROJECT_LAYOUT = collectionLayout(
  {
    id: 'project',
    name: 'Project',
    description: 'The title and one line close above the project’s pictures, which run as plates and pairs at their own proportions with captions; then the notes beside the facts, the previous and next projects, and more work.',
    tags: ['project', 'portfolio', 'case study', 'work', 'photography', 'architecture', 'interior', 'service'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => entry(b, WORK)
);

export const SESSION_LAYOUT = collectionLayout(
  {
    id: 'session',
    name: 'Session',
    description: 'The first picture across the window with the title after it, then every later picture after its caption, set large, as the session went; then the photographer’s note with the place and year, and the sessions before and after by name.',
    tags: ['photography', 'session', 'story', 'portrait', 'project', 'portfolio'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => session(b)
);

export const SERVICE_LAYOUT = collectionLayout(
  {
    id: 'service',
    name: 'Service',
    description: 'The service’s name and one line above a picture from that kind of work, then how it works beside what it suits, includes and costs, the previous and next services, and the others.',
    tags: ['service', 'services', 'offer', 'interior', 'consultation', 'studio'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => entry(b, SERVICE)
);

export const ARTWORK_LAYOUT = collectionLayout(
  {
    id: 'artwork',
    name: 'Artwork',
    description: 'Hang a work above a table for scale, then show it whole with details to explore, a studio note and links to neighbouring works.',
    tags: ['artwork', 'artist', 'illustration', 'painting', 'print', 'series', 'work'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => artwork(b)
);

export const ROOM_LAYOUT = collectionLayout(
  {
    id: 'room',
    name: 'Room',
    description: 'The room’s name and one line close above its pictures, the room and then its details at their own proportions; then the notes beside the materials and palette, the previous and next projects, and more rooms.',
    tags: ['interior', 'interiors', 'room', 'project', 'portfolio', 'materials', 'details'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => entry(b, WORK)
);

/**
 * A room: its finishes edge to edge in the amounts it uses them, with its name under them; then the room itself, why
 * each finish went where it did, the previous and next projects and more rooms.
 */
function palette(b: ContentBuilder): string[] {
  const board = b.place(
    'media.finishes',
    { heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, finishes: { $entry: 'field.finishes' }, note: { $entry: 'field.place' } },
    { name: 'Finishes' }
  );
  const gutter = { paddingInline: tok('container.gutter') };
  const room = b.el('room', 'div', { name: 'The room', when: { $entry: 'featuredImage' }, styles: { base: { ...gutter, width: 'fill' } } }, [
    b.el('room-inner', 'figure', { name: 'Picture and caption', styles: { base: { layout: 'stack', gap: tok('space.sm'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      // An upright picture is cut to its lower part, where the furniture stands; a phone shows it whole.
      b.image('room-picture', { $entry: 'featuredImage' }, { name: 'The room', styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', objectPosition: '50% 78%' }, phone: { aspectRatio: 'auto' } } }),
      b.text('room-caption', 'figcaption', { $entry: 'field.view' }, { name: 'Caption', when: { $entry: 'field.view' }, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } })
    ])
  ]);
  const why = b.rich('why', { $entry: 'body' }, { name: 'Why', when: { $entry: 'body' }, styles: { base: { textStyle: tok('text.h3'), maxWidth: '24em', customCss: 'text-wrap: pretty' }, phone: { textStyle: tok('text.lead') } } });
  const closer = b.place('layout.split', {}, {
    name: 'Detail and reasons',
    slots: { primary: [pictures(b, 'crop')], secondary: [why, factRows(b)] },
    variant: { side: 'start', divider: 'none' },
    overrides: {
      root: { base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.3xl') }, phone: { paddingBlockEnd: tok('space.2xl') } },
      container: { base: { 'var:primaryShare': 5 }, phone: { rowGap: tok('space.xl') } },
      secondary: { base: { gap: tok('space.2xl') }, phone: { gap: tok('space.xl') } }
    }
  });
  return [board, room, closer, ...more(b, 'More rooms')];
}

export const PALETTE_LAYOUT = collectionLayout(
  {
    id: 'palette',
    name: 'Room and its finishes',
    description: 'The room’s finishes laid edge to edge, each as large as its share of the room, with its name and theirs under them; then the room, its details beside the notes and the facts, the previous and next projects, and more rooms.',
    tags: ['interior', 'interiors', 'room', 'materials', 'finishes', 'colour', 'palette', 'project', 'portfolio'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => palette(b)
);
