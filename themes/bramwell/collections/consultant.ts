/** Northline Advisory's service pages, case studies and indexes. */
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import { eq, tok } from '@catalogue/dsl';
import { closingBand, column, each, entryLayout, FIELD_GROUND, OTHERS, QUIET, ENTRY_LINK, entryTitle, RING_INSIDE, wayBack, type B } from './entry';

const CASE_ROWS = { title: 'title', tag: 'field.sector', description: 'excerpt', link: 'entryLink' };
const field = (key: string) => ({ $entry: `field.${key}` });
const ROLES = { owner: 'Owner', sales: 'Sales', operations: 'Operations' };

// Leave extra room for Operations at the narrowest widths. Every row grows with its decision.
const TRACKS = 'display: grid; grid-template-columns: minmax(0, 2.5fr) repeat(3, minmax(0, 1fr)); gap: var(--so-space-2xs)';
const COMPACT = 'grid-template-columns: minmax(0, 1fr) repeat(3, max(19.5%, 4.15rem))';
const GAP = tok('space.2xs');
const LINK = 'text-decoration-line: underline; text-underline-offset: 0.22em; text-decoration-thickness: 1px';

// The key and the cells share their fills. The grain distinguishes consultation without relying on hue.
const DECIDES = 'background-color: var(--so-color-field-mark)';
const ASKED = 'background-color: color-mix(in srgb, var(--so-color-on-field) 32%, var(--so-color-field)); background-image: repeating-linear-gradient(135deg, transparent 0 6px, color-mix(in srgb, currentColor 55%, transparent) 6px 7px)';
const BLANK = 'background-color: color-mix(in srgb, var(--so-color-on-field) 7%, transparent)';

function key(b: B, id: string, label: string, fill: string): string {
  return b.el(id, 'span', { name: label, styles: { layout: 'row', align: 'center', gap: tok('space.xs') } }, [
    b.el(`${id}-sample`, 'span', { name: 'Sample', styles: { customCss: `width: 2em; height: 1.15em; ${fill}` } }, []),
    b.text(`${id}-label`, 'span', label)
  ]);
}

/** A description list pairs each decision with three answers in reading order, including the unmarked ones. */
function decision(b: B): string {
  const cells = Object.entries(ROLES).flatMap(([role, name], i) => {
    const answer = (value: string, words: string, fill: string) => {
      const id = `${role}-${value}`;
      const label = `${name} ${words}`;
      return b.el(id, 'dd', { name: label, when: eq({ $item: role }, value), styles: { position: 'relative', customCss: `grid-column: ${i + 2}; ${fill}` } }, [
        b.text(`${id}-answer`, 'span', label, { name: 'Spoken answer', styles: {
          position: 'absolute', customCss: 'width: 1px; height: 1px; overflow: hidden; white-space: nowrap; clip-path: inset(50%)'
        } })
      ]);
    };
    return [
      answer('decides', 'decides.', DECIDES),
      answer('asked', 'is asked first.', ASKED),
      answer('none', 'is not involved.', BLANK)
    ];
  });
  return b.el('decision', 'div', { name: 'Decision', when: { $item: 'decision' }, styles: {
    base: { customCss: TRACKS }, phone: { customCss: COMPACT }
  } }, [
    b.text('decision-name', 'dt', { $item: 'decision' }, { name: 'Decision', styles: {
      base: { textStyle: tok('text.h3'), fontWeight: '400', paddingBlock: tok('space.md'), paddingInlineEnd: tok('space.md'), customCss: 'text-wrap: pretty; font-variant-numeric: tabular-nums' },
      tablet: { textStyle: tok('text.lead') },
      phone: { textStyle: tok('text.small'), paddingBlock: tok('space.sm'), paddingInlineEnd: GAP, customCss: 'line-height: 1.2' }
    } }),
    ...cells
  ]);
}

