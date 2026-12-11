/**
 * The collection layouts of the Good Measure kit: the detail pages of its services, case studies and sectors, in
 * Rondo's language. Each opens on a page-wide title with the standfirst stepped to the right, a heavy ink rule, and a
 * ruled list of mono-labelled facts; every fact is bound to a custom field of the collection and vanishes when the
 * field is empty. The case layout reads the owner-supplied result: with none, it says plainly that no figures are
 * published and lets the baseline (set in the opening) and the activity carry the evidence.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import type { Condition, StyleProps } from '@shared/types';
import { OPENING_RULE, ROW_LINK, WIDTH, archiveClose, archiveLead, archiveList, entryNav, enquiryRow, indexRow, rowCue, rowFact, rowFacts, rowTitle } from './parts';

const entry = (field: string) => ({ $entry: field });

/**
 * A page-wide band: the content column inside page gutters, with `id` as the node's ID. Its parts sit `gap` apart
 * (space.xl); a band of ruled rows passes '0', so each row's own padding alone spaces the rules.
 */
const band = (b: ContentBuilder, id: string, name: string, children: string[], tone: 'background' | 'surface-alt' = 'background', gap: 'space.xl' | '0' = 'space.xl') =>
  b.el(
    id,
    'div',
    { name, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), background: tok(`color.${tone}`), color: tok('color.text') } } },
    [
      b.el(`${id}-column`, 'div', { name: `${name} column`, styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', gap: gap === '0' ? '0' : tok(gap) } } }, children)
    ]
  );

/**
 * A mono label above a value, in the facts grid (which draws the one heavy rule that opens them). Vanishes when the
 * field is empty. `hairline` says where it parts from the fact before it with a hairline: `stacked`, only when the facts
 * stack (tablet and phone); `always`, also on a desktop line of its own; nothing for the first fact.
 */
const fact = (b: ContentBuilder, id: string, label: string, field: string, hairline?: 'stacked' | 'always') =>
  b.el(
    id,
    'div',
    {
      name: label,
      when: entry(field),
      styles: {
        base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.md'), ...(hairline ? { borderBlockStart: tok('border.default') } : {}) },
        ...(hairline === 'stacked' ? { desktop: { customCss: 'border-block-start: 0' } } : {})
      }
    },
    [
      b.text(`${id}-label`, 'p', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
      b.text(`${id}-value`, 'p', entry(field), { name: label, styles: { textStyle: tok('text.body') } })
    ]
  );

/** The facts grid: one heavy rule opens it, its facts side by side from desktop (`columns` to a line), stacked below. */
const factsGrid = (b: ContentBuilder, columns: string, facts: string[]) =>
  b.el('facts-grid', 'div', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', ...OPENING_RULE }, desktop: { layout: 'grid', gridTemplate: columns, columnGap: tok('space.xl') } } }, facts);

/**
 * The page's two desktop columns, a rail and the text beside it: the evidence rows and the body share them, so a row's
 * value and the body's reading column start on the same line.
 */
const RAIL_COLUMNS = { layout: 'grid', gridTemplate: '1fr 2fr', columnGap: tok('space.xl') } as const;

/**
 * A ruled row with the label in a rail beside its text from tablet up: activity, result, a problem or a first move. A
 * `note` row is one compact line in body type (the plain statement that stands in for a result that is not published).
 */
const row = (b: ContentBuilder, id: string, label: string, field: string, opts: { when?: Condition; unless?: Condition; note?: boolean } = {}) => {
  const { note, ...conditions } = opts;
  return b.el(
    id,
    'div',
    {
      name: label,
      ...conditions,
      styles: {
        base: { layout: 'stack', gap: tok(note ? 'space.2xs' : 'space.sm'), paddingBlock: tok(note ? 'space.md' : 'space.lg'), borderBlockStart: tok('border.default') },
        desktop: { ...RAIL_COLUMNS, align: 'baseline' }
      }
    },
    [
      b.text(`${id}-label`, 'h2', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      b.text(`${id}-value`, 'p', field.startsWith('field.') ? entry(field) : field, { name: label, styles: note ? { textStyle: tok('text.body'), color: tok('color.muted') } : { textStyle: tok('text.lead') } })
    ]
  );
};

/**
 * The opening: the kind as a short mono key and the entry's detail (a channel, a sector) beside it in sentence case, the
 * title across the page and the standfirst stepped to the right under a heavy rule, with anything `after` it (a case's
 * baseline) in the same step.
 */
const opening = (b: ContentBuilder, eyebrow: string, eyebrowField: string, after: string[] = []) =>
  band(b, 'opening', 'Opening', [
    b.el('eyebrow-row', 'p', { name: 'Eyebrow', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.sm'), textStyle: tok('text.eyebrow'), color: tok('color.brand') } } }, [
      b.text('kind', 'span', eyebrow, { name: 'Kind' }),
      b.text('eyebrow-field', 'span', entry(eyebrowField), { name: 'Detail', when: entry(eyebrowField), styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
    ]),
    b.text('title', 'h1', entry('title'), { name: 'Title', styles: { textStyle: tok('text.display'), maxWidth: '16em', overflowWrap: 'break-word' } }),
    b.el('standfirst-rule', 'div', { name: 'Standfirst', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), ...OPENING_RULE }, desktop: { paddingInlineStart: '50%' } } }, [
      b.text('excerpt', 'p', entry('excerpt'), { name: 'Excerpt', when: entry('excerpt'), styles: { textStyle: tok('text.lead'), color: tok('color.text') } }),
      ...after
    ])
  ]);

/** The featured picture, as wide as the page's content (3:2, or another `ratio`). */
/** The entry's picture across the content width; `gapAbove` pads it from what comes before, a gap that goes with it. */
const picture = (b: ContentBuilder, ratio = '3 / 2', gapAbove?: 'space.2xl') =>
  b.el('picture', 'div', { name: 'Picture', collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), ...(gapAbove ? { paddingBlockStart: tok(gapAbove) } : {}) } } }, [
    b.el('picture-column', 'div', { name: 'Picture column', collapseEmpty: true, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.image('image', entry('featuredImage'), { name: 'Featured picture', when: entry('featuredImage'), styles: { width: 'fill', aspectRatio: ratio, objectFit: 'cover' } })
    ])
  ]);

