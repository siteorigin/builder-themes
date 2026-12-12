/**
 * Mullion's layouts for a collection of projects, works and services, hung like a monograph: the title close above the
 * first picture, the pictures at their own proportions, then the notes beside the facts, the previous and next entry
 * and more of the work. Every section reads the entry it is shown for through `{ $entry: field }`, so a new entry only
 * needs its words and pictures.
 *
 * A project's, a room's and a service's pictures run as a sequence of plates and pairs; an artwork is shown whole with
 * its label beside it, because cropping a painting changes it. All read the same custom fields: `pictures` (the
 * pictures and their captions) and `facts` (rows of a label and a value).
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';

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
 * An artwork: the work shown whole, and beside it, as a label hangs beside a picture on a wall, its note and its
 * medium, size and availability, and the way to ask about it; the other works follow at their own proportions. A work with no picture yet shows its
 * note and facts alone.
 */
function artwork(b: ContentBuilder): string[] {
  const work = pictures(b, 'contain');
  const note = b.place('content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { name: 'Note', variant: { layout: 'stacked' } });
  const pair = b.place('layout.split', {}, {
    name: 'Work and label',
    slots: { primary: [work], secondary: [note, factRows(b), b.link('ask', pageLink('contact'), 'Ask about this work', 'text', { name: 'Enquiry' })] },
    variant: { side: 'start', divider: 'none' },
    // On a tablet the work takes seven columns, so its label keeps a reading measure beside it.
    overrides: { root: { base: { paddingBlockStart: '0px' } }, container: { base: { 'var:primaryShare': WORK_SHARE }, tablet: { 'var:primaryShare': 7 } }, secondary: { base: { gap: tok('space.xl') } } }
  });
  (b.nodes[pair] as { when?: unknown }).when = { $entry: 'field.pictures' };
  const alone = notes(b, '');
  (b.nodes[alone] as { unless?: unknown }).unless = { $entry: 'field.pictures' };
  return [header(b), pair, alone, ...more(b, WORK.more)];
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
    description: 'The title and series above the work, shown whole, with its note and its medium, size and availability beside it like a wall label; then the previous and next works, and more.',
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