function opening(b: B): string[] {
  const headings = b.el('headings', 'div', { name: 'Example and roles', styles: {
    base: { customCss: `${TRACKS}; align-items: end`, paddingBlockEnd: tok('space.sm') },
    phone: { customCss: COMPACT, paddingBlockEnd: tok('space.xs') }
  } }, [
    b.el('context', 'p', { name: 'Example', when: field('example'), styles: {
      base: { layout: 'row', gap: tok('space.sm'), textStyle: tok('text.body'), paddingInlineEnd: tok('space.md') },
      phone: { textStyle: tok('text.small'), paddingInlineEnd: '0', paddingBlockEnd: tok('space.xs'), customCss: 'grid-column: 1 / -1' }
    } }, [
      b.text('example-label', 'strong', 'Example', { name: 'Example label', styles: { fontWeight: '600', customCss: 'flex: none' } }),
      b.text('example', 'span', field('example'), { name: 'Situation', styles: { customCss: 'color: color-mix(in srgb, currentColor 80%, transparent); text-wrap: pretty' } })
    ]),
    ...Object.entries(ROLES).map(([role, name], i) => b.text(`role-${role}`, 'span', name, { name, styles: {
      base: { textStyle: tok('text.lead'), fontWeight: '600', customCss: `text-align: center; grid-column: ${i + 2}` },
      phone: { textStyle: tok('text.small'), fontWeight: '600', customCss: 'font-size: 0.8125rem' }
    } }))
  ]);

  const matrix = b.el('matrix', 'section', { name: 'Who can say yes?', when: field('decisions'), styles: {
    base: { layout: 'stack', gap: tok('space.lg') }, phone: { gap: tok('space.md') }
  } }, [
    b.el('key', 'div', { name: 'Reading the example', styles: {
      base: { layout: 'row', wrap: true, align: 'center', justify: 'space-between', gap: tok('space.md') },
      phone: { gap: tok('space.sm') }
    } }, [
      b.text('question', 'h2', 'Who can say yes?', { name: 'Question', styles: { textStyle: tok('text.h2'), fontWeight: '400' } }),
      b.el('fills', 'div', { name: 'Key', styles: { layout: 'row', wrap: true, gap: tok('space.lg'), textStyle: tok('text.small') } }, [
        key(b, 'decides', 'Decides', DECIDES),
        key(b, 'asked', 'Asked first', ASKED)
      ])
    ]),
    b.el('comparison', 'div', { name: 'Decision rights' }, [
      headings,
      b.el('rows', 'dl', { name: 'Decisions', styles: { layout: 'stack', gap: GAP } }, [
        each(b, 'decisions', 'Decisions', field('decisions'), decision(b))
      ])
    ]),
    b.text('observation', 'p', field('observation'), { name: 'What to notice', when: field('observation'), styles: {
      base: { textStyle: tok('text.lead'), fontWeight: '500', customCss: 'text-wrap: pretty' }, phone: { textStyle: tok('text.body') }
    } })
  ]);
  return [
    b.el('header', 'header', { name: 'Service and example', styles: {
      base: { ...FIELD_GROUND, paddingInline: tok('container.gutter'), paddingBlock: tok('space.2xl') },
      phone: { paddingBlock: tok('space.lg') }
    } }, [
      b.el('opening', 'div', { name: 'Opening', styles: { base: column({ gap: tok('space.2xl') }), phone: { gap: tok('space.lg') } } }, [
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Service', styles: { base: { textStyle: tok('text.display') }, phone: { textStyle: tok('text.h1') } } }),
        matrix
      ])
    ])
  ];
}

/** The short brief and the papers to keep use the same paired cells, with solid ink for the work handed over. */
function brief(b: B): string {
  const pair = 'display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: var(--so-space-2xs)';
  const fact = b.el('fact', 'div', { name: 'Fact', when: { $item: 'value' }, styles: { customCss: pair } }, [
    b.text('label', 'dt', { $item: 'label' }, { name: 'Label', when: { $item: 'label' }, styles: {
      textStyle: tok('text.small'), fontWeight: '600', background: tok('color.surface-alt'), paddingBlock: tok('space.sm'), paddingInline: tok('space.sm')
    } }),
    b.text('value', 'dd', { $item: 'value' }, { name: 'Value', styles: { textStyle: tok('text.small'), paddingBlock: tok('space.sm'), paddingInlineStart: tok('space.sm'), customCss: 'grid-column: 2; text-wrap: pretty' } })
  ]);
  const paper = b.el('paper', 'div', { name: 'What you keep', when: { $item: 'title' }, styles: { customCss: pair } }, [
    b.text('paper-title', 'dt', { $item: 'title' }, { name: 'Document', styles: {
      base: { ...FIELD_GROUND, textStyle: tok('text.body'), fontWeight: '600', paddingBlock: tok('space.md'), paddingInline: tok('space.sm') },
      phone: { textStyle: tok('text.small'), fontWeight: '600', paddingInline: tok('space.xs') }
    } }),
    b.text('detail', 'dd', { $item: 'detail' }, { name: 'Contents', when: { $item: 'detail' }, styles: {
      base: { background: tok('color.surface'), paddingBlock: tok('space.md'), paddingInline: tok('space.sm'), customCss: 'text-wrap: pretty' },
      phone: { textStyle: tok('text.small') }
    } })
  ]);
  return b.el('brief', 'div', { name: 'The brief', collapseEmpty: true, styles: { layout: 'stack', gap: tok('space.xl') } }, [
    b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: {
      textStyle: tok('text.h3'), fontWeight: '500', customCss: 'text-wrap: pretty'
    } }),
    b.el('terms', 'dl', { name: 'Scope', when: field('facts'), styles: { layout: 'stack', gap: GAP } }, [
      each(b, 'facts', 'Facts', field('facts'), fact)
    ]),
    b.el('handover', 'section', { name: 'What you keep', when: field('deliverables'), styles: { layout: 'stack', gap: tok('space.md') } }, [
      b.text('keep', 'h2', 'What you keep', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
      b.el('papers', 'dl', { name: 'Working papers', styles: { layout: 'stack', gap: GAP } }, [
        each(b, 'deliverables', 'Deliverables', field('deliverables'), paper)
      ])
    ])
  ]);
}

