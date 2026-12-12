/**
 * The collection layouts of the Form & Signal kit: one for a case study (a project) and one for a service.
 *
 * Both read the entry through `{ $entry: ... }`, and every optional part sits in a wrapper that vanishes with its
 * field, so a project with no outcome or no gallery, or a service with no picture, is still a complete page. They are
 * laid on the site's twelve columns and step: each block starts further in, or further out, than the one before it.
 *
 * A project's custom fields (declared by the kit): clientLabel, sector, year, brief, approach, outcome, detail, detailCaption, process, processCaption, gallery.
 * A service's: scope, deliverables, bestFor, timescale.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { OPENING_RULE, ROW_LINK, archiveClose, archiveLead, archiveList, entryNav, enquiryRow, indexRow, rowCue, rowFact, rowFacts, rowTitle } from './parts';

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
 * up, where its children's places on them apply, and collapse to one on a phone. A `railed` band (a mono label in the
 * rail beside its content) keeps the label close over its content once the columns collapse.
 */
function band(b: ContentBuilder, id: string, name: string, children: string[], opts: { outer?: Record<string, unknown>; inner?: Record<string, unknown>; tag?: string; when?: { $entry: string }; railed?: boolean } = {}): string {
  const collapsed = opts.railed ? RAILED_COLUMN : ONE_COLUMN;
  const inner = b.el(`${id}-inner`, 'div', { name: `${name} (content)`, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...COLUMNS, ...opts.inner }, phone: collapsed } }, children);
  return b.el(id, (opts.tag ?? 'div') as 'div', { name, ...(opts.when ? { when: opts.when } : {}), collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), ...opts.outer } } }, [inner]);
}

/** A mono label over a value, in the meta row: the whole item goes when the field is empty. */
function fact(b: ContentBuilder, id: string, label: string, field: string): string {
  return b.el(id, 'div', { name: label, when: { $entry: field }, collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlockStart: tok('space.md') } } }, [
    b.text(`${id}-label`, 'p', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
    b.text(`${id}-value`, 'p', { $entry: field }, { name: label, styles: { textStyle: tok('text.body') } })
  ]);
}