/**
 * The body in a reading column stepped to the right on a wide screen: in the rows' text column, on their line. Padded
 * above only: the solid enquiry panel after it owns the gap below.
 */
const bodyBand = (b: ContentBuilder) =>
  b.el('content', 'div', { name: 'Text', when: entry('body'), styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('content-column', 'div', { name: 'Text column', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, desktop: RAIL_COLUMNS } }, [
      b.el('reading', 'div', { name: 'Reading column', styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), gap: tok('space.lg') }, desktop: { columnStart: '2' } } }, [
        b.rich('body', entry('body'), { name: 'Text' })
      ])
    ])
  ]);

/** The enquiry row every page of the kit ends on. */
const enquiry = (b: ContentBuilder, text: string, label: string) => enquiryRow(b, text, label, pageLink('contact'), true);

const SERVICE_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-service',
    name: 'Good Measure: service',
    description: 'A service page: the discipline across the page, then who it is for, what it covers and the next step as ruled facts, the text, and an enquiry link.',
    tags: ['service', 'agency', 'marketing', 'creative'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('service', 'article', { name: 'Service' }, [
      opening(b, 'Service', 'field.channel'),
      band(b, 'facts', 'Facts', [
        factsGrid(b, '1fr 1fr', [
          fact(b, 'fact-audience', 'Who it is for', 'field.audience'),
          fact(b, 'fact-scope', 'What it covers', 'field.scope', 'stacked'),
          fact(b, 'fact-next', 'Next step', 'field.nextStep', 'always')
        ])
      ]),
      picture(b),
      bodyBand(b),
      enquiry(b, 'Thirty minutes, by video or phone.', 'Request a discovery call'),
      entryNav(b, 'Next service', 'Previous service', { label: 'All services', link: collectionLink('services') })
    ])
  ]
);

/** The twelve columns a case page lays out on from tablet up, and one child's place on them. */
const CASE_COLUMNS = { layout: 'grid', columns: 12, columnGap: tok('space.lg') } as const;
const at = (start: number, span: number, extra: Record<string, unknown> = {}) => ({ columnStart: String(start), columnSpan: String(span), ...extra });

