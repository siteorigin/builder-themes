/**
 * The collection layouts of the Good Measure kit: the detail pages of its services, case studies and sectors, in
 * Rondo's language. Each opens on a page-wide title with the standfirst stepped to the right, a heavy ink rule, and a
 * ruled list of mono-labelled facts; every fact is bound to a custom field of the collection and vanishes when the
 * field is empty. The case layout reads the owner-supplied result: with none, it says plainly that no figures are
 * published and lets the baseline and the activity carry the evidence.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import type { Condition } from '@shared/types';
import { pageLink } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5). */
const TAP_TARGET = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';
/** The 2px ink rule that opens a list. */
const HEAVY_RULE = 'border-block-start: 2px solid var(--so-color-text)';

const entry = (field: string) => ({ $entry: field });

/** A page-wide band: the content column inside page gutters, with `id` as the node's ID. */
const band = (b: ContentBuilder, id: string, name: string, children: string[], tone: 'background' | 'surface-alt' = 'background') =>
  b.el(
    id,
    'div',
    { name, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), background: tok(`color.${tone}`), color: tok('color.text') } } },
    [
      b.el(`${id}-column`, 'div', { name: `${name} column`, styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', gap: tok('space.xl') } } }, children)
    ]
  );

/** A mono label above a value, in a ruled row of facts. Vanishes when the field is empty. */
const fact = (b: ContentBuilder, id: string, label: string, field: string) =>
  b.el(
    id,
    'div',
    {
      name: label,
      when: entry(field),
      styles: {
        base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.md'), borderBlockStart: tok('border.strong') }
      }
    },
    [
      b.text(`${id}-label`, 'p', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
      b.text(`${id}-value`, 'p', entry(field), { name: label, styles: { textStyle: tok('text.lead') } })
    ]
  );

/** A ruled row with the label in a rail beside its text from tablet up: baseline, activity, result. */
const row = (b: ContentBuilder, id: string, label: string, field: string, opts: { when?: Condition; unless?: Condition } = {}) =>
  b.el(
    id,
    'div',
    {
      name: label,
      ...opts,
      styles: {
        base: { layout: 'stack', gap: tok('space.sm'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') },
        desktop: { layout: 'grid', gridTemplate: '1fr 2fr', columnGap: tok('space.xl') }
      }
    },
    [
      b.text(`${id}-label`, 'h2', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      b.text(`${id}-value`, 'p', field.startsWith('field.') ? entry(field) : field, { name: label, styles: { textStyle: tok('text.lead') } })
    ]
  );

/** The opening: a mono eyebrow, the title across the page and the standfirst stepped to the right under a heavy rule. */
const opening = (b: ContentBuilder, eyebrow: string, eyebrowField: string) =>
  band(b, 'opening', 'Opening', [
    b.el('eyebrow-row', 'p', { name: 'Eyebrow', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.sm'), textStyle: tok('text.eyebrow'), color: tok('color.brand') } } }, [
      b.text('kind', 'span', eyebrow, { name: 'Kind' }),
      b.text('eyebrow-field', 'span', entry(eyebrowField), { name: 'Detail', when: entry(eyebrowField), styles: { color: tok('color.muted') } })
    ]),
    b.text('title', 'h1', entry('title'), { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: '16em', overflowWrap: 'break-word' } }),
    b.el('standfirst-rule', 'div', { name: 'Standfirst', collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.lg'), customCss: HEAVY_RULE }, desktop: { paddingInlineStart: '50%' } } }, [
      b.text('excerpt', 'p', entry('excerpt'), { name: 'Excerpt', when: entry('excerpt'), styles: { textStyle: tok('text.lead'), color: tok('color.text') } })
    ])
  ]);

/** The featured picture, as wide as the page's content. */
const picture = (b: ContentBuilder) =>
  b.el('picture', 'div', { name: 'Picture', collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter') } } }, [
    b.el('picture-column', 'div', { name: 'Picture column', collapseEmpty: true, styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.image('image', entry('featuredImage'), { name: 'Featured picture', when: entry('featuredImage'), styles: { width: 'fill', radius: tok('radius.lg'), aspectRatio: '3 / 2', objectFit: 'cover' } })
    ])
  ]);

/** The body in a reading column stepped to the right on a wide screen. */
const bodyBand = (b: ContentBuilder) =>
  b.el('content', 'div', { name: 'Text', when: entry('body'), styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('content-column', 'div', { name: 'Text column', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, desktop: { paddingInlineStart: '33%' } } }, [
      b.el('reading', 'div', { name: 'Reading column', styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), gap: tok('space.lg') } } }, [
        b.rich('body', entry('body'), { name: 'Text' })
      ])
    ])
  ]);

