/**
 * The date-led entry family: the parts Pavilion's pages for dated and practical entries are built from (an event, a
 * group, a regular gathering, a conference session), and the agenda its indexes of dated entries list them in. One
 * move runs through all of them: **the when-and-where comes first, on its own edge.**
 *
 * - `entryOpening`: the first screen of an entry's page, on the soft ground. The way back to the list, the label and
 *   the title on the start side; the facts beside them as one ruled panel (a summary list), the next step directly
 *   under the facts; the summary under the title. On a phone the facts and the next step come straight after the
 *   title, before the summary, so a visitor arriving from a link sees when, where and what to do on the first screen.
 * - `entryBody`: the picture and the text, on the same start edge as the title, at reading width.
 * - `entryNeighbours`: the neighbouring entries as two ruled cards, each one link that names which way it goes;
 *   `entryReturn` instead when the collection's own order is not one a reader would follow.
 * - `agendaList`: an index of dated entries as one ruled list. Each row has a rail on the start side (the date and
 *   time written out, then the place) and the entry beside it (a label, the linked title, a line of detail and the
 *   summary); on a phone the rail sits above the entry. The rail is the edge the eye runs down to compare times.
 *   `agendaPanel` is the same ruled list on its own, over any collection loop: a home page's next few events, found
 *   by a query of the events still to come, soonest first.
 *
 * Every row of facts hides while its field is empty, so an entry without a picture, a registration link or a named
 * leader still makes a complete page. Dates and times use tabular numerals. The hairlines between rows are the panel's
 * border colour showing through a one-pixel gap, so a hidden row never leaves a doubled rule.
 */
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target, its words centred in it, however short the link text is. */
export const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';

/** Dates and times line up digit for digit (BRIEF.md). */
const TABULAR = 'font-variant-numeric: tabular-nums';

type Read = { $entry: string } | { $item: string };

/** One row of a facts panel. */
export type Fact = {
  /** Row label, such as "When". */
  label: string;
  /** The entry field the value reads (`field.<name>`, `categories`, ...). */
  field?: string;
  /** A fixed value instead of a field (a time zone every session shares). */
  text?: string;
  /** `time`: a date field, written out in a `<time>`; `rich`: a reference's linked titles. */
  kind?: 'time' | 'rich';
  /** Words after the value, in the muted colour (a time zone after a time). */
  suffix?: string;
};

