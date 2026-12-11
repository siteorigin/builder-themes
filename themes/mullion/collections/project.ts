/**
 * Mullion's layouts for a collection of projects, works and services: the title and one line over a ruled row of the
 * project's facts, then the pictures, the text, and the links to the previous and next entry. Every section
 * reads the entry it is shown for through `{ $entry: field }`, so a new entry only needs its words and pictures.
 *
 * Two entry layouts share one structure. A project shows its pictures cropped to one ratio; an artwork shows each
 * whole, on a quiet ground, because cropping a painting changes it. Both read the same custom fields: `pictures` (the
 * pictures and their captions) and `facts` (rows of a label and a value).
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

/** The previous and next links, ruled off at the foot of the page. */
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
          gap: tok('space.lg'),
          width: 'fill',
          maxWidth: tok('container.content'),
          marginInline: 'auto',
          paddingBlock: tok('space.lg'),
          borderBlockStart: tok('border.default')
        }
      }
    },
    [
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
      // Next keeps to the end of the row even when there is no previous entry before it.
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: `${TAP_TARGET}; margin-inline-start: auto` } })
    ]
  );
  return b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.xl') } } }, [row]);
}

/**
 * The shared structure; `fit` is how the pictures sit in their frames. The facts open the page as one ruled row under
 * the title, so status, place and year are read before the pictures; the text follows the pictures at a reading
 * measure. The site's footer carries the enquiry prompt.
 */
function entry(b: ContentBuilder, fit: 'crop' | 'contain'): string[] {
  // The title's own space below is dropped: the facts band's space is the one gap between the title's rule and the facts.
  const intro = b.place('intro.page', {
    eyebrow: { $entry: 'categories' },
    heading: { $entry: 'title' },
    headingLevel: 'h1',
    lead: { $entry: 'excerpt' },
    showBreadcrumbs: false
  }, { overrides: { root: { base: { paddingBlockEnd: '0px' } } } });
  const facts = b.place('block.facts', { heading: '', headingLevel: 'h2', items: { $entry: 'field.facts' } }, { name: 'Facts', variant: { layout: 'grid' } });
  const factsBand = b.place('layout.section', {}, { name: 'Facts band', slots: { content: [facts] }, variant: { spacing: 'compact' } });
  const pictures = b.place(
    'media.gallery',
    { eyebrow: '', heading: '', lead: '', images: { $entry: 'field.pictures' } },
    { variant: { layout: 'sequence', fit }, name: 'Pictures' }
  );
  const text = b.place('content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { name: 'Text', variant: { layout: 'stacked' } });
  return [intro, factsBand, pictures, text, neighbours(b)];
}

/**
 * An artwork: the work shown whole with its note beside it, as a label hangs beside a picture on a wall, so a tall
 * work does not leave the rest of the row empty. The facts still open the page under the title.
 */
function artwork(b: ContentBuilder): string[] {
  const [intro, factsBand, pictures, text, more] = entry(b, 'contain');
  // The work takes half the row, so a tall print's note sits a gutter from its edge rather than across an empty column.
  const pair = b.place('layout.split', {}, {
    name: 'Work and note',
    slots: { primary: [pictures], secondary: [text] },
    variant: { side: 'start', divider: 'none' },
    overrides: { container: { base: { 'var:primaryShare': 6 } } }
  });
  return [intro, factsBand, pair, more];
}

export const PROJECT_LAYOUT = collectionLayout(
  {
    id: 'project',
    name: 'Project',
    description: 'The title and one line over a ruled row of the project’s facts, then a sequence of pictures with captions, the text, and the previous and next projects.',
    tags: ['project', 'portfolio', 'case study', 'work', 'photography', 'architecture', 'interior', 'service'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => entry(b, 'crop')
);

export const ARTWORK_LAYOUT = collectionLayout(
  {
    id: 'artwork',
    name: 'Artwork',
    description: 'The title and series over a ruled row of the work’s medium, size and availability, then the work shown whole with its note beside it, and the previous and next works.',
    tags: ['artwork', 'artist', 'illustration', 'painting', 'print', 'series', 'work'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => artwork(b)
);
