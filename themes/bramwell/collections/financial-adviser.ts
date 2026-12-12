/**
 * Collection layouts for the Westmere Planning (financial-adviser) kit: service entries and index, resource (article)
 * entries and index. They reuse the professional-services factories of the law-firm kit with their own words, fields and
 * a general-information note that makes no promise about investments.
 */
import type { CollectionLayout } from '@catalogue/content';
import { pageLink } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { column, each, entryLayout, FIELD_GROUND, inFieldInk, OTHERS, QUIET, wayBack, type B } from './entry';
import { articleArchiveLayout, articleEntryLayout, recordArchiveLayout } from './law-firm';

const CLOSE = {
  heading: 'Talk it through before you decide',
  lead: 'An introduction is a conversation about where you are and what you want to happen next. We say how we are paid before anything is agreed.',
  label: 'Arrange an introduction'
};

const GENERAL_NOTE = 'This page is general information, not personal advice. The value of investments can fall as well as rise, and you may get back less than you put in.';

const field = (name: string) => ({ $entry: `field.${name}` }) as never;

/** The service's name, then its decisions in the order they matter, each smaller than the one before it. */
function inOrder(b: B): string[] {
  const decision = (id: string, when: string, name: string, size: string, phone: string) =>
    b.el(id, 'div', { name: when, when: field(name), styles: { base: { layout: 'stack', gap: '0' }, desktop: { customCss: 'display: grid; grid-template-columns: 8rem minmax(0, 1fr); align-items: baseline' } } }, [
      b.text(`${id}-when`, 'dt', when, { name: 'When', styles: { textStyle: tok('text.lead') } }),
      b.text(`${id}-what`, 'dd', field(name), { name: 'What to decide', styles: { base: { textStyle: tok(size), marginInline: '0', customCss: size === 'text.display' ? 'font-size: clamp(2.75rem, 8.2vw, 7.25rem); line-height: 1; letter-spacing: -0.045em; text-wrap: balance' : 'text-wrap: balance' }, ...(phone ? { phone: { textStyle: tok(phone) } } : {}) } })
    ]);
  return [
    b.el('header', 'header', { name: 'Opening', styles: { base: { background: tok('color.plate'), color: tok('color.on-plate'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('header-column', 'div', { name: 'Name and decisions', styles: { base: column({ gap: tok('space.2xl') }) } }, [
        b.el('header-name', 'div', { name: 'Name', styles: { base: { layout: 'stack', gap: tok('space.xs'), align: 'start' } } }, [
          wayBack(b, 'services', 'All services'),
          b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } })
        ]),
        b.el('decisions', 'dl', { name: 'Decisions', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg'), marginBlock: '0' } } }, [
          decision('decide-now', 'Now', 'decideNow', 'text.display', ''),
          decision('decide-year', 'This year', 'decideYear', 'text.h1', 'text.h2'),
          decision('decide-later', 'Later', 'decideLater', 'text.h3', 'text.h3'),
          decision('decide-wait', 'It can wait', 'decideWait', 'text.small', '')
        ])
      ])
    ])
  ];
}

