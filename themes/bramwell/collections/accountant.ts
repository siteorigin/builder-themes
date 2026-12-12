/**
 * Clearbrook Accounting's collection layouts: how a service reads on a page of its own and how the services index
 * lists them, in the theme's shared record and index grammar (./entry), bound to the entry or, on an index, to the
 * entries the page lists, so a field an entry leaves empty leaves nothing behind.
 */
import type { CollectionLayout } from '@catalogue/content';
import { pageLink } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { archiveLayout, column, each, entryLayout, FIELD_GROUND, OTHERS, prose, QUIET, wayBack, type B } from './entry';

/** Figures stand under each other, to the penny. */
const FIGURES = 'font-variant-numeric: tabular-nums; white-space: nowrap; text-align: end';
/** A line of the sum: what it is at the start, its figure at the end, on one baseline. */
const TOTAL = 'display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--so-space-lg); align-items: baseline';
/** The lines above it have dots to lead the eye across. */
const LINE = 'display: grid; grid-template-columns: fit-content(70%) minmax(0, 1fr) auto; column-gap: var(--so-space-sm); align-items: baseline';

const DOTS = 'border-width: 0 0 3px; border-style: dotted; border-color: color-mix(in srgb, currentColor 45%, transparent)';

/**
 * The service shown as its own arithmetic: the name, then an example worked in figures as large as the page allows, down
 * to a total under an accountant's double rule. A service with no example is its name and its summary.
 */
