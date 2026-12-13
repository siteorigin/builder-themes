/**
 * The collection layouts of the Good Measure kit: the detail pages of its services, case studies and sectors, in
 * Rondo's language. Each opens on a page-wide title with the standfirst stepped to the right, a heavy ink rule, and a
 * ruled list of labelled facts; every fact is bound to a custom field of the collection and vanishes when the
 * field is empty. The case layout reads the owner-supplied result: with none, its facts say that no figures are
 * published and it lets the baseline (set in the opening) and the activity carry the evidence.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import type { Condition, StyleProps } from '@shared/types';
import { OPENING_RULE, ROW_LINK, TAP_TARGET, WIDTH, archiveClose, archiveLead, archiveList, entryNav, enquiryRow, rowCue, rowTitle } from './parts';

const entry = (field: string) => ({ $entry: field });

/** What the booking strip under every index and entry says beside its question. */
const CALL_NOTE = 'Thirty minutes, by video or phone. Bring last month’s numbers.';

/**
 * A page-wide band: the content column inside page gutters, with `id` as the node's ID. Its parts sit
 * space.xl apart.
 */
const band = (b: ContentBuilder, id: string, name: string, children: string[], tone: 'background' | 'field' = 'background') =>
  b.el(
    id,
    'div',
    { name, styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), background: tok(`color.${tone}`), color: tok(tone === 'field' ? 'color.on-field' : 'color.text') } } },
    [
      b.el(`${id}-column`, 'div', { name: `${name} column`, styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', gap: tok('space.xl') } } }, children)
    ]
  );

/** A labelled fact on the dark block, under a hairline in its ink; gone when the field is empty. */
const fact = (b: ContentBuilder, id: string, label: string, field: string) =>
  b.el(id, 'div', { name: label, when: entry(field), styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default'), customCss: 'border-color: currentcolor' } } }, [
    b.text(`${id}-label`, 'p', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow') } }),
    b.text(`${id}-value`, 'p', entry(field), { name: label, styles: { textStyle: tok('text.lead') } })
  ]);

/**
 * A service at a glance: its picture off the page's start edge beside a dark block, as tall as it, with its
 * facts. Without a picture the block is the page's width.
 */
const sheet = (b: ContentBuilder, facts: string[]) =>
  b.el('sheet', 'div', { name: 'At a glance', collapseEmpty: true, styles: { base: { layout: 'row', align: 'stretch', background: tok('color.inverse') }, tablet: { layout: 'stack' }, phone: { layout: 'stack' } } }, [
    b.el('picture', 'div', { name: 'Picture', when: entry('featuredImage'), styles: { base: { width: '58%', flexShrink: 0 }, tablet: { width: 'fill' }, phone: { width: 'fill' } } }, [
      b.image('image', entry('featuredImage'), { name: 'Featured picture', styles: { base: { width: 'fill', height: '100%', minHeight: '34rem', objectFit: 'cover' }, tablet: { height: 'auto', minHeight: '0', aspectRatio: '16 / 9' }, phone: { height: 'auto', minHeight: '0', aspectRatio: '4 / 3' } } })
    ]),
    b.el('facts', 'div', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', justify: 'end', flexGrow: 1, minWidth: '0', paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter'), background: tok('color.inverse'), color: tok('color.on-inverse') } } }, [
      ...facts
    ])
  ]);

/**
 * The opening: the kind as a short label and the entry's detail (a channel, a sector) beside it in sentence case, the
 * title across the solid field and the standfirst stepped to the right under a heavy rule, with anything `after` it (a case's
 * baseline) in the same step.
 */
const opening = (b: ContentBuilder, eyebrow: string, eyebrowField: string, after: string[] = []) =>
  band(b, 'opening', 'Opening', [
    b.el('eyebrow-row', 'p', { name: 'Eyebrow', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.sm'), textStyle: tok('text.eyebrow') } } }, [
      b.text('kind', 'span', eyebrow, { name: 'Kind' }),
      b.text('eyebrow-field', 'span', entry(eyebrowField), { name: 'Detail', when: entry(eyebrowField), styles: { textStyle: tok('text.small') } })
    ]),
    b.text('title', 'h1', entry('title'), { name: 'Title', styles: { textStyle: tok('text.display'), maxWidth: '16em', overflowWrap: 'break-word' } }),
    b.el('standfirst-rule', 'div', { name: 'Standfirst', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), ...OPENING_RULE }, desktop: { paddingInlineStart: '50%' } } }, [
      b.text('excerpt', 'p', entry('excerpt'), { name: 'Excerpt', when: entry('excerpt'), styles: { textStyle: tok('text.lead') } }),
      ...after
    ])
  ], 'field');

/**
 * The body, in two columns across the page on a wide screen, so two short parts stand side by side. Padded
 * above only: the solid enquiry panel after it owns the gap below.
 */
