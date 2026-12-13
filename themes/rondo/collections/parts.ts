/**
 * The parts Rondo's collection layouts share, drawn differently by each kit (the close takes a shape):
 *
 * - an index opens with a lead stepped to the right half (the Builder sets the collection's name as the page's h1
 *   above it), or at the start edge under the Builder's filters when the collection shows them, then a list opened by
 *   the heavy ink rule;
 * - an entry closes with an enquiry (a sentence and one link to the kit's enquiry page), then the previous
 *   and next entries under the ink rule, the next one the large closing move: a label over its title at h2 size
 *   with an arrow, the whole block one link, and the previous one a small text link (the large move itself on the last
 *   entry), then a link back to the whole index. Each entry link vanishes at the ends.
 */
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { LinkValue, ResponsiveStyles } from '@shared/types';

/** A link that fills a 44px tap target, its words at the start edge, however short they are. */
export const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: flex-start; min-height: 44px; min-width: 44px';

/** The page's content width, centred inside the section's gutter. */
export const WIDTH = { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } as const;

/** A label over a value, for a fact of an index row; the whole fact goes when its field is empty. */
export function rowFact(b: ContentBuilder, id: string, label: string, field: string): string {
  return b.el(id, 'div', { name: label, when: { $item: field }, styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
    b.text(`${id}-label`, 'dt', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
    b.text(`${id}-value`, 'dd', { $item: field }, { name: label, styles: { textStyle: tok('text.small'), marginInline: '0', customCss: 'text-wrap: pretty' } })
  ]);
}

/** A row's facts in a ruled strip, as many to a line as fit; gone when every fact is. */
export function rowFacts(b: ContentBuilder, id: string, facts: string[]): string {
  return b.el(
    id,
    'dl',
    {
      name: 'Facts',
      collapseEmpty: true,
      styles: { base: { layout: 'grid', gridTemplate: 'repeat(auto-fit, minmax(9rem, 1fr))', columnGap: tok('space.lg'), rowGap: tok('space.sm'), paddingBlockStart: tok('space.sm'), borderBlockStart: tok('border.default') }, phone: { gridTemplate: 'repeat(2, minmax(0, 1fr))' } }
    },
    facts
  );
}

/**
 * A rule that opens a list or the entry nav: the strong border, drawn at the site’s rule weight on its top edge alone. Spread into an
 * element's base styles.
 */
export const OPENING_RULE = { borderBlockStart: tok('border.strong'), customCss: 'border-width: var(--so-space-rule) 0 0' } as const;

/**
 * What makes an index row one link to its entry: the whole row (picture, title, facts and cue) is the link, named by
 * the entry's title, so a keyboard meets each entry once and a click anywhere on the row, the picture included, goes
 * there. It is an interaction group, so the cue answers the pointer anywhere over the row. Spread into the row's options.
 */
export const ROW_LINK = { link: { $item: 'entryLink' }, ariaLabel: { $item: 'title' }, interactionGroup: true } as const;

/** The row's title: plain heading text, since the whole row is the link (ROW_LINK). */
export const rowTitle = (b: ContentBuilder, id: string, tag: 'h2' | 'h3', textStyle: string) =>
  b.text(id, tag, { $item: 'title' }, { name: 'Title', styles: { textStyle: tok(textStyle), minWidth: '0', overflowWrap: 'break-word' } });

/**
 * The cue at the foot of a row: words and an arrow in the brand colour, saying where the row goes. It is not a link of
 * its own (the row is), and it underlines while the pointer is anywhere over the row.
 */
export const rowCue = (b: ContentBuilder, id: string, label: string, color: string | { token: string } = tok('color.brand')) =>
  b.el(
    id,
    'div',
    {
      name: label,
      styles: {
        base: { layout: 'row', align: 'center', gap: tok('space.xs'), color, customCss: 'text-underline-offset: 0.2em' },
        'base:groupHover': { textDecorationLine: 'underline' }
      }
    },
    [b.text(`${id}-text`, 'span', label, { name: `${label} text` }), b.icon(`${id}-arrow`, 'arrow-right', { styles: { flexShrink: 0 } })]
  );

/**
 * The index's opening: the lead (and an optional note on its own line) stepped to the right half from tablet up, the
 * full width on a phone. The collection's name is the Builder's h1 above it, so this adds no heading. The Builder's
 * archive heading ends in a space.3xl padding of its own; the lead rises into it, so it sits a small step under the
 * heading (space.md) and reads with it as one opening rather than an island, then space.xl down to the list's rule.
 * An archive whose collection shows filters (`filters: true`) has the Builder's filter row between the heading and the
 * lead; the lead is stepped the same way under it, so every index opens on the same two lines whether or not it
 * filters. It rises one spacing step (space.xl) into the Builder's space.3xl padding under the filters, so it sits
 * close to them rather than across a gap. The "Clear all" in the filter row is hidden until a filter is set
 * (base.css), and the rise is less than that padding, so nothing it shows reaches the lead.
 * `flush` sets it at the page's start edge instead, straight under the filters.
 * Keep the lead to one sentence: at most two lines in the right half.
 */
export function archiveLead(b: ContentBuilder, lead: string, opts: { note?: string; filters?: boolean; flush?: boolean } = {}): string {
  const rise = opts.filters
    ? { customCss: 'margin-block-start: calc(-1 * var(--so-space-xl))' }
    : { customCss: 'margin-block-start: calc(var(--so-space-md) - var(--so-space-3xl))' };
  const step: ResponsiveStyles = opts.flush ? { base: { layout: 'stack', gap: tok('space.sm') } } : { base: { layout: 'stack', gap: tok('space.sm'), width: '50%', marginInlineStart: 'auto' }, tablet: { width: '75%' }, phone: { width: 'fill' } };
  return b.el('lead', 'div', { name: 'Lead', styles: { base: { paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter'), ...rise } } }, [
    b.el('lead-frame', 'div', { name: 'Lead frame', styles: { base: { ...WIDTH } } }, [
      b.el('lead-step', 'div', { name: 'Lead step', styles: step }, [
        b.text('lead-text', 'p', lead, { name: 'Lead', styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
        ...(opts.note ? [b.text('lead-note', 'p', opts.note, { name: 'Note', styles: { textStyle: tok('text.small'), color: tok('color.muted') } })] : [])
      ])
    ])
  ]);
}

/**
 * The index's list: the loop over the page's entries (it renders no element of its own, so a wrapper holds the rows
 * to the page's width), opened by the heavy ink rule. `listStyles` lays the rows out (a stack by default); with `bleed` the
 * list runs off both edges of the page instead, with no rule: its blocks are their own edge.
 */
export function archiveList(b: ContentBuilder, name: string, row: string, listStyles: Record<string, unknown> = { base: { layout: 'stack' } }, bleed = false): string {
  (b.nodes as Record<string, unknown>)['rows'] = { id: 'rows', kind: 'repeat', name, list: { $archive: true }, children: [row] };
  const base = (listStyles.base ?? {}) as Record<string, unknown>;
  const list = b.el('rows-list', 'div', { name: `${name}: list`, styles: { ...listStyles, base: { ...base, ...(bleed ? { width: 'fill' } : { ...WIDTH, ...OPENING_RULE }) } } }, ['rows']);
  return b.el('rows-section', 'section', { name, styles: { base: { paddingBlockEnd: tok('space.2xl'), ...(bleed ? {} : { paddingInline: tok('container.gutter') }) } } }, [list]);
}

/**
 * How a kit closes its index and entry pages: `field` is the solid field across the whole page, `corner` the field in the
 * page's end half, running off its edge, and `line` a heavy rule with large words on the page's own ground. `strip` is a
 * compact band of the field: the sentence, a note, and the action a solid block filling its end. `letter` is the field with
 * the action itself at display size.
 */
export type CloseShape = 'field' | 'corner' | 'line' | 'strip' | 'letter';

/**
 * The enquiry an index or an entry ends on: a sentence and one action to the kit's enquiry page, in the kit's shape. It is
 * also what an index shows when its collection has no published entries (the Builder's archive loop has no empty
 * message), so an owner who clears the samples still publishes a page that leads somewhere.
 */
function close(b: ContentBuilder, id: string, text: string, label: string, link: LinkValue, shape: CloseShape, note?: string, quiet = false): string {
  if (shape === 'strip') {
    return b.el(id, 'div', { name: 'Enquire', styles: { base: { layout: 'grid', gridTemplate: '5fr 4fr 4fr', columnGap: tok('space.2xl'), marginBlockStart: tok('space.3xl'), paddingInlineStart: 'max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2)', background: tok('color.field'), color: tok('color.on-field') }, tablet: { gridTemplate: '1fr 1fr', rowGap: '0', marginBlockStart: tok('space.2xl') }, phone: { gridTemplate: '1fr', rowGap: '0', marginBlockStart: tok('space.2xl') } } }, [
      b.text(`${id}-text`, 'p', text, { name: 'Enquire text', styles: { base: { textStyle: tok('text.h2'), paddingBlock: tok('space.2xl'), customCss: 'text-wrap: balance' }, tablet: { columnSpan: '2', paddingBlock: 'var(--so-space-xl) 0', paddingInlineEnd: tok('container.gutter') }, phone: { columnSpan: '1', paddingBlock: 'var(--so-space-xl) 0', paddingInlineEnd: tok('container.gutter') } } }),
      b.text(`${id}-note`, 'p', note ?? '', { name: 'Enquire note', styles: { base: { textStyle: tok('text.lead'), alignSelf: 'end', paddingBlock: tok('space.2xl') }, tablet: { paddingBlock: tok('space.xl') }, phone: { paddingBlock: 'var(--so-space-sm) var(--so-space-xl)', paddingInlineEnd: tok('container.gutter') } } }),
      b.link(`${id}-link`, link, label, 'plain', { name: label, styles: { base: { layout: 'row', align: 'end', gap: tok('space.md'), minHeight: '5rem', paddingBlock: tok('space.xl'), paddingInline: tok('space.xl'), background: tok('color.field-action'), color: tok('color.on-field-action'), textStyle: tok('text.subhead') }, phone: { align: 'center', justify: 'center', minHeight: '3.25rem', paddingInline: tok('space.lg'), paddingBlock: tok('space.sm'), textStyle: tok('text.small'), customCss: 'margin-inline-end: var(--so-container-gutter); margin-block-end: var(--so-space-2xl); text-align: center; font-weight: 600' } } })
    ]);
  }
  if (shape === 'letter') {
    // On a phone an index's last row and its list already leave the room the rows leave between them.
    return b.el(id, 'div', { name: 'Enquire', styles: { base: { marginBlockStart: tok('space.3xl'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), background: tok('color.field'), color: tok('color.on-field') }, ...(id === 'close' ? { phone: { marginBlockStart: '0' } } : {}) } }, [
      b.el(`${id}-row`, 'div', { name: 'Enquire words', styles: { base: { layout: 'stack', align: 'start', gap: tok('space.xl'), ...WIDTH } } }, [
        b.text(`${id}-text`, 'p', text, { name: 'Enquire text', styles: { textStyle: tok('text.h3'), maxWidth: '24em', customCss: 'text-wrap: balance' } }),
        b.link(`${id}-link`, link, label, 'plain', { name: label, styles: { textStyle: tok('text.display'), customCss: `${TAP_TARGET}; text-decoration: underline; text-decoration-thickness: max(2px, 0.035em); text-underline-offset: 0.14em; text-align: start` } })
      ])
    ]);
  }
  const words = b.text(`${id}-text`, 'p', text, { name: 'Enquire text', styles: quiet ? { textStyle: tok('text.subhead'), maxWidth: '24ch', customCss: 'text-wrap: balance' } : { textStyle: tok('text.h1'), maxWidth: '14ch', customCss: 'text-wrap: balance' } });
  const action = b.link(`${id}-link`, link, label, shape === 'line' ? 'primary' : 'light', { name: label, icon: 'arrow-right', iconPosition: 'end' });
  if (shape === 'corner') {
    return b.el(id, 'div', { name: 'Enquire', styles: { base: { paddingBlockStart: tok('space.3xl'), paddingInlineStart: '42%' }, phone: { paddingInlineStart: '0', paddingBlockStart: tok('space.2xl') } } }, [
      b.el(`${id}-field`, 'div', { name: 'Enquire field', styles: { base: { layout: 'stack', align: 'start', gap: tok('space.xl'), paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.field'), color: tok('color.on-field') }, phone: { paddingBlock: tok('space.2xl') } } }, [words, action])
    ]);
  }
  const solid = shape === 'field';
  return b.el(id, 'div', { name: 'Enquire', styles: { base: { paddingBlock: tok(solid ? 'space.3xl' : 'space.2xl'), paddingInline: tok('container.gutter'), ...(solid ? { marginBlockStart: tok('space.3xl'), background: tok('color.field'), color: tok('color.on-field') } : {}) }, phone: { paddingBlock: tok('space.2xl') } } }, [
    b.el(`${id}-row`, 'div', { name: 'Enquire row', styles: { base: { layout: 'row', wrap: true, align: 'end', justify: 'space-between', gap: tok('space.xl'), ...(solid ? {} : { paddingBlockStart: tok('space.lg'), ...OPENING_RULE }), ...WIDTH } } }, [words, action])
  ]);
}

/** The close of an index page. */
export const archiveClose = (b: ContentBuilder, text: string, label: string, link: LinkValue, shape: CloseShape, note?: string) => close(b, 'close', text, label, link, shape, note);

/** The enquiry an entry page closes on, before its way to the next entry. On a line it keeps its voice down, so the next entry is the large move. */
export const enquiryRow = (b: ContentBuilder, text: string, label: string, link: LinkValue, shape: CloseShape, note?: string) => close(b, 'enquire', text, label, link, shape, note, shape === 'line');

/**
 * The previous and next entries under the heavy ink rule, then a way back to the whole index. The next entry is the
 * closing move: its label over its title at h2 size with an arrow, the whole block one link; the previous entry is
 * a small text link after it. On the last entry, where there is no next one, the previous entry takes the closing move
 * itself (its label, its title at h2 size, an arrow pointing back), so the page ends as strongly as every other. Each
 * vanishes when there is no entry on its side. The link back to the index (`all`), a quiet text link, is there on every
 * kit's layout, so a visitor who arrived on an entry from elsewhere has a way to the rest; a layout for any collection
 * (the article) has no index of its own to name and leaves it out.
 *
 * `shape` is how a kit draws them: `line` under the heavy rule, `band` with the next title at display size on a soft band
 * across the page, `pair` with the quiet links beside the next title.
 */
export function entryNav(b: ContentBuilder, nextLabel: string, prevLabel: string, all?: { label: string; link: LinkValue }, shape: 'line' | 'band' | 'pair' = 'line'): string {
  const band = shape === 'band';
  // A display link to the entry on one side: a label over its title at h2 size with an arrow. An interaction group,
  // so its title underlines while the pointer is anywhere over the block, as an index row's cue does. The title never
  // hyphenates (a long title breaks between words, as the headings do).
  const large = (side: 'next' | 'prev', label: string) => {
    const id = side === 'next' ? 'next' : 'prev-large';
    const arrow = b.icon(`${id}-arrow`, side === 'next' ? 'arrow-right' : 'arrow-left', { styles: { flexShrink: 0, textStyle: tok('text.h3'), ...(band ? {} : { color: tok('color.brand') }) } });
    const title = b.text(`${id}-title`, 'p', { $entry: `${side}Entry.title` }, {
      name: side === 'next' ? 'Next title' : 'Previous title',
      styles: {
        base: { textStyle: tok(band ? 'text.display' : 'text.h2'), minWidth: '0', overflowWrap: 'break-word', customCss: 'text-underline-offset: 0.12em; hyphens: manual' },
        'base:groupHover': { textDecorationLine: 'underline' }
      }
    });
    return b.el(
      id,
      'div',
      {
        name: label,
        when: { $entry: `${side}Entry` },
        // The previous entry is drawn large only where there is no next one.
        ...(side === 'prev' ? { unless: { $entry: 'nextEntry' } } : {}),
        link: { $entry: `${side}Entry` },
        interactionGroup: true,
        styles: { base: { layout: 'stack', gap: tok('space.xs'), minHeight: '44px', paddingBlock: tok('space.md') } }
      },
      [
        b.text(`${id}-label`, 'p', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), ...(band ? {} : { color: tok('color.brand') }) } }),
        b.el(`${id}-title-row`, 'div', { name: 'Title and arrow', styles: { base: { layout: 'row', align: 'center', gap: tok('space.md') } } }, side === 'next' ? [title, arrow] : [arrow, title])
      ]
    );
  };
  // Beside a next entry, the previous one is a small text link.
  const prev = b.el('prev-small', 'div', { name: `${prevLabel} (small)`, when: { $entry: 'nextEntry' }, collapseEmpty: true }, [
    b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: prevLabel, when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } })
  ]);
  // A band's links are drawn in its own ink.
  const back = all ? [b.link('all', all.link, all.label, 'link', { name: all.label, styles: { customCss: TAP_TARGET } })] : [];
  const quiet = [prev, ...back];
  const row: ResponsiveStyles = shape === 'pair'
    ? { base: { layout: 'grid', gridTemplate: '2fr 1fr', columnGap: tok('space.xl'), rowGap: tok('space.md'), align: 'end', paddingBlockStart: tok('space.md'), ...OPENING_RULE, ...WIDTH }, phone: { gridTemplate: '1fr' } }
    : { base: { layout: 'stack', align: 'start', gap: tok('space.sm'), ...(band ? {} : { paddingBlockStart: tok('space.md'), ...OPENING_RULE }), ...WIDTH } };
  return b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), ...(band ? { marginBlockStart: tok('space.2xl'), background: tok('color.surface-alt') } : {}) } } }, [
    b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: row }, [
      large('next', nextLabel),
      large('prev', prevLabel),
      ...(shape === 'pair' ? [b.el('more-quiet', 'div', { name: 'Other links', collapseEmpty: true, styles: { base: { layout: 'stack', align: 'end', gap: tok('space.2xs'), paddingBlockEnd: tok('space.md') }, phone: { align: 'start' } } }, quiet)] : quiet)
    ])
  ]);
}