/** The facts as one ruled summary list (`dl`), a row per fact, each row hidden while its field is empty. */
export function factsList(b: ContentBuilder, key: string, name: string, facts: Fact[]): string {
  const rows = facts.map((f, i) => {
    const id = `${key}-${i}`;
    const read = (field: string): Read => ({ $entry: field });
    // On a phone the label sits over its value, so a long value (an address, an email) has the whole row.
    const label = b.text(`${id}-label`, 'dt', f.label, {
      name: `${f.label} label`,
      styles: {
        base: { textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'flex: 0 0 7.5rem; margin: 0; font-weight: 650' },
        phone: { customCss: 'flex: 1 1 100%' }
      }
    });
    const valueStyle = { customCss: `flex: 1 1 11rem; min-width: 0; margin: 0; overflow-wrap: break-word; ${TABULAR}` };
    const value =
      f.kind === 'rich' && f.field
        ? b.el(`${id}-value`, 'dd', { name: f.label, styles: { base: valueStyle } }, [
            b.rich(`${id}-links`, read(`${f.field}.links`) as never, { name: `${f.label} links` })
          ])
        : f.suffix && f.field
        ? b.el(`${id}-value`, 'dd', { name: f.label, styles: { base: { ...valueStyle, layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.xs') } } }, [
            b.text(`${id}-time`, 'span', read(f.field) as never, { name: f.label, ...(f.kind === 'time' ? { datetime: read(f.field) as never } : {}) }),
            b.text(`${id}-suffix`, 'span', f.suffix, { name: `${f.label} note`, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
          ])
        : b.text(`${id}-value`, 'dd', f.field ? (read(f.field) as never) : (f.text ?? ''), {
            name: f.label,
            ...(f.kind === 'time' && f.field ? { datetime: read(f.field) as never } : {}),
            styles: valueStyle
          });
    return b.el(
      id,
      'div',
      {
        name: `${f.label} row`,
        collapseEmpty: true,
        ...(f.field ? { when: read(f.field) as never } : {}),
        styles: {
          base: {
            layout: 'row',
            wrap: true,
            align: 'baseline',
            columnGap: tok('space.md'),
            rowGap: tok('space.2xs'),
            paddingBlock: tok(f.kind === 'rich' ? 'space.md' : 'space.sm'),
            paddingInline: tok('space.md'),
            background: tok('color.surface')
          },
          // A row of links keeps room for them: each link's 44px reach and its focus ring stay inside the row (which the
          // panel's rounded frame clips) and clear of the label over it. Other rows tighten on a phone.
          phone: f.kind === 'rich' ? { rowGap: tok('space.sm') } : { paddingBlock: tok('space.xs'), rowGap: 0 }
        }
      },
      [label, value]
    );
  });
  return b.el(
    key,
    'dl',
    {
      name,
      collapseEmpty: true,
      styles: {
        base: {
          layout: 'stack',
          gap: '1px',
          width: 'fill',
          background: tok('color.border'),
          border: tok('border.default'),
          radius: tok('radius.md'),
          customCss: 'overflow: hidden; margin: 0'
        }
      }
    },
    rows
  );
}

/** The width the opening, the body and the neighbours share, centred, so every part starts on one edge. */
const CONTENT = { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } as const;

/**
 * An entry page's first screen: back link, label, title (and an optional status line) beside the facts panel and the
 * next step, the summary under the title. `actions` are node IDs (links) and `note` an optional line under them.
 */
export function entryOpening(
  b: ContentBuilder,
  opts: {
    back: { label: string; link: unknown };
    eyebrow?: string | Read;
    status?: string[];
    facts: Fact[];
    factsName: string;
    actions: string[];
    note?: string;
  }
): string {
  const head = b.el('opening-head', 'div', { name: 'Title', styles: { base: { layout: 'stack', gap: tok('space.sm'), customCss: 'grid-column: 1; grid-row: 1; min-width: 0' }, phone: { customCss: 'grid-column: 1; grid-row: 1' } } }, [
    b.link('back', opts.back.link as never, opts.back.label, 'plain', {
      name: 'Back to the list',
      icon: 'arrow-left',
      iconPosition: 'start',
      styles: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: 650, customCss: TAP_TARGET }
    }),
    ...(opts.eyebrow
      ? [
          b.text('eyebrow', 'p', opts.eyebrow as never, {
            name: 'Label',
            ...(typeof opts.eyebrow === 'string' ? {} : { when: opts.eyebrow as never }),
            styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') }
          })
        ]
      : []),
    b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' } }),
    ...(opts.status ?? [])
  ]);
  const aside = b.el('opening-facts', 'div', { name: 'Facts and next step', styles: { base: { layout: 'stack', gap: tok('space.md'), customCss: 'grid-column: 2; grid-row: 1 / span 2; min-width: 0' }, phone: { customCss: 'grid-column: 1; grid-row: 3' } } }, [
    factsList(b, 'facts', opts.factsName, opts.facts),
    b.el(
      'actions',
      'div',
      {
        name: 'Next step',
        collapseEmpty: true,
        // On a phone, as in the hero: the step itself (`action`) across the column, a quieter route after it at its
        // own width on the start edge.
        styles: { base: { layout: 'row', wrap: true, gap: tok('space.sm'), align: 'center' }, phone: { layout: 'stack', align: 'start' } }
      },
      opts.actions
    ),
    ...(opts.note ? [b.text('note', 'p', opts.note, { name: 'Note', styles: { textStyle: tok('text.small'), color: tok('color.muted') } })] : [])
  ]);
  // On a phone the summary stays under the title, before the facts and the next step, as on every detail page.
  const lead = b.text('summary', 'p', { $entry: 'excerpt' }, {
    name: 'Summary',
    when: { $entry: 'excerpt' },
    styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading'), customCss: 'grid-column: 1; grid-row: 2' }, phone: { customCss: 'grid-column: 1; grid-row: 2' } }
  });
  return b.el(
    'opening',
    'header',
    { name: 'Opening', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') }, phone: { paddingBlock: tok('space.lg') } } },
    [
      b.el(
        'opening-grid',
        'div',
        {
          name: 'Opening layout',
          styles: {
            base: {
              ...CONTENT,
              customCss:
                'display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); grid-template-rows: auto 1fr; column-gap: var(--so-space-2xl); row-gap: var(--so-space-md); align-items: start'
            },
            phone: { customCss: 'grid-template-columns: minmax(0, 1fr); grid-template-rows: auto; row-gap: var(--so-space-lg)' }
          }
        },
        [head, aside, lead]
      )
    ]
  );
}

/**
 * The opening's next step as a button, across the column on a phone as a hero's primary is, so a long label never
 * squeezes. A second, quieter way on is a plain link beside it, which keeps its own width.
 */
export function action(b: ContentBuilder, id: string, link: unknown, label: string, appearance: 'primary' | 'secondary', opts: { name: string; when?: unknown; unless?: unknown }): string {
  return b.link(id, link as never, label, appearance, {
    name: opts.name,
    ...(opts.when ? { when: opts.when as never } : {}),
    ...(opts.unless ? { unless: opts.unless as never } : {}),
    styles: { base: { customCss: 'justify-content: center' }, phone: { customCss: 'width: 100%' } }
  } as never);
}

/**
 * For a placed info.panel that carries an entry page's next step (a programme's, a role's or an age group's practical
 * panel, right under its opening): its action across the column on a phone, as an opening's and a hero's step is.
 */
export const STEP_ACROSS_ON_PHONE = { action: { phone: { customCss: 'width: 100%; justify-content: center' } } };

/**
 * The picture and the text, at reading width on the title's start edge; nothing at all when the entry has neither.
 * `details` are the facts a visitor reads once they have decided (what to expect, access, who to ask), as a second
 * ruled panel under their own heading before the picture, so the opening keeps to what decides a visit.
 */
export function entryBody(b: ContentBuilder, details?: { heading: string; facts: Fact[]; when?: string }): string {
  const more = details
    ? [
        b.el('details', 'section', { name: details.heading, collapseEmpty: true, ...(details.when ? { when: { $entry: details.when } as never } : {}), styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
          b.text('details-heading', 'h2', details.heading, { name: 'Heading', styles: { textStyle: tok('text.h4') } }),
          factsList(b, 'details-facts', details.heading, details.facts)
        ])
      ]
    : [];
  return b.el('content', 'div', { name: 'Content', collapseEmpty: true, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('content-width', 'div', { name: 'Content width', collapseEmpty: true, styles: { base: { ...CONTENT, layout: 'stack' } } }, [
      b.el('reading', 'div', { name: 'Reading column', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.reading') } } }, [
        ...more,
        b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } }),
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
      ])
    ])
  ]);
}

/**
 * How wide the cards that close an entry's page run, to match the column above them: `content`, the page's content
 * width; `reading`, the reading width on the content width's start edge (the body above is a reading column there);
 * `centred`, the reading width centred (a page set in one centred column).
 */
export type EndWidth = 'content' | 'reading' | 'centred';

/** The box the closing cards sit in, inside the content width, at the measure `width` names. */
const endMeasure = (width: EndWidth): Record<string, unknown> =>
  width === 'content' ? {} : { maxWidth: tok('container.reading'), ...(width === 'centred' ? { marginInline: 'auto' } : {}) };

/**
 * The neighbouring entries as two ruled cards, each one link: a small label over the entry's title. The Builder lists
 * a collection newest first by entry date, so the entry before this one (`prevEntry`) is the newer one. `labels` names
 * them in the reader's terms; with `byTime`, where an entry's date is the day it happens, the earlier one comes first,
 * as on a calendar. The cards fill from the start edge, so a lone one stays on the reading edge. `width` matches the
 * column above: two cards share it and a lone one fills it.
 */
export function entryNeighbours(b: ContentBuilder, labels: { newer: string; older: string }, byTime = false, width: EndWidth = 'content'): string {
  const card = (key: 'prev' | 'next') => {
    const field = key === 'prev' ? 'prevEntry' : 'nextEntry';
    const words = key === 'prev' ? labels.newer : labels.older;
    return b.el(
      key,
      'div',
      {
        name: words,
        link: { $entry: field } as never,
        when: { $entry: field } as never,
        styles: {
          base: {
            layout: 'stack',
            gap: tok('space.2xs'),
            paddingBlock: tok('space.md'),
            paddingInline: tok('space.lg'),
            background: tok('color.surface'),
            border: tok('border.default'),
            radius: tok('radius.md'),
            customCss: 'min-height: 44px'
          }
        }
      },
      [
        b.text(`${key}-label`, 'span', words, { name: 'Direction', styles: { textStyle: tok('text.small'), color: tok('color.muted'), fontWeight: 650 } }),
        b.text(`${key}-title`, 'span', { $entry: `${field}.title` }, { name: 'Title', styles: { textStyle: tok('text.h4'), color: tok('color.brand'), customCss: 'text-decoration: underline; text-underline-offset: 0.2em; text-decoration-thickness: 1px' } })
      ]
    );
  };
  return b.el('neighbours', 'nav', { name: 'Other entries', ariaLabel: { $entry: 'entryNavLabel' } as never, collapseEmpty: true, styles: { base: { paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('neighbours-width', 'div', { name: 'Width', collapseEmpty: true, styles: { base: { ...CONTENT } } }, [
      b.el(
        'neighbours-row',
        'div',
        {
          name: 'Links',
          collapseEmpty: true,
          styles: {
            // Two side by side; an entry with one neighbour (the first or last, or a collection of two) gives it the row.
            base: { width: 'fill', ...endMeasure(width), customCss: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: var(--so-space-md)' },
            phone: { customCss: 'grid-template-columns: minmax(0, 1fr)' }
          }
        },
        // In the order they show, so the keyboard meets them as the eye does.
        byTime ? [card('next'), card('prev')] : [card('prev'), card('next')]
      )
    ])
  ]);
}

/**
 * In place of neighbours: one ruled card back to the whole list, for a collection whose own order is not the reader's.
 * `width` matches the column above it, as the neighbours' does.
 */
export function entryReturn(b: ContentBuilder, label: string, title: string, link: unknown, width: EndWidth = 'content'): string {
  const measure = endMeasure(width);
  return b.el('return', 'nav', { name: 'Back to the list', ariaLabel: title, styles: { base: { paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('return-width', 'div', { name: 'Width', styles: { base: { ...CONTENT } } }, [
      b.el(
        'return-card',
        'div',
        {
          name: title,
          link: link as never,
          styles: {
            base: {
              layout: 'stack',
              gap: tok('space.2xs'),
              paddingBlock: tok('space.md'),
              paddingInline: tok('space.lg'),
              background: tok('color.surface'),
              border: tok('border.default'),
              radius: tok('radius.md'),
              ...measure,
              customCss: 'min-height: 44px'
            }
          }
        },
        [
          b.text('return-label', 'span', label, { name: 'Label', styles: { textStyle: tok('text.small'), color: tok('color.muted'), fontWeight: 650 } }),
          b.text('return-title', 'span', title, { name: 'Title', styles: { textStyle: tok('text.h4'), color: tok('color.brand'), customCss: 'text-decoration: underline; text-underline-offset: 0.2em; text-decoration-thickness: 1px' } })
        ]
      )
    ])
  ]);
}

/**
 * An index of dated entries as one ruled list: a row per entry the archive page lists, the rail (built by the caller
 * from `{ $item }` bindings) on the start side and the entry beside it. The rail is wide enough for a written-out
 * date and time on one line. On a phone the rail and entry give their parts to the row, which wraps them as words:
 * a part the caller gives a line of its own (`phoneOrder(n, true)`) takes the whole width, the rest share a line. The
 * order is the theme's card order with the date before it (`ROW`): date, label, title, people, place or length,
 * summary, then any closing line.
 */
export function agendaList(b: ContentBuilder, opts: { name: string; rail: string[]; entry: string[]; railWidth?: string }): string {
  // Hidden with its padding while the archive lists nothing, so an empty index ends on its empty note, not a bare rule.
  return b.el('list', 'section', { name: `${opts.name} list`, collapseEmpty: true, styles: { base: { paddingBlockEnd: tok('space.section'), paddingInline: tok('container.gutter') } } }, [
    agendaPanel(b, { ...opts, source: { $archive: true } })
  ]);
}

/**
 * The agenda's ruled panel alone, for a page that sets it in a section of its own: the rows of `source` (the archive
 * page's entries, or a collection query's: the next few events on a home page), each with its rail and entry. `prefix`
 * keeps the panel's node IDs apart from the rest of the page's. `empty` is what a query's list says while it finds
 * none: a calm sentence in the muted lead at the reading width, as an index's empty note is, in place of the panel
 * (the panel's hairlines are its border colour showing between rows, so a message inside it would sit on a grey bar).
 */
export function agendaPanel(
  b: ContentBuilder,
  opts: { name: string; rail: string[]; entry: string[]; railWidth?: string; source: unknown; empty?: string; prefix?: string }
): string {
  const p = opts.prefix ?? '';
  const row = b.el(
    `${p}row`,
    'li',
    {
      name: 'Entry',
      styles: {
        base: {
          paddingBlock: tok('space.lg'),
          paddingInline: tok('space.lg'),
          background: tok('color.surface'),
          customCss: `display: grid; grid-template-columns: ${opts.railWidth ?? '18.5rem'} minmax(0, 1fr); column-gap: var(--so-space-xl); row-gap: var(--so-space-xs); align-items: start`
        },
        phone: { paddingBlock: tok('space.md'), paddingInline: tok('space.md'), customCss: 'display: flex; flex-flow: row wrap; column-gap: var(--so-space-md); row-gap: var(--so-space-xs)' }
      }
    },
    [
      b.el(`${p}rail`, 'div', { name: 'When and where', styles: { base: { layout: 'stack', gap: tok('space.2xs'), customCss: TABULAR }, phone: { customCss: 'display: contents' } } }, opts.rail),
      b.el(`${p}entry`, 'div', { name: 'What', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'min-width: 0' }, phone: { customCss: 'display: contents' } } }, opts.entry)
    ]
  );
  const loop = b.repeat(`${p}rows`, 'unused', [row], { name: `${opts.name} on this page` });
  const source = opts.source as Record<string, unknown>;
  (b.nodes[loop] as unknown as { list: unknown }).list = source;
  const panel = b.el(
    `${p}list-panel`,
    'ol',
    {
      name: opts.name,
      // With no rows the panel would collapse to its border alone: hide it.
      collapseEmpty: true,
      styles: {
        base: {
          ...CONTENT,
          layout: 'stack',
          gap: '1px',
          background: tok('color.border'),
          radius: tok('radius.md'),
          // The frame is an inset outline, not a border: a published archive keeps its list element while it lists
          // nothing, and an empty list with no border or padding has no height, so it draws no stray rule.
          customCss: 'outline: var(--so-border-default); outline-offset: -1px; overflow: hidden; margin-block: 0; padding: 0; list-style-type: none'
        }
      }
    },
    [loop]
  );
  const query = source.$query as Record<string, unknown> | undefined;
  if (!opts.empty || !query) return panel;
  // Only a query's loop can say it found nothing, so the sentence is a loop of its own over the same entries (at most
  // one, with no rows to draw): it shows nothing while the panel lists any and the sentence while it lists none.
  const none = `${p}none-loop`;
  (b.nodes as Record<string, unknown>)[none] = { id: none, kind: 'repeat', name: 'When there are none', list: { $query: { ...query, limit: 1 }, empty: opts.empty }, children: [] };
  return b.el(`${p}list-group`, 'div', { name: `${opts.name} or the sentence when there are none`, styles: { base: { ...CONTENT, layout: 'stack' } } }, [
    panel,
    b.el(`${p}none`, 'div', { name: 'When there are none', collapseEmpty: true, styles: { base: { layout: 'stack', maxWidth: tok('container.reading'), textStyle: tok('text.lead'), color: tok('color.muted') } } }, [none])
  ]);
}

/** An index's opening under the page's own heading (which the Builder draws): a line of introduction and, optionally, routes. */
export function agendaIntro(b: ContentBuilder, text: string, routes: string[] = []): string {
  return b.el('intro', 'div', { name: 'Introduction', styles: { base: { paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter'), customCss: 'margin-block-start: calc(-1 * var(--so-space-xl))' }, phone: { paddingBlockEnd: tok('space.lg') } } }, [
    b.el('intro-width', 'div', { name: 'Introduction width', styles: { base: { ...CONTENT, layout: 'stack', gap: tok('space.md') } } }, [
      b.text('intro-lead', 'p', text, { name: 'Introduction', styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: tok('container.reading') } }),
      ...routes
    ])
  ]);
}

/**
 * A dated row's parts in their phone order: the date first, then the small label over the title as on every card of
 * the theme, the people, the place or length, the summary, and a closing line (how to take part).
 */
export const ROW = { date: 1, label: 2, title: 3, people: 4, place: 5, summary: 6, closing: 7 } as const;

/** A row's part on a phone: its place in the row (`ROW`), on a line of its own or not. */
export const phoneOrder = (n: number, line = false) => ({ phone: { customCss: `order: ${n}${line ? '; flex: 1 1 100%' : ''}` } });


/**
 * A title that is its entry's link, at a row heading's level, so the list can be navigated by headings. The anchor's
 * touch area is the 44px the house asks for (base.css pads a heading's only link).
 */
export function linkedTitle(b: ContentBuilder, id: string, order: number = ROW.title, level: 'h2' | 'h3' = 'h2'): string {
  const title = b.text(id, level, { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' }, ...phoneOrder(order, true) } });
  (b.nodes[title] as unknown as { link: unknown }).link = { $item: 'entryLink' };
  return title;
}

/**
 * What an index says while it lists nothing: a calm sentence with the next step, in the archive's own width. An archive
 * loop has no empty message of its own, so this is a loop of its own over `query` (the entries the index would list,
 * at most one) with no rows to draw: it shows nothing while the query finds an entry and `text` while it finds none.
 */
export function emptyNote(b: ContentBuilder, id: string, query: Record<string, unknown>, text: string): string {
  const loop = `${id}-loop`;
  (b.nodes as Record<string, unknown>)[loop] = { id: loop, kind: 'repeat', name: 'When there are none', list: { $query: { ...query, limit: 1 }, empty: text }, children: [] };
  return b.el(id, 'div', { name: 'When there are none', collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter') } } }, [
    b.el(`${id}-width`, 'div', { name: 'Width', collapseEmpty: true, styles: { base: { ...CONTENT, layout: 'stack' } } }, [
      b.el(`${id}-text`, 'div', { name: 'Text', collapseEmpty: true, styles: { base: { layout: 'stack', maxWidth: tok('container.reading'), textStyle: tok('text.lead'), color: tok('color.muted'), customCss: 'margin-block-end: var(--so-space-lg)' } } }, [loop])
    ])
  ]);
}
