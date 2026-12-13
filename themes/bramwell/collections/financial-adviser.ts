/**
 * Collection layouts for the Westmere Planning (financial-adviser) kit: service entries and index, resource (article)
 * entries and index. They reuse the professional-services factories of the law-firm kit with their own words, fields and
 * a general-information note that makes no promise about investments.
 */
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, pageLink, sampleImage } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { closingBand, column, each, entryLayout, FIELD_GROUND, inFieldInk, INTRO_GROUND, OTHERS, QUIET, wayBack, type B } from './entry';
import { recordArchiveLayout } from './law-firm';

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
    b.el(id, 'div', { name: when, when: field(name), styles: { base: { layout: 'stack', gap: '0' }, desktop: { customCss: 'display: grid; grid-template-columns: 6.5rem minmax(0, 1fr); align-items: baseline' } } }, [
      b.text(`${id}-when`, 'dt', when, { name: 'When', styles: { textStyle: tok('text.lead') } }),
      b.text(`${id}-what`, 'dd', field(name), { name: 'What to decide', styles: { base: { textStyle: tok(size), marginInline: '0', customCss: size === 'text.display' ? 'font-size: clamp(2.75rem, 5.8vw, 6.5rem); line-height: 1; letter-spacing: -0.045em; text-wrap: balance' : 'text-wrap: balance' }, ...(phone ? { phone: { textStyle: tok(phone) } } : {}) } })
    ]);
  return [
    b.el('header', 'header', { name: 'Opening', styles: { base: { layout: 'stack', background: tok('color.plate'), color: tok('color.on-plate') }, desktop: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr) auto' } } }, [
      b.el('header-column', 'div', { name: 'Name and decisions', styles: { base: { layout: 'stack', gap: tok('space.xl'), minWidth: '0', paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { justify: 'between', customCss: 'padding-inline-start: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))' } } }, [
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
      ]),
      b.image('object', field('object'), { name: 'What it looks like', when: field('object'), styles: { base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover', objectPosition: '50% 0%', order: '-1', customCss: 'display: block' }, tablet: { aspectRatio: '4/3' }, desktop: { order: '0', aspectRatio: '4/5', width: '38vw', objectPosition: '12% 50%', customCss: 'display: block; min-height: 100%; max-height: 60rem' } } })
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

/** Two dates at either end of an open stretch, and in the stretch what has to be paid for or decided before the second. */
function betweenTwoDates(b: B): string[] {
  const end = (id: string, name: string, at: 'start' | 'end') =>
    b.el(id, 'div', { name, styles: { base: { ...FIELD_GROUND, layout: 'stack', justify: at, paddingBlock: tok('space.lg'), paddingInline: tok('container.gutter'), minWidth: '0' }, desktop: { paddingBlock: tok('space.xl') } } }, [
      b.text(`${id}-words`, 'p', field(id), { name, styles: { textStyle: tok('text.h1'), customCss: 'font-size: clamp(1.875rem, 3.2vw, 3.25rem); text-wrap: balance' } })
    ]);
  return [
    b.el('between', 'section', { name: 'Between two dates', ariaLabel: 'Between two dates', when: field('firstDate'), styles: { base: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr)' }, desktop: { customCss: 'display: grid; grid-template-columns: minmax(0, 27fr) minmax(0, 46fr) minmax(0, 27fr); min-height: min(34rem, 72vh)' } } }, [
      end('firstDate', 'The first date', 'start'),
      b.el('gap', 'div', { name: 'The time between', styles: { base: { background: tok('color.surface-alt'), color: tok('color.text'), layout: 'stack', justify: 'center', gap: tok('space.sm'), paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter') }, desktop: { align: 'center', paddingInline: tok('space.2xl') } } }, [
        b.text('gap-words', 'p', field('between'), { name: 'What happens in between', when: field('between'), styles: { base: { textStyle: tok('text.h3'), fontWeight: '400', maxWidth: '24em', customCss: 'text-wrap: pretty' } } })
      ]),
      end('secondDate', 'The second date', 'end')
    ])
  ];
}

/** The guide: its title under the two dates, who wrote it, the text, and the dates worth bringing to a conversation. */
function theGuide(b: B): string[] {
  const date = b.el('date', 'li', { name: 'Date' }, [b.text('date-what', 'span', { $item: 'what' } as never, { name: 'Which date', styles: { textStyle: tok('text.h3'), customCss: 'text-wrap: balance' } })]);
  return [
    b.el('main', 'div', { name: 'The guide', styles: { base: { paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockEnd: tok('space.3xl') } } }, [
      b.el('main-column', 'div', { name: 'The guide', styles: { base: column({ gap: tok('space.xl') }) } }, [
        wayBack(b, 'resources', 'All resources'),
        b.el('header', 'header', { name: 'Title', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
          b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: '20em', customCss: 'text-wrap: balance' } }),
          b.el('byline', 'div', { name: 'Author and date', styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
            b.text('author', 'span', { $entry: 'author' } as never, { name: 'Written by', when: { $entry: 'author' } as never }),
            b.text('published', 'span', { $entry: 'publishedAt' } as never, { name: 'Published', when: { $entry: 'publishedAt' } as never })
          ])
        ]),
        b.el('main-grid', 'div', { name: 'Text and dates', styles: { base: { layout: 'stack', gap: tok('space.2xl') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
          b.el('text', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xl'), minWidth: '0' }, desktop: { columnSpan: '7' } } }, [
            b.rich('body', { $entry: 'body' } as never, { name: 'Text', when: { $entry: 'body' } as never, styles: { maxWidth: '46ch' } }),
            b.text('note', 'p', GENERAL_NOTE, { name: 'Note', styles: { textStyle: tok('text.small'), color: tok('color.muted'), maxWidth: '46ch' } })
          ]),
          b.el('dates', 'aside', { name: 'Dates to bring', ariaLabel: 'Dates to bring', when: field('dates'), styles: { base: { layout: 'stack', gap: tok('space.md') }, desktop: { columnSpan: '4', columnStart: '9', position: 'sticky', top: '7rem' } } }, [
            b.text('dates-heading', 'h2', 'Dates to bring with you', { name: 'Heading', styles: { textStyle: tok('text.small'), fontWeight: '600' } }),
            b.el('dates-list', 'ul', { name: 'Dates', styles: { base: { layout: 'stack', gap: tok('space.md'), marginBlock: '0', customCss: 'list-style-type: none; padding: 0' } } }, [each(b, 'dates-each', 'Dates', { $entry: 'field.dates' }, date)]),
            b.text('dates-note', 'p', 'Roughly is fine.', { name: 'Reassurance', styles: { textStyle: tok('text.body'), color: tok('color.muted') } })
          ])
        ])
      ])
    ])
  ];
}

/** The other guides, each by its two dates. */
function otherDates(b: B): string[] {
  const other = b.el('other', 'div', { name: 'Guide', link: { $item: 'entryLink' } as never, styles: { base: { layout: 'stack', gap: tok('space.sm'), color: 'inherit', textDecorationLine: 'none' }, 'base:hover': { textDecorationLine: 'underline' } } }, [
    b.el('other-dates', 'div', { name: 'Two dates', when: { $item: 'field.firstDate' } as never, styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
      b.text('other-first', 'p', { $item: 'field.firstDate' } as never, { name: 'The first date', styles: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } }),
      b.el('other-gap', 'div', { name: 'The time between', styles: { base: { customCss: 'width: 2px; height: 3.5rem; background-color: currentColor; margin-inline-start: 0.2rem' } } }, []),
      b.text('other-second', 'p', { $item: 'field.secondDate' } as never, { name: 'The second date', when: { $item: 'field.secondDate' } as never, styles: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } })
    ]),
    b.text('other-title', 'h3', { $item: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.body'), maxWidth: '26em', customCss: 'text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.22em; text-wrap: balance' } })
  ]);
  return [
    b.el('others', 'section', { name: 'Other guides', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('others-column', 'div', { name: 'Other guides', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.text('others-heading', 'h2', 'Other stretches to plan for', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
        b.el('others-row', 'div', { name: 'Guides', styles: { base: { customCss: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: var(--so-space-2xl) var(--so-grid-gutter)' } } }, [each(b, 'others-each', 'Guides', OTHERS(2), other)])
      ])
    ])
  ];
}

/** The guides by the figures they help a reader find: a statement whose amounts are still blank. */
function blankStatement(): CollectionLayout {
  return collectionLayout({
    id: 'financial-adviser-resource-archive',
    name: 'Financial adviser: resources index',
    description: 'A sum on the back of an envelope, as far as somebody got with it, then a statement with its amounts still to find: under each guide, the figures it helps with and a blank line for each, then a closing band to arrange an introduction.',
    tags: ['index', 'articles', 'guides', 'list'],
    target: 'archive',
    kind: 'editorial'
  }, (b) => {
    const figure = (id: 'first' | 'second') =>
      b.el(`${id}-figure`, 'div', { name: id === 'first' ? 'First figure' : 'Second figure', when: { $item: `field.${id}Figure` } as never, styles: { base: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--so-space-md); row-gap: var(--so-space-xs); align-items: end' }, desktop: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 13rem) 6rem; column-gap: var(--so-space-lg); align-items: end' } } }, [
        b.text(`${id}-what`, 'p', { $item: `field.${id}Figure` } as never, { name: 'What it is', styles: { base: { textStyle: tok('text.h2'), fontWeight: '400', customCss: 'grid-column: 1 / -1; text-wrap: balance' }, desktop: { customCss: 'grid-column: auto; text-wrap: balance' } } }),
        b.el(`${id}-blank`, 'div', { name: 'Blank amount', styles: { base: { customCss: 'height: 2.25rem; border-width: 0 0 2px; border-style: solid; border-color: currentColor; margin-block-end: 0.4rem' } } }, []),
        b.text(`${id}-unit`, 'p', { $item: `field.${id}Unit` } as never, { name: 'How often', when: { $item: `field.${id}Unit` } as never, styles: { textStyle: tok('text.lead') } })
      ]);
    const guide = b.el('guide', 'div', { name: 'Guide', link: { $item: 'entryLink' } as never, styles: { base: { layout: 'stack', gap: tok('space.lg'), color: 'inherit', textDecorationLine: 'none' }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
      b.el('figures', 'div', { name: 'Figures', styles: { base: { layout: 'stack', gap: tok('space.lg'), minWidth: '0' }, desktop: { columnSpan: '8', columnStart: '5', order: '2' } } }, [figure('first'), figure('second')]),
      b.el('guide-name', 'div', { name: 'Guide', styles: { base: { layout: 'stack', gap: tok('space.2xs'), minWidth: '0' }, desktop: { columnSpan: '3', customCss: 'padding-block-start: 0.5rem' } } }, [
        b.text('guide-title', 'h2', { $item: 'title' } as never, { name: 'Title', styles: { base: { textStyle: tok('text.lead'), fontWeight: '600', customCss: 'text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.22em; text-wrap: balance' } } }),
        b.text('guide-author', 'p', { $item: 'author' } as never, { name: 'Written by', when: { $item: 'author' } as never, styles: { textStyle: tok('text.small'), customCss: QUIET } })
      ])
    ]);
    return [
      // The sum everybody has done on the back of something, as far as they got with it.
      b.el('sum', 'section', { name: 'A sum on an envelope', styles: { base: { ...INTRO_GROUND, customCss: 'display: grid; grid-template-columns: minmax(0, 1fr)' } } }, [
        b.image('sum-picture', sampleImage('envelope-canoe'), { name: 'Picture', styles: { base: { width: 'fill', aspectRatio: '9/5', objectFit: 'cover', objectPosition: '100% 50%', customCss: 'display: block; grid-column: 1; grid-row: 1; max-height: 76rem' }, tablet: { aspectRatio: '2/1', customCss: 'display: block; grid-column: 1; grid-row: 2' }, phone: { aspectRatio: '1/1', objectPosition: '100% 50%', customCss: 'display: block; grid-column: 1; grid-row: 2' } } }),
        b.text('lead', 'p', 'Figures worth finding out.', { name: 'Lead', styles: { base: { textStyle: tok('text.display'), color: '#F1F7F2', customCss: 'grid-column: 1; grid-row: 1; width: 48vw; padding-block-start: clamp(2rem, 4.5vw, 5.5rem); padding-inline-start: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2)); font-size: clamp(3.25rem, 6vw, 5rem); line-height: 0.98; text-wrap: balance' }, tablet: { color: 'inherit', textStyle: tok('text.display'), paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.xl'), customCss: 'grid-column: 1; grid-row: 1; width: auto; text-wrap: balance' }, phone: { color: 'inherit', textStyle: tok('text.display'), paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.lg'), customCss: 'grid-column: 1; grid-row: 1; width: auto; text-wrap: balance' } } })
      ]),
      b.el('index', 'section', { name: 'Figures to find', styles: { base: { ...INTRO_GROUND, paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlockEnd: tok('space.3xl') } } }, [
        b.el('index-column', 'div', { name: 'Figures to find', styles: { base: column({ gap: tok('space.2xl') }), desktop: { gap: tok('space.3xl') } } }, [
          each(b, 'each', 'Guides', { $archive: true }, guide),
          b.text('rest', 'p', 'The blanks are yours to think about: nothing is typed or kept here. The guides are general information, not advice on your own circumstances.', { name: 'What the blanks are', styles: { base: { textStyle: tok('text.body'), maxWidth: '34em', customCss: QUIET }, desktop: { customCss: `${QUIET}; margin-inline-start: calc((100% + var(--so-grid-gutter)) / 3)` } } })
        ])
      ]),
      closingBand(b, { heading: CLOSE.heading, lead: CLOSE.lead, primaryLabel: CLOSE.label, primaryLink: pageLink('contact') }, false, true)
    ];
  });
}

export const FINANCIAL_ADVISER_COLLECTION_LAYOUTS: CollectionLayout[] = [
  entryLayout({
    id: 'financial-adviser-service-entry',
    name: 'Financial adviser: service',
    description: 'A service opened on its decisions in the order they matter, each set smaller than the one before, beside a picture of what is changing; then the account of the service beside where the work would start, a general note, the other services and a closing band.',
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
  entryLayout({
    id: 'financial-adviser-resource-entry',
    name: 'Financial adviser: resource',
    description: 'A guide opened on two dates and the open stretch between them, with what has to be lived on or decided in between; then the title, the text beside the dates to bring to a conversation, a general note, the other guides and a closing band.',
    tags: ['article', 'guide', 'detail', 'professional services'],
    kind: 'editorial',
    kicker: 'Resource',
    head: betweenTwoDates,
    main: theGuide,
    others: otherDates,
    rail: { heading: 'About this guide' },
    close: { heading: CLOSE.heading, lead: CLOSE.lead, primaryLabel: CLOSE.label, primaryLink: pageLink('contact') }
  }),
  blankStatement()
];