/** A mono label over a value in the case's summary; the whole fact goes when its value is empty. */
const summaryFact = (b: ContentBuilder, id: string, label: string, value: string, extra: Record<string, Record<string, unknown>> = {}) =>
  b.el(id, 'div', { name: label, when: entry(value), styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlock: tok('space.sm'), borderBlockEnd: tok('border.default') }, ...extra } }, [
    b.text(`${id}-label`, 'dt', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
    b.text(`${id}-value`, 'dd', entry(value), { name: label, styles: { textStyle: tok('text.body'), marginInline: '0', overflowWrap: 'break-word' } })
  ]);

/** The field's focal heading: display-scale from wide up, a step heading on a tablet or phone. */
const FOCAL_HEADING = { base: { textStyle: tok('text.h2') }, tablet: { textStyle: tok('text.h3') }, phone: { textStyle: tok('text.h3') } };

/** A gap at the head of a step, there only when the step it names comes before it, so the steps descend from wide up. */
const stepDrop = (b: ContentBuilder, id: string, size: 'space.lg' | 'space.2xl', after: string) =>
  b.el(id, 'div', { name: 'Step drop', when: entry(after), styles: { base: { minHeight: tok(size) }, tablet: { hidden: true }, phone: { hidden: true } } }, []);

/** The result's drop with no activity before it: one step under the baseline, when there is one. */
const resultDropAfterBaseline = (b: ContentBuilder) =>
  b.el('step-result-drop-short', 'div', { name: 'Step drop, no activity', unless: entry('field.activity'), collapseEmpty: true, styles: { tablet: { hidden: true }, phone: { hidden: true } } }, [
    stepDrop(b, 'step-result-drop-baseline', 'space.lg', 'field.baseline')
  ]);

/**
 * One step of the case's measured panel: a mono index, its name and the entry's own words for it. From wide up the steps
 * share the field's width (the focal one a larger share, so a case that leaves a step empty closes up) and each starts
 * lower than the one before it, the drop drawn only for a step that is there, so the first visible step always starts
 * at the top. Stacked, a hairline in the field's ink closes each step but the result, which every case has.
 */
const caseStep = (b: ContentBuilder, id: string, index: string, label: string, drops: string[], children: string[], opts: { when?: Condition; focal?: boolean; last?: boolean; headings?: string[] } = {}) => {
  const { focal, last, headings, ...conditions } = opts;
  const narrow: StyleProps = last ? {} : { paddingBlockEnd: tok('space.lg'), borderBlockEnd: tok('border.default'), customCss: 'border-color: currentcolor' };
  return b.el(
    id,
    'div',
    {
      name: label,
      ...conditions,
      styles: {
        base: { layout: 'stack', gap: tok('space.sm'), minWidth: '0', customCss: `flex: ${focal ? '1.4' : '1'} 1 0` },
        tablet: narrow,
        phone: narrow
      }
    },
    [
      ...drops,
      b.text(`${id}-index`, 'p', index.padStart(2, '0'), { name: `${label} index`, styles: { textStyle: tok('text.eyebrow') } }),
      ...(headings ?? [b.text(`${id}-label`, 'h2', label, { name: `${label} heading`, styles: focal ? FOCAL_HEADING : { textStyle: tok('text.h3') } })]),
      ...children
    ]
  );
};