/** What the service is, with who it is for, and beside it the conversation it would start with. */
function theService(b: B): string[] {
  return [
    b.el('main', 'div', { name: 'The service', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.3xl') } } }, [
      b.el('main-column', 'div', { name: 'The service', styles: { base: column({ gap: tok('space.2xl') }) } }, [
        b.text('excerpt', 'p', { $entry: 'excerpt' } as never, { name: 'Summary', when: { $entry: 'excerpt' } as never, styles: { textStyle: tok('text.h2'), maxWidth: '25em', customCss: 'text-wrap: pretty' } }),
        b.el('main-grid', 'div', { name: 'Text and first step', styles: { base: { layout: 'stack', gap: tok('space.2xl') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
          b.el('text', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xl'), minWidth: '0' }, desktop: { columnSpan: '7' } } }, [
            b.rich('body', { $entry: 'body' } as never, { name: 'Text', when: { $entry: 'body' } as never, styles: { maxWidth: '46ch' } }),
            b.text('note', 'p', GENERAL_NOTE, { name: 'Note', styles: { textStyle: tok('text.small'), color: tok('color.muted'), maxWidth: '46ch' } })
          ]),
          b.el('start', 'aside', { name: 'Where we would start', ariaLabel: 'Where we would start', styles: { base: { layout: 'stack', gap: tok('space.md'), align: 'start', ...FIELD_GROUND, paddingBlock: tok('space.xl'), paddingInline: tok('space.lg'), radius: tok('radius.md') }, desktop: { columnSpan: '4', columnStart: '9', position: 'sticky', top: '7rem' } } }, [
            b.text('start-heading', 'h2', 'We’d start with this', { name: 'Heading', when: field('firstStep'), styles: { textStyle: tok('text.small'), fontWeight: '600' } }),
            b.text('start-text', 'p', field('firstStep'), { name: 'First step', when: field('firstStep'), styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: pretty' } }),
            b.text('start-for', 'p', field('suitedTo'), { name: 'Who it suits', when: field('suitedTo'), styles: { textStyle: tok('text.body'), customCss: QUIET } }),
            ...inFieldInk(b, [b.link('contact', pageLink('contact'), 'Arrange an introduction', 'primary', { name: 'Contact action' })])
          ])
        ])
      ])
    ])
  ];
}

/** The other services, side by side, each a name and a sentence. */
function otherServices(b: B): string[] {
  const other = b.el('other', 'div', { name: 'Service', link: { $item: 'entryLink' } as never, styles: { base: { layout: 'stack', gap: tok('space.sm'), color: 'inherit', textDecorationLine: 'none' }, 'base:hover': { color: tok('color.brand') } } }, [
    b.text('other-title', 'h3', { $item: 'title' } as never, { name: 'Service', styles: { textStyle: tok('text.h2'), customCss: 'text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.18em; text-wrap: balance' } }),
    b.text('other-text', 'p', { $item: 'excerpt' } as never, { name: 'Summary', when: { $item: 'excerpt' } as never, styles: { textStyle: tok('text.lead'), maxWidth: '30em', customCss: 'text-wrap: pretty' } })
  ]);
  return [
    b.el('others', 'section', { name: 'Other services', ariaLabel: 'Other services', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('others-column', 'div', { name: 'Other services', styles: { base: column({ layout: 'stack', customCss: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr)); gap: var(--so-space-xl) var(--so-space-2xl)' }) } }, [each(b, 'others-each', 'Services', OTHERS(3), other)])
    ])
  ];
}

export const FINANCIAL_ADVISER_COLLECTION_LAYOUTS: CollectionLayout[] = [
  entryLayout({
    id: 'financial-adviser-service-entry',
    name: 'Financial adviser: service',
    description: 'A service opened on its decisions in the order they matter, each set smaller than the one before; then the account of the service beside where the work would start, a general note, the other services and a closing band.',
    tags: ['service', 'practice area', 'detail', 'professional services'],
    kicker: 'Service',
    head: inOrder,
    main: theService,
    others: otherServices,
    rail: { heading: 'At a glance' },
    close: { heading: CLOSE.heading, lead: CLOSE.lead, primaryLabel: CLOSE.label, primaryLink: pageLink('contact') }
  }),
  recordArchiveLayout({
    id: 'financial-adviser-service-archive',
    form: 'chapters',
    name: 'Financial adviser: services index',
    description: 'Services one after another with room around them, each opening its page: the name set large beside a summary and who it suits, then a closing band to arrange an introduction.',
    lead: 'Each service has its own page: what it covers, who it suits and how it usually begins.',
    facts: [{ field: 'suitedTo', label: 'Who it suits' }],
    cue: 'See the service',
    close: CLOSE
  }),
  articleEntryLayout({
    id: 'financial-adviser-resource-entry',
    prose: { as: 'chapters', wide: true },
    facts: 'across',
    relatedAs: 'columns',
    name: 'Financial adviser: resource',
    description: 'A resource in the theme\'s record grammar: the title and summary, its topic, date and author at a glance beside the text, a general note, more resources and a closing band.',
    note: GENERAL_NOTE,
    kicker: 'Resource',
    back: { label: 'All resources', collection: 'resources' },
    related: { eyebrow: 'Read next', heading: 'More resources' },
    close: CLOSE
  }),
  articleArchiveLayout({
    id: 'financial-adviser-resource-archive',
    form: 'rows',
    leadAs: 'rail',
    name: 'Financial adviser: resources index',
    description: 'The lead and the way to arrange an introduction in the rail beside the guides, each a large ruled row: the topic and date, the title and its lead, then a closing band to arrange an introduction.',
    lead: 'Guides to questions people often ask before a first conversation. General information, not advice on your own circumstances.',
    cue: 'Read the guide',
    close: CLOSE
  })
];
