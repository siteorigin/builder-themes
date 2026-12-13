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
import { OPENING_RULE, ROW_LINK, archiveClose, archiveLead, archiveList, entryNav, enquiryRow, rowCue, rowTitle } from './parts';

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
    description: 'A service page: its name across the page, an example of what it hands over on a solid field, what you keep set large beside what it covers, who it suits and how long it takes, a short narrative, and a way to start a project.',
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
      { outer: { paddingBlock: tok('space.2xl') } }
    );

    // What the service hands over, made for one client and shown on the kit's field: a sheet with its words, its picture, or
    // both side by side. Filled with the same client on every service, the pages follow one job from start to finish.
    const sample = b.el('sample', 'section', { name: 'An example of the work', when: { $entry: 'field.sampleCredit' }, styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.2xl'), background: tok('color.field'), color: tok('color.on-field') }, phone: { paddingBlock: tok('space.lg') } } }, [
      b.el('sample-inner', 'div', { name: 'Example (content)', styles: { base: { layout: 'stack', gap: tok('space.md'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
        b.el('sample-sheet', 'div', { name: 'Sheet', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, align: 'stretch', width: '84%', background: tok('color.background'), color: tok('color.text') }, tablet: { width: 'fill' }, phone: { width: 'fill' } } }, [
          b.el('sample-words', 'div', { name: 'Words', when: { $entry: 'field.sampleHeading' }, styles: { base: { layout: 'stack', justify: 'space-between', gap: tok('space.xl'), minWidth: '0', paddingBlock: tok('space.xl'), paddingInline: tok('space.xl'), containerType: 'inline-size', customCss: 'flex: 1 1 22rem' }, phone: { paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), gap: tok('space.lg'), customCss: 'flex: 1 1 100%' } } }, [
            // Measured against its own column, so its longest word holds beside a picture and on a small phone.
            b.text('sample-heading', 'p', { $entry: 'field.sampleHeading' }, { name: 'Headline', styles: { base: { textStyle: tok('text.display'), fontSize: 'min(var(--so-text-display-size), 11.2cqi)', overflowWrap: 'break-word' } } }),
            b.el('sample-text', 'div', { name: 'Text', when: { $entry: 'field.sampleText' }, styles: { base: { maxWidth: '30em' } } }, [b.rich('sample-rich', { $entry: 'field.sampleText' }, { name: 'Text', styles: { textStyle: tok('text.lead') } })])
          ]),
          b.el('sample-picture', 'div', { name: 'Picture', when: { $entry: 'field.sampleImage' }, styles: { base: { minWidth: '0', customCss: 'flex: 1 1 24rem' }, phone: { customCss: 'flex: 1 1 100%' } } }, [
            b.image('sample-image', { $entry: 'field.sampleImage' }, { name: 'Picture', styles: { width: 'fill', height: '100%', aspectRatio: '3 / 2', objectFit: 'cover' } })
          ])
        ]),
        b.text('sample-credit', 'p', { $entry: 'field.sampleCredit' }, { name: 'Whose it is', styles: { textStyle: tok('text.small') } })
      ])
    ]);

    // A service with no example keeps its picture.
    const picture = b.el('picture', 'div', { name: 'Picture', when: { $entry: 'featuredImage' }, unless: { $entry: 'field.sampleCredit' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.2xl') } } }, [
      b.el('picture-frame', 'div', { name: 'Picture frame', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
        b.image('picture-image', { $entry: 'featuredImage' }, { name: 'Picture', styles: { width: 'fill', aspectRatio: '16 / 9', objectFit: 'cover' } })
      ])
    ]);

    // What the client keeps, set large, and beside it the plain terms: what it covers, who it suits, how long it takes.
    const term = (id: string, field: string) => b.text(id, 'p', { $entry: field }, { name: id, when: { $entry: field }, styles: { textStyle: tok('text.body') } });
    const keep = band(
      b,
      'keep',
      'Yours to keep',
      [
        b.el('keep-list', 'div', { name: 'What you receive', when: { $entry: 'field.deliverables' }, styles: { base: at(1, 7, { layout: 'stack', gap: tok('space.lg') }) } }, [
          b.text('keep-heading', 'h2', 'Yours to keep', { name: 'Heading', styles: { textStyle: tok('text.h1') } }),
          b.rich('deliverables-text', { $entry: 'field.deliverables' }, { name: 'What you receive', styles: { textStyle: tok('text.h3') } })
        ]),
        b.el('terms', 'div', { name: 'Terms', collapseEmpty: true, styles: { base: at(9, 4, { layout: 'stack', gap: tok('space.md'), alignSelf: 'end' }) } }, [
          term('scope-text', 'field.scope'),
          term('best-for-text', 'field.bestFor'),
          b.text('timescale-text', 'p', { $entry: 'field.timescale' }, { name: 'Timescale', when: { $entry: 'field.timescale' }, styles: { textStyle: tok('text.h3') } })
        ])
      ],
      { outer: { paddingBlock: tok('space.3xl') } }
    );

    const narrative = band(
      b,
      'narrative',
      'How it runs',
      [b.el('narrative-column', 'div', { name: 'Text', styles: { base: at(1, 12), desktop: { customCss: 'columns: 2; column-gap: 4rem' } } }, [b.rich('body', { $entry: 'body' }, { name: 'Text' })])],
      { when: { $entry: 'body' }, outer: { paddingBlockEnd: tok('space.3xl') } }
    );

    const next = enquiryRow(b, 'Argue with us about yours.', 'Start a project', pageLink('start'), 'field');

    return [b.el('service', 'article', { name: 'Service' }, [opening, sample, picture, keep, narrative, next, entryNav(b, 'Next service', 'Previous service', { label: 'All services', link: collectionLink('services') })])];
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

/**
 * One service as something it made: its name and summary, then its example (the line, the picture, or both), and at the
 * foot the bakery's own rule obeyed: a quarter circle in a bottom corner. Without an example it shows its cover.
 */
function serviceSheet(b: ContentBuilder): string {
  return b.el('row', 'article', { name: 'Service', ...ROW_LINK, styles: { base: { layout: 'stack', minWidth: '0', background: tok('color.surface') } } }, [
    b.el('row-words', 'div', { name: 'Service', styles: { base: { layout: 'stack', gap: tok('space.sm'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') }, phone: { paddingInline: tok('space.md') } } }, [
      rowTitle(b, 'row-title', 'h2', 'text.h3'),
      b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { base: { color: tok('color.muted') } } })
    ]),
    b.el('row-sample-picture', 'div', { name: 'Example: picture', when: { $item: 'field.sampleImage' }, styles: { base: { minHeight: '20rem', customCss: 'flex: 1 1 auto' }, phone: { minHeight: '0' } } }, [
      b.image('row-sample-image', { $item: 'field.sampleImage' }, { name: 'Example: picture', styles: { base: { width: 'fill', height: '100%', objectFit: 'cover' }, phone: { height: 'auto', aspectRatio: '4 / 3' } } })
    ]),
    b.el('row-cover', 'div', { name: 'Cover, without an example', unless: { $item: 'field.sampleHeading' }, styles: { base: { customCss: 'flex: 1 1 auto' } } }, [
      b.el('row-cover-picture', 'div', { name: 'Cover', unless: { $item: 'field.sampleImage' }, when: { $item: 'featuredImage' } }, [
        b.image('row-cover-image', { $item: 'featuredImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '1 / 1', objectFit: 'cover' } })
      ])
    ]),
    // Words with no picture take its place: they stand on the field's colour, which runs down into the quarter circle.
    b.el('row-words-only', 'div', { name: 'Example: words alone', when: { $item: 'field.sampleHeading' }, unless: { $item: 'field.sampleImage' }, styles: { base: { layout: 'stack', justify: 'end', minHeight: '16rem', containerType: 'inline-size', background: tok('color.field'), color: tok('color.on-field'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), customCss: 'flex: 1 1 auto' }, phone: { paddingInline: tok('space.md') } } }, [
      b.text('row-words-line', 'p', { $item: 'field.sampleHeading' }, { name: 'Example: line', styles: { base: { textStyle: tok('text.h1'), fontSize: 'min(var(--so-text-h1-size), 12.4cqi)', overflowWrap: 'break-word' } } })
    ]),
    b.el('row-sample-under', 'div', { name: 'Under the picture', when: { $item: 'field.sampleImage' } }, [
      b.el('row-sample', 'div', { name: 'Example: words', when: { $item: 'field.sampleHeading' }, styles: { base: { containerType: 'inline-size', paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') }, phone: { paddingInline: tok('space.md') } } }, [
        b.text('row-sample-line', 'p', { $item: 'field.sampleHeading' }, { name: 'Example: line', styles: { base: { textStyle: tok('text.h1'), fontSize: 'min(var(--so-text-h1-size), 12.4cqi)', overflowWrap: 'break-word' } } })
      ])
    ]),
    b.el('row-foot', 'div', { name: 'Foot', styles: { base: { layout: 'row', justify: 'space-between', align: 'end', gap: tok('space.md') } } }, [
      b.el('row-quarter', 'span', { name: 'Quarter circle', styles: { base: { width: '8rem', height: '8rem', flexShrink: 0, background: tok('color.field'), customCss: 'border-radius: 0 100% 0 0; transition: scale 280ms cubic-bezier(0.2, 0, 0, 1); transform-origin: 0 100%' }, phone: { width: '6rem', height: '6rem' }, 'base:groupHover': { scale: '1.15' } } }, []),
      b.el('row-cue', 'div', { name: 'Cue', styles: { base: { paddingBlockEnd: tok('space.lg'), paddingInlineEnd: tok('space.lg'), customCss: 'white-space: nowrap' }, phone: { paddingInlineEnd: tok('space.md') } } }, [rowCue(b, 'row-link', 'See the service')])
    ])
  ]);
}

/**
 * The services index: a lead, then three joined sheets of unequal width, each with what that service made for the same
 * example client and the quarter circle its guidelines ask for; the whole sheet is one link to the service. On a phone
 * the sheets stack.
 */
export const SERVICES_INDEX_LAYOUT = collectionLayout(
  {
    id: 'branding-agency-services',
    name: 'Services index (Form & Signal)',
    description: 'The index of services: a stepped lead, then joined sheets of unequal width, one for each service: its name and summary, what it made for an example client and a quarter circle in the bottom corner; the whole sheet is one link to the service.',
    tags: ['services', 'index', 'branding', 'agency'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => [
    archiveLead(b, 'One bakery, Kettle & Fold, and what each service gives it.', { note: 'The bakery is fictional. The services are stages of one process; start at yours.' }),
    archiveList(b, 'Services on this page', serviceSheet(b), { base: { layout: 'grid', gridTemplate: '4fr 5fr 4fr', gap: '0', customCss: 'border: 0' }, tablet: { gridTemplate: '1fr 1fr' }, phone: { gridTemplate: '1fr' } }),
    archiveClose(b, 'Not sure which comes first?', 'Start a project', pageLink('start'), 'field')
  ]
);

export const BRANDING_AGENCY_COLLECTION_LAYOUTS = [CASE_LAYOUT, SERVICE_LAYOUT, WORK_INDEX_LAYOUT, SERVICES_INDEX_LAYOUT];