const CASE_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-case',
    name: 'Good Measure: case study',
    description: 'A case study: the client across the page over a summary (sector, period and services beside the standfirst), then the case on one solid field as three descending steps (where it started, what we changed, the owner-supplied result or a plain note that none is published), the picture, and the story beside the people who did the work.',
    tags: ['case study', 'agency', 'marketing', 'evidence', 'creative'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    // The opening: the client across the page, then the summary under the heavy rule. The standfirst comes first in the
    // reading order and steps to the right half; the facts a visitor compares hang from the start edge beside it.
    const summary = b.el('summary', 'div', { name: 'Summary', collapseEmpty: true, styles: { base: { ...CASE_COLUMNS, rowGap: tok('space.lg'), paddingBlockStart: tok('space.lg'), ...OPENING_RULE }, tablet: { columns: 1 }, phone: { columns: 1 } } }, [
      b.text('excerpt', 'p', entry('excerpt'), { name: 'Standfirst', when: entry('excerpt'), styles: { base: { ...at(7, 6), textStyle: tok('text.lead'), color: tok('color.text') }, tablet: { columnStart: '1', columnSpan: '1' }, phone: { columnStart: '1', columnSpan: '1' } } }),
      // On a phone the facts close up into two columns (services across both), so the case reaches its field sooner.
      b.el('summary-facts', 'dl', { name: 'At a glance', collapseEmpty: true, styles: { base: { ...at(1, 5), order: '-1', layout: 'stack', customCss: 'margin-block: 0' }, tablet: { columnStart: '1', columnSpan: '1', order: '0' }, phone: { columnStart: '1', columnSpan: '1', order: '0', layout: 'grid', columns: 2, columnGap: tok('space.md') } } }, [
        summaryFact(b, 'fact-sector', 'Sector', 'field.sector'),
        summaryFact(b, 'fact-period', 'Period', 'field.period'),
        summaryFact(b, 'fact-services', 'Services used', 'categories', { phone: { columnSpan: '2' } })
      ])
    ]);
    const openingBand = band(b, 'opening', 'Opening', [
      // The kind, and beside it the entry's own note when it is a fictional example (empty for a real case).
      b.el('eyebrow-row', 'p', { name: 'Eyebrow', styles: { base: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.sm'), textStyle: tok('text.eyebrow'), color: tok('color.brand') } } }, [
        b.text('kind', 'span', 'Case study', { name: 'Kind' }),
        b.text('example-note', 'span', entry('field.exampleNote'), { name: 'Example note', when: entry('field.exampleNote'), styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
      ]),
      b.text('title', 'h1', entry('title'), { name: 'Title', styles: { textStyle: tok('text.display'), maxWidth: '16em', overflowWrap: 'break-word' } }),
      summary
    ]);

    // The case itself on the page's one solid field: before, change and after, each a step lower than the last.
    const result = b.text('step-result-value', 'p', entry('field.result'), { name: 'Result', when: entry('field.result'), styles: { textStyle: tok('text.lead') } });
    const noResult = b.text('step-no-result', 'p', 'No figures are published for this case.', { name: 'No result note', unless: entry('field.result'), styles: { textStyle: tok('text.body'), maxWidth: '30ch' } });
    // The opening's own padding is the gap above the field, so the case starts one step under the summary.
    const caseField = b.el('measure', 'section', { name: 'The case', styles: { base: { paddingInline: tok('container.gutter') } } }, [
      b.el('measure-field', 'div', { name: 'The case field', styles: { base: { ...WIDTH, layout: 'row', align: 'start', gap: tok('space.xl'), paddingBlock: tok('space.2xl'), paddingInline: tok('space.2xl'), background: tok('color.field'), color: tok('color.on-brand') }, tablet: { layout: 'stack', gap: tok('space.lg') }, phone: { layout: 'stack', gap: tok('space.lg'), paddingBlock: tok('space.xl'), paddingInline: tok('space.lg') } } }, [
        caseStep(b, 'step-start', '1', 'Where it started', [], [b.text('step-start-value', 'p', entry('field.baseline'), { name: 'Where it started', styles: { textStyle: tok('text.body') } })], { when: entry('field.baseline') }),
        caseStep(b, 'step-change', '2', 'What we changed', [stepDrop(b, 'step-change-drop', 'space.lg', 'field.baseline')], [b.text('step-change-value', 'p', entry('field.activity'), { name: 'What we changed', styles: { textStyle: tok('text.lead') } })], { when: entry('field.activity'), focal: true }),
        // With no activity before it, the result drops one step under the baseline.
        caseStep(b, 'step-result', '3', 'Result', [stepDrop(b, 'step-result-drop', 'space.2xl', 'field.activity'), resultDropAfterBaseline(b)], [result, noResult], {
          last: true,
          headings: [
            b.text('step-result-label', 'h2', 'Result', { name: 'Result heading', when: entry('field.activity'), styles: { textStyle: tok('text.h3') } }),
            // With no activity, a supplied result takes the emphasis; the plain note that none is published never does.
            b.el('step-result-label-alone', 'div', { name: 'Result heading, no activity', unless: entry('field.activity'), collapseEmpty: true }, [
              b.text('step-result-label-focal', 'h2', 'Result', { name: 'Result heading, focal', when: entry('field.result'), styles: FOCAL_HEADING }),
              b.text('step-result-label-plain', 'h2', 'Result', { name: 'Result heading, plain', unless: entry('field.result'), styles: { textStyle: tok('text.h3') } })
            ])
          ]
        })
      ])
    ]);

    // The story beside the people who did the work: the credits in a rail at the start edge, held in view while the
    // text beside it scrolls; on a tablet or phone they come first, over the text.
    const credits = b.el('credits', 'aside', { name: 'Who did what', when: entry('field.owner'), styles: { base: { ...at(1, 4), layout: 'stack', gap: tok('space.sm'), paddingBlockStart: tok('space.sm'), borderBlockStart: tok('border.strong'), position: 'sticky', top: 'calc(var(--so-header-offset, 4.5rem) + 1.5rem)', alignSelf: 'start' }, tablet: { columnStart: '1', columnSpan: '1', position: 'static' }, phone: { columnStart: '1', columnSpan: '1', position: 'static' } } }, [
      b.text('credits-label', 'h2', 'Who did what', { name: 'Who did what label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      b.text('credits-value', 'p', entry('field.owner'), { name: 'Who did what', styles: { textStyle: tok('text.body') } })
    ]);
    const story = b.el('story', 'div', { name: 'Story', collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('story-columns', 'div', { name: 'Story columns', collapseEmpty: true, styles: { base: { ...WIDTH, ...CASE_COLUMNS, rowGap: tok('space.xl') }, tablet: { columns: 1 }, phone: { columns: 1 } } }, [
        credits,
        b.el('reading', 'div', { name: 'Text', when: entry('body'), styles: { base: { ...at(6, 7), maxWidth: '50ch' }, tablet: { columnStart: '1', columnSpan: '1' }, phone: { columnStart: '1', columnSpan: '1' } } }, [b.rich('body', entry('body'), { name: 'Text' })])
      ])
    ]);

    return [
      b.el('case', 'article', { name: 'Case study' }, [
        openingBand,
        caseField,
        picture(b, '16 / 9', 'space.2xl'),
        story,
        enquiryRow(b, 'Thirty minutes on a problem like this one.', 'Request a discovery call', pageLink('contact')),
        entryNav(b, 'Next case', 'Previous case', { label: 'All case studies', link: collectionLink('cases') })
      ])
    ];
  }
);

const SECTOR_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-sector',
    name: 'Good Measure: sector',
    description: 'A sector page: the sector across the page, the usual problem, where we start and the services that usually apply as ruled rows, then the text and an enquiry link.',
    tags: ['sector', 'industry', 'agency', 'marketing', 'creative'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('sector', 'article', { name: 'Sector' }, [
      opening(b, 'Industry', 'field.shortName'),
      picture(b),
      band(b, 'evidence', 'Problems and first moves', [
        row(b, 'row-problem', 'The usual problem', 'field.problem', { when: entry('field.problem') }),
        row(b, 'row-start', 'Where we start', 'field.firstMove', { when: entry('field.firstMove') }),
        row(b, 'row-services', 'Services that usually apply', 'field.services', { when: entry('field.services') })
      ], 'surface-alt', '0'),
      bodyBand(b),
      enquiry(b, 'Thirty minutes, by video or phone.', 'Request a discovery call'),
      entryNav(b, 'Next sector', 'Previous sector', { label: 'All industries', link: collectionLink('sectors') })
    ])
  ]
);

/**
 * The case studies index: a stepped lead, then ruled rows where the facts a visitor compares lead: the title as the link
 * to the case, sector and period as facts, the services used after a mono key, the excerpt and a text link, with
 * a smaller picture (about a third of the width) at the row's end. On a phone the picture follows the words.
 */
const CASES_INDEX_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-cases',
    name: 'Good Measure: case studies index',
    description: 'The index of case studies: a stepped lead, then ruled rows of the linked title, sector and period, the services used and the excerpt, with a smaller picture at the end of each row.',
    tags: ['case studies', 'index', 'agency', 'marketing', 'evidence'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const words = b.el('row-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0' } } }, [
      // The entry's own note when it is a fictional example, as on its page; a real case leaves it out.
      b.text('row-example-note', 'p', { $item: 'field.exampleNote' }, { name: 'Example note', when: { $item: 'field.exampleNote' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted'), order: '-1' } }),
      rowTitle(b, 'row-title', 'h2', 'text.h2'),
      rowFacts(b, 'row-facts', [rowFact(b, 'row-fact-sector', 'Sector', 'field.sector'), rowFact(b, 'row-fact-period', 'Period', 'field.period'), rowFact(b, 'row-fact-services', 'Services used', 'categories')]),
      b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: tok('container.reading') } }),
      rowCue(b, 'row-link', 'Read the case')
    ]);
    // On a phone the picture is left out, so the cases read as one comparable list: title, facts, services, summary.
    const picture = b.el('row-picture', 'div', { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: '33%', flexShrink: 0 }, phone: { hidden: true } } }, [
      b.image('row-image', { $item: 'featuredImage' }, { name: 'Picture', styles: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover' } })
    ]);
    const row = b.el(
      'row',
      'article',
      {
        name: 'Case study',
        ...ROW_LINK,
        styles: {
          base: { layout: 'row', align: 'start', gap: tok('space.2xl'), paddingBlock: tok('space.xl'), borderBlockEnd: tok('border.default') },
          phone: { layout: 'stack', gap: tok('space.md') }
        }
      },
      [words, picture]
    );
    return [
      archiveLead(b, 'Where each case started, what was changed and who did the work.', { filters: true }),
      archiveList(b, 'Case studies on this page', row),
      archiveClose(b, 'Thirty minutes on a problem like yours.', 'Request a discovery call', pageLink('contact'))
    ];
  }
);