function work(b: B): string[] {
  return [
    b.el('work', 'div', { name: 'The work', collapseEmpty: true, styles: {
      base: { paddingBlock: tok('space.section'), paddingInline: tok('container.gutter') }, phone: { paddingBlock: tok('space.xl') }
    } }, [
      b.el('work-column', 'div', { name: 'The brief and the work', collapseEmpty: true, styles: {
        base: column({ gap: tok('space.2xl') }),
        desktop: { customCss: 'display: grid; grid-template-columns: 38% minmax(0, 1fr); column-gap: 7.5%; align-items: start' }
      } }, [
        brief(b),
        b.rich('body', { $entry: 'body' }, { name: 'The work', when: { $entry: 'body' }, styles: { textStyle: tok('text.lead'), maxWidth: '56ch' } })
      ])
    ])
  ];
}

function more(b: B): string[] {
  const service = b.el('service', 'div', { name: 'Other service', link: { $item: 'entryLink' }, when: { $item: 'title' }, styles: {
    base: { color: 'inherit', textDecorationLine: 'none', background: tok('color.surface'), customCss: 'display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); align-items: center' },
    phone: { layout: 'stack', customCss: 'display: flex; align-items: stretch' },
    'base:hover': { background: tok('color.door'), color: tok('color.on-door') }
  } }, [
    b.text('other-question', 'p', { $item: 'field.question' }, { name: 'Question', when: { $item: 'field.question' }, styles: {
      base: { textStyle: tok('text.h3'), fontWeight: '400', paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') },
      phone: { paddingInline: tok('space.md'), paddingBlock: tok('space.md') }
    } }),
    b.text('other-title', 'h3', { $item: 'title' }, { name: 'Service', styles: {
      base: { ...FIELD_GROUND, textStyle: tok('text.h3'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), customCss: `grid-column: 2; align-self: stretch; display: grid; align-items: center; ${LINK}` },
      phone: { paddingInline: tok('space.md'), paddingBlock: tok('space.md') }
    } })
  ]);
  return [
    b.el('more', 'section', { name: 'Other services', styles: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } }, [
      b.el('more-column', 'div', { name: 'Other services', styles: { base: column({ gap: tok('space.md') }) } }, [
        b.el('more-head', 'div', { name: 'Other services and index', styles: { layout: 'row', wrap: true, align: 'center', justify: 'space-between', columnGap: tok('space.md') } }, [
          b.text('more-heading', 'h2', 'Other services', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
          b.el('back', 'div', { name: 'Services index', link: collectionLink('services'), styles: {
            base: { color: 'inherit', textStyle: tok('text.small'), fontWeight: '600', customCss: `display: flex; align-items: center; min-height: 44px; ${LINK}` },
            'base:hover': { textDecorationThickness: '2px' }
          } }, [b.text('back-name', 'span', 'All services')])
        ]),
        b.el('routes', 'div', { name: 'Questions and services', collapseEmpty: true, styles: { base: { layout: 'stack', gap: GAP }, phone: { gap: tok('space.md') } } }, [
          each(b, 'others', 'Other services', OTHERS(4), service)
        ])
      ])
    ])
  ];
}

export const CONSULTANT_SERVICE_ENTRY = entryLayout({
  id: 'consultant-service-entry',
  name: 'Service',
  description: 'A decision map for an example firm, the brief and working papers alongside the service, then questions linking to the other services.',
  tags: ['service', 'consulting', 'advisory'],
  kicker: 'Service',
  head: opening,
  main: work,
  others: more,
  rail: { heading: 'Scope' },
  close: {
    heading: 'Which decision is waiting?',
    lead: 'Bring one example to a first conversation. Allow an hour. We’ll tell you whether we can help.',
    primaryLabel: 'Discuss your needs',
    primaryLink: pageLink('contact')
  }
});

/** The services by three things everybody has seen, standing side by side from one edge of the page to the other. */
export const CONSULTANT_SERVICE_ARCHIVE = collectionLayout({
  id: 'consultant-service-archive',
  name: 'Services index',
  description: 'The services as tall pictures standing side by side across the page, each over its name, the question it answers and what the work is, then an enquiry invitation.',
  tags: ['service', 'index', 'consulting'],
  target: 'archive',
  kind: 'structured'
}, (b) => {
  const service = b.el('service', 'div', { name: 'Service', ...ENTRY_LINK, styles: { base: { layout: 'stack', minWidth: '0', color: 'inherit', textDecorationLine: 'none' }, ...RING_INSIDE } }, [
    b.image('service-picture', { $item: 'cardImage' } as never, { name: 'Picture', when: { $item: 'cardImage' } as never, styles: { base: { width: 'fill', aspectRatio: '3/4', objectFit: 'cover' }, phone: { aspectRatio: '1/1' } } }),
    b.el('service-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.text('service-title', 'h2', { $item: 'title' } as never, { name: 'Service', styles: entryTitle({ textStyle: tok('text.h2'), customCss: 'text-wrap: balance' }) }),
      b.text('service-question', 'p', { $item: 'field.question' } as never, { name: 'Question', when: { $item: 'field.question' } as never, styles: { textStyle: tok('text.lead'), fontWeight: '600', customCss: 'text-wrap: balance' } }),
      b.text('service-summary', 'p', { $item: 'excerpt' } as never, { name: 'What the work is', when: { $item: 'excerpt' } as never, styles: { textStyle: tok('text.body'), maxWidth: '30em', customCss: `text-wrap: pretty; ${QUIET}` } })
    ])
  ]);
  return [
    b.el('index', 'section', { name: 'Services', styles: { base: { customCss: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); align-items: start' } } }, [each(b, 'each', 'Services', { $archive: true }, service)]),
    closingBand(b, {
      heading: 'Not sure which one fits?',
      lead: 'Most engagements begin with a conversation about the problem, not a choice from a list.',
      primaryLabel: 'Discuss your needs',
      primaryLink: pageLink('contact'),
      note: 'We reply by email.'
    }, false, true)
  ];
});

/** The one thing that happened in this job: its picture from edge to edge, then the sentence, then whose job it was. */
function whatHappened(b: B): string[] {
  return [
    b.el('header', 'header', { name: 'What happened', styles: { base: { layout: 'stack', ...FIELD_GROUND }, desktop: { customCss: 'display: grid; grid-template-columns: 56vw minmax(0, 1fr)' } } }, [
      b.image('moment', field('moment') as never, { name: 'What happened', when: field('moment') as never, styles: { base: { width: 'fill', aspectRatio: '5/4', objectFit: 'cover', customCss: 'display: block' }, tablet: { aspectRatio: '3/2' }, desktop: { aspectRatio: '3/2', customCss: 'display: block; min-height: 100%; max-height: 50rem' } } }),
      b.el('header-words', 'div', { name: 'Words', styles: { base: { paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.xl'), customCss: 'padding-inline-end: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2)); display: grid' } } }, [
        b.el('header-column', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.lg'), justify: 'space-between' } } }, [
          b.text('happened', 'p', field('happened') as never, { name: 'What happened', when: field('happened') as never, styles: { base: { textStyle: tok('text.display'), customCss: 'font-size: clamp(2.5rem, 4.6vw, 3.9rem); line-height: 1.02; letter-spacing: -0.035em; text-wrap: balance' } } }),
          b.el('header-job', 'div', { name: 'The job', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
            b.el('header-title', 'div', { name: 'Title', styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
              // Said on the page, so no owner publishes the example as their own result by accident.
              b.text('kicker', 'p', 'Example engagement', { name: 'Example', styles: { textStyle: tok('text.small'), customCss: QUIET } }),
              b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } }),
              wayBack(b, 'case-studies', 'All case studies')
            ]),
            b.text('excerpt', 'p', { $entry: 'excerpt' } as never, { name: 'Summary', when: { $entry: 'excerpt' } as never, styles: { base: { textStyle: tok('text.body'), maxWidth: '32em', customCss: 'text-wrap: pretty' } } })
          ])
        ])
      ])
    ])
  ];
}

