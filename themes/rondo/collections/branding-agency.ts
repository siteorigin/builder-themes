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
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** A rule across the page, the heavy one that opens and closes a list. */
const HEAVY_RULE = '2px solid var(--so-color-text)';

/** A link that fills a 44px tap target, however short its words. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

/** The page's twelve columns, which collapse to one on a phone. */
const COLUMNS = { layout: 'grid', columns: 12, columnGap: tok('space.lg'), rowGap: tok('space.lg') };
const ONE_COLUMN = { columns: 1 };
/** One child's place on the twelve columns (from tablet up). */
const at = (start: number, span: number, extra: Record<string, unknown> = {}) => ({ columnStart: String(start), columnSpan: String(span), ...extra });

/** A band of the page: padded to the gutters, its content held to the content width. */
function band(b: ContentBuilder, id: string, name: string, children: string[], opts: { outer?: Record<string, unknown>; inner?: Record<string, unknown>; tag?: string; when?: { $entry: string } } = {}): string {
  const inner = b.el(`${id}-inner`, 'div', { name: `${name} (content)`, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...COLUMNS, ...opts.inner }, tablet: ONE_COLUMN, phone: ONE_COLUMN } }, children);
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

/** Previous and next entries, and a way to start a project, hung under a heavy rule. */
function more(b: ContentBuilder, startLabel: string): string {
  const row = b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', layout: 'row', wrap: true, justify: 'space-between', align: 'center', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: HEAVY_RULE } } }, [
    b.link('more-prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
    b.link('more-start', pageLink('start'), startLabel, 'primary', { name: 'Start a project' }),
    b.link('more-next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
  ]);
  return b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.xl') } } }, [row]);
}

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
          { name: 'Facts', collapseEmpty: true, styles: { base: at(1, 12, { layout: 'grid', gridTemplate: 'repeat(auto-fit, minmax(12rem, 1fr))', columnGap: tok('space.lg'), borderBlockStart: HEAVY_RULE, paddingBlockEnd: tok('space.md') }) } },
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
        b.image('cover-image', { $entry: 'featuredImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover', radius: tok('radius.lg') } })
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
      { when: { $entry: 'field.approach' }, outer: { paddingBlock: tok('space.xl') } }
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
      { when: { $entry: 'body' }, outer: { paddingBlock: tok('space.xl') } }
    );

    // The detail picture, wide, with its caption in the marker face.
    const detail = b.el('detail', 'figure', { name: 'Detail', when: { $entry: 'field.detail' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.xl') } } }, [
      b.el('detail-frame', 'div', { name: 'Detail frame', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', layout: 'stack', gap: tok('space.sm') } } }, [
        b.image('detail-image', { $entry: 'field.detail' }, { name: 'Detail picture', styles: { width: 'fill', aspectRatio: '16 / 9', objectFit: 'cover', radius: tok('radius.lg') } }),
        b.text('detail-caption', 'figcaption', { $entry: 'field.detailCaption' }, { name: 'Detail caption', when: { $entry: 'field.detailCaption' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } })
      ])
    ]);

    // The process picture, narrower and stepped in, with its caption: the working beside the finished piece.
    const process = band(
      b,
      'process',
      'Process',
      [
        b.el('process-figure', 'figure', { name: 'Process', styles: { base: at(1, 7, { layout: 'stack', gap: tok('space.sm') }) } }, [
          b.image('process-image', { $entry: 'field.process' }, { name: 'Process picture', styles: { width: 'fill', aspectRatio: '4 / 3', objectFit: 'cover', radius: tok('radius.lg') } }),
          b.text('process-caption', 'figcaption', { $entry: 'field.processCaption' }, { name: 'Process caption', when: { $entry: 'field.processCaption' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } })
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
        { name: 'Outcome panel', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...COLUMNS, paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.brand'), color: tok('color.on-brand') }, tablet: ONE_COLUMN, phone: ONE_COLUMN } },
        [
          b.text('outcome-label', 'p', 'Where it landed', { name: 'Outcome label', styles: { base: at(1, 3, { textStyle: tok('text.eyebrow') }) } }),
          b.text('outcome-text', 'p', { $entry: 'field.outcome' }, { name: 'Outcome', styles: { base: at(4, 8, { textStyle: tok('text.h2') }) } })
        ]
      )
    ]);

    return [b.el('case', 'article', { name: 'Case study' }, [opening, meta, cover, approach, detail, work, process, outcome, gallery, more(b, 'Start a project')])];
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
        b.image('picture-image', { $entry: 'featuredImage' }, { name: 'Picture', styles: { width: 'fill', aspectRatio: '16 / 9', objectFit: 'cover', radius: tok('radius.lg') } })
      ])
    ]);

    // Each row: a mono label on the left, the content to its right, under a rule. Rows start at different columns.
    const row = (id: string, label: string, field: string, start: number, span: number, content: 'text' | 'rich') =>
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
        { when: { $entry: field }, outer: { paddingBlockEnd: tok('space.lg') }, inner: { borderBlockStart: HEAVY_RULE, paddingBlockStart: tok('space.lg') } }
      );

    const rows = [
      row('scope', 'Scope', 'field.scope', 4, 8, 'text'),
      row('deliverables', 'You receive', 'field.deliverables', 6, 6, 'rich'),
      row('best-for', 'Best for', 'field.bestFor', 4, 7, 'text'),
      row('timescale', 'Timescale', 'field.timescale', 6, 6, 'text')
    ];

    const narrative = band(
      b,
      'narrative',
      'How it runs',
      [
        rail(b, 'narrative-label', 'How it runs', { columnStart: '1', columnSpan: '4' }),
        b.el('narrative-column', 'div', { name: 'Text', styles: { base: at(6, 6, { maxWidth: tok('container.reading') }) } }, [b.rich('body', { $entry: 'body' }, { name: 'Text' })])
      ],
      { when: { $entry: 'body' }, outer: { paddingBlock: tok('space.lg') }, inner: { borderBlockStart: HEAVY_RULE, paddingBlockStart: tok('space.lg') } }
    );

    // The next step, on a solid field.
    const next = b.el('cta', 'div', { name: 'Next step', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.xl') } } }, [
      b.el(
        'cta-panel',
        'div',
        { name: 'Next step panel', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...COLUMNS, paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.brand'), color: tok('color.on-brand') }, tablet: ONE_COLUMN, phone: ONE_COLUMN } },
        [
          b.text('cta-label', 'p', 'Next step', { name: 'Next step label', styles: { base: at(1, 3, { textStyle: tok('text.eyebrow') }) } }),
          b.text('cta-text', 'p', 'Tell us what you are making and what is in the way. A short brief is enough.', { name: 'Next step text', styles: { base: at(4, 8, { textStyle: tok('text.h2') }) } }),
          b.el('cta-actions', 'div', { name: 'Actions', styles: { base: at(4, 8, { layout: 'row' }) } }, [b.link('cta-action', pageLink('start'), 'Start a project', 'light', { name: 'Start a project' })])
        ]
      )
    ]);

    return [b.el('service', 'article', { name: 'Service' }, [opening, picture, ...rows, narrative, next, more(b, 'Start a project')])];
  }
);

export const BRANDING_AGENCY_COLLECTION_LAYOUTS = [CASE_LAYOUT, SERVICE_LAYOUT];