const bodyBand = (b: ContentBuilder) =>
  b.el('content', 'div', { name: 'Text', when: entry('body'), styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('content-column', 'div', { name: 'Text column', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.el('reading', 'div', { name: 'Reading column', styles: { base: { width: 'fill' } } }, [
        b.rich('body', entry('body'), { name: 'Text', styles: { desktop: { customCss: 'columns: 2; column-gap: 4rem' } } })
      ])
    ])
  ]);

/** A labelled answer under the usual problem; gone when the field is empty. */
const move = (b: ContentBuilder, id: string, label: string, field: string) =>
  b.el(`move-${id}`, 'div', { name: label, when: entry(field), styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
    b.text(`move-${id}-label`, 'h2', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
    b.text(`move-${id}-text`, 'p', entry(field), { name: label, styles: { textStyle: tok('text.lead') } })
  ]);

/** The enquiry row every page of the kit ends on. */
const enquiry = (b: ContentBuilder, text: string, label: string) => enquiryRow(b, text, label, pageLink('contact'), 'strip', CALL_NOTE);

/** Holds while a service's example is in this format. */
const format = (kind: string): Condition => ({ ref: entry('field.exampleFormat'), eq: kind });

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

/**
 * The work in its own format: a search result, an advert, an email or a measured event, set large on a white sheet on the
 * kit's blue. The four formats share their fields, and each draws them as the thing itself is drawn.
 */
const example = (b: ContentBuilder) => {
  const line = (id: string, extra: StyleProps = {}) => b.text(id, 'p', entry('field.exampleLine'), { name: 'Line above', when: entry('field.exampleLine'), styles: { textStyle: tok('text.small'), ...extra } });
  const title = (id: string, styles: { base: StyleProps; phone?: StyleProps }) => b.text(id, 'p', entry('field.exampleTitle'), { name: 'Title', when: entry('field.exampleTitle'), styles: { ...styles, base: { overflowWrap: 'break-word', textWrap: 'balance', ...styles.base } } });
  const text = (id: string, extra: StyleProps = {}) => b.text(id, 'p', entry('field.exampleText'), { name: 'Text', when: entry('field.exampleText'), styles: { textStyle: tok('text.lead'), maxWidth: '36em', ...extra } });
  const PAD = { base: { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') } as StyleProps, phone: { paddingBlock: tok('space.md'), paddingInline: tok('space.md') } as StyleProps };

  const search = b.el('search', 'div', { name: 'Search result', when: format('search'), styles: { base: { layout: 'stack' } } }, [
    b.el('search-result', 'div', { name: 'Result', styles: PAD }, [
      line('search-address'),
      title('search-title', { base: { textStyle: tok('text.h1'), fontSize: 'min(var(--so-text-h1-size), 11.5cqi)', color: tok('color.brand') } }),
      text('search-text')
    ]),
    b.el('search-page', 'div', { name: 'The page it opens', when: entry('field.exampleFoot'), styles: { ...PAD, base: { ...PAD.base, borderBlockStart: tok('border.strong') } } }, [
      b.text('search-page-text', 'p', entry('field.exampleFoot'), { name: 'The page it opens', styles: { base: { textStyle: tok('text.h2'), maxWidth: '24em' }, phone: { textStyle: tok('text.h3') } } })
    ])
  ]);

  const advert = b.el('advert', 'div', { name: 'Advert', when: format('advert'), styles: { base: { layout: 'row', align: 'stretch' }, tablet: { layout: 'stack' }, phone: { layout: 'stack' } } }, [
    b.el('advert-words', 'div', { name: 'Advert', styles: { ...PAD, base: { ...PAD.base, justify: 'space-between', gap: tok('space.xl'), customCss: 'flex: 1 1 0' }, phone: { ...PAD.phone, gap: tok('space.lg') } } }, [
      line('advert-line'),
      title('advert-title', { base: { textStyle: tok('text.display'), fontSize: 'min(var(--so-text-display-size), 12.5cqi)', maxWidth: '7em' } }),
      text('advert-text')
    ]),
    b.el('advert-picture', 'div', { name: 'Picture', when: entry('field.exampleImage'), styles: { base: { width: '42%', flexShrink: 0 }, tablet: { width: 'fill' }, phone: { width: 'fill' } } }, [
      b.image('advert-image', entry('field.exampleImage'), { name: 'Picture', styles: { base: { width: 'fill', height: '100%', objectFit: 'cover' }, tablet: { height: 'auto', aspectRatio: '16 / 9' }, phone: { height: 'auto', aspectRatio: '4 / 3' } } })
    ])
  ]);

  const email = b.el('email', 'div', { name: 'Email', when: format('email'), styles: { base: { layout: 'stack' } } }, [
    b.el('email-head', 'div', { name: 'Sender and subject', styles: { ...PAD, base: { ...PAD.base, gap: tok('space.xs'), borderBlockEnd: tok('border.strong') } } }, [
      line('email-from'),
      title('email-subject', { base: { textStyle: tok('text.h1') }, phone: { textStyle: tok('text.h2') } })
    ]),
    b.el('email-letter', 'div', { name: 'Letter', styles: { base: { layout: 'row', align: 'stretch' }, phone: { layout: 'stack' } } }, [
      b.el('email-picture', 'div', { name: 'Picture', when: entry('field.exampleImage'), styles: { base: { width: '50%', flexShrink: 0 }, phone: { width: 'fill' } } }, [
        b.image('email-image', entry('field.exampleImage'), { name: 'Picture', styles: { width: 'fill', height: '100%', aspectRatio: '4 / 3', objectFit: 'cover' } })
      ]),
      b.el('email-words', 'div', { name: 'Words', styles: { ...PAD, base: { ...PAD.base, justify: 'space-between', minWidth: '0', customCss: 'flex: 1 1 0' } } }, [
        text('email-text'),
        b.text('email-foot', 'p', entry('field.exampleFoot'), { name: 'Sign-off', when: entry('field.exampleFoot'), styles: { textStyle: tok('text.small') } })
      ])
    ])
  ]);

  // An event is written as it is sent: its name and what goes with it, in the type of the thing itself.
  const detail = b.el('event-detail', 'div', { name: 'What is sent', styles: { base: { layout: 'grid', gridTemplate: '2fr 3fr', columnGap: tok('space.lg'), paddingBlock: tok('space.sm'), borderBlockStart: tok('border.default') }, phone: { gridTemplate: '1fr', rowGap: tok('space.2xs') } } }, [
    b.text('event-detail-name', 'dt', { $item: 'name' }, { name: 'Name', styles: { textStyle: tok('text.body'), overflowWrap: 'anywhere', fontFamily: MONO } }),
    b.text('event-detail-what', 'dd', { $item: 'what' }, { name: 'What it says', styles: { textStyle: tok('text.body'), customCss: 'margin: 0' } })
  ]);
  (b.nodes as Record<string, unknown>)['event-each'] = { id: 'event-each', kind: 'repeat', name: 'Each thing sent', list: entry('field.exampleItems'), children: [detail] };
  const event = b.el('event', 'div', { name: 'Measured event', when: format('event'), styles: PAD }, [
    line('event-line'),
    title('event-name', { base: { textStyle: tok('text.h1'), fontSize: 'min(var(--so-text-h1-size), 7.5cqi)', overflowWrap: 'anywhere', textWrap: 'wrap', fontFamily: MONO, letterSpacing: '-0.05em' } }),
    text('event-text'),
    b.el('event-list', 'dl', { name: 'What is sent with it', when: entry('field.exampleItems'), styles: { base: { layout: 'stack', customCss: 'margin: 0' } } }, ['event-each']),
    b.text('event-foot', 'p', entry('field.exampleFoot'), { name: 'Rule', when: entry('field.exampleFoot'), styles: { textStyle: tok('text.h3'), maxWidth: '28em' } })
  ]);

  return b.el('example', 'section', { name: 'An example of the work', when: { ref: entry('field.exampleFormat'), ne: 'none' }, styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.2xl'), background: tok('color.brand'), color: tok('color.on-brand') }, phone: { paddingBlock: tok('space.lg') } } }, [
    b.el('example-inner', 'div', { name: 'Example (content)', styles: { base: { ...WIDTH, layout: 'stack', gap: tok('space.md') } } }, [
      b.el('example-sheet', 'div', { name: 'Sheet', styles: { base: { width: '84%', background: tok('color.surface'), color: tok('color.text'), containerType: 'inline-size' }, tablet: { width: 'fill' }, phone: { width: 'fill' } } }, [search, advert, email, event]),
      b.text('example-credit', 'p', entry('field.exampleCredit'), { name: 'Whose it is', when: entry('field.exampleCredit'), styles: { textStyle: tok('text.small') } })
    ])
  ]);
};

/** Under an example: who the service is for, large, beside what it covers and what happens next. */
const terms = (b: ContentBuilder) =>
  b.el('terms', 'div', { name: 'Who and what', when: { ref: entry('field.exampleFormat'), ne: 'none' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.3xl') } } }, [
    b.el('terms-inner', 'div', { name: 'Who and what (content)', collapseEmpty: true, styles: { base: { ...WIDTH, layout: 'grid', gridTemplate: '7fr 5fr', columnGap: tok('space.2xl'), rowGap: tok('space.lg') }, phone: { gridTemplate: '1fr' } } }, [
      b.text('terms-audience', 'p', entry('field.audience'), { name: 'Who it is for', when: entry('field.audience'), styles: { base: { textStyle: tok('text.h2'), textWrap: 'balance' } } }),
      b.el('terms-rest', 'div', { name: 'What it covers', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
        b.text('terms-scope', 'p', entry('field.scope'), { name: 'What it covers', when: entry('field.scope'), styles: { textStyle: tok('text.body') } }),
        b.text('terms-next', 'p', entry('field.nextStep'), { name: 'Next step', when: entry('field.nextStep'), styles: { textStyle: tok('text.body') } })
      ])
    ])
  ]);

const SERVICE_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-service',
    name: 'Good Measure: service',
    description: 'A service page: the discipline across the page, then an example of the work in its own format (a search result, an advert, an email or a measured event), who it is for, what it covers, the text, and an enquiry link. With no example, its picture and facts stand there.',
    tags: ['service', 'agency', 'marketing', 'creative'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('service', 'article', { name: 'Service' }, [
      opening(b, 'Service', 'field.channel'),
      example(b),
      terms(b),
      b.el('plain', 'div', { name: 'With no example', when: format('none') }, [sheet(b, [
        fact(b, 'fact-audience', 'Who it is for', 'field.audience'),
        fact(b, 'fact-scope', 'What it covers', 'field.scope'),
        fact(b, 'fact-next', 'Next step', 'field.nextStep')
      ])]),
      bodyBand(b),
      enquiry(b, 'What would it cost, and what would it earn?', 'Request a discovery call'),
      entryNav(b, 'Next service', 'Previous service', { label: 'All services', link: collectionLink('services') })
    ])
  ]
);

/** The twelve columns a case page lays out on from tablet up, and one child's place on them. */
const CASE_COLUMNS = { layout: 'grid', columns: 12, columnGap: tok('space.lg') } as const;
const at = (start: number, span: number, extra: Record<string, unknown> = {}) => ({ columnStart: String(start), columnSpan: String(span), ...extra });

/** Read out, and not shown: the struck line and the size say it to the eye. */
const HIDDEN = 'width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap';

const CASE_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-case',
    name: 'Good Measure: case study',
    description: 'A case study that opens on its answer: on one solid field, everything that was stopped with a line drawn through it across the page, over the one thing that was kept, as large as the page allows. The campaign follows from edge to edge with the line it ran on, then the story.',
    tags: ['case study', 'agency', 'marketing', 'evidence', 'creative'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    // The whole case in one breath, on the field from under the header: the client's name, everything that was stopped with
    // one line drawn through it from edge to edge of the page, and the one thing kept, the largest words there are.
    const GUTTERS = { paddingInline: 'max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2)' };
    const stoppedItem = b.el('stopped-item', 'li', { name: 'Stopped' }, [b.text('stopped-what', 'span', { $item: 'what' }, { name: 'What was stopped' })]);
    (b.nodes as Record<string, unknown>)['stopped-each'] = { id: 'stopped-each', kind: 'repeat', name: 'Each thing stopped', list: { $entry: 'field.stopped' }, children: [stoppedItem] };
    const opening = b.el('opening', 'div', { name: 'Opening', styles: { base: { layout: 'stack', gap: tok('space.md'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.xl'), background: tok('color.field'), color: tok('color.on-field') } } }, [
      b.el('title-row', 'div', { name: 'Client', styles: { base: { ...GUTTERS, layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.md'), rowGap: tok('space.2xs') } } }, [
        b.text('title', 'h1', entry('title'), { name: 'Title', styles: { textStyle: tok('text.h2'), overflowWrap: 'break-word' } }),
        b.text('example-note', 'span', entry('field.exampleNote'), { name: 'Example note', when: entry('field.exampleNote'), styles: { textStyle: tok('text.body') } })
      ]),
      b.el('stopped', 'div', { name: 'What we stopped', when: entry('field.stopped') }, [
        b.text('stopped-label', 'h2', 'What we stopped', { name: 'Stopped label', styles: { customCss: HIDDEN } }),
        b.el('stopped-list', 'ul', { name: 'Stopped list', styles: { base: { ...GUTTERS, layout: 'row', wrap: true, columnGap: '0.9em', rowGap: '0', textStyle: tok('text.h1'), fontSize: 'clamp(1.9rem, 1.1rem + 2.6vw, 3.5rem)', lineHeight: '1.2', customCss: 'list-style-type: none; margin: 0; background-image: linear-gradient(transparent 49%, var(--so-color-on-field) 49%, var(--so-color-on-field) 57%, transparent 57%); background-size: 100% 1.2em' } } }, ['stopped-each'])
      ]),
      b.el('kept', 'div', { name: 'What we kept', when: entry('field.kept'), styles: { base: { ...GUTTERS } } }, [
        b.text('kept-label', 'h2', 'What we kept', { name: 'Kept label', styles: { customCss: HIDDEN } }),
        b.text('kept-what', 'p', entry('field.kept'), { name: 'What was kept', styles: { base: { textStyle: tok('text.display'), fontSize: 'clamp(3.6rem, 1.1rem + 9.4vw, 9.5rem)', lineHeight: '0.92', overflowWrap: 'break-word' } } })
      ])
    ]);

    // The campaign itself, across the page and touching the field, with the line it ran on and what changed beneath it in the field's two colours, turned over.
    const picture = b.el('picture', 'div', { name: 'Picture', when: entry('featuredImage') }, [
      b.image('image', entry('featuredImage'), { name: 'Featured picture', styles: { base: { width: 'fill', aspectRatio: '12 / 5', objectFit: 'cover' }, phone: { aspectRatio: '1 / 1' } } })
    ]);
    const campaign = b.el('campaign', 'section', { name: 'The campaign', collapseEmpty: true, styles: { base: { background: tok('color.on-field'), color: tok('color.field') } } }, [
      b.el('campaign-inner', 'div', { name: 'The campaign (content)', when: entry('field.activity'), styles: { base: { ...GUTTERS, layout: 'stack', gap: tok('space.lg'), paddingBlock: tok('space.2xl') }, phone: { paddingBlock: tok('space.xl') } } }, [
        b.text('campaign-line', 'p', entry('field.campaignLine'), { name: 'The line it ran on', when: entry('field.campaignLine'), styles: { textStyle: tok('text.h1'), overflowWrap: 'break-word' } }),
        b.text('campaign-activity', 'p', entry('field.activity'), { name: 'What we changed', styles: { textStyle: tok('text.lead'), maxWidth: '34em' } })
      ])
    ]);

    // Where it stands after: only what a client has verified.
    const result = b.el('result', 'section', { name: 'Result', when: entry('field.result'), styles: { base: { ...GUTTERS, layout: 'stack', gap: tok('space.sm'), paddingBlockStart: tok('space.2xl') } } }, [
      b.text('result-label', 'h2', 'Result', { name: 'Result heading', styles: { textStyle: tok('text.h3') } }),
      b.text('result-value', 'p', entry('field.result'), { name: 'Result', styles: { textStyle: tok('text.h2') } })
    ]);

    // How it began, then the story in one column, and who did the work in plain words after it.
    const story = b.el('story', 'div', { name: 'Story', collapseEmpty: true, styles: { base: { ...GUTTERS, paddingBlockStart: tok('space.2xl') } } }, [
      b.el('story-columns', 'div', { name: 'Story columns', collapseEmpty: true, styles: { base: { ...CASE_COLUMNS, rowGap: tok('space.lg') }, tablet: { columns: 1 }, phone: { columns: 1 } } }, [
        b.text('baseline', 'p', entry('field.baseline'), { name: 'Where it started', when: entry('field.baseline'), styles: { base: { ...at(1, 5), textStyle: tok('text.h3') }, tablet: { columnStart: '1', columnSpan: '1' }, phone: { columnStart: '1', columnSpan: '1' } } }),
        b.el('reading', 'div', { name: 'Text', collapseEmpty: true, styles: { base: { ...at(7, 6), layout: 'stack', gap: tok('space.lg') }, tablet: { columnStart: '1', columnSpan: '1' }, phone: { columnStart: '1', columnSpan: '1' } } }, [
          b.rich('body', entry('body'), { name: 'Text' }),
          b.el('credits', 'div', { name: 'Who and when', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.2xs'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
            b.text('credits-value', 'p', entry('field.owner'), { name: 'Who did what', when: entry('field.owner') }),
            b.text('credits-sector', 'p', entry('field.sector'), { name: 'Sector', when: entry('field.sector') }),
            b.text('credits-period', 'p', entry('field.period'), { name: 'Period', when: entry('field.period') })
          ]),
          b.link('report', entry('field.report'), 'Read the report', 'text', {
            name: 'Campaign report', when: entry('field.report'), styles: { alignSelf: 'start', customCss: TAP_TARGET }
          })
        ])
      ])
    ]);

    return [
      b.el('case', 'article', { name: 'Case study' }, [
        opening,
        picture,
        campaign,
        result,
        story,
        enquiryRow(b, 'Thirty minutes on a problem like this one.', 'Request a discovery call', pageLink('contact'), 'strip', CALL_NOTE),
        entryNav(b, 'Next case', 'Previous case', { label: 'All case studies', link: collectionLink('cases') })
      ])
    ];
  }
);

/**
 * A sector opens on its picture from edge to edge, and a dark block climbs out of the page's start edge into its foot with
 * the sector's name. Without a picture the block opens the page under the header.
 */
const sectorOpening = (b: ContentBuilder): string[] => [
  b.el('picture', 'div', { name: 'Picture', when: entry('featuredImage'), styles: { base: { customCss: 'margin-block-end: calc(-1 * var(--so-space-3xl))' }, phone: { customCss: 'margin-block-end: calc(-1 * var(--so-space-xl))' } } }, [
    b.image('image', entry('featuredImage'), { name: 'Featured picture', styles: { base: { width: 'fill', height: '32rem', objectFit: 'cover' }, tablet: { height: '24rem' }, phone: { height: 'auto', aspectRatio: '4 / 3' } } })
  ]),
  b.el('opening', 'div', { name: 'Opening', styles: { base: { position: 'relative', layout: 'stack', gap: tok('space.md'), width: '75%', paddingBlock: tok('space.2xl'), paddingInlineStart: 'max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2)', paddingInlineEnd: tok('space.2xl'), background: tok('color.inverse'), color: tok('color.on-inverse') }, tablet: { width: '88%', paddingBlock: tok('space.xl') }, phone: { width: '92%', paddingBlock: tok('space.xl'), paddingInlineEnd: tok('space.md') } } }, [
    b.el('eyebrow-row', 'p', { name: 'Eyebrow', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.sm'), textStyle: tok('text.eyebrow') } } }, [
      b.text('kind', 'span', 'Industry', { name: 'Kind' }),
      b.text('eyebrow-field', 'span', entry('field.shortName'), { name: 'Detail', when: entry('field.shortName'), styles: { textStyle: tok('text.small') } })
    ]),
    b.text('title', 'h1', entry('title'), { name: 'Title', styles: { textStyle: tok('text.h1'), overflowWrap: 'break-word' } }),
    b.text('excerpt', 'p', entry('excerpt'), { name: 'Excerpt', when: entry('excerpt'), styles: { textStyle: tok('text.lead'), maxWidth: '34em' } })
  ])
];

/** The usual problem said large, then the first move and the services that apply, side by side under a heavy rule. */
const diagnosis = (b: ContentBuilder) =>
  b.el('diagnosis', 'div', { name: 'Problem and first move', collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('diagnosis-column', 'div', { name: 'Problem column', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.2xl'), ...WIDTH } } }, [
      b.el('problem', 'div', { name: 'The usual problem', when: entry('field.problem'), styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
        b.text('problem-label', 'h2', 'The usual problem', { name: 'Problem label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
        b.text('problem-text', 'p', entry('field.problem'), { name: 'Problem', styles: { textStyle: tok('text.h2'), maxWidth: '24em' } })
      ]),
      b.el('moves', 'div', { name: 'First move and services', collapseEmpty: true, styles: { base: { layout: 'grid', gridTemplate: '1fr 1fr', columnGap: '4rem', rowGap: tok('space.lg'), paddingBlockStart: tok('space.lg'), ...OPENING_RULE }, phone: { gridTemplate: '1fr' } } }, [
        move(b, 'start', 'Where we start', 'field.firstMove'),
        move(b, 'services', 'Services that usually apply', 'field.services')
      ])
    ])
  ]);

const SECTOR_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-sector',
    name: 'Good Measure: sector',
    description: 'A sector page: its picture across the page with the sector on a solid block climbing into it, the usual problem as a large statement, where we start and the services that usually apply beneath it, then the text and an enquiry link.',
    tags: ['sector', 'industry', 'agency', 'marketing', 'creative'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => [
    b.el('sector', 'article', { name: 'Sector' }, [
      ...sectorOpening(b),
      diagnosis(b),
      bodyBand(b),
      enquiry(b, 'Is this your problem as well?', 'Request a discovery call'),
      entryNav(b, 'Next sector', 'Previous sector', { label: 'All industries', link: collectionLink('sectors') })
    ])
  ]
);

/**
 * The case studies index: the lead, then on one solid ground the way each client's customers came, written as a path across
 * the page ("/ Plant label / Care guide"), with the client's name and summary under it; each path is one link to its case.
 * A case with no path opens on its name.
 */
const CASES_INDEX_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-cases',
    name: 'Good Measure: case studies index',
    description: 'The index of case studies: a lead, then on one solid ground the path each client’s customers took, step by step at display size, over the client’s name and summary; each is one link to its case.',
    tags: ['case studies', 'index', 'agency', 'marketing', 'evidence'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const big: StyleProps = { textStyle: tok('text.display'), fontSize: 'min(var(--so-text-display-size), 10.5cqi)' };
    const step = (id: string, field: string, name: string) =>
      b.el(`path-${id}`, 'span', { name, when: { $item: `field.${field}` }, styles: { base: { layout: 'row', align: 'baseline', columnGap: '0.22em', ...big } } }, [
        b.text(`path-${id}-slash`, 'span', '/', { name: 'Slash', styles: { base: { ...big, color: tok('color.accent'), customCss: 'font-weight: 700' } } }),
        b.text(`path-${id}-name`, 'span', { $item: `field.${field}` }, { name, styles: { base: { ...big, minWidth: '0', overflowWrap: 'break-word' } } })
      ]);
    const row = b.el('row', 'article', { name: 'Case study', ...ROW_LINK, styles: { base: { layout: 'stack', gap: tok('space.lg'), containerType: 'inline-size' }, phone: { gap: tok('space.sm') } } }, [
      b.el('row-path', 'div', { name: 'The path', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), rowGap: '0' } } }, [step('one', 'pathOne', 'First step'), step('two', 'pathTwo', 'Second step'), step('three', 'pathThree', 'Third step')]),
      b.el('row-words', 'div', { name: 'Client', styles: { base: { layout: 'grid', gridTemplate: '4fr 7fr', columnGap: tok('space.xl'), rowGap: tok('space.xs') }, phone: { gridTemplate: '1fr' } } }, [
        b.text('row-title', 'h2', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h3'), color: 'inherit', minWidth: '0', overflowWrap: 'break-word', textDecorationLine: 'underline', customCss: 'text-decoration-thickness: 2px; text-underline-offset: 0.2em' } } }),
        b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { base: { maxWidth: '38em' } } })
      ])
    ]);
    (b.nodes as Record<string, unknown>)['rows'] = { id: 'rows', kind: 'repeat', name: 'Case studies on this page', list: { $archive: true }, children: [row] };
    const paths = b.el('rows-section', 'section', { name: 'Case studies on this page', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.inverse'), color: tok('color.on-inverse') }, phone: { paddingBlock: tok('space.xl') } } }, [
      b.el('rows-list', 'div', { name: 'Case studies on this page: list', styles: { base: { layout: 'stack', gap: tok('space.3xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' }, phone: { gap: tok('space.2xl') } } }, ['rows'])
    ]);
    return [
      archiveLead(b, 'The way each client’s customers come in now, step by step.', { filters: true, flush: true, note: 'Fictional clients, written as examples.' }),
      paths,
      archiveClose(b, 'Which of these sounds like you?', 'Request a discovery call', pageLink('contact'), 'strip', CALL_NOTE)
    ];
  }
);

/** An arrow pointer, as a screen draws it. */
const POINTER = 'polygon(0% 0%, 0% 80%, 22% 62%, 38% 100%, 55% 92%, 39% 56%, 68% 56%)';

/**
 * One service as the thing people click: the words of its own example, underlined, with a pointer on them, and under them
 * the service's name and summary. Each format has a ground of its own, so four services are four advertisements; a
 * measured event, which nobody clicks, is named in the type of the thing itself. A service with no example shows its name.
 */
const serviceTile = (b: ContentBuilder) => {
  const shown = (kind: string): Condition => ({ ref: { $item: 'field.exampleFormat' }, eq: kind });
  const tile = (kind: string, name: string, ground: { background: ReturnType<typeof tok>; color: ReturnType<typeof tok> }, words: StyleProps, pointer = true) =>
    b.el(`tile-${kind}`, 'div', { name, when: shown(kind), styles: { base: { layout: 'stack', justify: 'space-between', gap: tok('space.2xl'), flexGrow: 1, containerType: 'inline-size', paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter'), ...ground }, phone: { gap: tok('space.xl'), paddingBlock: tok('space.lg') } } }, [
      b.el(`tile-${kind}-click`, 'div', { name: 'What is clicked', when: { $item: 'field.exampleTitle' }, styles: { base: { layout: 'stack', align: 'start' } } }, [
        b.text(`tile-${kind}-words`, 'p', { $item: 'field.exampleTitle' }, { name: 'Its words', styles: { base: { maxWidth: '11em', textStyle: tok('text.h1'), fontSize: 'min(var(--so-text-h1-size), 9.4cqi)', overflowWrap: 'break-word', textWrap: 'balance', ...words } } }),
        ...(pointer ? [b.el(`tile-${kind}-pointer`, 'span', { name: 'Pointer', styles: { base: { width: '3.5rem', height: '4.5rem', background: 'currentColor', clipPath: POINTER, marginInlineStart: 'min(44%, 14rem)', customCss: 'margin-block-start: -0.75rem; transition: translate 240ms cubic-bezier(0.2, 0, 0, 1)' }, phone: { width: '2.5rem', height: '3.25rem' }, 'base:groupHover': { translateX: '-0.5rem', translateY: '-0.75rem' } } }, [])] : [])
      ]),
      service(kind)
    ]);
  const service = (kind: string) =>
    b.el(`tile-${kind}-service`, 'div', { name: 'The service', styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
      b.text(`tile-${kind}-title`, 'h2', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h3'), color: 'inherit', overflowWrap: 'break-word' }, 'base:groupHover': { textDecorationLine: 'underline' } } }),
      b.text(`tile-${kind}-excerpt`, 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { base: { maxWidth: '32em' } } })
    ]);
  const clicked: StyleProps = { textDecorationLine: 'underline', customCss: 'text-decoration-thickness: 0.06em; text-underline-offset: 0.12em' };
  const plain = { background: tok('color.surface-alt'), color: tok('color.text') };
  return b.el('row', 'article', { name: 'Service', ...ROW_LINK, styles: { base: { layout: 'stack', minWidth: '0', minHeight: '26rem' }, phone: { minHeight: '0' } } }, [
    tile('search', 'Search result', plain, { ...clicked, color: tok('color.brand') }),
    tile('advert', 'Advert', { background: tok('color.field'), color: tok('color.on-field') }, { ...clicked, fontSize: 'min(var(--so-text-display-size), 14cqi)' }),
    tile('email', 'Email', { background: tok('color.inverse'), color: tok('color.on-inverse') }, { ...clicked, fontSize: 'min(var(--so-text-display-size), 13cqi)' }),
    tile('event', 'Measured event', { background: tok('color.footer'), color: tok('color.on-footer') }, { maxWidth: 'none', fontSize: 'min(var(--so-text-h1-size), 9.4cqi)', fontFamily: MONO, letterSpacing: '-0.05em', overflowWrap: 'anywhere', textWrap: 'wrap' }, false),
    tile('none', 'Service without an example', plain, clicked)
  ]);
};

/** One industry: its picture over a block that names it and then says the situation its businesses are usually in. */
const situation = (b: ContentBuilder) =>
  b.el('row', 'article', { name: 'Industry', ...ROW_LINK, styles: { base: { layout: 'stack', minWidth: '0' }, tablet: { layout: 'grid', gridTemplate: '1fr 1fr' }, phone: { layout: 'stack' } } }, [
    b.el('row-picture', 'div', { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { minWidth: '0' } } }, [
      b.image('row-image', { $item: 'featuredImage' }, { name: 'Picture', styles: { base: { width: 'fill', aspectRatio: '1 / 1', objectFit: 'cover' }, phone: { aspectRatio: '3 / 2' } } })
    ]),
    b.el('row-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0', paddingBlock: tok('space.xl'), paddingInline: tok('space.lg'), background: tok('color.inverse'), color: tok('color.on-inverse') }, phone: { paddingInline: tok('container.gutter') } } }, [
      rowTitle(b, 'row-title', 'h2', 'text.subhead'),
      b.text('row-problem', 'p', { $item: 'excerpt' }, { name: 'The situation', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.lead'), flexGrow: 1 } }),
      rowCue(b, 'row-link', 'Where we would start', 'inherit')
    ])
  ]);

/**
 * The services index: a stepped lead, then a field for each service, two across from edge to edge: the words of its own
 * example with a pointer on them, over its name and summary; the field is one link.
 */
const SERVICES_INDEX_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-services',
    name: 'Good Measure: services index',
    description: 'The index of services: a stepped lead, then a solid field for each service, two across from edge to edge: the words of its own example with a pointer on them, over its name and summary; the field is one link to the service.',
    tags: ['services', 'index', 'agency', 'marketing'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    archiveLead(b, 'What people click, and what we count when they do.', { note: 'The examples are for fictional businesses.' }),
    archiveList(b, 'Services on this page', serviceTile(b), { base: { layout: 'grid', gridTemplate: '7fr 5fr', gap: '0' }, tablet: { gridTemplate: '1fr 1fr' }, phone: { gridTemplate: '1fr' } }, true),
    archiveClose(b, 'Tell us where the money goes now.', 'Request a discovery call', pageLink('contact'), 'strip', CALL_NOTE)
  ]
);

/**
 * The industries index: a stepped lead, then one block per sector across the page, its picture over its name and the
 * situation its businesses are usually in; the block is one link to the sector.
 */
const SECTORS_INDEX_LAYOUT = collectionLayout(
  {
    id: 'digital-marketing-sectors',
    name: 'Good Measure: industries index',
    description: 'The index of industries: a stepped lead, then a block for each sector across the page, its picture over its name and usual situation; the block is one link to the sector.',
    tags: ['industries', 'sectors', 'index', 'agency', 'marketing'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => [
    archiveLead(b, 'The kinds of business we work with most, the problem each usually has, and where we start.'),
    archiveList(b, 'Industries on this page', situation(b), { base: { layout: 'grid', columns: 3, gap: tok('space.2xs') }, tablet: { columns: 1 }, phone: { columns: 1 } }, true),
    archiveClose(b, 'How do your customers find you?', 'Request a discovery call', pageLink('contact'), 'strip', CALL_NOTE)
  ]
);

export const DIGITAL_MARKETING_COLLECTION_LAYOUTS: CollectionLayout[] = [SERVICE_LAYOUT, CASE_LAYOUT, SECTOR_LAYOUT, CASES_INDEX_LAYOUT, SERVICES_INDEX_LAYOUT, SECTORS_INDEX_LAYOUT];
