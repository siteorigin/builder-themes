/**
 * Bramwell's one entry page: every record of every kit (a service, a practice area, a capability, a case study, a
 * person, an article, a specialism, a role) is laid out by `entryLayout`, so a visitor who has read one record page
 * recognises every other. Only the words, the facts and the actions differ.
 *
 * The grammar, top to bottom, on the theme's ruled rail (a third beside two thirds, one column on phones and tablets):
 *
 * 1. **Header band.** On the quiet ground under one hairline. The start rail holds the way back to the index; the wide
 *    column holds the record's kind (the gold-marked eyebrow), the one h1, the summary and anything the record says
 *    before it is read (a closed role's notice). The title starts on the same edge as the text below it, so the page
 *    has one reading edge from the h1 down.
 * 2. **Rail and text.** The start rail is the record at a glance: a ruled definition list hung from an ink rule, never
 *    a boxed card, then the record's one primary action. It comes first on a phone, so the facts and the action are
 *    read before the account. It stays in the page's flow rather than sticking, so a long rail can never hide its own
 *    action on a short screen. The wide column holds the lead picture at 3:2, the summary sentence, the text at reading
 *    measure, and the record's own note (not advice, closed, no file) under a hairline, where it is read with the record.
 * 3. **Extra sections** a record type carries (a service's deliverables), as ruled index rows.
 * 4. **Related records**: the collection's other entries as ruled index rows on the quiet ground, never the one shown.
 * 5. **Closing band**: the brand band with the site's one enquiry route, once.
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

/** The theme's gold square before a hand-built eyebrow, drawn as a background so it needs no extra element. */
export const EYEBROW_MARK =
  'padding-inline-start: calc(7px + var(--so-space-xs)); background-image: linear-gradient(var(--so-color-accent), var(--so-color-accent)); background-repeat: no-repeat; background-position: 0 calc((1lh - 7px) / 2); background-size: 7px 7px';

/**
 * A text link set as a row with its icon. On a touch screen or a narrow one the base stylesheet's text button is already a
 * 44px target (its padding, centred on the words); on a desktop it keeps the line's own height, level with the eyebrow
 * beside it.
 */
export const TAP_TARGET = 'display: inline-flex; align-items: center';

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
  /** The way back to the index. */
  back: { label: string; collection: string };
  /** Shown under the title in the header, before anything else: a closed role's notice. */
  headerAfter?: (b: B) => string[];
  /** The field the header's summary reads (default the excerpt), or false for none. */
  excerpt?: string | false;
  /** The rail. */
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

