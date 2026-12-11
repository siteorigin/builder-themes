/**
 * Mullion's layouts for a collection of projects, works and services: the title and one line over the pictures, then
 * the text beside the project's facts, a way to enquire, and the links to the previous and next entry. Every section
 * reads the entry it is shown for through `{ $entry: field }`, so a new entry only needs its words and pictures.
 *
 * Two entry layouts share one structure. A project shows its pictures cropped to one ratio; an artwork shows each
 * whole, on a quiet ground, because cropping a painting changes it. Both read the same custom fields: `pictures` (the
 * pictures and their captions) and `facts` (rows of a label and a value).
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { pageLink } from '@catalogue/content-dsl';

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
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
    ]
  );
  return b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.xl') } } }, [row]);
}

/** The shared structure; `fit` is how the pictures sit in their frames and `enquiry` the closing call to action. */
function entry(b: ContentBuilder, fit: 'crop' | 'contain', enquiry: { heading: string; lead: string; label: string }): string[] {
  const intro = b.place('intro.page', {
    eyebrow: { $entry: 'categories' },
    heading: { $entry: 'title' },
    headingLevel: 'h1',
    lead: { $entry: 'excerpt' },
    showBreadcrumbs: false
  });
  const pictures = b.place(
    'media.gallery',
    { eyebrow: '', heading: '', lead: '', images: { $entry: 'field.pictures' } },
    { variant: { layout: 'sequence', fit }, name: 'Pictures' }
  );
  const text = b.place('content.text', { eyebrow: '', heading: '', body: { $entry: 'body' } }, { name: 'Text', variant: { layout: 'stacked' } });
  const facts = b.place('block.facts', { heading: 'Details', headingLevel: 'h2', items: { $entry: 'field.facts' } }, { name: 'Facts' });
  const split = b.place('layout.split', {}, { name: 'Text and facts', slots: { primary: [text], secondary: [facts] }, variant: { side: 'end', divider: 'line' } });
  const cta = b.place(
    'cta.banner',
    { eyebrow: '', heading: enquiry.heading, lead: enquiry.lead, primaryLabel: enquiry.label, primaryLink: pageLink('contact'), secondaryLabel: '' },
    { variant: { layout: 'start' } }
  );
  return [intro, pictures, split, cta, neighbours(b)];
}

export const PROJECT_LAYOUT = collectionLayout(
  {
    id: 'project',
    name: 'Project',
    description: 'The title, place and one line over a sequence of pictures with captions; the text beside the project’s facts; a way to enquire; and the previous and next projects.',
    tags: ['project', 'portfolio', 'case study', 'work', 'photography', 'architecture', 'interior', 'service'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => entry(b, 'crop', { heading: 'Planning something similar?', lead: 'Tell us where it is and when you would like to begin.', label: 'Start a conversation' })
);

export const ARTWORK_LAYOUT = collectionLayout(
  {
    id: 'artwork',
    name: 'Artwork',
    description: 'The title and series over the work shown whole, with its medium, size and availability beside the text, a way to ask about it, and the previous and next works.',
    tags: ['artwork', 'artist', 'illustration', 'painting', 'print', 'series', 'work'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => entry(b, 'contain', { heading: 'Ask about this work', lead: 'Availability, framing and shipping, or a commission in the same spirit.', label: 'Ask about a commission' })
);