function working(b: B): string[] {
  const line = b.el('line', 'div', { name: 'Line', styles: { base: { customCss: LINE, paddingBlock: tok('space.2xs') } } }, [
    b.text('line-label', 'dt', { $item: 'label' } as never, { name: 'What it is', styles: { base: { textStyle: tok('text.h2'), fontWeight: '400', customCss: 'letter-spacing: -0.02em; text-wrap: balance' }, phone: { textStyle: tok('text.body') } } }),
    b.el('line-dots', 'div', { name: 'Dots', styles: { base: { customCss: DOTS } } }, []),
    b.text('line-amount', 'dd', { $item: 'amount' } as never, { name: 'Amount', styles: { base: { textStyle: tok('text.h2'), fontWeight: '400', marginInline: '0', customCss: FIGURES }, phone: { textStyle: tok('text.h3'), fontWeight: '400' } } })
  ]);
  const total = b.el('total', 'div', { name: 'Total', when: { $entry: 'field.result' } as never, styles: { base: { customCss: `${TOTAL}; border-width: 3px 0 9px; border-style: solid none double; border-color: currentColor; margin-block-start: var(--so-space-sm)`, paddingBlock: tok('space.sm') } } }, [
    b.text('total-label', 'dt', { $entry: 'field.resultLabel' } as never, { name: 'What it comes to', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' }, phone: { textStyle: tok('text.h3') } } }),
    b.text('total-amount', 'dd', { $entry: 'field.result' } as never, { name: 'Total', styles: { base: { textStyle: tok('text.display'), marginInline: '0', customCss: `${FIGURES}; font-size: clamp(3rem, 9.5vw, 8.5rem); line-height: 1; letter-spacing: -0.05em` } } })
  ]);
  return [
    b.el('header', 'header', { name: 'Opening', styles: { base: { ...FIELD_GROUND, paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockEnd: tok('space.2xl') } } }, [
      b.el('header-column', 'div', { name: 'Name and sum', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.el('header-name', 'div', { name: 'Name', styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start' } } }, [
          wayBack(b, 'services', 'All services'),
          b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.display'), maxWidth: '15em', customCss: 'text-wrap: balance' } })
        ]),
        b.el('sum', 'section', { name: 'Worked example', ariaLabel: 'A worked example', when: { $entry: 'field.example' } as never, styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
          b.text('sum-title', 'p', { $entry: 'field.exampleTitle' } as never, { name: 'What the example is', when: { $entry: 'field.exampleTitle' } as never, styles: { textStyle: tok('text.lead'), fontWeight: '600' } }),
          b.el('sum-lines', 'dl', { name: 'Sum', styles: { base: { layout: 'stack', marginBlock: '0' } } }, [each(b, 'lines', 'Lines', { $entry: 'field.example' }, line), total]),
          b.text('sum-note', 'p', { $entry: 'field.exampleNote' } as never, { name: 'What we do with it', when: { $entry: 'field.exampleNote' } as never, styles: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: `text-wrap: pretty; ${QUIET}` } })
        ])
      ])
    ])
  ];
}

/** The summary as the page's opening sentence, the account of the service, and beside it a slip of what to bring. */
function account(b: B): string[] {
  const fact = b.el('fact', 'div', { name: 'Fact', styles: { base: { layout: 'stack', gap: '0' } } }, [
    b.text('fact-label', 'dt', { $item: 'label' } as never, { name: 'Label', styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
    b.text('fact-value', 'dd', { $item: 'value' } as never, { name: 'Value', when: { $item: 'value' } as never, styles: { textStyle: tok('text.body'), fontWeight: '500', marginInline: '0', customCss: 'text-wrap: pretty' } })
  ]);
  return [
    b.el('main', 'div', { name: 'The service', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.3xl') } } }, [
      b.el('main-column', 'div', { name: 'The service', styles: { base: column({ gap: tok('space.2xl') }) } }, [
        b.text('excerpt', 'p', { $entry: 'excerpt' } as never, { name: 'Summary', when: { $entry: 'excerpt' } as never, styles: { textStyle: tok('text.h2'), maxWidth: '25em', customCss: 'text-wrap: pretty' } }),
        b.el('main-grid', 'div', { name: 'Text and slip', styles: { base: { layout: 'stack', gap: tok('space.2xl') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
          b.el('text', 'div', { name: 'Text', styles: { base: { minWidth: '0' }, desktop: { columnSpan: '8' } } }, [prose(b, 'hung')]),
          // A slip to cut out: dashed all round, so it reads as something to take away rather than another column.
          b.el('slip', 'aside', { name: 'Slip', ariaLabel: 'For the first conversation', styles: { base: { layout: 'stack', gap: tok('space.md'), align: 'start', background: tok('color.surface'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), customCss: 'border-width: 2px; border-style: dashed; border-color: currentColor' }, desktop: { columnSpan: '4', columnStart: '9', position: 'sticky', top: '7rem' } } }, [
            b.text('slip-heading', 'h2', 'Cut here', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
            b.el('slip-facts', 'dl', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), marginBlock: '0' } } }, [each(b, 'facts', 'Facts', { $entry: 'field.facts' }, fact)]),
            b.link('enquire', pageLink('contact'), 'Request a consultation', 'primary', { name: 'Enquiry' })
          ])
        ])
      ])
    ])
  ];
}

/** The other services, each led across to what its own example comes to. */
function alsoDone(b: B): string[] {
  const row = b.el('also-link', 'div', { name: 'Service', link: { $item: 'entryLink' } as never, styles: { base: { color: 'inherit', textDecorationLine: 'none', customCss: LINE }, phone: { layout: 'stack', gap: '0', customCss: 'display: flex' }, 'base:hover': { color: tok('color.brand'), textDecorationLine: 'underline' } } }, [
    b.text('also-title', 'h3', { $item: 'title' } as never, { name: 'Service', styles: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } }),
    b.el('also-dots', 'div', { name: 'Dots', styles: { base: { customCss: DOTS }, phone: { hidden: true } } }, []),
    b.el('also-answer', 'p', { name: 'What its example comes to', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.sm'), textStyle: tok('text.lead') } } }, [
      b.text('also-label', 'span', { $item: 'field.resultLabel' } as never, { name: 'What it comes to', when: { $item: 'field.resultLabel' } as never }),
      b.text('also-result', 'span', { $item: 'field.result' } as never, { name: 'Total', when: { $item: 'field.result' } as never, styles: { textStyle: tok('text.h3'), customCss: FIGURES } })
    ])
  ]);
  return [
    b.el('also', 'section', { name: 'Other services', ariaLabel: 'Other services', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('also-column', 'div', { name: 'Other services', styles: { base: column({ gap: tok('space.lg') }) } }, [
        b.text('also-heading', 'h2', 'Other sums we do', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
        each(b, 'also-each', 'Services', OTHERS(4), row)
      ])
    ])
  ];
}

export const ACCOUNTANT_SERVICE_ENTRY = entryLayout({
  id: 'accountant-service-entry',
  name: 'Service',
  description: 'A service shown as its own arithmetic: the name and a worked example in large figures on the strong field, down to a total under a double rule; then the description with a slip beside it saying who it suits and what to bring, the other services led across to their own totals, and a consultation request.',
  tags: ['service', 'accounting', 'bookkeeping', 'tax'],
  kicker: 'Service',
  head: working,
  main: account,
  others: alsoDone,
  back: { label: 'All services', collection: 'services' },
  rail: { heading: 'At a glance', factList: 'field.facts', actions: (b) => [b.link('enquire', pageLink('contact'), 'Request a consultation', 'primary', { name: 'Enquiry' })] },
  related: { eyebrow: 'Also', heading: 'Other services', fields: { title: 'title', tag: 'field.rhythm', description: 'excerpt', link: 'entryLink' } },
  close: {
    heading: 'Talk through what you need',
    lead: 'Tell us about the business and which of these you are looking for. We will say what is involved before anything is agreed.',
    primaryLabel: 'Request a consultation',
    primaryLink: pageLink('contact')
  }
});

export const ACCOUNTANT_SERVICE_ARCHIVE = archiveLayout({
  id: 'accountant-service-archive',
  name: 'Services index',
  description: 'A lead, then the services as a register on the strong field: each name as large as a page heading with how often it recurs, beside what it covers, then a consultation request.',
  tags: ['service', 'index', 'accounting'],
  lead: 'Take one service or several. Each is agreed in writing before work starts.',
  form: 'register',
  tag: 'field.rhythm',
  cue: 'See the service',
  close: {
    heading: 'Not sure which you need?',
    lead: 'Many clients start with one service and add others later. Tell us where you are now and we will suggest a sensible place to begin.',
    primaryLabel: 'Request a consultation',
    primaryLink: pageLink('contact'),
    note: 'We reply by email.'
  }
});

export const ACCOUNTANT_COLLECTION_LAYOUTS: CollectionLayout[] = [ACCOUNTANT_SERVICE_ENTRY, ACCOUNTANT_SERVICE_ARCHIVE];
