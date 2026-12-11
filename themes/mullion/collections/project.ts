/**
 * Mullion's layouts for a collection of projects, works and services, hung like a monograph spread: a title block with
 * the facts beside the title, the pictures at their own proportions straight after it, the notes, then the previous and
 * next entry and more of the work. Every section reads the
 * entry it is shown for through `{ $entry: field }`, so a new entry only needs its words and pictures.
 *
 * Two entry layouts share one structure. A project's pictures run as a sequence of plates and pairs; an artwork is
 * shown whole on a quiet ground with its note beside it, because cropping a painting changes it. Both read the same
 * custom fields: `pictures` (the pictures and their captions) and `facts` (rows of a label and a value).
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';

/** The share of twelve columns the title takes beside the facts. */
const TITLE_SHARE = 6;
/** The share an artwork takes beside its note. */
const WORK_SHARE = 8;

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
 * The title block: the category, title and one line in the first half of the row, and the facts in the second as
 * compact ruled rows, as a gallery label or a drawing's title block. Phones stack them, title first, with less room
 * above, so the first picture still shows in the first screen.
 */
function header(b: ContentBuilder): string {
  const intro = b.place(
    'intro.page',
    { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: false },
    // The facts' firm rule is the block's one line here, so the title block's own closing rule and room go.
    { overrides: { content: { base: { borderBlockEnd: 'none', paddingBlockEnd: '0px' } } } }
  );
  const facts = b.place('block.facts', { heading: '', headingLevel: 'h2', items: { $entry: 'field.facts' } }, { name: 'Facts', variant: { layout: 'compact' } });
  return b.place('layout.split', {}, {
    name: 'Title and facts',
    slots: { primary: [intro], secondary: [facts] },
    variant: { side: 'start', divider: 'none' },
    overrides: {
      root: {
        base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.xl') },
        phone: { paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.lg') }
      },
      container: { base: { 'var:primaryShare': TITLE_SHARE }, phone: { rowGap: tok('space.md') } }
    }
  });
}

/** The pictures, straight after the title block; the notes after them bring their own room. */
function pictures(b: ContentBuilder, fit: 'crop' | 'contain', layout: 'sequence' | 'staggered' = 'sequence'): string {
  return b.place(
    'media.gallery',
    { eyebrow: '', heading: '', lead: '', images: { $entry: 'field.pictures' } },
    { variant: { layout, fit }, name: 'Pictures', overrides: { root: { base: { paddingBlockStart: '0px', paddingBlockEnd: '0px' } } } }
  );
}

/** The words a kind of entry is told in: the label over its text, and the heading over more of its kind. */
interface Wording {
  notes: string;
  more: string;
}
const WORK: Wording = { notes: 'Notes', more: 'More work' };
const SERVICE: Wording = { notes: 'How it works', more: 'Other services' };

/** The entry's text under its label, on the start edge with the title, at a reading measure; left out with no text. */
function notes(b: ContentBuilder, label: string): string {
  // A few lines under a label: a band a little narrower than a section's, so they stay with the pictures above.
  const id = b.place('content.text', { eyebrow: label, heading: '', body: { $entry: 'body' } }, {
    name: 'Notes',
    variant: { layout: 'stacked' },
    overrides: { root: { base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.2xl') }, phone: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.xl') } } }
  });
  // An entry with no text of its own shows no Notes label over nothing.
  (b.nodes[id] as { when?: unknown }).when = { $entry: 'body' };
  return id;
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

/** A project (or a service): title and facts, the pictures, the notes, more of the same. */
function entry(b: ContentBuilder, words: Wording): string[] {
  return [header(b), pictures(b, 'crop'), notes(b, words.notes), ...more(b, words.more)];
}

/**
 * A room: title and facts, then the room and its details hung large and small on alternate sides (the staggered
 * gallery), as an interior is shown: the whole room, then what it is made of up close. Then the notes and more rooms.
 */
function room(b: ContentBuilder): string[] {
  return [header(b), pictures(b, 'crop', 'staggered'), notes(b, WORK.notes), ...more(b, WORK.more)];
}

/**
 * An artwork: the work shown whole with its note beside it, as a label hangs beside a picture on a wall, so a tall
 * work does not leave the rest of the row empty; the other works follow at their own proportions. A work with no
 * picture yet shows its note alone, on the title's edge at a reading measure, rather than beside an empty bay.
 */
function artwork(b: ContentBuilder): string[] {
  const work = pictures(b, 'contain');
  const note = b.place('content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { name: 'Note', variant: { layout: 'stacked' } });
  const alone = b.place('content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { name: 'Note', variant: { layout: 'stacked' }, overrides: { root: { base: { paddingBlockStart: '0px' } } } });
  (b.nodes[alone] as { unless?: unknown }).unless = { $entry: 'field.pictures' };
  // The work takes two thirds of the row, so a wide piece is shown large; an upright one stands in the middle of its
  // bay, the note beside it like a label on the wall.
  const pair = b.place('layout.split', {}, {
    name: 'Work and note',
    slots: { primary: [work], secondary: [note] },
    variant: { side: 'start', divider: 'none' },
    // On a tablet the work takes seven columns, so its note keeps a reading measure beside it.
    overrides: { root: { base: { paddingBlockStart: '0px' } }, container: { base: { 'var:primaryShare': WORK_SHARE }, tablet: { 'var:primaryShare': 7 } } }
  });
  (b.nodes[pair] as { when?: unknown }).when = { $entry: 'field.pictures' };
  return [header(b), pair, alone, ...more(b, WORK.more)];
}

export const PROJECT_LAYOUT = collectionLayout(
  {
    id: 'project',
    name: 'Project',
    description: 'The title and one line beside the project’s facts across a hairline, then its pictures as plates and pairs at their own proportions with captions, the notes, more work, and the previous and next projects.',
    tags: ['project', 'portfolio', 'case study', 'work', 'photography', 'architecture', 'interior', 'service'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => entry(b, WORK)
);

export const SERVICE_LAYOUT = collectionLayout(
  {
    id: 'service',
    name: 'Service',
    description: 'The service’s name and one line beside what it suits, includes and costs across a hairline, then a picture from that kind of work, how it works, the other services, and the previous and next services.',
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
    description: 'The title and series beside the work’s medium, size and availability across a hairline, then the work shown whole with its note beside it, more works, and the previous and next works.',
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
    description: 'The title and one line beside the room’s facts across a hairline, then the room and its details as large and small pictures on alternate sides, the notes, more rooms, and the previous and next projects.',
    tags: ['interior', 'interiors', 'room', 'project', 'portfolio', 'materials', 'details'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => room(b)
);