/**
 * The services index: a stepped lead, then ruled rows with no pictures. Each service's name at h2 size at the start,
 * its summary, channel and who it is for stepped to the right half, and a cue; the whole row one link to the service.
 */
const SERVICES_INDEX_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-services',
    name: 'Good Measure: services index',
    description: 'The index of services: a stepped lead, then ruled rows of each service’s name beside its summary, channel and who it is for, the whole row one link to the service.',
    tags: ['services', 'index', 'agency', 'marketing'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    archiveLead(b, 'Four disciplines, planned together and reported in the same plain words.'),
    archiveList(
      b,
      'Services on this page',
      indexRow(b, 'Service', { facts: [rowFact(b, 'row-fact-channel', 'Channel', 'field.channel'), rowFact(b, 'row-fact-audience', 'Who it is for', 'field.audience')], cue: 'Read about the service' })
    ),
    archiveClose(b, 'Not sure which discipline comes first?', 'Request a discovery call', pageLink('contact'))
  ]
);

/**
 * The industries index: a stepped lead, then ruled rows with no pictures. Each sector's name at h2 size at the start,
 * its summary and the problem it usually has stepped to the right half, and a cue; the whole row one link to the sector.
 */
const SECTORS_INDEX_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-sectors',
    name: 'Good Measure: industries index',
    description: 'The index of industries: a stepped lead, then ruled rows of each sector’s name beside its summary and the problem it usually has, the whole row one link to the sector.',
    tags: ['industries', 'sectors', 'index', 'agency', 'marketing'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    archiveLead(b, 'The kinds of business we work with most, the problem each usually has, and where we start.'),
    archiveList(b, 'Industries on this page', indexRow(b, 'Industry', { facts: [rowFact(b, 'row-fact-problem', 'The usual problem', 'field.problem')], cue: 'Read about the sector' })),
    archiveClose(b, 'Is your business not on the list?', 'Request a discovery call', pageLink('contact'))
  ]
);

export const DIGITAL_MARKETING_COLLECTION_LAYOUTS: CollectionLayout[] = [SERVICE_LAYOUT, CASE_LAYOUT, SECTOR_LAYOUT, CASES_INDEX_LAYOUT, SERVICES_INDEX_LAYOUT, SECTORS_INDEX_LAYOUT];