/** The enquiry link every page of the kit ends on. */
const enquiry = (b: ContentBuilder, label: string) =>
  b.el('enquiry', 'div', { name: 'Enquiry', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('enquiry-column', 'div', { name: 'Enquiry column', styles: { base: { layout: 'row', wrap: true, align: 'center', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.link('enquiry-link', pageLink('contact'), label, 'primary', { name: 'Enquiry link', icon: 'arrow-right', iconPosition: 'end' }),
      b.text('enquiry-note', 'p', 'Thirty minutes, by video or phone. You describe the problem; we say whether we can help.', { name: 'Enquiry note', styles: { textStyle: tok('text.small'), color: tok('color.muted'), maxWidth: '36em' } })
    ])
  ]);

/** Previous and next entries. */
const neighbours = (b: ContentBuilder) =>
  b.el('more', 'nav', { name: 'Previous and next', ariaLabel: entry('entryNavLabel'), collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el(
      'more-row',
      'div',
      { name: 'Links', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', paddingBlock: tok('space.lg'), customCss: HEAVY_RULE } } },
      [
        b.link('prev', entry('prevEntry'), entry('prevEntry.label'), 'link', { name: 'Previous entry', when: entry('prevEntry'), styles: { customCss: TAP_TARGET } }),
        b.link('next', entry('nextEntry'), entry('nextEntry.label'), 'link', { name: 'Next entry', when: entry('nextEntry'), styles: { customCss: TAP_TARGET } })
      ]
    )
  ]);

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
        b.el('facts-grid', 'div', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs') }, desktop: { layout: 'grid', gridTemplate: '1fr 1fr', columnGap: tok('space.xl') } } }, [
          fact(b, 'fact-audience', 'Who it is for', 'field.audience'),
          fact(b, 'fact-scope', 'What it covers', 'field.scope'),
          fact(b, 'fact-next', 'Next step', 'field.nextStep')
        ])
      ]),
      picture(b),
      bodyBand(b),
      enquiry(b, 'Book a discovery call'),
      neighbours(b)
    ])
  ]
);

const CASE_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-case',
    name: 'Good Measure: case study',
    description: 'A case study: the client across the page, a wide picture, period, sector and owners as ruled facts, then the baseline, the activity and the owner-supplied result, with a plain note in place of a result that is not published.',
    tags: ['case study', 'agency', 'marketing', 'evidence', 'creative'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => [
    b.el('case', 'article', { name: 'Case study' }, [
      opening(b, 'Case study', 'field.sector'),
      picture(b),
      band(b, 'facts', 'Facts', [
        b.el('facts-grid', 'div', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs') }, desktop: { layout: 'grid', gridTemplate: '1fr 1fr 1fr', columnGap: tok('space.xl') } } }, [
          fact(b, 'fact-period', 'Period', 'field.period'),
          fact(b, 'fact-sector', 'Sector', 'field.sector'),
          fact(b, 'fact-owner', 'Who did what', 'field.owner')
        ])
      ]),
      band(
        b,
        'evidence',
        'Evidence',
        [
          row(b, 'row-baseline', 'Where it started', 'field.baseline', { when: entry('field.baseline') }),
          row(b, 'row-activity', 'What we did', 'field.activity', { when: entry('field.activity') }),
          row(b, 'row-result', 'Result', 'field.result', { when: entry('field.result') }),
          row(b, 'row-no-result', 'Result', 'No figures are published for this case. The client has not yet supplied results they will stand behind, so the record above is the evidence: what was true at the start and what was done about it.', { unless: entry('field.result') })
        ],
        'surface-alt'
      ),
      bodyBand(b),
      enquiry(b, 'Talk about your own problem'),
      neighbours(b)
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
      ], 'surface-alt'),
      bodyBand(b),
      enquiry(b, 'Book a discovery call'),
      neighbours(b)
    ])
  ]
);

export const DIGITAL_MARKETING_COLLECTION_LAYOUTS: CollectionLayout[] = [SERVICE_LAYOUT, CASE_LAYOUT, SECTOR_LAYOUT];