/** One ruled row of the rail: the label over its value, tabular so figures line up. */
function factRow(b: B, id: string, name: string, label: string | Binding, value: Binding, date = false): string {
  return b.el(
    id,
    'div',
    { name, when: value as never, styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlock: tok('space.sm'), borderBlockEnd: tok('border.default') } } },
    [
      b.text(`${id}-label`, 'dt', label as never, { name: `${name} label`, styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
      b.text(`${id}-value`, 'dd', value as never, {
        name,
        ...(date ? { datetime: value as never } : {}),
        styles: { textStyle: tok('text.body'), marginInline: '0', customCss: 'font-variant-numeric: tabular-nums; white-space: pre-line' }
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
function rail(b: B, o: EntryOptions['rail']): string {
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
  return b.el('rail', 'aside', { name: 'At a glance', ariaLabel: o.heading, collapseEmpty: true, styles: cell({ layout: 'stack', gap: tok('space.lg') }, RAIL_SPAN) }, kids);
}

/** The header band: back link and kind in the start rail, the title and summary on the text's edge. */
function header(b: B, o: EntryOptions): string {
  const start = b.el('header-start', 'div', { name: 'Way back', styles: cell({ layout: 'stack', align: 'start' }, RAIL_SPAN) }, [
    b.link('back', collectionLink(o.back.collection), o.back.label, 'text', { name: 'Back to the index', icon: 'arrow-left', styles: { customCss: TAP_TARGET } })
  ]);
  const summary = o.excerpt === false ? undefined : (o.excerpt ?? 'excerpt');
  const title = b.el('header-title', 'div', { name: 'Title and summary', styles: cell({ layout: 'stack', gap: tok('space.md') }, TEXT_SPAN) }, [
    // The kind sits tight over the title it names.
    b.el('header-name', 'div', { name: 'Kind and title', styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
      b.text('kicker', 'p', o.kicker, { name: 'Kind of record', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand'), customCss: EYEBROW_MARK } }),
      b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: tok('container.reading'), customCss: 'text-wrap: balance' } })
    ]),
    ...(summary
      ? [b.text('excerpt', 'p', { $entry: summary }, { name: 'Summary', when: { $entry: summary }, styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: LEAD_MEASURE, customCss: 'text-wrap: pretty' } })]
      : []),
    ...(o.headerAfter ? o.headerAfter(b) : [])
  ]);
  return b.el(
    'header',
    'header',
    {
      name: 'Header band',
      styles: {
        base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text'), borderBlockEnd: tok('border.default') },
        desktop: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.3xl') }
      }
    },
    [b.el('header-grid', 'div', { name: 'Header grid', styles: RAIL_GRID('space.md') }, [start, title])]
  );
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
  return b.el('text', 'div', { name: 'Text', collapseEmpty: true, styles: cell({ layout: 'stack', gap: tok('space.xl'), minWidth: '0', maxWidth: tok('container.reading') }, TEXT_SPAN) }, [
    ...(o.picture ? [b.image('picture', { $entry: 'featuredImage' }, { name: 'Lead picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', maxWidth: MEASURE, aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } })] : []),
    ...(o.summary ? [b.text('summary', 'p', { $entry: o.summary }, { name: 'Summary', when: { $entry: o.summary }, styles: { textStyle: tok('text.lead'), maxWidth: MEASURE } })] : []),
    b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' }, styles: { maxWidth: MEASURE } }),
    ...(note ? [note] : [])
  ]);
}

/** The collection's other entries as ruled index rows on the quiet ground. */
function related(b: B, r: EntryRelated): string {
  const id = b.place(
    'features.grid',
    // Left out of the page while the collection has no other entries (or no open ones), so no heading is stranded.
    { eyebrow: r.eyebrow, heading: r.heading, lead: '', hideEmpty: true },
    { variant: { layout: 'index', tone: 'muted' }, name: 'Related records' }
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
export function closingBand(b: B, c: EntryClose): string {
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
    { variant: { tone: 'brand' }, name: 'Closing band' }
  );
}

/** An entry layout in Bramwell's one record grammar (see the top of this file). */
export function entryLayout(o: EntryOptions): CollectionLayout {
  return collectionLayout({ id: o.id, name: o.name, description: o.description, tags: o.tags, target: 'entry', kind: o.kind ?? 'structured' }, (b) => {
    const main = b.el(
      'main',
      'div',
      {
        name: 'Rail and text',
        styles: {
          base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') },
          desktop: { paddingBlock: tok('space.3xl') }
        }
      },
      [b.el('main-grid', 'div', { name: 'Rail and text grid', styles: RAIL_GRID('space.xl') }, [rail(b, o.rail), text(b, o)])]
    );
    return [
      b.el('record', 'article', { name: o.name }, [header(b, o), main]),
      ...(o.sections ? o.sections(b) : []),
      ...(o.related ? [related(b, o.related)] : []),
      closingBand(b, o.close)
    ];
  });
}

/* ---------------------------------------------------------------------------------------------------------------- */

/** What an index row shows beyond its title: small print under the title, and the words beside it. */
export interface ArchiveOptions {
  id: string;
  name: string;
  description: string;
  tags: string[];
  kind?: 'structured' | 'editorial';
  /** The sentence under the page heading the Builder draws (the collection's name, the page's one h1). */
  lead?: string;
  /** Small print under the title, in the start column: a sector, a format, a category and date. */
  meta?: (b: B) => string[];
  /** The row's words in the wide column: the summary and any facts. */
  words: (b: B) => string[];
  /** Where the row goes, said at rest where there is no hover to show it: "See the service →". */
  cue: string;
  close: EntryClose;
}

/**
 * A row of an index: the whole row is one link to the entry, flush with the page heading and on the rail grid from
 * desktop (the title in the four-column rail, the words in the eight beside it), each row closed by a hairline. On
 * hover the row takes the action colour, which the title shows.
 */
export const ARCHIVE_ROW: ResponsiveStyles = {
  base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.lg'), borderBlockEnd: tok('border.default'), color: tok('color.text'), textDecorationLine: 'none' },
  desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' },
  'base:hover': { color: tok('color.brand') }
};

/** The list the rows hang from: one ink rule above the first. */
export const ARCHIVE_ROWS: ResponsiveStyles = { base: { layout: 'stack', borderBlockStart: tok('border.strong') } };

/** A repeat over the entries the archive page lists, written straight into the tree. */
function archiveRepeat(b: B, id: string, children: string[]): string {
  (b.nodes as Record<string, unknown>)[id] = { id, kind: 'repeat', name: 'Entries', list: { $archive: true }, children };
  return id;
}

/**
 * Bramwell's one index page, the companion of `entryLayout`: the lead close under the page heading, then one ruled row
 * per entry hung from a hairline (the title as an h2 with its small print in the start column, the words and a cue in
 * the wide column, the whole row one link and one Tab stop), then the closing band with the site's enquiry route.
 */
export function archiveLayout(o: ArchiveOptions): CollectionLayout {
  return collectionLayout({ id: o.id, name: o.name, description: o.description, tags: o.tags, target: 'archive', kind: o.kind ?? 'structured' }, (b) => {
    const head = b.el('row-head', 'div', { name: 'Title', styles: cell({ layout: 'stack', gap: tok('space.2xs'), minWidth: '0' }, RAIL_SPAN) }, [
      b.text('row-title', 'h2', { $item: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h3') } }),
      ...(o.meta ? o.meta(b) : [])
    ]);
    const words = b.el('row-words', 'div', { name: 'Words', styles: cell({ layout: 'stack', gap: tok('space.xs'), minWidth: '0' }, TEXT_SPAN) }, [
      ...o.words(b),
      b.text('row-cue', 'span', o.cue, { name: 'Cue', styles: { textStyle: tok('text.small'), fontWeight: '600', color: tok('color.brand') } })
    ]);
    const row = b.el('row', 'div', { name: 'Entry', link: { $item: 'entryLink' }, styles: ARCHIVE_ROW }, [head, words]);
    const kids = [
      ...(o.lead ? [b.text('lead', 'p', o.lead, { name: 'Lead', styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } })] : []),
      // One ink rule anchors the list, as it does every ruled list in the theme; each row closes on its own hairline.
      b.el('rows', 'div', { name: 'Rows', styles: ARCHIVE_ROWS }, [archiveRepeat(b, 'each', [row])])
    ];
    // The lead reads as the page heading's own sentence, close under it; with no lead the rows keep a step of room.
    const list = b.el('index', 'section', { name: o.name, styles: { base: { paddingBlockStart: o.lead ? '0' : tok('space.md'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('index-column', 'div', { name: `${o.name} column`, styles: { base: column({ gap: tok('space.lg') }) } }, kids)
    ]);
    return [list, closingBand(b, o.close)];
  });
}
