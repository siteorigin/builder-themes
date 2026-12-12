/**
 * Bramwell's record pages and indexes: every record of every kit (a service, a practice area, a capability, a case study,
 * a person, an article, a specialism, a role) is laid out by `entryLayout`, and every index by `archiveLayout`. The parts
 * are the same wherever they appear, so a visitor who has read one record page can read every other; how they are set is
 * the kit's choice, so a firm's record pages belong to that firm.
 *
 * A record page, top to bottom, on the site's twelve columns (one column on phones and tablets):
 *
 * 1. **Opening** (`opening`). The way back to the index, the one h1, the summary and anything the record says before it is
 *    read (a closed role's notice): as a *band* on the introduction's ground; on the strong *field* (with the facts across
 *    it, one poster); as a plain *statement* set as large as a Home heading; as a *masthead*, the summary level with the
 *    title's foot; beside its *picture*, which fills the other half to the window's edge; or holding the facts itself: a
 *    *record* (the facts and the action on the strong field beside the title), a *ledger* (each fact a row of the page) or
 *    a *portrait* (a person beside their name, role and the way to reach them). `compare` adds what changed, in pairs.
 * 2. **Facts and text** (`facts`). Where the opening does not hold them, the facts stand in a rail at the *start* or the
 *    *end* of the text, or *across* the page on the strong field with a question beside the text (`ask`).
 * 3. **Extra sections** a record type carries (a service's deliverables).
 * 4. **Related records** (`relatedAs`): the collection's other entries, never the one shown, under the text or beside it.
 * 5. **Closing band**: the site's one enquiry route, once.
 *
 * Every element bound to a field disappears while the entry leaves it empty, so no label or wrapper is left behind.
 */
import type { CollectionLayout } from '@catalogue/content';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLayout, collectionLink } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import type { LinkValue, ResponsiveStyles } from '@shared/types';

type B = ContentBuilder;
type Binding = Record<string, unknown>;

/**
 * A text link set as a row with its icon. On a touch screen or a narrow one the base stylesheet's text button is already a
 * 44px target (its padding, centred on the words); on a desktop it keeps the line's own height, level with the eyebrow
 * beside it.
 */
export const TAP_TARGET = 'display: inline-flex; align-items: center';

/** The arrow of a row that is a link: an icon, so it turns round with the page on a right-to-left site (base.css). */
const arrow = (b: B, id: string, size: string, styles: ResponsiveStyles = {}): string => {
  const sized = (css = '') => `width: ${size}; height: ${size}; flex: none${css ? `; ${css}` : ''}`;
  return b.icon(id, 'arrow-right', {
    name: 'Arrow',
    styles: { base: { customCss: sized(styles.base?.customCss as string | undefined) }, ...(styles.desktop ? { desktop: { customCss: sized(styles.desktop.customCss as string | undefined) } } : {}) }
  });
};

/** The page's content column, centred at the theme's content width. */
const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });

/**
 * The prose measures, narrower than the column a picture takes: the text at about 68 characters a line, the larger
 * summary at about 60. A `ch` is the width of a zero, which in DM Sans is about half as wide again as the average
 * letter, so 46ch holds about 68 letters.
 */
const MEASURE = '46ch';
const LEAD_MEASURE = '44ch';

/**
 * The theme's ruled rail, on the site's own grid: one column on phones and tablets; from desktop the rail takes four of
 * the twelve columns and the text the other eight, the same lines the related rows (features.grid, index) hang from, so
 * the title, the text and the rows below share one start edge.
 */
const RAIL_GRID = (gap: string): ResponsiveStyles => ({
  base: column({ layout: 'stack', gap: tok(gap) }),
  desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), rowGap: tok(gap), align: 'start' }
});
export const RAIL_SPAN: ResponsiveStyles = { desktop: { columnSpan: '4' } };
export const TEXT_SPAN: ResponsiveStyles = { desktop: { columnSpan: '8' } };

/** Styles for a cell of the rail grid: its base styles, and its share of the twelve columns from desktop. */
export const cell = (base: Record<string, unknown>, span: ResponsiveStyles, extra: ResponsiveStyles = {}): ResponsiveStyles => ({
  ...extra,
  base: { ...base, ...(extra.base ?? {}) } as ResponsiveStyles['base'],
  desktop: { ...(span.desktop ?? {}), ...(extra.desktop ?? {}) }
});

/** One fact of the rail: a label and the value it reads, gone while the entry has no value. */
export interface EntryFact {
  label: string;
  /** What the value reads: `field.<name>`, `categories`, `publishedAt`, `author`, `readingTime`... */
  field: string;
  /** Show the value as a date (publishedAt). */
  date?: boolean;
}

/** A closing band: the site's enquiry route, once, on the brand ground. */
export interface EntryClose {
  eyebrow?: string;
  heading: string;
  lead: string;
  primaryLabel: string;
  primaryLink: LinkValue;
  secondaryLabel?: string;
  secondaryLink?: LinkValue;
  note?: string;
}

/** The collection's other entries, as ruled index rows under the record. */
export interface EntryRelated {
  eyebrow: string;
  heading: string;
  /** Which fields fill a row: `title`, `description` and `link` always, `tag` when the collection has a short label. */
  fields: { title: string; description: string; link: string; tag?: string };
  /** Only some of the entries (open roles alone). */
  where?: Array<{ field: string; op: string; value: unknown }>;
  direction?: 'asc' | 'desc';
}

export interface EntryOptions {
  id: string;
  name: string;
  description: string;
  tags: string[];
  kind?: 'structured' | 'editorial';
  /** What kind of record this is, over the title: "Service", "Example engagement". */
  kicker: string;
  /** The way back to the index; none where the layout does not know whose index it is. */
  back?: { label: string; collection: string };
  /** Shown under the title in the header, before anything else: a closed role's notice. */
  headerAfter?: (b: B) => string[];
  /** The field the header's summary reads (default the excerpt), or false for none. */
  excerpt?: string | false;
  /** How the page opens (see the top of this file). Default `band`. */
  opening?: 'band' | 'field' | 'statement' | 'picture' | 'record' | 'ledger' | 'masthead' | 'portrait';
  /** Where the record at a glance stands: a rail at the start or the end of the text, or a strip across the page. */
  facts?: 'start' | 'end' | 'across';
  /** How the other entries are listed under the record. Default a ruled index. */
  relatedAs?: 'index' | 'columns' | 'beside';
  /** What changed, as ruled pairs on the strong field under the opening: a list field of `what`, `before` and `after`. */
  compare?: { field: string; heading: string; before: string; after: string };
  /** The record at a glance. */
  rail: {
    heading: string;
    /** Named facts, each read from one field. */
    facts?: EntryFact[];
    /** Or a list field of label and value rows (`field.facts`). */
    factList?: string;
    /** A portrait (4:5) above the facts: a person's page. */
    portrait?: boolean;
    /** The record's actions, under the facts: one primary at most. */
    actions?: (b: B) => string[];
  };
  /** With the facts across the page: what stands beside the text, over the record's action. */
  ask?: {
    heading: string;
    text: string;
    /** Before the text on a phone: a role to apply for. */
    first?: boolean;
    /** When the heading and text show: the actions under them follow conditions of their own. */
    when?: unknown;
    /** The region's name for a screen reader, where the heading may not show. */
    label?: string;
  };
  /**
   * How the text's own sections are set, in the Text section's forms: `hung` (headings beside the text), `sheet` (ruled
   * rows), `columns` (two columns), `stages` (numbered), `chapters` (large headings). Left out, the text runs down one
   * column. `wide` gives it the whole page, with what would stand beside it (`ask`) in a ruled row under it.
   */
  prose?: { as: 'hung' | 'sheet' | 'columns' | 'stages' | 'chapters'; wide?: boolean };
  /** Short facts stand two to a row on a phone. */
  shortFacts?: boolean;
  /** A lead picture at 3:2 above the text, when the entry has one. */
  picture?: boolean;
  /** A field read as the text column's opening sentence. */
  summary?: string;
  /** Small words attached to the record, under its text. */
  note?: string | ((b: B) => string);
  /** Sections the record type carries after its text (a service's deliverables). */
  sections?: (b: B) => string[];
  related?: EntryRelated;
  close: EntryClose;
}

