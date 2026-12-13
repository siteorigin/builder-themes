/**
 * What Solway's collection layouts share. Every block of an entry layout reads the entry through `{ $entry: field }`
 * and carries a `when`, so a field an entry leaves empty leaves nothing behind, not a label with no value; a wrapper
 * that holds only such blocks collapses with them. The fields they read are listed in README.md.
 */
import { tok } from '@catalogue/dsl';
import { pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import type { LinkValue } from '@shared/types';

/** An entry's field, as a binding or a condition. */
export const entry = (field: string) => ({ $entry: field });
/** A field of one entry of a list on an archive page. */
export const item = (field: string) => ({ $item: field });

/** The page's content width, centred, inside the page's gutter. */
export const WIDTH = { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } as const;
/** The reading column. */
export const READING = { width: 'fill', maxWidth: tok('container.reading') } as const;

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short an author's link text is. */
export const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

/**
 * A list's linked title (an entry's name or title, its row's one link): the link inside the heading is stretched to at
 * least 44px tall (the heading is a flex box, so its one item fills it; a single line is centred in that height and the
 * extra height given back above, so the title sits as close to its role or summary as an unlinked one), and the words carry a soft underline at rest,
 * as team.grid's linked names do, since no other link in the row says it leads on. The base stylesheet's pointer
 * underline lands on the same line, darker.
 */
export const LINKED_TITLE = 'display: flex; align-items: center; min-height: 44px; margin-block-start: min(0px, calc((1lh - 44px) / 2)); text-decoration-line: underline; text-decoration-thickness: max(1px, 0.0625em); text-underline-offset: 3px; text-decoration-color: color-mix(in srgb, currentColor 40%, transparent)';

/** The small label above a value in a list of facts. */
const LABEL = { textStyle: tok('text.small'), color: tok('color.muted') };

/**
 * One line of a panel of facts: a line icon, a visible label and the entry's value, shown only while the entry has it.
 * `field` is the binding read; `rich` for a field that is rich text (a reference's linked titles).
 */
export function factRow(b: ContentBuilder, id: string, label: string, icon: string, field: string, opts: { rich?: boolean; gate?: string; prose?: boolean } = {}): string {
  const value = opts.rich
    ? b.rich(`${id}-value`, entry(field), { name: label })
    : b.text(`${id}-value`, 'span', entry(field), { name: label });
  return b.el(id, 'li', { name: label, when: entry(opts.gate ?? field), styles: { base: { layout: 'row', align: 'start', gap: tok('space.sm') } } }, [
    // On the accent-washed tile the hero's visit card and the facts panels use: one mark for practical facts.
    b.icon(`${id}-icon`, icon, { name: `${label} icon`, styles: { base: { color: tok('color.brand-strong'), flexShrink: 0, radius: tok('radius.sm'), customCss: 'width: 1.9em; height: 1.9em; padding: 0.45em; background-color: color-mix(in srgb, var(--so-color-accent) 45%, var(--so-color-surface)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--so-color-brand-strong) 12%, transparent)' } } }),
    // On a phone and a tablet a short fact's label and value share a line (the value wraps under itself), so a panel of
    // six facts is six lines, not twelve; a sentence-long fact (`prose`) and every fact in the narrow desktop panel keep
    // the label above, so the value has the whole width.
    b.el(`${id}-text`, 'div', { name: label, styles: opts.prose
      ? { base: { layout: 'stack', gap: '0', minWidth: '0', flexGrow: 1 } }
      : { base: { layout: 'row', align: 'baseline', gap: tok('space.sm'), minWidth: '0', flexGrow: 1 }, desktop: { layout: 'stack', gap: '0' } } }, [
      b.text(`${id}-label`, 'span', label, { name: `${label} label`, styles: opts.prose ? { base: LABEL } : { base: { ...LABEL, width: '5.25rem', flexShrink: 0 }, desktop: { width: 'auto' } } }),
      value
    ])
  ]);
}

/**
 * The one next step of a page: the entry's own booking link and its words when it has them, else a link to the kit's
 * Contact page worded as an enquiry (a site without that page gets neither the link nor its words).
 */
export function nextStep(b: ContentBuilder, id: string, enquiry: LinkValue, fallbackLabel: string, appearance: 'primary' | 'secondary' = 'primary'): string[] {
  return [
    b.link(`${id}-own`, entry('field.bookingLink'), entry('field.bookingLabel'), appearance, { name: 'Booking link', when: entry('field.bookingLink') }),
    b.link(`${id}-enquiry`, enquiry, fallbackLabel, appearance, { name: 'Enquiry link', unless: entry('field.bookingLink') })
  ];
}

/** Makes a text node's words a link: the DSL's text helper has no link option, as a page's headings link nowhere. */
export function linkText(b: ContentBuilder, id: string, link: Record<string, unknown>): string {
  (b.nodes[id] as unknown as { link?: unknown }).link = link;
  return id;
}

/**
 * A loop over the entries the archive page lists: the DSL's repeat names a component's list property, so the node is
 * made with a placeholder property and then given the archive as its source.
 */
export function archiveLoop(b: ContentBuilder, id: string, children: string[], name: string): string {
  b.repeat(id, 'entries', children, { name });
  (b.nodes[id] as unknown as { list: unknown }).list = { $archive: true };
  return id;
}

/** An index's list, pulled up so its first cards cross the foot of the opening ground the page's heading sits on. */
export const CROSSING = 'margin-block-start: calc(-1 * var(--so-space-3xl))';
/** The section an index layout is. */
export const INDEX_SECTION = { base: { paddingBlockEnd: tok('space.section'), paddingInline: tok('container.gutter') } } as const;

/** A repeat over this collection's other entries, in its own order, each as `children` (rows read `{ $item: field }`). */
export function othersLoop(b: ContentBuilder, id: string, children: string[], name: string): string {
  b.repeat(id, 'entries', children, { name });
  (b.nodes[id] as unknown as { list: unknown }).list = { $query: { collectionId: '$current', excludeCurrent: true } };
  return id;
}

/**
 * A fact with no mark of its own: a quiet label over its value (or beside it, `beside`), shown only while the entry has it.
 * What the pages that set their facts on the page itself use, where `factRow` is the visit card's.
 */
export function plainFact(b: ContentBuilder, id: string, label: string, field: string, opts: { rich?: boolean; gate?: string; beside?: boolean; strong?: boolean; dark?: boolean; rule?: boolean } = {}): string {
  const value = { minWidth: '0', ...(opts.strong ? { textStyle: tok('text.h3') } : {}) };
  return b.el(id, 'li', { name: label, when: entry(opts.gate ?? field), styles: { base: {
    minWidth: '0',
    ...(opts.beside ? { layout: 'row', align: 'baseline', gap: tok('space.md') } : { layout: 'stack', gap: tok('space.2xs') }),
    ...(opts.rule ? { paddingBlock: tok('space.sm'), borderBlockEnd: tok('border.default') } : {})
  } } }, [
    b.text(`${id}-label`, 'span', label, { name: `${label} label`, styles: { base: { textStyle: tok('text.small'), color: opts.dark ? tok('color.accent') : tok('color.muted'), ...(opts.beside ? { width: '6rem', flexShrink: 0 } : {}) } } }),
    opts.rich ? b.rich(`${id}-value`, entry(field), { name: label }) : b.text(`${id}-value`, 'span', entry(field), { name: label, styles: { base: value } })
  ]);
}

/**
 * The end of an index: a question for someone still choosing and the way to ask it, on the soft ground across the page,
 * so a list of one or two still ends as a page. The button leads where the site takes enquiries: Contact, Book or
 * Location and booking, whichever it has (a link to a page the site lacks is left out).
 */
export function chooseNext(b: ContentBuilder, words: { heading: string; text: string; label: string }, centred = false): string {
  const button = (id: string, page: string, name: string) => b.link(id, pageLink(page), words.label, 'primary', { name: `Next step: ${name}` });
  return b.el('next', 'section', { name: 'Still choosing', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter') }, phone: { paddingBlock: tok('space.2xl') } } }, [
    b.el('next-row', 'div', { name: 'Question and next step', styles: {
      base: { layout: 'stack', gap: tok('space.lg'), ...(centred ? { align: 'center', textAlign: 'center' } : { align: 'start' }), ...WIDTH },
      ...(centred ? {} : { desktop: { layout: 'row', align: 'center', justify: 'between', gap: tok('space.2xl') } })
    } }, [
      b.el('next-words', 'div', { name: 'Question', styles: { base: { layout: 'stack', gap: tok('space.xs'), maxWidth: '38rem' } } }, [
        b.text('next-heading', 'h2', words.heading, { name: 'Question', styles: { base: { textStyle: tok('text.h2') } } }),
        b.text('next-text', 'p', words.text, { name: 'What to send', styles: { base: { color: tok('color.muted') } } })
      ]),
      b.el('next-links', 'div', { name: 'Next step', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, gap: tok('space.sm'), flexShrink: 0 } } }, [
        button('next-contact', 'contact', 'Contact'), button('next-book', 'book', 'Book'), button('next-location', 'location', 'Location and booking')
      ])
    ])
  ]);
}
