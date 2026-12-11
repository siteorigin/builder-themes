/**
 * The pieces Octavo's entry pages share: a ruled header with kicker, headline, deck and a line of facts, a reading
 * column, a related-reading strip and the previous and next links. Every element reads the entry it is shown for
 * through `{ $entry: field }`, so each page starts as a complete publication page that the author then edits like any
 * other. Nothing here needs a picture: every part that reads a field is shown only while the entry has it.
 */
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { StyleProps } from '@shared/types';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words aligned in it, however short an author's link text makes it. */
export const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';

/** One centred column of the reading width, with the page's gutters at its sides. */
export const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });

/** A wider column, for pages whose figure or facts sit beside their text. */
export const wide = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });

export interface MetaCell {
  id: string;
  field: string;
  name: string;
  /** Set for a date field: the machine-readable value of its time element. */
  datetime?: boolean;
  /** Words before the value ("Format"), for a fact; left out for a date or a name. */
  label?: string;
}

/** A line of small facts on one baseline, each shown only while the entry has it, with no stray separators. */
export function metaLine(b: ContentBuilder, id: string, name: string, cells: MetaCell[]): string {
  return b.el(id, 'p', { name, collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), rowGap: tok('space.2xs'), textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'font-variant-numeric: tabular-nums' } } }, cells.map((c) =>
    b.text(c.id, 'span', { $entry: c.field }, { name: c.name, when: { $entry: c.field }, ...(c.datetime ? { datetime: { $entry: c.field } } : {}) })
  ));
}

export interface HeaderOptions {
  /** The entry field shown above the headline as a kicker (a topic, an issue number). */
  kicker?: string;
  meta?: MetaCell[];
  /** A picture or portrait beside the header's text; the header is complete without it. */
  figure?: { field: string; shape: 'wide' | 'square' | 'cover' };
  maxWidth?: 'reading' | 'content';
}

/**
 * The page's header: kicker, headline, deck and facts, hung left on the reading column. The masthead's strong rule
 * above it is the page's one heavy line, so the header opens on space, not on a second rule. With `figure`, a small
 * square picture (an episode's artwork) sits at the start of the column, beside the text from tablet up.
 */
export function entryHeader(b: ContentBuilder, o: HeaderOptions = {}): string {
  const text = [
    ...(o.kicker ? [b.text('kicker', 'p', { $entry: o.kicker }, { name: 'Kicker', when: { $entry: o.kicker }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } })] : []),
    b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
    b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Deck', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
    ...(o.meta?.length ? [metaLine(b, 'meta', 'Facts', o.meta)] : [])
  ];
  const band = { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') };
  if (!o.figure) {
    return b.el('header', 'header', { name: 'Header', styles: { base: band } }, [
      b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, text)
    ]);
  }
  const f = o.figure;
  return b.el('header', 'header', { name: 'Header', styles: { base: band } }, [
    b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ layout: 'row', wrap: true, gap: tok('space.lg'), align: 'start' }) } }, [
      b.image('art', { $entry: f.field }, { name: 'Artwork', when: { $entry: f.field }, styles: { width: '176px', radius: tok('radius.sm'), aspectRatio: '1 / 1', customCss: 'max-width: 100%; flex: 0 0 auto' } }),
      b.el('header-text', 'div', { name: 'Title and facts', styles: { base: { layout: 'stack', gap: tok('space.md'), customCss: 'flex: 1 1 18rem; min-width: 0' } } }, text)
    ])
  ]);
}

/**
 * The cover or figure, shown only while the entry has one: as wide as the page's content, in a 16:9 band so the opening
 * paragraph is never more than a short scroll away.
 */
export function figure(b: ContentBuilder, field = 'featuredImage'): string {
  return b.el('figure-band', 'div', { name: 'Figure', collapseEmpty: true, styles: { base: { paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('figure-column', 'div', { name: 'Figure column', collapseEmpty: true, styles: { base: column({ maxWidth: tok('container.content') }) } }, [
      b.image('image', { $entry: field }, { name: 'Cover', when: { $entry: field }, styles: { width: 'fill', radius: tok('radius.sm'), aspectRatio: '16 / 9' } })
    ])
  ]);
}

/** The reading text, and the entry's topics or people under it as links to their archives. */
export function reading(b: ContentBuilder, tagsLabel?: string): string {
  return b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlockEnd: tok('space.lg'), paddingInline: tok('container.gutter') } } }, [
    b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
      b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
      b.el('terms', 'div', { name: tagsLabel ?? 'Tags', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.default') } } }, [
        ...(tagsLabel ? [b.text('terms-label', 'p', tagsLabel, { name: 'Label', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } })] : []),
        b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
      ])
    ])
  ]);
}

/** More from the same collection, never the entry itself: the Builder's feed leaves it out on an entry's own page. */
export function related(b: ContentBuilder, heading: string, layout: 'rows' | 'ledger' | 'grid' = 'rows', count = 3, showAuthor = true): string {
  return b.place('blog.posts', { heading, eyebrow: '', count, collection: '', showAuthor }, { id: 'related', variant: { layout, tone: 'muted' } });
}

/**
 * Previous and next entries, closing the reading column before any related band: each a full fingertip tall, with its
 * direction already in its label, quiet sans links (no resting underline; the hover underlines), previous at the start
 * and next always at the end. `inline` places it inside a layout's own text column, at that column's width.
 */
export function neighbours(b: ContentBuilder, measure: 'reading' | 'inline' = 'reading'): string {
  const span = measure === 'inline' ? (extra: Record<string, unknown>) => ({ layout: 'stack', width: 'fill', ...extra }) : column;
  const band: StyleProps = measure === 'inline' ? { paddingBlockStart: tok('space.lg') } : { paddingBlockStart: 0, paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') };
  const link = { textStyle: tok('text.small'), color: tok('color.text'), customCss: `${TAP_TARGET}; max-width: 100%` };
  // The reading above already ends on its own space, so the links sit right under it and leave room before the band.
  return b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: band } }, [
    b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: span({ layout: 'row', wrap: true, justify: 'space-between', columnGap: tok('space.lg'), rowGap: tok('space.2xs') }) } }, [
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'plain', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: link }),
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'plain', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { ...link, customCss: `${link.customCss}; margin-inline-start: auto` } })
    ])
  ]);
}