/** Quiet words on a strong ground: the ground's own ink, softened, so they hold on any of the theme's looks. */
const QUIET = 'color: color-mix(in srgb, currentColor 82%, transparent)';
/** A fact of the strip hangs from a rule of the ground's own ink. */
/** Facts in a strip share the width. Four stand two and two on a tablet, so none is left on a row of its own. */
const ACROSS = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: var(--so-space-lg) var(--so-grid-gutter)';
const STRIP_FACT = 'border-width: 1px 0 0; border-style: solid; border-color: currentColor; padding-block-start: var(--so-space-sm)';
/** The grounds a layout's own bands take, with their ink. */
const INTRO_GROUND = { background: tok('color.intro'), color: tok('color.on-intro') };
const FIELD_GROUND = { background: tok('color.field'), color: tok('color.on-field') };
/** From the content column out to the window's edge. */
const BLEED = 'max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))';
/** Five of the page's twelve columns, as a width of its own: a portrait that is missing then leaves no column behind it. */
const FIVE = 'calc((min(100vw - 2 * var(--so-container-gutter), var(--so-container-content)) + var(--so-grid-gutter)) * 5 / 12 - var(--so-grid-gutter))';
/** The actions on a strong ground: the ground's own ink as the fill of the first, and as the words and edge of the rest. */
function inFieldInk(b: B, ids: string[], ground: 'field' | 'intro' = 'field'): string[] {
  for (const id of ids) {
    const node = b.nodes[id] as unknown as { kind?: string; variant?: string; appearance?: string; children?: string[]; styles?: ResponsiveStyles };
    if (node.children?.length) inFieldInk(b, node.children, ground);
    if (node.kind !== 'link') {
      if (node.kind === 'text') node.styles = { ...node.styles, base: { ...(node.styles?.base ?? {}), color: tok(`color.on-${ground}`) } };
      continue;
    }
    const filled = JSON.stringify(node).includes('"primary"');
    node.styles = { ...node.styles, base: { ...(node.styles?.base ?? {}), ...(filled ? { background: tok(`color.on-${ground}`), color: tok(`color.${ground}`) } : { color: tok(`color.on-${ground}`) }) } };
  }
  return ids;
}

/** One ruled row of the rail: the label over its value, tabular so figures line up. */
function factRow(b: B, id: string, name: string, label: string | Binding, value: Binding, date = false, strip = false): string {
  return b.el(
    id,
    'div',
    { name, when: value as never, styles: { base: strip ? { layout: 'stack', gap: tok('space.2xs'), customCss: STRIP_FACT } : { layout: 'stack', gap: tok('space.2xs'), paddingBlock: tok('space.sm'), borderBlockEnd: tok('border.default') } } },
    [
      b.text(`${id}-label`, 'dt', label as never, { name: `${name} label`, styles: { textStyle: tok('text.small'), ...(strip ? { customCss: QUIET } : { color: tok('color.muted') }) } }),
      b.text(`${id}-value`, 'dd', value as never, {
        name,
        ...(date ? { datetime: value as never } : {}),
        styles: {
          base: { textStyle: tok(strip ? 'text.h3' : 'text.body'), marginInline: '0', customCss: 'font-variant-numeric: tabular-nums; white-space: pre-line; text-wrap: pretty' },
          // Two to a row on a phone, a date still keeps to one line.
          ...(strip ? { phone: { textStyle: tok('text.body'), fontWeight: '600' } } : {})
        }
      })
    ]
  );
}

/**
 * The rail's heading, shown while any fact survives. Conditions cannot say "any of these", so the heading is written
 * once per fact: the copy for fact k shows when fact k has a value and every fact before it is empty (each copy sits
 * inside the `unless` wrappers of the facts before it, which collapse when they hold nothing). A list field's rows
 * need one copy, shown with the list.
 */
function railHeading(b: B, o: EntryOptions['rail']): string {
  const heading = (id: string, when: Binding) =>
    b.text(id, 'h2', o.heading, { name: 'Rail heading', when: when as never, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } });
  const fields = (o.facts ?? []).map((f) => f.field);
  if (!fields.length) return heading('facts-heading', { $entry: o.factList });
  // The heading for fact i, then (while fact i is empty) the heading for the facts after it.
  const from = (i: number): string[] => {
    const own = heading(`facts-heading-${i}`, { $entry: fields[i] });
    if (i === fields.length - 1) return [own];
    return [own, b.el(`facts-heading-${i}-else`, 'div', { name: 'Rail heading', collapseEmpty: true, unless: { $entry: fields[i] } as never, styles: { base: { layout: 'stack' } } }, from(i + 1))];
  };
  return b.el('facts-heading', 'div', { name: 'Rail heading', collapseEmpty: true, styles: { base: { layout: 'stack' } } }, from(0));
}