/** A mono label in the left rail of a block. */
const rail = (b: ContentBuilder, id: string, label: string, extra: Record<string, unknown> = {}) =>
  b.text(id, 'p', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted'), ...extra } });


export const CASE_LAYOUT = collectionLayout(
  {
    id: 'branding-agency-case',
    name: 'Case study (Form & Signal)',
    description: 'A project opened by its title and brief across the page, a mono row of client, sector, disciplines and year, a wide cover, the approach and the work in stepped columns, an optional outcome on a solid field and the gallery.',
    tags: ['case study', 'project', 'portfolio', 'branding', 'identity'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    // Opening: the title across the page, the brief stepped in beneath it.
    const opening = band(
      b,
      'opening',
      'Opening',
      [
        b.text('kicker', 'p', 'Case study', { name: 'Kicker', styles: { base: at(1, 12, { textStyle: tok('text.eyebrow'), color: tok('color.brand') }) } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: at(1, 11, { textStyle: tok('text.display') }) } }),
        b.text('brief', 'p', { $entry: 'field.brief' }, { name: 'Brief', when: { $entry: 'field.brief' }, styles: { base: at(6, 7, { textStyle: tok('text.lead'), color: tok('color.text') }) } })
      ],
      { outer: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.xl') } }
    );

    // The mono row: each fact goes when its field is empty.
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
            fact(b, 'fact-disciplines', 'Disciplines', 'categories'),
            fact(b, 'fact-year', 'Year', 'field.year')
          ]
        )
      ],
      { outer: { paddingBlockEnd: tok('space.lg') } }
    );

    // The cover, wide.
    const cover = b.el('cover', 'div', { name: 'Cover', when: { $entry: 'featuredImage' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('cover-frame', 'div', { name: 'Cover frame', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
        b.image('cover-image', { $entry: 'featuredImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover' } })
      ])
    ]);

    // Approach: a rail on the left, the thinking set large to its right.
    const approach = band(
      b,
      'approach',
      'Approach',
      [
        rail(b, 'approach-label', 'Approach', { columnStart: '1', columnSpan: '3' }),
        b.text('approach-text', 'p', { $entry: 'field.approach' }, { name: 'Approach', styles: { base: at(4, 8, { textStyle: tok('text.h3') }) } })
      ],
      { when: { $entry: 'field.approach' }, railed: true, outer: { paddingBlock: tok('space.xl') } }
    );

    // The work: the case narrative in a reading column, starting further in than the approach.
    const work = band(
      b,
      'work',
      'The work',
      [
        rail(b, 'work-label', 'The work', { columnStart: '1', columnSpan: '4' }),
        b.el('work-column', 'div', { name: 'Text', when: { $entry: 'body' }, collapseEmpty: true, styles: { base: at(6, 6, { maxWidth: tok('container.reading') }) } }, [b.rich('body', { $entry: 'body' }, { name: 'Text' })])
      ],
      { when: { $entry: 'body' }, railed: true, outer: { paddingBlock: tok('space.xl') } }
    );

    // The detail picture, wide, with its caption in small text: the figure is the frame, so its caption is its own child.
    const detail = b.el('detail', 'div', { name: 'Detail', when: { $entry: 'field.detail' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.xl') } } }, [
      b.el('detail-frame', 'figure', { name: 'Detail frame', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', layout: 'stack', gap: tok('space.sm') } } }, [
        b.image('detail-image', { $entry: 'field.detail' }, { name: 'Detail picture', styles: { width: 'fill', aspectRatio: '16 / 9', objectFit: 'cover' } }),
        b.text('detail-caption', 'figcaption', { $entry: 'field.detailCaption' }, { name: 'Detail caption', when: { $entry: 'field.detailCaption' }, styles: { textStyle: tok('text.small'), color: tok('color.muted'), maxWidth: tok('container.reading') } })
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
        meta,
        cover,
        approach,
        detail,
        work,
        process,
        outcome,
        gallery,
        enquiryRow(b, 'Have a brief of your own?', 'Start a project', pageLink('start')),
        entryNav(b, 'Next project', 'Previous project', { label: 'All projects', link: collectionLink('projects') })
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
        b.text('kicker', 'p', 'Service', { name: 'Kicker', styles: { base: at(1, 12, { textStyle: tok('text.eyebrow'), color: tok('color.brand') }) } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: at(1, 10, { textStyle: tok('text.display') }) } }),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { base: at(6, 7, { textStyle: tok('text.lead') }) } })
      ],
      { outer: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.xl') } }
    );

    const picture = b.el('picture', 'div', { name: 'Picture', when: { $entry: 'featuredImage' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('picture-frame', 'div', { name: 'Picture frame', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
        b.image('picture-image', { $entry: 'featuredImage' }, { name: 'Picture', styles: { width: 'fill', aspectRatio: '16 / 9', objectFit: 'cover' } })
      ])
    ]);

    // Each row: a mono label on the left, the content to its right, under a rule (the first, which opens the list,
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

    // The next step, on a solid field.
    const next = b.el('cta', 'div', { name: 'Next step', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.xl') } } }, [
      b.el(
        'cta-panel',
        'div',
        { name: 'Next step panel', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...COLUMNS, paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.field'), color: tok('color.on-field') }, phone: ONE_COLUMN } },
        [
          b.text('cta-label', 'p', 'Next step', { name: 'Next step label', styles: { base: at(1, 3, { textStyle: tok('text.eyebrow') }) } }),
          b.text('cta-text', 'p', 'Tell us what you are making and what is in the way. A short brief is enough.', { name: 'Next step text', styles: { base: at(4, 8, { textStyle: tok('text.h2') }) } }),
          b.el('cta-actions', 'div', { name: 'Actions', styles: { base: at(4, 8, { layout: 'row' }) } }, [b.link('cta-action', pageLink('start'), 'Start a project', 'light', { name: 'Start a project' })])
        ]
      )
    ]);

    return [b.el('service', 'article', { name: 'Service' }, [opening, picture, ...rows, narrative, next, entryNav(b, 'Next service', 'Previous service', { label: 'All services', link: collectionLink('services') })])];
  }
);

/**
 * The work index: a ruled project index under a stepped lead. Each project is a row parted by a rule: its cover at about
 * five twelfths of the width beside the words (the disciplines, the title, the excerpt, client, sector and
 * year as mono facts, and a cue), the whole row one link to the project; on a phone the cover sits above the words.
 */
export const WORK_INDEX_LAYOUT = collectionLayout(
  {
    id: 'branding-agency-work',
    name: 'Work index (Form & Signal)',
    description: 'The index of projects: a stepped lead, then a ruled project index, each row a square-cornered cover beside the disciplines, the title, the excerpt, client, sector and year; the whole row is one link to the case study.',
    tags: ['work', 'index', 'portfolio', 'case studies', 'branding'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const words = b.el('row-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0' } } }, [
      // The disciplines in the marker face, as every Rondo index and entry sets an entry's categories.
      b.text('row-disciplines', 'p', { $item: 'categories' }, { name: 'Disciplines', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      rowTitle(b, 'row-title', 'h2', 'text.h2'),
      b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: tok('container.reading') } }),
      rowFacts(b, 'row-facts', [rowFact(b, 'row-fact-client', 'Client', 'field.clientLabel'), rowFact(b, 'row-fact-sector', 'Sector', 'field.sector'), rowFact(b, 'row-fact-year', 'Year', 'field.year')]),
      rowCue(b, 'row-link', 'View the project')
    ]);
    const picture = b.el('row-picture', 'div', { name: 'Cover', when: { $item: 'featuredImage' }, styles: { base: { width: '42%', flexShrink: 0 }, phone: { width: 'fill' } } }, [
      b.image('row-image', { $item: 'featuredImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '4 / 3', objectFit: 'cover' } })
    ]);
    const row = b.el(
      'row',
      'article',
      {
        name: 'Project',
        ...ROW_LINK,
        styles: {
          base: { layout: 'row', align: 'start', gap: tok('space.xl'), paddingBlock: tok('space.xl'), borderBlockEnd: tok('border.default') },
          phone: { layout: 'stack', gap: tok('space.md') }
        }
      },
      [picture, words]
    );
    return [
      archiveLead(b, 'Selected projects, each a demonstration for a fictional client.', { filters: true }),
      archiveList(b, 'Projects on this page', row),
      archiveClose(b, 'Have a brief of your own?', 'Start a project', pageLink('start'))
    ];
  }
);

/**
 * The services index: a stepped lead, then a ruled index with no pictures. Each service is a row: its name at h2 size
 * at the start, its summary, timescale and a cue stepped to the right half, the whole row one link to the service.
 */
export const SERVICES_INDEX_LAYOUT = collectionLayout(
  {
    id: 'branding-agency-services',
    name: 'Services index (Form & Signal)',
    description: 'The index of services: a stepped lead, then ruled rows of each service’s name beside its summary and timescale, the whole row one link to the service.',
    tags: ['services', 'index', 'branding', 'agency'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => [
    archiveLead(b, 'The services are stages of the same process. Start with whichever stage you are at.'),
    archiveList(b, 'Services on this page', indexRow(b, 'Service', { facts: [rowFact(b, 'row-fact-timescale', 'Timescale', 'field.timescale')], cue: 'What the service covers' })),
    archiveClose(b, 'Not sure which stage you are at?', 'Start a project', pageLink('start'))
  ]
);

export const BRANDING_AGENCY_COLLECTION_LAYOUTS = [CASE_LAYOUT, SERVICE_LAYOUT, WORK_INDEX_LAYOUT, SERVICES_INDEX_LAYOUT];