export const CONSULTANT_CASE_ENTRY = entryLayout({
  id: 'consultant-case-entry',
  prose: { as: 'chapters' },
  name: 'Case study',
  description: 'A case study opened on the one thing that happened in it, as a wide picture and a large sentence, then the title and summary; what changed in ruled pairs of before and after on the strong field, the engagement at a glance beside the account, other case studies and an enquiry invitation.',
  tags: ['case study', 'project', 'consulting'],
  // An example engagement, said so above the title, so no owner publishes it as their own result by accident.
  kicker: 'Example engagement',
  head: whatHappened,
  keepRail: true,
  compare: { field: 'field.changes', heading: 'What changed', before: 'How it was', after: 'How it runs now' },
  back: { label: 'All case studies', collection: 'case-studies' },
  rail: { heading: 'The engagement', factList: 'field.facts', actions: (b) => [b.link('enquire', pageLink('contact'), 'Discuss your needs', 'primary', { name: 'Enquiry' })] },
  related: { eyebrow: 'More work', heading: 'Other case studies', fields: CASE_ROWS, direction: 'desc' },
  close: {
    heading: 'Facing something similar?',
    lead: 'Tell us what is going on. We will say honestly whether we can help.',
    primaryLabel: 'Discuss your needs',
    primaryLink: pageLink('contact')
  }
});