/** The record at a glance: a heading over one ink rule, then the facts as a definition list, then the actions. */
function rail(b: B, o: EntryOptions['rail'], at: 'start' | 'end' | 'across' = 'start', ask = false, short = false): string {
  if (at === 'across') return strip(b, o, ask, short);
  const rows: string[] = [];
  (o.facts ?? []).forEach((f, i) => rows.push(factRow(b, `fact-${i}`, f.label, f.label, { $entry: f.field }, f.date)));
  if (o.factList) {
    // A list field's rows carry their own labels.
    const row = factRow(b, 'fact-row', 'Fact', { $item: 'label' }, { $item: 'value' });
    (b.nodes as Record<string, unknown>)['fact-rows'] = { id: 'fact-rows', kind: 'repeat', name: 'Facts', list: { $entry: o.factList }, children: [row] };
    rows.push('fact-rows');
  }
  const facts = b.el(
    'facts',
    'div',
    { name: o.heading, collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.sm') } } },
    [
      railHeading(b, o),
      b.el('facts-list', 'dl', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', marginBlock: '0', borderBlockStart: tok('border.strong') } } }, rows)
    ]
  );
  const actions = o.actions ? o.actions(b) : [];
  // A person's portrait leads the rail on a desktop, beside the biography; on a phone or tablet the role, focus and
  // action come first and the portrait follows them, at a width that keeps the biography close.
  const portrait = o.portrait
    ? [
        b.image('portrait', { $entry: 'featuredImage' }, {
          name: 'Portrait',
          when: { $entry: 'featuredImage' },
          styles: { base: { width: 'fill', maxWidth: '16rem', aspectRatio: '4/5', objectFit: 'cover', radius: tok('radius.md') }, desktop: { maxWidth: 'none', order: '-1' } }
        })
      ]
    : [];
  const kids = [facts, ...(actions.length ? [b.el('rail-actions', 'div', { name: 'Actions', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start' } } }, actions)] : []), ...portrait];
  return b.el('rail', 'aside', { name: 'At a glance', ariaLabel: o.heading, collapseEmpty: true, styles: cell({ layout: 'stack', gap: tok('space.lg') }, RAIL_SPAN, at === 'end' ? { desktop: { order: '2' } } : {}) }, kids);
}

/** The record at a glance as a strip on the strong field, edge to edge: the facts side by side and the action at their end. */
function strip(b: B, o: EntryOptions['rail'], ask = false, short = false): string {
  const rows = (o.facts ?? []).map((f, i) => factRow(b, `fact-${i}`, f.label, f.label, { $entry: f.field }, f.date, true));
  if (o.factList) {
    const row = factRow(b, 'fact-row', 'Fact', { $item: 'label' }, { $item: 'value' }, false, true);
    (b.nodes as Record<string, unknown>)['fact-rows'] = { id: 'fact-rows', kind: 'repeat', name: 'Facts', list: { $entry: o.factList }, children: [row] };
    rows.push('fact-rows');
  }
  const actions = o.actions && !ask ? inFieldInk(b, o.actions(b)) : [];
  return b.el(
    'strip',
    'aside',
    { name: 'At a glance', ariaLabel: o.heading, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter'), ...FIELD_GROUND } } },
    [
      b.el('strip-row', 'div', { name: 'Facts and actions', styles: { base: column({ gap: tok('space.lg') }) } }, [
        b.el('facts-list', 'dl', { name: 'Facts', collapseEmpty: true, styles: { base: { marginBlock: '0', customCss: ACROSS }, ...(o.facts?.length === 4 ? { tablet: { customCss: 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--so-space-lg) var(--so-grid-gutter)' }, desktop: { customCss: ACROSS } } : {}), ...(short ? { phone: { customCss: 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--so-space-md) var(--so-grid-gutter)' } } : {}) } }, rows),
        ...(actions.length ? [b.el('rail-actions', 'div', { name: 'Actions', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, gap: tok('space.sm'), align: 'center' } } }, actions)] : [])
      ])
    ]
  );
}

/**
 * The facts and the action inside an opening: one over the other, or as rows of the page with each label in the rail. On
 * the strong field they take its ink; on the page (`plain`) the actions keep the theme's own.
 */
function openFacts(b: B, o: EntryOptions['rail'], as: 'stack' | 'rows', plain = false): string[] {
  const pair = (id: string, name: string, label: string | Binding, value: Binding, date = false): string => {
    const fact = factRow(b, id, name, label, value, date, true);
    if (as === 'rows') {
      const node = b.nodes[fact] as unknown as { styles: ResponsiveStyles };
      node.styles = { base: { layout: 'stack', gap: tok('space.2xs'), customCss: `${STRIP_FACT}; padding-block-end: var(--so-space-md)` }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'baseline' } };
      (b.nodes[`${id}-label`] as unknown as { styles: ResponsiveStyles }).styles = { base: { textStyle: tok('text.small'), customCss: QUIET }, desktop: { columnSpan: '4' } };
      (b.nodes[`${id}-value`] as unknown as { styles: ResponsiveStyles }).styles = { base: { textStyle: tok('text.h3'), marginInline: '0', customCss: 'white-space: pre-line; text-wrap: pretty' }, desktop: { columnSpan: '8' } };
    }
    return fact;
  };
  const rows = (o.facts ?? []).map((f, i) => pair(`fact-${i}`, f.label, f.label, { $entry: f.field }, f.date));
  if (o.factList) {
    const row = pair('fact-row', 'Fact', { $item: 'label' }, { $item: 'value' });
    (b.nodes as Record<string, unknown>)['fact-rows'] = { id: 'fact-rows', kind: 'repeat', name: 'Facts', list: { $entry: o.factList }, children: [row] };
    rows.push('fact-rows');
  }
  const own = o.actions ? o.actions(b) : [];
  const actions = plain ? own : inFieldInk(b, own, as === 'rows' ? 'intro' : 'field');
  const row = actions.length ? b.el('rail-actions', 'div', { name: 'Actions', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, gap: tok('space.sm'), align: 'center' } } }, actions) : undefined;
  return [
    b.el('facts-list', 'dl', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', marginBlock: '0', ...(as === 'rows' ? {} : { gap: tok('space.md') }) } } }, rows),
    ...(row
      ? [as === 'rows' ? b.el('rail-foot', 'div', { name: 'Action', styles: RAIL_GRID('space.sm') }, [b.el('rail-foot-cell', 'div', { name: 'Action', styles: { base: { layout: 'stack', align: 'start' }, desktop: { columnSpan: '8', columnStart: '5' } } }, [row])]) : row]
      : [])
  ];
}

/** What changed, in pairs on the strong field: what it concerns, how it was, and how it runs now set the larger. */
function compare(b: B, c: NonNullable<EntryOptions['compare']>): string {
  const side = (id: string, label: string, field: string, strong: boolean, span: string) =>
    b.el(id, 'div', { name: label, when: { $item: field }, styles: cell({ layout: 'stack', gap: tok('space.2xs') }, { desktop: { columnSpan: span } }) }, [
      b.text(`${id}-label`, 'p', label, { name: `${label} label`, styles: { textStyle: tok('text.small'), customCss: QUIET } }),
      b.text(`${id}-value`, 'p', { $item: field }, { name: label, styles: { textStyle: tok(strong ? 'text.h3' : 'text.body'), customCss: strong ? 'text-wrap: balance' : `text-wrap: pretty; ${QUIET}` } })
    ]);
  const row = b.el('change', 'div', { name: 'Change', styles: { base: { layout: 'stack', gap: tok('space.sm'), customCss: `${STRIP_FACT}; padding-block-end: var(--so-space-lg)` }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
    b.text('change-what', 'h3', { $item: 'what' }, { name: 'What it concerns', styles: { base: { textStyle: tok('text.body'), fontWeight: '600' }, desktop: { columnSpan: '3' } } }),
    side('change-before', c.before, 'before', false, '4'),
    side('change-after', c.after, 'after', true, '5')
  ]);
  (b.nodes as Record<string, unknown>)['changes'] = { id: 'changes', kind: 'repeat', name: 'Changes', list: { $entry: c.field }, children: [row] };
  return b.el('compare', 'section', { name: c.heading, when: { $entry: c.field } as never, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter'), ...FIELD_GROUND }, desktop: { paddingBlock: tok('space.2xl') } } }, [
    b.el('compare-column', 'div', { name: 'Changes', styles: { base: column({ gap: tok('space.lg') }) } }, [
      b.text('compare-heading', 'h2', c.heading, { name: 'Heading', styles: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } }),
      b.el('compare-rows', 'div', { name: 'Rows', styles: { base: { layout: 'stack' } } }, ['changes'])
    ])
  ]);
}

/** The opening: the way back, the kind, the title and the summary, set as the layout's `opening` says. */
function header(b: B, o: EntryOptions): string {
  const opening = o.opening ?? 'band';
  // The strong field with the facts across it is one poster: the title as large as a Home's, the facts along its foot.
  const poster = opening === 'field' && o.facts === 'across';
  const large = opening === 'statement' || opening === 'ledger' || opening === 'portrait' || poster;
  const summary = o.excerpt === false ? undefined : (o.excerpt ?? 'excerpt');
  const back = o.back ? [b.link('back', collectionLink(o.back.collection), o.back.label, 'text', { name: 'Back to the index', icon: 'arrow-left', styles: { customCss: `${TAP_TARGET}; color: inherit` } })] : [];
  // A person is named, not labelled.
  const kicker = opening === 'portrait' ? '' : b.text('kicker', 'p', o.kicker, {
    name: 'Kind of record',
    styles: { textStyle: tok('text.eyebrow'), ...(opening === 'statement' ? { color: tok('color.brand') } : {}) }
  });
  const title = b.text('title', 'h1', { $entry: 'title' }, {
    name: 'Title',
    styles: large ? { textStyle: tok('text.display'), maxWidth: '15em', customCss: 'text-wrap: balance' } : { textStyle: tok('text.h1'), maxWidth: tok('container.reading'), customCss: 'text-wrap: balance' }
  });
  const lead = summary
    ? [b.text('excerpt', 'p', { $entry: summary }, { name: 'Summary', when: { $entry: summary }, styles: { textStyle: tok('text.lead'), maxWidth: LEAD_MEASURE, customCss: `text-wrap: pretty; ${QUIET}` } })]
    : [];
  const after = o.headerAfter ? o.headerAfter(b) : [];
  const ground = opening === 'statement' || opening === 'portrait' ? { color: tok('color.text') } : opening === 'field' ? { ...FIELD_GROUND } : INTRO_GROUND;
  const pad = { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter'), ...ground } };

  // A statement: the way back over the title, the title across the page, the summary in the wide column under it.
  if (opening === 'statement' || poster)
    return b.el('header', 'header', { name: 'Opening', styles: { ...pad, desktop: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('header-grid', 'div', { name: 'Title and summary', styles: RAIL_GRID('space.xl') }, [
        b.el('header-name', 'div', { name: 'Kind and title', styles: cell({ layout: 'stack', gap: tok('space.sm'), align: 'start' }, { desktop: { columnSpan: '12' } }) }, [...back, kicker, title]),
        b.el('header-title', 'div', { name: 'Summary', collapseEmpty: true, styles: cell({ layout: 'stack', gap: tok('space.md'), align: 'start' }, { desktop: { columnSpan: '8', columnStart: '5' } }) }, [...lead, ...after])
      ])
    ]);

  // A record in two fields: what it is on the page, what you need to decide about it on the strong field beside it.
  if (opening === 'record')
    return b.el('header', 'header', { name: 'Opening', styles: { base: { color: tok('color.text'), customCss: 'overflow-x: clip' } } }, [
      b.el('header-grid', 'div', { name: 'Words and facts', styles: { base: { layout: 'stack' }, desktop: { customCss: 'display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); min-height: min(30rem, calc(100vh - 12rem))' } } }, [
        b.el('header-title', 'div', { name: 'Title and summary', styles: { base: { layout: 'stack', gap: tok('space.xl'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter'), justify: 'between' }, desktop: { paddingBlock: tok('space.2xl'), customCss: `padding-inline: ${BLEED} var(--so-space-2xl)` } } }, [
          b.el('header-start', 'div', { name: 'Way back', styles: { base: { layout: 'stack', align: 'start' } } }, back),
          b.el('header-words', 'div', { name: 'Kind, title and summary', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [kicker, title, ...lead, ...after])
        ]),
        b.el('header-facts', 'aside', { name: 'At a glance', ariaLabel: o.rail.heading, collapseEmpty: true, styles: { base: { layout: 'stack', justify: 'between', gap: tok('space.xl'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter'), ...FIELD_GROUND }, desktop: { paddingBlock: tok('space.2xl'), customCss: `padding-inline: var(--so-space-xl) ${BLEED}` } } }, openFacts(b, o.rail, 'stack'))
      ])
    ]);

  // A ledger: the title, then each fact as a row of the page, its label in the rail and its answer large in the wide column.
  if (opening === 'ledger')
    return b.el('header', 'header', { name: 'Opening', styles: { ...pad, desktop: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('header-grid', 'div', { name: 'Title and facts', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.el('header-title', 'div', { name: 'Title and summary', styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start' } } }, [...back, kicker, title, ...lead, ...after]),
        b.el('header-facts', 'aside', { name: 'At a glance', ariaLabel: o.rail.heading, collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg') } } }, openFacts(b, o.rail, 'rows'))
      ])
    ]);

  // A masthead: the title at the page's start edge and the summary level with its foot at the other end.
  if (opening === 'masthead')
    return b.el('header', 'header', { name: 'Opening', styles: { ...pad, desktop: { paddingBlock: tok('space.xl') } } }, [
      b.el('header-grid', 'div', { name: 'Title and summary', styles: { ...RAIL_GRID('space.md'), desktop: { ...RAIL_GRID('space.md').desktop, align: 'end' } } }, [
        b.el('header-title', 'div', { name: 'Kind and title', styles: cell({ layout: 'stack', gap: tok('space.sm'), align: 'start' }, { desktop: { columnSpan: '7' } }) }, [...back, kicker, title]),
        b.el('header-words', 'div', { name: 'Summary', collapseEmpty: true, styles: cell({ layout: 'stack', gap: tok('space.md'), align: 'start' }, { desktop: { columnSpan: '5' } }) }, [...lead, ...after])
      ])
    ]);

  // A person: the portrait beside the name, the role, a first line and the way to reach them. On a phone the portrait
  // comes straight after the name.
  if (opening === 'portrait') {
    const [role, ...rest] = o.rail.facts ?? [];
    return b.el('header', 'header', { name: 'Opening', styles: { ...pad, desktop: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('header-grid', 'div', { name: 'Portrait and words', styles: { base: column({ layout: 'stack', gap: tok('space.lg') }), tablet: { customCss: 'display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); column-gap: 0' }, desktop: { customCss: 'display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); column-gap: 0' } } }, [
        // With no portrait the way back keeps the portrait's columns, so the name still starts on the biography's line.
        b.el('header-rail', 'div', { name: 'Way back, without a portrait', unless: { $entry: 'featuredImage' } as never, styles: { base: { layout: 'stack', align: 'start' }, tablet: { customCss: 'width: 17rem; margin-inline-end: var(--so-grid-gutter); grid-column: 1; grid-row: 1 / span 2' }, desktop: { customCss: `width: ${FIVE}; margin-inline-end: var(--so-grid-gutter); grid-column: 1; grid-row: 1 / span 2` } } }, [
          ...(o.back ? [b.link('back-rail', collectionLink(o.back.collection), o.back.label, 'text', { name: 'Back to the index', icon: 'arrow-left', styles: { customCss: `${TAP_TARGET}; color: inherit` } })] : [])
        ]),
        b.el('header-title', 'div', { name: 'Name and role', styles: cell({ layout: 'stack', gap: tok('space.xs'), align: 'start' }, {}, { tablet: { customCss: 'grid-column: 2; grid-row: 1' }, desktop: { customCss: 'grid-column: 2; grid-row: 1' } }) }, [
          b.el('header-back', 'div', { name: 'Way back', when: { $entry: 'featuredImage' } as never, styles: { base: { layout: 'stack', align: 'start' } } }, back),
          title,
          ...(role ? [b.text('role', 'p', { $entry: role.field }, { name: role.label, when: { $entry: role.field }, styles: { textStyle: tok('text.h3') } })] : [])
        ]),
        b.image('portrait', { $entry: 'featuredImage' }, {
          name: 'Portrait',
          when: { $entry: 'featuredImage' },
          styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover', customCss: 'object-position: 50% 20%' }, tablet: { aspectRatio: '4/5', customCss: 'width: 17rem; margin-inline-end: var(--so-grid-gutter); object-position: 50% 20%; grid-column: 1; grid-row: 1 / span 2' }, desktop: { aspectRatio: '4/5', customCss: `width: ${FIVE}; margin-inline-end: var(--so-grid-gutter); object-position: 50% 20%; grid-column: 1; grid-row: 1 / span 2` } }
        }),
        b.el('header-words', 'div', { name: 'Introduction', collapseEmpty: true, styles: cell({ layout: 'stack', gap: tok('space.lg'), justify: 'end' }, {}, { tablet: { customCss: 'grid-column: 2; grid-row: 2' }, desktop: { customCss: 'grid-column: 2; grid-row: 2' } }) }, [...lead, ...after, ...openFacts(b, { ...o.rail, facts: rest }, 'stack', true)])
      ])
    ]);
  }

  // Beside its picture: the words at the start, the picture from the middle of the page to the window's edge.
  if (opening === 'picture')
    return b.el('header', 'header', { name: 'Opening', styles: { base: { ...INTRO_GROUND, customCss: 'overflow-x: clip' } } }, [
      b.el('header-grid', 'div', { name: 'Words and picture', styles: { base: column({ layout: 'stack' }), desktop: { customCss: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(26rem, 1fr))' } } }, [
        b.el('header-title', 'div', { name: 'Title and summary', styles: { base: { layout: 'stack', gap: tok('space.xl'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingInline: '0', paddingBlock: tok('space.2xl'), justify: 'between', customCss: `padding-inline: calc(${BLEED} - max(0px, (100vw - var(--so-container-content)) / 2)) var(--so-space-xl)` } } }, [
          b.el('header-start', 'div', { name: 'Way back', styles: { base: { layout: 'stack', align: 'start' } } }, back),
          b.el('header-words', 'div', { name: 'Kind, title and summary', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [kicker, title, ...lead, ...after])
        ]),
        b.image('opening-picture', { $entry: 'featuredImage' }, {
          name: 'Picture',
          when: { $entry: 'featuredImage' },
          styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover' }, desktop: { aspectRatio: 'auto', customCss: `width: calc(100% + ${BLEED}); max-width: none; height: 100%; min-height: min(32rem, calc(100vh - 12rem))` } }
        })
      ])
    ]);

  const start = b.el('header-start', 'div', { name: 'Way back', styles: cell({ layout: 'stack', align: 'start' }, RAIL_SPAN) }, back);
  const words = b.el('header-title', 'div', { name: 'Title and summary', styles: cell({ layout: 'stack', gap: tok('space.md'), align: 'start' }, TEXT_SPAN) }, [
    // The kind sits tight over the title it names.
    b.el('header-name', 'div', { name: 'Kind and title', styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [kicker, title]),
    ...lead,
    ...after
  ]);
  return b.el('header', 'header', { name: 'Opening', styles: { ...pad, desktop: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.3xl') } } }, [b.el('header-grid', 'div', { name: 'Opening grid', styles: RAIL_GRID('space.md') }, [start, words])]);
}

/** The text column: the lead picture, the summary sentence, the text, and the record's note. */
function text(b: B, o: EntryOptions): string {
  const own =
    typeof o.note === 'function'
      ? o.note(b)
      : o.note
        ? b.text('note', 'p', o.note, { name: 'Note', styles: { textStyle: tok('text.small'), color: tok('color.muted'), paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.default') } })
        : undefined;
  // The note keeps to the text's measure, so its small print never runs wider than the account it qualifies.
  const note = own ? b.el('note-measure', 'div', { name: 'Note', collapseEmpty: true, styles: { base: { layout: 'stack', maxWidth: MEASURE } } }, [own]) : undefined;
  const after = o.opening === 'ledger' || o.opening === 'portrait';
  // With the facts across the page and nothing beside it, the text keeps its line, the wide column's.
  const span: ResponsiveStyles = o.prose?.wide
    ? { desktop: { columnSpan: '12' } }
    : o.relatedAs === 'beside'
      ? { desktop: { columnSpan: '7' } }
      : (o.facts === 'across' && !o.ask) || after
        ? { desktop: { columnStart: o.opening === 'portrait' ? '6' : '5', columnSpan: o.opening === 'portrait' ? '7' : '8' } }
        : TEXT_SPAN;
  return b.el('text', 'div', { name: 'Text', collapseEmpty: true, styles: cell({ layout: 'stack', gap: tok('space.xl'), minWidth: '0', ...(o.prose ? {} : { maxWidth: tok('container.reading') }) }, span) }, [
    ...(o.picture && o.opening !== 'picture' ? [b.image('picture', { $entry: 'featuredImage' }, { name: 'Lead picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', ...(o.opening === 'masthead' || o.prose ? {} : { maxWidth: MEASURE }), aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } })] : []),
    ...(o.summary ? [b.text('summary', 'p', { $entry: o.summary }, { name: 'Summary', when: { $entry: o.summary }, styles: { textStyle: tok('text.lead'), maxWidth: MEASURE } })] : []),
    o.prose ? prose(b, o.prose.as) : b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' }, styles: { maxWidth: MEASURE } }),
    ...(note ? [note] : [])
  ]);
}

/** The entry's text in one of the Text section's forms: the same single piece of writing, its sections laid out. */
function prose(b: B, as: NonNullable<EntryOptions['prose']>['as']): string {
  const id = b.place(
    'content.text',
    { eyebrow: '', heading: '', body: { $entry: 'body' } },
    { id: 'body', name: 'Text', variant: { layout: 'stacked', sections: as }, overrides: { root: { base: { paddingBlock: '0', paddingInline: '0' } } } }
  );
  Object.assign(b.nodes[id], { when: { $entry: 'body' } });
  return id;
}

/** Beside a text whose facts run across the page: the question it leaves open and the record's action, in reach as the text scrolls. */
function askBeside(b: B, o: EntryOptions): string {
  const when = o.ask!.when ? { when: o.ask!.when as never } : {};
  if (o.prose?.wide)
    return b.el('ask', 'aside', { name: 'After the text', ariaLabel: o.ask!.label ?? o.ask!.heading, styles: { base: { layout: 'stack', gap: tok('space.md'), align: 'start', paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.strong') }, desktop: { layout: 'grid', gridTemplate: 'site', columnSpan: '12', columnGap: tok('grid.gutter') } } }, [
      b.text('ask-heading', 'h2', o.ask!.heading, { name: 'Heading', ...when, styles: { base: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' }, desktop: { columnSpan: '4' } } }),
      b.el('ask-words', 'div', { name: 'Text and action', styles: { base: { layout: 'stack', gap: tok('space.md'), align: 'start' }, desktop: { columnSpan: '8' } } }, [
        b.text('ask-text', 'p', o.ask!.text, { name: 'Text', ...when, styles: { textStyle: tok('text.lead'), maxWidth: '30em', customCss: 'text-wrap: pretty' } }),
        ...(o.rail.actions ? o.rail.actions(b) : [])
      ])
    ]);
  return b.el(
    'ask',
    'aside',
    { name: 'Beside the text', ariaLabel: o.ask!.label ?? o.ask!.heading, styles: cell({ layout: 'stack', gap: tok('space.md'), align: 'start', paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.strong') }, RAIL_SPAN, { desktop: { position: 'sticky', top: '7rem', ...(o.ask!.first ? { order: '2' } : {}) } }) },
    [
      b.text('ask-heading', 'h2', o.ask!.heading, { name: 'Heading', ...when, styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } }),
      b.text('ask-text', 'p', o.ask!.text, { name: 'Text', ...when, styles: { textStyle: tok('text.body'), color: tok('color.muted'), customCss: 'text-wrap: pretty' } }),
      ...(o.rail.actions ? o.rail.actions(b) : [])
    ]
  );
}

/** Beside the text, in place of a section under it: the collection's other entries as a short ruled list of names. */
function relatedBeside(b: B, r: EntryRelated): string {
  const item = (field: string) => ({ $item: field });
  const row = b.el('also-row', 'div', { name: 'Entry', link: item(r.fields.link), styles: { base: { layout: 'row', width: 'fill', justify: 'between', align: 'baseline', gap: tok('space.md'), paddingBlock: tok('space.md'), borderBlockEnd: tok('border.default'), color: 'inherit', textDecorationLine: 'none' }, 'base:hover': { color: tok('color.brand') } } }, [
    b.text('also-title', 'span', item(r.fields.title), { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'flex: 1 1 auto' } }),
    arrow(b, 'also-arrow', '1.375rem')
  ]);
  (b.nodes as Record<string, unknown>)['also-each'] = {
    id: 'also-each',
    kind: 'repeat',
    name: 'Entries',
    list: { $query: { collectionId: '$current', ...(r.where ? { where: r.where } : {}), sort: [{ field: 'publishedAt', direction: r.direction ?? 'asc' }], limit: 4, excludeCurrent: true } },
    children: [row]
  };
  return b.el('also', 'aside', { name: 'Other entries', ariaLabel: r.heading, styles: cell({ layout: 'stack', gap: tok('space.sm') }, { desktop: { columnSpan: '4', columnStart: '9' } }, { desktop: { position: 'sticky', top: '7rem' } }) }, [
    b.text('also-heading', 'h2', r.heading, { name: 'Heading', styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
    b.el('also-list', 'div', { name: 'Entries', styles: { base: { ...RULED, layout: 'stack' } } }, ['also-each'])
  ]);
}

/** The collection's other entries as ruled index rows on the quiet ground. */
function related(b: B, r: EntryRelated, as: 'index' | 'columns' = 'index'): string {
  const id = b.place(
    'features.grid',
    // Left out of the page while the collection has no other entries (or no open ones), so no heading is stranded.
    { eyebrow: r.eyebrow, heading: r.heading, lead: '', hideEmpty: true },
    { variant: { layout: as === 'columns' ? 'default' : 'index', tone: 'muted' }, name: 'Related records' }
  );
  Object.assign(b.nodes[id], {
    listSources: {
      items: {
        query: { collectionId: '$current', ...(r.where ? { where: r.where } : {}), sort: [{ field: 'publishedAt', direction: r.direction ?? 'asc' }], limit: 3, excludeCurrent: true },
        fields: r.fields
      }
    }
  });
  return id;
}

/** The closing band: the enquiry route, once. */
export function closingBand(b: B, c: EntryClose, joined = false, line = false): string {
  return b.place(
    'cta.banner',
    {
      eyebrow: c.eyebrow ?? '',
      heading: c.heading,
      lead: c.lead,
      primaryLabel: c.primaryLabel,
      primaryLink: c.primaryLink,
      secondaryLabel: c.secondaryLabel ?? '',
      ...(c.secondaryLink ? { secondaryLink: c.secondaryLink } : {}),
      // The band says once that the reply comes by email: under the button, unless its lead already says so.
      note: c.note ?? (/by email/i.test(c.lead) ? '' : 'We reply by email.')
    },
    // After a list on the strong field the invitation stands on the footer's own ground, the two read as one close.
    // Under a short list it is one line, so the list stays the page's largest thing.
    { variant: { tone: joined ? 'inverse' : 'brand', ...(line ? { layout: 'line' } : {}) }, name: 'Closing band' }
  );
}

/** A record page (see the top of this file). */
export function entryLayout(o: EntryOptions): CollectionLayout {
  return collectionLayout({ id: o.id, name: o.name, description: o.description, tags: o.tags, target: 'entry', kind: o.kind ?? 'structured' }, (b) => {
    const across = o.facts === 'across';
    // The opening already holds the facts, so nothing stands beside the text but what the layout asks for.
    const held = o.opening === 'record' || o.opening === 'ledger' || o.opening === 'portrait';
    const beside = o.relatedAs === 'beside' && o.related ? [relatedBeside(b, o.related)] : [];
    const asked = (across || held) && o.ask ? [askBeside(b, o)] : [];
    const columns = across || held ? (o.ask?.first ? [...asked, text(b, o), ...beside] : [text(b, o), ...asked, ...beside]) : [rail(b, o.rail, o.facts), text(b, o), ...beside];
    const main = b.el(
      'main',
      'div',
      {
        name: 'Rail and text',
        collapseEmpty: true,
        styles: {
          base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') },
          desktop: { paddingBlock: tok(held ? 'space.2xl' : 'space.3xl') }
        }
      },
      [b.el('main-grid', 'div', { name: 'Rail and text grid', collapseEmpty: true, styles: RAIL_GRID('space.xl') }, columns)]
    );
    return [
      b.el('record', 'article', { name: o.name }, [header(b, o), ...(o.compare ? [compare(b, o.compare)] : []), ...(across ? [rail(b, o.rail, 'across', Boolean(o.ask), o.shortFacts)] : []), main]),
      ...(o.sections ? o.sections(b) : []),
      ...(o.related && o.relatedAs !== 'beside' ? [related(b, o.related, o.relatedAs)] : []),
      // Where the page has already put its action beside the text or in its opening, the close is one line.
      closingBand(b, o.close, false, Boolean(o.ask) || held)
    ];
  });
}

/* ---------------------------------------------------------------------------------------------------------------- */

/**
 * How an index sets its entries. `rows`: ruled rows, the title beside its words. `register`: each title as large as a
 * page heading, edge to edge on the strong field. `columns`: the entries side by side, each hung from a rule, on the page
 * or on the strong field. `cells`: two across, divided by hairlines, for a handful of subjects. `doors`: two across on the
 * strong field, each a block of its own. `chapters`: one after another with room around them, the title large and the facts
 * beside it. `table`: a row an entry with its facts in columns under their headings. `spreads`: a large picture and the
 * words beside it. `directory`: a person to a row, a portrait small enough for several to a screen. `pictures`: picture
 * cards, as many across as fit.
 */
export type ArchiveForm = 'rows' | 'directory' | 'register' | 'columns' | 'cells' | 'doors' | 'chapters' | 'table' | 'spreads' | 'pictures';

/** An index page. */
export interface ArchiveOptions {
  id: string;
  name: string;
  description: string;
  tags: string[];
  kind?: 'structured' | 'editorial';
  /** How the entries are set. Default `rows`. */
  form?: ArchiveForm;
  /** The sentence under the page heading the Builder draws (the collection's name, the page's one h1). */
  lead?: string;
  /**
   * Where the lead stands: on a `band` under the page heading, or in the page's `rail`, four columns beside the eight the
   * list takes, with the enquiry route under it.
   */
  leadAs?: 'band' | 'rail';
  /** Small print with the title: a sector, a format. */
  tag?: string;
  /** The date the entry was published, beside the small print. */
  date?: boolean;
  /** What a row says: the field its words are read from (default the excerpt), or false for none. */
  summary?: string | false;
  /** Facts under the words, or a table's columns. */
  facts?: Array<{ label: string; field: string }>;
  /** A table whose rows start with the entry's picture. */
  pictured?: boolean;
  /** A table's heading for its first column. */
  titleLabel?: string;
  /** Columns on the strong field rather than the page. */
  strong?: boolean;
  /** The picture's shape in `spreads` and `pictures`. */
  ratio?: string;
  /** A query to list in place of the page's own entries, and what to say when it finds none. */
  query?: { where?: Array<{ field: string; op: string; value: unknown }>; direction?: 'asc' | 'desc'; empty: string };
  /** Small print under the list. */
  footnote?: string;
  /** Where the entry goes, said at rest where there is no hover to show it: "See the service". */
  cue: string;
  close: EntryClose;
}

/** The bar every ruled list in the theme hangs from, and the hairline that closes a row. */
const RULED = { borderBlockStart: tok('border.strong') };

/** The lead, on the ground the page heading stands on (base.css), close under it and in the wide column. */
function archiveLead(b: B, lead: string | undefined): string[] {
  if (!lead) return [];
  return [
    b.el('lead-band', 'section', { name: 'Introduction', styles: { base: { ...INTRO_GROUND, paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter'), customCss: 'margin-block-start: calc(-1 * var(--so-space-lg))' }, desktop: { paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('lead-grid', 'div', { name: 'Introduction column', styles: RAIL_GRID('space.md') }, [
        b.text('lead', 'p', lead, { name: 'Lead', styles: { base: { textStyle: tok('text.lead'), maxWidth: '30em', customCss: `text-wrap: pretty; ${QUIET}` }, desktop: { columnSpan: '8', columnStart: '5' } } })
      ])
    ])
  ];
}

/** An index page: the page heading's own sentence, the entries in the form the kit chose, then the closing band. */
export function archiveLayout(o: ArchiveOptions): CollectionLayout {
  return collectionLayout({ id: o.id, name: o.name, description: o.description, tags: o.tags, target: 'archive', kind: o.kind ?? 'structured' }, (b) => {
    const form = o.form ?? 'rows';
    const strong = form === 'register' || form === 'doors' || (form === 'columns' && o.strong === true);
    const quiet: Record<string, unknown> = strong ? { customCss: QUIET } : { color: tok('color.muted') };
    const titleStyle = form === 'register' ? 'text.h1' : form === 'chapters' || form === 'doors' || form === 'spreads' || form === 'directory' || (form === 'columns' && strong) || (form === 'rows' && o.leadAs === 'rail') ? 'text.h2' : 'text.h3';

    const title = b.text('row-title', 'h2', { $item: 'title' }, { name: 'Title', styles: { textStyle: tok(titleStyle), customCss: 'text-wrap: balance' } });
    const small = [
      ...(o.tag ? [b.text('row-tag', 'span', { $item: o.tag }, { name: 'Kind', when: { $item: o.tag }, styles: { fontWeight: '600' } })] : []),
      ...(o.date ? [b.text('row-date', 'span', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: quiet })] : [])
    ];
    const meta = small.length ? [b.el('row-meta', 'p', { name: 'Small print', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.sm'), textStyle: tok('text.small') } } }, small)] : [];
    const field = o.summary === false ? undefined : (o.summary ?? 'excerpt');
    const summary = field ? [b.text('row-excerpt', 'p', { $item: field }, { name: 'Summary', when: { $item: field }, styles: { textStyle: tok(form === 'spreads' || form === 'chapters' || form === 'register' ? 'text.lead' : 'text.body'), maxWidth: '30em', ...quiet } })] : [];
    const fact = (f: { label: string; field: string }, i: number, ruled: boolean) =>
      b.el(`fact-${i}`, 'div', { name: f.label, when: { $item: f.field }, styles: { base: { layout: 'stack', gap: '0', textStyle: tok('text.small'), ...(ruled ? { customCss: 'border-width: 1px 0 0; border-style: solid; border-color: color-mix(in srgb, currentColor 26%, transparent); padding-block: var(--so-space-sm)' } : {}) } } }, [
        b.text(`fact-${i}-label`, 'dt', f.label, { name: `${f.label} label`, styles: quiet }),
        b.text(`fact-${i}-value`, 'dd', { $item: f.field }, { name: f.label, styles: { marginInline: '0', fontWeight: '500' } })
      ]);
    const facts = (ruled = true) =>
      o.facts?.length
        ? [b.el('facts', 'dl', { name: 'Facts', collapseEmpty: true, ...(o.facts.length === 1 ? { when: { $item: o.facts[0].field } } : {}), styles: { base: { layout: 'stack', marginBlock: '0', ...(ruled ? {} : { gap: tok('space.xs') }) } } }, o.facts.map((f, i) => fact(f, i, ruled)))]
        : [];
    // A table's rows carry an arrow of their own, so only the other forms spell out where the row goes.
    const cue = () =>
      b.el('row-cue', 'div', { name: 'Way on', styles: { base: { layout: 'row', align: 'center', gap: tok('space.xs'), textStyle: tok('text.small'), ...(strong ? {} : { color: tok('color.brand') }) } } }, [
        b.text('row-cue-words', 'span', o.cue, { name: 'Cue', styles: { fontWeight: '600' } }),
        arrow(b, 'row-cue-arrow', '1.1em')
      ]);
    const stack = (id: string, name: string, kids: string[], gap = 'space.xs', extra: Record<string, unknown> = {}, span: ResponsiveStyles = {}) =>
      b.el(id, 'div', { name, collapseEmpty: true, styles: cell({ layout: 'stack', gap: tok(gap), minWidth: '0', ...extra }, span) }, kids);
    const picture = (ratio: string, span: ResponsiveStyles = {}) =>
      b.image('row-picture', { $item: 'cardImage' }, { name: 'Picture', when: { $item: 'cardImage' }, styles: cell({ width: 'fill', aspectRatio: o.ratio ?? ratio, objectFit: 'cover', radius: tok('radius.md'), customCss: 'object-position: 50% 25%' }, span) });
    // Over the pointer the row takes the action colour on the page, and an underline on a strong ground.
    const hover: ResponsiveStyles['base'] = strong ? { textDecorationLine: 'underline' } : { color: tok('color.brand') };
    const linked = (styles: ResponsiveStyles): ResponsiveStyles => ({ ...styles, base: { color: 'inherit', textDecorationLine: 'none', minWidth: '0', ...(styles.base ?? {}) } as ResponsiveStyles['base'], 'base:hover': hover });
    const item = (kids: string[], styles: ResponsiveStyles) => b.el('row', 'div', { name: 'Entry', link: { $item: 'entryLink' }, styles: linked(styles) }, kids);

    const gutterGrid = (min: string, gap: string) => `display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, ${min}), 1fr)); gap: ${gap}`;
    let row: string;
    let list: ResponsiveStyles;
    const before: string[] = [];
    switch (form) {
      case 'register':
        row = item([stack('row-head', 'Title', [title, ...meta], 'space.xs', {}, { desktop: { columnSpan: '7' } }), stack('row-words', 'Words', [...summary, ...facts(false), cue()], 'space.sm', {}, { desktop: { columnSpan: '5' } })], {
          base: { layout: 'stack', gap: tok('space.sm'), paddingBlock: tok('space.lg'), customCss: 'border-width: 1px 0 0; border-style: solid; border-color: currentColor' },
          desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start', paddingBlock: tok('space.xl') }
        });
        list = { base: { layout: 'stack' } };
        break;
      case 'columns':
        row = item([stack('row-head', 'Title and words', [...meta, title, ...summary], 'space.sm'), stack('row-foot', 'Facts', [...facts(), cue()], 'space.md')], {
          base: { paddingBlockStart: tok('space.md'), customCss: 'display: grid; grid-template-rows: subgrid; grid-row: span 2; align-items: start; row-gap: var(--so-space-lg); border-width: 1px 0 0; border-style: solid; border-color: currentColor' }
        });
        list = { base: { customCss: gutterGrid('17rem', 'var(--so-space-2xl) var(--so-grid-gutter)') } };
        break;
      case 'cells':
        // The way on stands at the foot of its cell, so two cells side by side end on one line.
        row = item([title, ...meta, ...summary, ...facts(), b.el('row-foot', 'div', { name: 'Way on', styles: { base: { layout: 'stack', customCss: 'margin-block-start: auto' } } }, [cue()])], {
          base: { layout: 'stack', gap: tok('space.sm'), paddingBlock: tok('space.lg'), borderBlockEnd: tok('border.default') },
          tablet: { paddingBlock: tok('space.xl') },
          desktop: { paddingBlock: tok('space.2xl'), paddingInline: tok('space.xl'), border: tok('border.default'), customCss: 'margin: 0 -1px -1px 0' }
        });
        list = { base: { ...RULED, layout: 'stack' }, desktop: { borderBlockStart: 'none', customCss: 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); padding-inline-end: 1px' } };
        break;
      case 'doors':
        row = item([title, stack('row-words', 'Words', [...summary, ...facts(false), cue()], 'space.sm', { maxWidth: '30em' })], {
          base: { layout: 'stack', justify: 'between', gap: tok('space.xl'), paddingBlock: tok('space.lg'), paddingInline: tok('container.gutter'), customCss: 'box-shadow: 0 0 0 0.5px color-mix(in srgb, currentColor 40%, transparent)' },
          desktop: { paddingBlock: tok('space.xl'), customCss: 'min-height: 17rem; padding-inline: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))' }
        });
        list = { base: { customCss: 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr))' }, phone: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr)' } };
        break;
      case 'chapters':
        row = item([stack('row-head', 'Title', [...meta, title], 'space.xs', {}, { desktop: { columnSpan: '6' } }), stack('row-words', 'Words', [...summary, ...facts(), cue()], 'space.md', {}, { desktop: { columnSpan: '6' } })], {
          base: { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.xl'), borderBlockEnd: tok('border.default') },
          desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start', paddingBlock: tok('space.2xl') }
        });
        list = { base: { layout: 'stack' } };
        break;
      case 'table': {
        // Each entry keeps its own labels on a phone; from desktop the headings stand once over their columns.
        const n = o.facts?.length ?? 0;
        const columns = `grid-template-columns: minmax(0, ${o.pictured ? '2.4fr' : '1.6fr'}) repeat(${n}, minmax(0, 1fr)) 1.5rem`;
        const cells = (o.facts ?? []).map((f, i) =>
          b.el(`cell-${i}`, 'div', { name: f.label, styles: { base: { layout: 'row', gap: tok('space.sm'), textStyle: tok('text.body'), customCss: 'grid-column: 1 / -1' }, desktop: { customCss: 'grid-column: auto' } } }, [
            b.text(`cell-${i}-label`, 'span', f.label, { name: `${f.label} label`, when: { $item: f.field }, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'flex: 0 0 6.5rem' }, desktop: { hidden: true } } }),
            b.text(`cell-${i}-value`, 'span', { $item: f.field }, { name: f.label, when: { $item: f.field }, styles: { minWidth: '0' } })
          ])
        );
        const thumbnail = o.pictured
          ? [b.image('row-picture', { $item: 'cardImage' }, { name: 'Picture', when: { $item: 'cardImage' }, styles: { base: { width: 'fill', aspectRatio: '16/9', objectFit: 'cover', customCss: 'grid-column: 1 / -1; margin-block-end: var(--so-space-sm)' }, tablet: { aspectRatio: '3/1' }, desktop: { aspectRatio: '4/3', customCss: 'flex: 0 0 7.5rem; width: 7.5rem; margin-block-end: 0' } } })]
          : [];
        // The small picture stands inside the title's own cell, so a list without pictures starts at the table's edge.
        const words = stack('row-head', 'Title', [title, ...meta, ...summary], 'space.2xs');
        const named = thumbnail.length ? b.el('row-name', 'div', { name: 'Picture and title', styles: { base: { minWidth: '0', customCss: 'display: contents' }, desktop: { layout: 'row', gap: tok('space.md'), align: 'start', customCss: 'display: flex; grid-column: 1' } } }, [...thumbnail, words]) : words;
        row = item([named, arrow(b, 'row-arrow', '1.375rem', { base: { customCss: 'grid-column: 2; align-self: start' }, desktop: { customCss: 'grid-column: -2; order: 1; align-self: start' } }), ...cells], {
          base: { paddingBlock: tok('space.lg'), borderBlockEnd: tok('border.default'), customCss: 'display: grid; grid-template-columns: minmax(0, 1fr) 1.5rem; column-gap: var(--so-space-md); row-gap: var(--so-space-2xs)' },
          desktop: { customCss: `display: grid; ${columns}; column-gap: var(--so-grid-gutter); align-items: ${o.pictured ? 'start' : 'baseline'}` }
        });
        list = { base: RULED };
        before.push(
          b.el('head', 'div', { name: 'Column headings', styles: { base: { hidden: true }, desktop: { hidden: false, textStyle: tok('text.small'), color: tok('color.muted'), paddingBlockEnd: tok('space.sm'), customCss: `display: grid; ${columns}; column-gap: var(--so-grid-gutter)` } } }, [
            b.text('head-title', 'span', o.titleLabel ?? 'Name', { name: 'Heading' }),
            ...(o.facts ?? []).map((f, i) => b.text(`head-${i}`, 'span', f.label, { name: 'Heading' }))
          ])
        );
        break;
      }
      case 'spreads': {
        // Shares of a row rather than columns. An entry without its picture is a ruled entry on the rail instead: a line
        // over it, its kind in the first four columns and its words in the other eight.
        const rule = b.el('row-rule', 'div', { name: 'Line, without a picture', unless: { $item: 'cardImage' } as never, styles: { base: { borderBlockStart: tok('border.default'), width: 'fill', customCss: 'flex: 0 0 100%' } } }, []);
        const kind = b.el('row-rail', 'div', { name: 'Kind, without a picture', unless: { $item: 'cardImage' } as never, styles: { base: { layout: 'stack', textStyle: tok('text.small') }, desktop: { customCss: 'flex: 0 0 calc((100% + var(--so-grid-gutter)) / 3 - var(--so-grid-gutter)); align-self: start' } } }, o.tag ? [b.text('row-kind', 'span', { $item: o.tag }, { name: 'Kind', when: { $item: o.tag }, styles: { fontWeight: '600' } })] : []);
        const kicker = meta.length ? [b.el('row-kicker', 'div', { name: 'Small print, over a picture\'s words', when: { $item: 'cardImage' } as never, styles: { base: { layout: 'stack' } } }, meta)] : [];
        for (const id of ['row-excerpt']) if (b.nodes[id]) ((b.nodes[id] as unknown as { styles: ResponsiveStyles }).styles.base ??= {}).maxWidth = '30em';
        row = item([rule, picture('3/2', { desktop: { customCss: 'object-position: 50% 25%; flex: 7 1 0; min-width: 0' } }), kind, stack('row-words', 'Words', [...kicker, title, ...summary, ...facts(), cue()], 'space.sm', {}, { desktop: { customCss: 'flex: 5 1 0' } })], {
          base: { layout: 'stack', gap: tok('space.md') },
          desktop: { layout: 'row', wrap: true, gap: tok('grid.gutter'), align: 'end' }
        });
        list = { base: { layout: 'stack', gap: tok('space.2xl') }, desktop: { gap: tok('space.3xl') } };
        break;
      }
      case 'pictures':
        // Pictures, titles, words and the way on each keep a line of their own across the row.
        row = item([picture('4/3'), stack('row-head', 'Title', [...meta, title], 'space.xs'), stack('row-words', 'Words', [...summary, ...facts()], 'space.xs'), cue()], {
          base: { customCss: 'display: grid; grid-template-rows: subgrid; grid-row: span 4; align-items: start; row-gap: var(--so-space-sm)' }
        });
        list = { base: { customCss: gutterGrid('20rem', 'var(--so-space-2xl) var(--so-grid-gutter)') } };
        break;
      case 'directory':
        // On a phone the picture is a small one beside the words, so several people are on the screen at once.
        row = item([picture('4/5', { desktop: { columnSpan: '3' } }), stack('row-head', 'Title', [title, ...meta], 'space.2xs', { customCss: 'grid-column: 2' }, { desktop: { columnSpan: '4', customCss: 'grid-column: span 4' } }), stack('row-words', 'Words', [...summary, ...facts(), cue()], 'space.sm', {}, { desktop: { columnSpan: '5' } })], {
          base: { paddingBlock: tok('space.lg'), borderBlockEnd: tok('border.default'), customCss: 'display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 0; row-gap: var(--so-space-sm); align-items: center' },
          desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start', customCss: '' }
        });
        // The small picture keeps its own width and gap, so a person without one starts at the page's edge.
        (b.nodes['row-picture'] as unknown as { styles: ResponsiveStyles }).styles = { base: { aspectRatio: '4/5', objectFit: 'cover', customCss: 'width: 6rem; margin-inline-end: var(--so-space-md); object-position: 50% 25%' }, desktop: { columnSpan: '3', customCss: 'width: 100%; margin-inline-end: 0; object-position: 50% 25%' } };
        (b.nodes['row-words'] as unknown as { styles: ResponsiveStyles }).styles.base = { ...(b.nodes['row-words'] as unknown as { styles: ResponsiveStyles }).styles.base, customCss: 'grid-column: 1 / -1' };
        (b.nodes['row-words'] as unknown as { styles: ResponsiveStyles }).styles.desktop = { columnSpan: '5', customCss: 'grid-column: span 5' };
        list = { base: { ...RULED, layout: 'stack' } };
        break;
      default:
        // With the lead in the page's rail, the rows have the wide column to themselves: the title over its words.
        if (o.leadAs === 'rail') {
          row = item([stack('row-head', 'Title and words', [...meta, title, ...summary], 'space.xs', { customCss: 'grid-column: 1' }), arrow(b, 'row-arrow', '1.75rem', { base: { customCss: 'grid-column: 2; grid-row: 1' } }), ...(o.facts?.length ? [b.el('row-facts', 'div', { name: 'Facts', styles: { base: { customCss: 'grid-column: 1 / -1' } } }, facts())] : [])], {
            base: { paddingBlock: tok('space.lg'), borderBlockEnd: tok('border.default'), customCss: 'display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--so-space-lg); row-gap: var(--so-space-md); align-items: start' },
            desktop: { paddingBlock: tok('space.xl') }
          });
          list = { base: { ...RULED, layout: 'stack' } };
          break;
        }
        row = item([stack('row-head', 'Title', [title, ...meta], 'space.2xs', {}, RAIL_SPAN), stack('row-words', 'Words', [...summary, ...facts(false), cue()], 'space.xs', {}, TEXT_SPAN)], {
          base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.lg'), borderBlockEnd: tok('border.default') },
          desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' }
        });
        list = { base: { ...RULED, layout: 'stack' } };
    }
    (b.nodes as Record<string, unknown>)['each'] = {
      id: 'each',
      kind: 'repeat',
      name: 'Entries',
      list: o.query
        ? { $query: { collectionId: '$current', ...(o.query.where ? { where: o.query.where } : {}), sort: [{ field: 'publishedAt', direction: o.query.direction ?? 'desc' }] }, empty: o.query.empty }
        : { $archive: true },
      children: [row]
    };
    const rows = b.el('rows', 'div', { name: 'Entries', styles: list }, ['each']);
    const foot = o.footnote ? [b.text('footnote', 'p', o.footnote, { name: 'Note', styles: { textStyle: tok('text.small'), ...quiet, ...(form === 'table' ? { paddingBlockStart: tok('space.md') } : {}) } })] : [];
    const wide = form === 'doors';
    const section = b.el(
      'index',
      'section',
      { name: o.name, styles: { base: { paddingBlock: wide ? '0' : tok('space.xl'), paddingInline: wide ? '0' : tok('container.gutter'), ...(strong ? { ...FIELD_GROUND } : {}) }, desktop: { paddingBlock: wide ? '0' : form === 'chapters' ? '0' : tok('space.2xl') } } },
      wide
        ? [rows]
        : o.leadAs === 'rail'
          ? [
              b.el('index-grid', 'div', { name: 'Lead and entries', styles: RAIL_GRID('space.xl') }, [
                b.el('index-rail', 'div', { name: 'Lead', styles: cell({ layout: 'stack', gap: tok('space.lg'), align: 'start' }, RAIL_SPAN, { desktop: { position: 'sticky', top: '7rem' } }) }, [
                  ...(o.lead ? [b.text('lead', 'p', o.lead, { name: 'Lead', styles: { textStyle: tok('text.lead'), maxWidth: '24em', customCss: 'text-wrap: pretty' } })] : [])
                ]),
                b.el('index-list', 'div', { name: 'Entries column', styles: cell({ layout: 'stack', gap: tok('space.lg'), minWidth: '0' }, TEXT_SPAN) }, [...before, rows, ...foot])
              ])
            ]
          : [b.el('index-column', 'div', { name: `${o.name} column`, styles: { base: column({ gap: form === 'table' ? '0' : tok('space.lg') }) } }, [...before, rows, ...foot])]
    );
    return [...(o.leadAs === 'rail' ? [] : archiveLead(b, o.lead)), section, closingBand(b, o.close, strong, true)];
  });
}