/**
 * A row of a ruled index with no pictures: the entry's title at h2 size in the first five columns, its words stepped
 * to the right half (the excerpt, then its facts in a ruled strip, then a cue saying where the row goes), the whole row
 * one link to the entry (ROW_LINK). On a tablet the words step in under the title; on a phone they stack under it.
 */
export function indexRow(b: ContentBuilder, name: string, opts: { facts?: string[]; cue: string }): string {
  const words = b.el('row-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.md'), minWidth: '0', columnStart: '7', columnSpan: '6' }, tablet: { columnStart: '3', columnSpan: '10' }, phone: { columnStart: '1', columnSpan: '1' } } }, [
    b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.lead'), maxWidth: tok('container.reading') } }),
    // Its facts in a ruled strip, as many to a line as fit and one to a line on a phone, where a fact may be a sentence.
    ...(opts.facts?.length
      ? [
          b.el(
            'row-facts',
            'dl',
            { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'grid', gridTemplate: 'repeat(auto-fit, minmax(12rem, 1fr))', columnGap: tok('space.lg'), rowGap: tok('space.sm'), paddingBlockStart: tok('space.sm'), borderBlockStart: tok('border.default') }, phone: { gridTemplate: '1fr' } } },
            opts.facts
          )
        ]
      : []),
    rowCue(b, 'row-link', opts.cue)
  ]);
  const title = b.el('row-heading', 'div', { name: 'Title', styles: { base: { minWidth: '0', columnStart: '1', columnSpan: '5' }, tablet: { columnStart: '1', columnSpan: '12' }, phone: { columnStart: '1', columnSpan: '1' } } }, [rowTitle(b, 'row-title', 'h2', 'text.h2')]);
  return b.el(
    'row',
    'article',
    {
      name,
      ...ROW_LINK,
      styles: {
        base: { layout: 'grid', columns: 12, columnGap: tok('space.lg'), rowGap: tok('space.md'), paddingBlock: tok('space.xl'), borderBlockEnd: tok('border.default') },
        phone: { columns: 1 }
      }
    },
    [title, words]
  );
}