/** The case studies by the thing that was on somebody's desk: each picture from edge to edge, its story under it. */
export const CONSULTANT_CASE_ARCHIVE = collectionLayout({
  id: 'consultant-case-archive',
  name: 'Case studies index',
  description: 'Each case study as one picture from edge to edge with its title and summary under it, then an enquiry invitation.',
  tags: ['case study', 'index', 'consulting'],
  target: 'archive',
  kind: 'structured'
}, (b) => {
  const story = b.el('case', 'div', { name: 'Case study', ...ENTRY_LINK, styles: { base: { layout: 'stack', color: 'inherit', textDecorationLine: 'none' }, ...RING_INSIDE } }, [
    b.image('case-picture', { $item: 'cardImage' } as never, { name: 'Picture', when: { $item: 'cardImage' } as never, styles: { base: { width: 'fill', aspectRatio: '4/3', objectFit: 'cover' }, tablet: { aspectRatio: '2/1' }, desktop: { aspectRatio: '2/1', maxHeight: '46rem' } } }),
    b.el('case-words', 'div', { name: 'Words', styles: { base: { paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('case-column', 'div', { name: 'Words', styles: { base: column({ gap: tok('space.sm') }), desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
        b.text('case-title', 'h2', { $item: 'title' } as never, { name: 'Title', styles: entryTitle({ textStyle: tok('text.h1'), customCss: 'text-wrap: balance' }, { columnSpan: '7' }) }),
        b.text('case-summary', 'p', { $item: 'excerpt' } as never, { name: 'Summary', when: { $item: 'excerpt' } as never, styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: 'text-wrap: pretty' }, desktop: { columnSpan: '5' } } })
      ])
    ])
  ]);
  (b.nodes as Record<string, unknown>)['each'] = {
    id: 'each',
    kind: 'repeat',
    name: 'Case studies',
    list: { $query: { collectionId: '$current', sort: [{ field: 'publishedAt', direction: 'desc' }] }, empty: 'No case studies are published yet. The services pages describe the work we take on, and a first conversation is the quickest way to see whether it fits.' },
    children: [story]
  };
  return [
    b.el('index', 'section', { name: 'Case studies', styles: { base: { layout: 'stack' } } }, ['each']),
    closingBand(b, {
      heading: 'What is on your desk?',
      lead: 'Every engagement starts with listening. Tell us about yours.',
      primaryLabel: 'Discuss your needs',
      primaryLink: pageLink('contact'),
      note: 'We reply by email.'
    }, false, true)
  ];
});

export const CONSULTANT_COLLECTION_LAYOUTS: CollectionLayout[] = [
  CONSULTANT_SERVICE_ENTRY,
  CONSULTANT_SERVICE_ARCHIVE,
  CONSULTANT_CASE_ENTRY,
  CONSULTANT_CASE_ARCHIVE
];
