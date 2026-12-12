/**
 * The collection layouts of the Form & Signal kit: one for a case study (a project) and one for a service.
 *
 * Both read the entry through `{ $entry: ... }`, and every optional part sits in a wrapper that vanishes with its
 * field, so a project with no outcome or no gallery, or a service with no picture, is still a complete page. They are
 * laid on the site's twelve columns and step: each block starts further in, or further out, than the one before it.
 *
 * A project's custom fields (declared by the kit): clientLabel, sector, year, brief, approach, mark, outcome, detail, detailCaption, process, processCaption, gallery.
 * A service's: scope, deliverables, bestFor, timescale.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { OPENING_RULE, ROW_LINK, archiveClose, archiveLead, archiveList, entryNav, enquiryRow, rowCue, rowFact, rowTitle } from './parts';

/** A rule across the page, the heavy one (2px ink) that opens a list of facts or rows. */
const HEAVY_RULE = OPENING_RULE;

/** The page's twelve columns, which collapse to one on a phone. */
const COLUMNS = { layout: 'grid', columns: 12, columnGap: tok('space.lg'), rowGap: tok('space.lg') };
const ONE_COLUMN = { columns: 1 };
/** One column with a rail label close over its content. */
const RAILED_COLUMN = { columns: 1, rowGap: tok('space.sm') };
/** One child's place on the twelve columns (from tablet up). */
const at = (start: number, span: number, extra: Record<string, unknown> = {}) => ({ columnStart: String(start), columnSpan: String(span), ...extra });

/**
 * A band of the page: padded to the gutters, its content held to the content width. Its twelve columns hold from tablet
 * up, where its children's places on them apply, and collapse to one on a phone. A `railed` band (a label in the
 * rail beside its content) keeps the label close over its content once the columns collapse.
 */
function band(b: ContentBuilder, id: string, name: string, children: string[], opts: { outer?: Record<string, unknown>; inner?: Record<string, unknown>; tag?: string; when?: { $entry: string }; unless?: { $entry: string }; railed?: boolean } = {}): string {
  const collapsed = opts.railed ? RAILED_COLUMN : ONE_COLUMN;
  const inner = b.el(`${id}-inner`, 'div', { name: `${name} (content)`, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...COLUMNS, ...opts.inner }, phone: collapsed } }, children);
  return b.el(id, (opts.tag ?? 'div') as 'div', { name, ...(opts.when ? { when: opts.when } : {}), ...(opts.unless ? { unless: opts.unless } : {}), collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), ...opts.outer } } }, [inner]);
}

/** A label over a value, in the meta row: the whole item goes when the field is empty. */
function fact(b: ContentBuilder, id: string, label: string, field: string): string {
  return b.el(id, 'div', { name: label, when: { $entry: field }, collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlockStart: tok('space.md') } } }, [
    b.text(`${id}-label`, 'p', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
    b.text(`${id}-value`, 'p', { $entry: field }, { name: label, styles: { textStyle: tok('text.body') } })
  ]);
}

