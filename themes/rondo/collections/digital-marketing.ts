/**
 * The collection layouts of the Good Measure kit: the detail pages of its services, case studies and sectors, in
 * Rondo's language. Each opens on a page-wide title with the standfirst stepped to the right, a heavy ink rule, and a
 * ruled list of mono-labelled facts; every fact is bound to a custom field of the collection and vanishes when the
 * field is empty. The case layout reads the owner-supplied result: with none, it says plainly that no figures are
 * published and lets the baseline (set in the opening) and the activity carry the evidence.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import type { Condition } from '@shared/types';
import { OPENING_RULE, ROW_LINK, archiveLead, archiveList, entryNav, enquiryRow, rowCue, rowFact, rowFacts, rowTitle } from './parts';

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

/** The featured picture, as wide as the page's content. */
const picture = (b: ContentBuilder) =>
  b.el('picture', 'div', { name: 'Picture', collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter') } } }, [
    b.el('picture-column', 'div', { name: 'Picture column', collapseEmpty: true, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.image('image', entry('featuredImage'), { name: 'Featured picture', when: entry('featuredImage'), styles: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover' } })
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
      entryNav(b, 'Next service', 'Previous service')
    ])
  ]
);

const CASE_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-case',
    name: 'Good Measure: case study',
    description: 'A case study: the client across the page with the baseline under the standfirst, a wide picture, period, sector and owners as ruled facts, then the activity and the owner-supplied result, with a plain note in place of a result that is not published.',
    tags: ['case study', 'agency', 'marketing', 'evidence', 'creative'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('case', 'article', { name: 'Case study' }, [
      // The premise before the cover: the baseline sits in the opening, under the standfirst.
      opening(b, 'Case study', 'field.sector', [
        b.el('baseline', 'div', { name: 'Where it started', when: entry('field.baseline'), styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.default') } } }, [
          b.text('baseline-label', 'p', 'Where it started', { name: 'Where it started label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('baseline-value', 'p', entry('field.baseline'), { name: 'Where it started', styles: { textStyle: tok('text.body') } })
        ])
      ]),
      picture(b),
      band(b, 'facts', 'Facts', [
        factsGrid(b, '1fr 1fr 1fr', [
          fact(b, 'fact-period', 'Period', 'field.period'),
          fact(b, 'fact-sector', 'Sector', 'field.sector', 'stacked'),
          fact(b, 'fact-owner', 'Who did what', 'field.owner', 'stacked')
        ])
      ]),
      band(
        b,
        'evidence',
        'Evidence',
        [
          row(b, 'row-activity', 'What we did', 'field.activity', { when: entry('field.activity') }),
          row(b, 'row-result', 'Result', 'field.result', { when: entry('field.result') }),
          row(b, 'row-no-result', 'Result', 'No results are published for this example.', { unless: entry('field.result'), note: true })
        ],
        'surface-alt',
        '0'
      ),
      bodyBand(b),
      enquiry(b, 'A problem like this one?', 'Request a discovery call'),
      entryNav(b, 'Next case', 'Previous case')
    ])
  ]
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
      entryNav(b, 'Next sector', 'Previous sector')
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
    const services = b.el('row-services', 'div', { name: 'Services used', when: { $item: 'categories' }, styles: { base: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.sm'), rowGap: tok('space.2xs') } } }, [
      b.text('row-services-label', 'p', 'Services used', { name: 'Services used label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
      b.text('row-services-value', 'p', { $item: 'categories' }, { name: 'Services used', styles: { textStyle: tok('text.small'), color: tok('color.text') } })
    ]);
    const words = b.el('row-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0' } } }, [
      rowTitle(b, 'row-title', 'h2', 'text.h2'),
      rowFacts(b, 'row-facts', [rowFact(b, 'row-fact-sector', 'Sector', 'field.sector'), rowFact(b, 'row-fact-period', 'Period', 'field.period')]),
      services,
      b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: tok('container.reading') } }),
      rowCue(b, 'row-link', 'Read the case')
    ]);
    const picture = b.el('row-picture', 'div', { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: '33%', flexShrink: 0 }, phone: { width: 'fill' } } }, [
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
      archiveLead(b, 'Fictional cases: where each started and what was done, with no invented results.'),
      archiveList(b, 'Case studies on this page', row)
    ];
  }
);

export const DIGITAL_MARKETING_COLLECTION_LAYOUTS: CollectionLayout[] = [SERVICE_LAYOUT, CASE_LAYOUT, SECTOR_LAYOUT, CASES_INDEX_LAYOUT];