/** A label in the left rail of a block. */
const rail = (b: ContentBuilder, id: string, label: string, extra: Record<string, unknown> = {}) =>
  b.text(id, 'p', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted'), ...extra } });


export const CASE_LAYOUT = collectionLayout(
  {
    id: 'branding-agency-case',
    name: 'Case study (Form & Signal)',
    description: 'A project opened by its title and brief across the page, a wide cover, the client’s mark at three sizes in a rising stair beside the approach, a picture across the page, the work in columns, the gallery, an optional outcome on a solid field and a small row of client, sector and year.',
    tags: ['case study', 'project', 'portfolio', 'branding', 'identity'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    // Opening: the title across the page on the solid field, the brief stepped in beneath it, and the field's foot left
    // deep enough for the cover to climb into.
    const opening = band(
      b,
      'opening',
      'Opening',
      [
        b.text('kicker', 'p', { $entry: 'categories' }, { name: 'Disciplines', when: { $entry: 'categories' }, styles: { base: at(1, 12, { textStyle: tok('text.eyebrow') }) } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: at(1, 12, { textStyle: tok('text.display') }) } }),
        b.text('brief', 'p', { $entry: 'field.brief' }, { name: 'Brief', when: { $entry: 'field.brief' }, styles: { base: at(7, 6, { textStyle: tok('text.lead') }) } })
      ],
      { outer: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: 'calc(var(--so-space-3xl) * 2)', background: tok('color.field'), color: tok('color.on-field') } }
    );

    // The facts row: each fact goes when its field is empty.
    const meta = band(
      b,
      'meta',
      'Facts',
      [
        b.el(
          'meta-row',
          'div',
          { name: 'Facts', collapseEmpty: true, styles: { base: at(1, 12, { layout: 'grid', gridTemplate: 'repeat(auto-fit, minmax(12rem, 1fr))', columnGap: tok('space.lg'), ...HEAVY_RULE, paddingBlockEnd: tok('space.md') }) } },
          [
            fact(b, 'fact-client', 'Client', 'field.clientLabel'),
            fact(b, 'fact-sector', 'Sector', 'field.sector'),
            fact(b, 'fact-year', 'Year', 'field.year')
          ]
        )
      ],
      { outer: { paddingBlockEnd: tok('space.lg') } }
    );

    // The cover climbs out of the field and runs off the page's end edge, a step in from its start.
    const cover = b.el('cover', 'div', { name: 'Cover', when: { $entry: 'featuredImage' }, collapseEmpty: true, styles: { base: { paddingInlineStart: '16.6%', paddingBlockEnd: tok('space.2xl'), customCss: 'margin-block-start: calc(var(--so-space-3xl) * -1.5)' }, phone: { paddingInlineStart: tok('container.gutter') } } }, [
      b.image('cover-image', { $entry: 'featuredImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '16 / 10', objectFit: 'cover' } })
    ]);

    // The mark three times in the client's own colour, each size about twice the one before, standing on one line: the
    // three squares join into a stair that climbs off the page's end edge, with the thinking over its low steps. On a
    // phone the stair keeps its whole width and the thinking stands over it.
    const step = (id: string, area: string, name: string) =>
      b.image(`mark-${id}`, { $entry: 'field.mark' }, { name, styles: { base: { gridArea: area, alignSelf: 'end', width: 'fill', aspectRatio: '1 / 1', objectFit: 'cover' }, phone: { gridArea: area } } });
    const marks = b.el(
      'marks',
      'div',
      {
        name: 'The mark at three sizes',
        when: { $entry: 'field.mark' },
        collapseEmpty: true,
        styles: {
          base: { layout: 'grid', gridTemplate: '12fr 29fr 59fr', gridTemplateAreas: '"words words large" "small middle large"', gridTemplateRows: '1fr auto', gap: '0', marginBlock: tok('space.2xl') },
          tablet: { gridTemplateAreas: '"words words words" "small middle large"', gridTemplateRows: 'auto auto' },
          phone: { gridTemplate: '12fr 29fr 59fr', gridTemplateAreas: '"words words words" "small middle large"', gridTemplateRows: 'auto auto', marginBlock: tok('space.xl') }
        }
      },
      [
        b.el('marks-words', 'div', { name: 'Approach', when: { $entry: 'field.approach' }, styles: { base: { gridArea: 'words', layout: 'stack', gap: tok('space.sm'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter'), maxWidth: tok('container.reading') }, phone: { gridArea: 'words' } } }, [
          b.text('marks-approach', 'p', { $entry: 'field.approach' }, { name: 'Approach', styles: { base: { textStyle: tok('text.h3') } } })
        ]),
        step('small', 'small', 'The mark, small'),
        step('middle', 'middle', 'The mark, larger'),
        step('large', 'large', 'The mark, largest')
      ]
    );

    // With no mark, the approach keeps a band of its own: a rail on the left, the thinking set large to its right.
    const approach = band(
      b,
      'approach',
      'Approach',
      [
        rail(b, 'approach-label', 'Approach', { columnStart: '1', columnSpan: '3' }),
        b.text('approach-text', 'p', { $entry: 'field.approach' }, { name: 'Approach', styles: { base: at(4, 8, { textStyle: tok('text.h3') }) } })
      ],
      { unless: { $entry: 'field.mark' }, when: { $entry: 'field.approach' }, railed: true, outer: { paddingBlock: tok('space.xl') } }
    );

    // The work: the case narrative in two columns beside its label, like a printed page.
    const work = band(
      b,
      'work',
      'The work',
      [
        rail(b, 'work-label', 'The work', { columnStart: '1', columnSpan: '4' }),
        b.el('work-column', 'div', { name: 'Text', when: { $entry: 'body' }, collapseEmpty: true, styles: { base: at(5, 8) } }, [b.rich('body', { $entry: 'body' }, { name: 'Text', styles: { desktop: { customCss: 'columns: 2; column-gap: 3rem' } } })])
      ],
      { when: { $entry: 'body' }, railed: true, outer: { paddingBlock: tok('space.xl') } }
    );

    // The detail picture across the whole page, at the size the work is met, with its caption under it on the page's edge.
    const detail = b.el('detail', 'div', { name: 'Detail', when: { $entry: 'field.detail' }, collapseEmpty: true, styles: { base: { paddingBlockEnd: tok('space.xl') } } }, [
      b.el('detail-frame', 'figure', { name: 'Detail frame', styles: { base: { width: 'fill', layout: 'stack', gap: tok('space.sm') } } }, [
        b.image('detail-image', { $entry: 'field.detail' }, { name: 'Detail picture', styles: { base: { width: 'fill', aspectRatio: '16 / 9', objectFit: 'cover' }, phone: { aspectRatio: '1 / 1' } } }),
        b.text('detail-caption', 'figcaption', { $entry: 'field.detailCaption' }, { name: 'Detail caption', when: { $entry: 'field.detailCaption' }, styles: { textStyle: tok('text.small'), color: tok('color.muted'), paddingInline: tok('container.gutter') } })
      ])
    ]);

    // The process picture, narrower and stepped in, with its caption: the working beside the finished piece.
    const process = band(
      b,
      'process',
      'Process',
      [
        b.el('process-figure', 'figure', { name: 'Process', styles: { base: at(1, 7, { layout: 'stack', gap: tok('space.sm') }) } }, [
          b.image('process-image', { $entry: 'field.process' }, { name: 'Process picture', styles: { width: 'fill', aspectRatio: '4 / 3', objectFit: 'cover' } }),
          b.text('process-caption', 'figcaption', { $entry: 'field.processCaption' }, { name: 'Process caption', when: { $entry: 'field.processCaption' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
        ])
      ],
      { when: { $entry: 'field.process' }, outer: { paddingBlock: tok('space.xl') } }
    );

    // The gallery of the entry's own pictures, with its captions; nothing when it has none.
    const gallery = b.el('gallery', 'div', { name: 'Gallery', when: { $entry: 'field.gallery' }, collapseEmpty: true }, [
      b.place('media.gallery', { eyebrow: 'In use', heading: 'The work, applied', lead: '', images: { $entry: 'field.gallery' } }, { id: 'gallery-section', variant: { tone: 'default' } })
    ]);

    // The outcome, on a solid field, only when the owner has written one.
    const outcome = b.el('outcome', 'div', { name: 'Outcome', when: { $entry: 'field.outcome' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.xl') } } }, [
      b.el(
        'outcome-panel',
        'div',
        { name: 'Outcome panel', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...COLUMNS, paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.field'), color: tok('color.on-field') }, phone: RAILED_COLUMN } },
        [
          b.text('outcome-label', 'p', 'Where it landed', { name: 'Outcome label', styles: { base: at(1, 3, { textStyle: tok('text.eyebrow') }) } }),
          b.text('outcome-text', 'p', { $entry: 'field.outcome' }, { name: 'Outcome', styles: { base: at(4, 8, { textStyle: tok('text.h2') }) } })
        ]
      )
    ]);

    return [b.el('case', 'article', { name: 'Case study' }, [
        opening,
        cover,
        marks,
        approach,
        detail,
        work,
        process,
        gallery,
        outcome,
        meta,
        enquiryRow(b, 'What do people get wrong about you?', 'Start a project', pageLink('start'), 'line'),
        entryNav(b, 'Next project', 'Previous project', { label: 'All projects', link: collectionLink('projects') }, 'band')
      ])];
  }
);

export const SERVICE_LAYOUT = collectionLayout(
  {
    id: 'branding-agency-service',
    name: 'Service (Form & Signal)',
    description: 'A service page: its name across the page, what it covers and what you receive in ruled, stepped rows, who it suits and how long it takes, a short narrative, and a way to start a project.',
    tags: ['service', 'branding', 'scope', 'deliverables'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const opening = band(
      b,
      'opening',
      'Opening',
      [
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: at(1, 10, { textStyle: tok('text.display') }) } }),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { base: at(6, 7, { textStyle: tok('text.lead') }) } })
      ],
      { outer: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.2xl'), background: tok('color.surface-alt') } }
    );

    const picture = b.el('picture', 'div', { name: 'Picture', when: { $entry: 'featuredImage' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.2xl') } } }, [
      b.el('picture-frame', 'div', { name: 'Picture frame', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
        b.image('picture-image', { $entry: 'featuredImage' }, { name: 'Picture', styles: { width: 'fill', aspectRatio: '16 / 9', objectFit: 'cover' } })
      ])
    ]);

    // Each row: a label on the left, the content to its right, under a rule (the first, which opens the list,
    // the heavy one). Every row's content starts on the same column, so the sheet reads down one line; the step is the
    // page's opening, not inside the list.
    const row = (id: string, label: string, field: string, start: number, span: number, content: 'text' | 'rich', rule: Record<string, unknown> = { borderBlockStart: tok('border.strong') }) =>
      band(
        b,
        id,
        label,
        [
          rail(b, `${id}-label`, label, { columnStart: '1', columnSpan: '3' }),
          content === 'rich'
            ? b.el(`${id}-column`, 'div', { name: label, styles: { base: at(start, span, { maxWidth: tok('container.reading') }) } }, [b.rich(`${id}-text`, { $entry: field }, { name: label })])
            : b.text(`${id}-text`, 'p', { $entry: field }, { name: label, styles: { base: at(start, span, { textStyle: tok('text.h3') }) } })
        ],
        { when: { $entry: field }, railed: true, outer: { paddingBlockEnd: tok('space.lg') }, inner: { ...rule, paddingBlockStart: tok('space.lg') } }
      );

    const rows = [
      row('scope', 'Scope', 'field.scope', 4, 8, 'text', HEAVY_RULE),
      row('deliverables', 'You receive', 'field.deliverables', 4, 7, 'rich'),
      row('best-for', 'Best for', 'field.bestFor', 4, 8, 'text'),
      row('timescale', 'Timescale', 'field.timescale', 4, 8, 'text')
    ];

    const narrative = band(
      b,
      'narrative',
      'How it runs',
      [
        rail(b, 'narrative-label', 'How it runs', { columnStart: '1', columnSpan: '3' }),
        b.el('narrative-column', 'div', { name: 'Text', styles: { base: at(4, 7, { maxWidth: tok('container.reading') }) } }, [b.rich('body', { $entry: 'body' }, { name: 'Text' })])
      ],
      { when: { $entry: 'body' }, railed: true, outer: { paddingBlock: tok('space.lg') }, inner: { borderBlockStart: tok('border.strong'), paddingBlockStart: tok('space.lg') } }
    );

    const next = enquiryRow(b, 'Argue with us about yours.', 'Start a project', pageLink('start'), 'field');

    return [b.el('service', 'article', { name: 'Service' }, [opening, picture, ...rows, narrative, next, entryNav(b, 'Next service', 'Previous service', { label: 'All services', link: collectionLink('services') })])];
  }
);

/**
 * The work index: large spreads under a stepped lead. Each project's cover runs off the page's start edge at about three
 * fifths of its width, the disciplines, the title at its largest and the excerpt level with its foot; the whole spread is
 * one link to the project, and on a phone the cover sits above the words.
 */
export const WORK_INDEX_LAYOUT = collectionLayout(
  {
    id: 'branding-agency-work',
    name: 'Work index (Form & Signal)',
    description: 'The index of projects: a stepped lead, then large spreads, each a cover running off the page’s start edge beside the disciplines, the title at its largest and the excerpt; the whole row is one link to the case study.',
    tags: ['work', 'index', 'portfolio', 'case studies', 'branding'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const words = b.el('row-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.sm'), flexGrow: 1, minWidth: '0', paddingBlockEnd: tok('space.sm') } } }, [
      // The disciplines in the label face, as every Rondo index and entry sets an entry's categories.
      b.text('row-disciplines', 'p', { $item: 'categories' }, { name: 'Disciplines', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      rowTitle(b, 'row-title', 'h2', 'text.h1'),
      b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: tok('container.reading') } }),
      rowCue(b, 'row-link', 'View the project')
    ]);
    const picture = b.el('row-picture', 'div', { name: 'Cover', when: { $item: 'featuredImage' }, styles: { base: { width: '58%', flexShrink: 0, customCss: 'margin-inline-start: calc(-1 * var(--so-container-gutter))' }, phone: { width: 'fill', customCss: 'margin-inline-start: 0' } } }, [
      b.image('row-image', { $item: 'featuredImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover' } })
    ]);
    const row = b.el(
      'row',
      'article',
      {
        name: 'Project',
        ...ROW_LINK,
        styles: {
          base: { layout: 'row', align: 'end', gap: tok('space.xl'), paddingBlock: tok('space.2xl'), borderBlockEnd: tok('border.default') },
          phone: { layout: 'stack', gap: tok('space.md') }
        }
      },
      [picture, words]
    );
    return [
      archiveLead(b, 'Selected projects, each a demonstration for a fictional client.', { filters: true }),
      archiveList(b, 'Projects on this page', row),
      archiveClose(b, 'Bring us the problem.', 'Start a project', pageLink('start'), 'field')
    ];
  }
);

/** One service of the index: its name, a tall picture of the stage, its words at the foot. */
function serviceSpread(b: ContentBuilder): string {
  const place = (start: number, span: number, extra: Record<string, unknown> = {}) => ({ base: { columnStart: String(start), columnSpan: String(span), minWidth: '0', ...extra }, phone: { columnStart: '1', columnSpan: '1' } });
  return b.el('row', 'article', { name: 'Service', ...ROW_LINK, styles: { base: { layout: 'grid', columns: 12, columnGap: tok('space.lg'), rowGap: tok('space.md'), paddingBlock: tok('space.xl'), borderBlockEnd: tok('border.default') }, phone: { columns: 1 } } }, [
    b.el('row-heading', 'div', { name: 'Title', styles: place(1, 5) }, [rowTitle(b, 'row-title', 'h2', 'text.h1')]),
    b.el('row-picture', 'div', { name: 'Picture', when: { $item: 'featuredImage' }, styles: place(6, 3) }, [
      b.image('row-image', { $item: 'featuredImage' }, { name: 'Picture', styles: { base: { width: 'fill', aspectRatio: '3 / 4', objectFit: 'cover' }, phone: { aspectRatio: '3 / 2' } } })
    ]),
    b.el('row-words', 'div', { name: 'Text', styles: place(9, 4, { layout: 'stack', gap: tok('space.md'), alignSelf: 'end' }) }, [
      b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.lead') } }),
      b.el('row-facts', 'dl', { name: 'Facts', collapseEmpty: true, styles: { base: { customCss: 'margin-block: 0' } } }, [rowFact(b, 'row-fact-timescale', 'Timescale', 'field.timescale')]),
      rowCue(b, 'row-link', 'What the service covers')
    ])
  ]);
}

/**
 * The services index: a stepped lead, then three-part spreads. Each service's name stands at its largest
 * over a tall picture of that stage, in the middle of the spread, with its summary, timescale and a cue level with the
 * picture's foot; the whole spread is one link to the service. On a phone the three stack.
 */
export const SERVICES_INDEX_LAYOUT = collectionLayout(
  {
    id: 'branding-agency-services',
    name: 'Services index (Form & Signal)',
    description: 'The index of services: a stepped lead, then a spread for each service: its name at display size, a tall picture of that stage in the middle and its summary and timescale at the foot; the whole spread is one link to the service.',
    tags: ['services', 'index', 'branding', 'agency'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => [
    archiveLead(b, 'The services are stages of the same process. Start with whichever stage you are at.'),
    archiveList(b, 'Services on this page', serviceSpread(b)),
    archiveClose(b, 'Not sure which comes first?', 'Start a project', pageLink('start'), 'field')
  ]
);

export const BRANDING_AGENCY_COLLECTION_LAYOUTS = [CASE_LAYOUT, SERVICE_LAYOUT, WORK_INDEX_LAYOUT, SERVICES_INDEX_LAYOUT];
