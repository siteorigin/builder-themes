/**
 * Northpoint Technology's collection layouts: the entry and index layouts of its two collections, Services and Projects
 * (themes/bramwell/kits/it-services.ts).
 *
 * Services open with an everyday task and its dependencies. Projects and both indexes use the shared layouts.
 */
import type { CollectionLayout } from '@catalogue/content';
import { collectionLink, pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { archiveLayout, column, each, entryLayout, OTHERS, type EntryClose } from './entry';

type B = ContentBuilder;

const ENQUIRY_LEAD = 'Tell us what is happening in the business. We reply by email, usually with a question or two, and suggest a call if it would help.';

/** The closing band of an index: the one enquiry route. */
const enquiry = (heading: string): EntryClose => ({ eyebrow: 'Talk to us', heading, lead: ENQUIRY_LEAD, primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact'), note: '' });

const enquire = (b: B) => [b.link('enquire', pageLink('contact'), 'Discuss your business needs', 'primary', { name: 'Enquiry' })];

const field = (key: string) => ({ $entry: `field.${key}` });
const LINK = 'text-decoration-line: underline; text-decoration-thickness: 1px; text-underline-offset: 0.22em';
const STACK = 'display: grid; grid-auto-rows: 1fr; grid-template-columns: minmax(0, 1fr)';

/** Each half of a fork starts at the seam between equal tracks. The two elbows meet in the
 * middle of the wire. A lone child gets a straight wire instead. On phones the first fork
 * turns down, then the inputs tap into a vertical line below each requirement. */
function wire(b: B, id: string, peer: string, lower: boolean, outer: boolean, highlight = false): string {
  const w = highlight ? 6 : 2;
  const ink = highlight ? 'var(--so-color-accent)' : 'currentColor';
  const half = `calc(50% + ${w / 2}px)`;
  const stroke = `border-style: solid; border-color: ${ink}`;
  const turn = (corner: 'tl' | 'tr' | 'bl' | 'br') => {
    const top = corner.startsWith('t');
    const left = corner.endsWith('l');
    const widths = [top, !left, !top, left].map((side) => side ? `${w}px` : '0').join(' ');
    const radius = ['tl', 'tr', 'br', 'bl'].map((c) => c === corner ? (outer ? '1.75rem' : '1.25rem') : '0').join(' ');
    return `${stroke}; border-width: ${widths}; border-radius: ${radius}`;
  };
  // The two incoming ends share a socket. With one branch it moves to the straight lead.
  const origin = (single: boolean) => b.el(`${id}-${single ? 'single' : 'fork'}-origin`, 'div', {
    name: 'Event connection',
    styles: {
      base: { position: 'absolute', zIndex: '1', left: '0', top: single ? '50%' : '100%', customCss: 'transform: translate(-50%, -50%); width: 18px; height: 18px; border-radius: 50%; background-color: currentColor; border-style: solid; border-width: 3px; border-color: var(--so-color-background); outline: 2px solid currentColor' },
      phone: { left: single ? '50%' : '100%', top: '0' }
    }
  }, []);
  // The highlighted cable continues past the first input on a phone, only while its endpoint exists.
  const tap = peer === 'secondB' ? 'border-color: var(--so-color-accent); border-width: 0 0 0 6px' : 'border-color: currentColor; border-width: 0 0 0 2px';
  const pair = b.el(`${id}-turn`, 'div', {
    name: 'Fork', when: field(peer),
    styles: {
      base: { position: 'relative', customCss: `display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; height: ${half}; align-self: ${lower ? 'start' : 'end'}` },
      phone: outer
        ? { customCss: `height: auto; align-self: stretch; width: calc(50% + 1px); justify-self: ${lower ? 'start' : 'end'}` }
        : { customCss: `display: block; align-self: start; height: ${lower ? half : '100%'}; margin-inline-start: 0.5rem; ${lower ? turn('bl') : 'border-style: solid; ' + tap}` }
    }
  }, [
    ...(outer && !lower ? [origin(false)] : []),
    b.el(`${id}-in`, 'div', { name: 'First bend', styles: {
      base: { customCss: `grid-column: 1; grid-row: ${lower ? 1 : 2}; ${turn(lower ? 'tr' : 'br')}` },
      phone: outer ? { customCss: `grid-column: ${lower ? 1 : 2}; grid-row: 1; ${turn(lower ? 'bl' : 'br')}` } : { hidden: true }
    } }, []),
    b.el(`${id}-out`, 'div', { name: 'Second bend', styles: {
      base: { customCss: `grid-column: 2; grid-row: ${lower ? 2 : 1}; margin-inline-start: -${w}px; ${turn(lower ? 'bl' : 'tl')}` },
      phone: outer
        ? { customCss: `grid-column: ${lower ? 2 : 1}; grid-row: 2; margin-inline-start: 0; margin-block-start: -2px; ${turn(lower ? 'tr' : 'tl')}` }
        : lower ? { hidden: true } : { customCss: 'margin: 0; height: 50%; border-radius: 0; border-width: 0 0 2px; transform: translateY(1px)' }
    } }, [])
  ]);
  const single = b.el(`${id}-single`, 'div', {
    name: 'Single connection', unless: field(peer),
    styles: {
      base: { position: 'relative', customCss: `background-color: ${ink}; height: ${w}px; align-self: center` },
      phone: { customCss: outer ? 'height: 100%; width: 2px; justify-self: center' : `background-color: transparent; align-self: start; height: ${half}; margin-inline-start: 0.5rem; ${turn('bl')}` }
    }
  }, outer ? [origin(true)] : []);
  return b.el(`${id}-wire`, 'div', { name: 'Cable', styles: {
    base: { customCss: 'display: grid; align-self: stretch' },
    ...(outer ? { phone: { customCss: 'height: 4rem' } } : {})
  } }, [pair, single]);
}

function socket(b: B, id: string, highlight: boolean): string {
  return b.el(`${id}-socket`, 'div', { name: 'Connection', styles: {
    base: { customCss: `width: 14px; height: 14px; border-radius: 50%; background-color: ${highlight ? 'var(--so-color-accent)' : 'var(--so-color-surface)'}; border-width: 3px; border-color: currentColor; border-style: solid; flex: none` }
  } }, []);
}

function input(b: B, branch: string, lower: boolean): string {
  const id = branch + (lower ? 'B' : 'A');
  const highlighted = id === 'secondB';
  const note = field(`${id}Note`);
  return b.el(id, 'div', { name: 'Required input', when: field(id), styles: {
    base: { customCss: 'display: grid; grid-template-columns: 31% auto minmax(0, 1fr); align-items: center; min-height: clamp(5.5rem, 8vw, 7rem)' },
    phone: { customCss: 'grid-template-columns: clamp(1.25rem, 6vw, 2rem) auto minmax(0, 1fr); min-height: 5rem' }
  } }, [
    wire(b, id, branch + (lower ? 'A' : 'B'), lower, false, highlighted),
    socket(b, id, highlighted),
    b.el(`${id}-words`, 'div', { name: 'Input and detail', styles: {
      base: { layout: 'stack', gap: tok('space.2xs'), paddingInlineStart: tok('space.md'), paddingBlock: tok('space.sm') },
      phone: { paddingInlineStart: tok('space.xs') }
    } }, [
      b.text(`${id}-name`, 'p', field(id), { name: 'Input', styles: { base: { textStyle: tok('text.h3') }, phone: { textStyle: tok('text.body'), fontWeight: '600', customCss: 'line-height: 1.2' } } }),
      b.text(`${id}-detail`, 'p', note, { name: 'Detail', when: note, styles: { base: { textStyle: tok('text.body'), color: tok('color.muted') }, phone: { textStyle: tok('text.small'), customCss: 'line-height: 1.25' } } })
    ])
  ]);
}

function requirement(b: B, lower: boolean): string {
  const id = lower ? 'second' : 'first';
  return b.el(id, 'section', { name: 'Requirement', when: field(id), styles: {
    base: { customCss: 'display: grid; grid-template-columns: 21% 27% minmax(0, 1fr); align-items: center; min-height: 9rem' },
    phone: { customCss: 'grid-template-columns: minmax(0, 1fr); grid-row: span 3; grid-template-rows: subgrid; align-items: stretch; min-height: 0' }
  } }, [
    wire(b, id, lower ? 'first' : 'second', lower, true),
    b.text(`${id}-name`, 'h3', field(id), { name: 'Requirement', styles: {
      base: { textStyle: tok('text.h3'), background: tok('color.inverse'), color: tok('color.on-inverse'), paddingInline: tok('space.sm'), paddingBlock: tok('space.lg'), customCss: 'text-align: center; text-wrap: balance' },
      phone: { paddingBlock: tok('space.md'), paddingInline: tok('space.xs'), customCss: 'display: grid; place-items: center; margin-inline: var(--so-space-xs); font-size: clamp(1.0625rem, 4.6vw, 1.375rem)' }
    } }),
    b.el(`${id}-inputs`, 'div', { name: 'Inputs', collapseEmpty: true, styles: {
      base: { customCss: STACK }, phone: { customCss: 'align-self: start; margin-inline: var(--so-space-xs)' }
    } }, [input(b, id, false), input(b, id, true)])
  ]);
}

function dependencies(b: B): string[] {
  return [
    b.el('header', 'header', { name: 'Service and dependencies', styles: {
      base: { background: tok('color.background'), color: tok('color.text'), paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.section') },
      phone: { paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.xl') }
    } }, [
      b.el('header-column', 'div', { name: 'Opening', styles: { base: column({ gap: tok('space.2xl') }), phone: { gap: tok('space.lg') } } }, [
        b.el('heading', 'div', { name: 'Service', styles: { base: { layout: 'row', wrap: true, align: 'center', justify: 'space-between', columnGap: tok('space.md') } } }, [
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Service name', styles: { base: { textStyle: tok('text.h1'), color: tok('color.brand'), fontWeight: '500', minWidth: '0' }, phone: { customCss: 'font-size: clamp(1.875rem, 6vw, 2.375rem)' } } }),
          b.el('back', 'div', { name: 'Index', link: collectionLink('services'), styles: {
            base: { textStyle: tok('text.small'), fontWeight: '600', customCss: `display: flex; align-items: center; min-height: 44px; ${LINK}` },
            'base:hover': { customCss: 'text-decoration-thickness: 2px' }
          } }, [b.text('back-name', 'span', 'All services')])
        ]),
        b.el('drawing', 'section', { name: 'What depends on what', ariaLabel: 'What depends on what', when: field('event'), styles: {
          base: { customCss: 'display: grid; grid-template-columns: 33% minmax(0, 1fr); align-items: center' },
          phone: { customCss: 'grid-template-columns: minmax(0, 1fr)' }
        } }, [
          b.text('event', 'h2', field('event'), { name: 'Everyday event', styles: {
            base: { textStyle: tok('text.display'), customCss: 'font-size: clamp(2.5rem, 5.4vw, 4.5rem); letter-spacing: -0.04em; padding-inline-end: var(--so-space-lg)' },
            phone: { customCss: 'font-size: clamp(2.25rem, 10.6vw, 3.5rem); padding-inline-end: 0; text-align: center; padding-block-end: var(--so-space-lg)' }
          } }),
          b.el('branches', 'div', { name: 'Two requirements', collapseEmpty: true, styles: {
            base: { customCss: STACK },
            phone: { customCss: 'grid-auto-flow: column; grid-template-columns: none; grid-template-rows: auto auto auto; grid-auto-columns: minmax(0, 1fr); margin-inline: calc(-1 * var(--so-space-xs))' }
          } }, [requirement(b, false), requirement(b, true)])
        ])
      ])
    ])
  ];
}

/** A tap off the summary for each term. Continue the trunk only to another occupied tap. */
function term(b: B, id: string, label: string, following: string[]): string {
  const line = 'grid-column: 1; grid-row: 1; border-style: solid; border-color: currentColor';
  const lead = b.el(`${id}-lead`, 'span', {
    name: 'Branch',
    styles: { position: 'absolute', top: '0', bottom: '0', left: '0', customCss: 'display: grid; width: 1.75rem; color: var(--so-color-text)' }
  }, [
    ...following.map((key, i) => b.el(`${id}-to-${key}`, 'span', {
      name: 'Continuation', when: field(key), ...(i ? { unless: field(following[0]) } : {}),
      styles: { customCss: `${line}; border-width: 0 0 0 2px` }
    }, [])),
    b.el(`${id}-tap`, 'span', { name: 'Connection', styles: { customCss: `${line}; height: 2.25rem; align-self: start; border-width: 0 0 2px 2px; border-radius: 0 0 0 1rem` } }, [])
  ]);
  return b.el(id, 'div', { name: label, when: field(id), styles: {
    position: 'relative', layout: 'stack', gap: tok('space.2xs'), paddingBlockStart: tok('space.lg'), customCss: 'padding-inline-start: 2.5rem'
  } }, [
    b.el(`${id}-label`, 'dt', { name: 'Label', styles: { textStyle: tok('text.small'), fontWeight: '600', color: tok('color.muted') } }, [
      lead, b.text(`${id}-term`, 'span', label)
    ]),
    b.text(`${id}-value`, 'dd', field(id), { name: label, styles: { textStyle: tok('text.lead'), fontWeight: '500', customCss: 'text-wrap: pretty' } })
  ]);
}

function scope(b: B): string[] {
  return [
    b.el('main', 'div', { name: 'The work', collapseEmpty: true, styles: { background: tok('color.surface'), paddingBlock: tok('space.section'), paddingInline: tok('container.gutter') } }, [
      b.el('main-grid', 'div', { name: 'Service and example', collapseEmpty: true, styles: {
        base: column({ gap: tok('space.2xl') }),
        desktop: { customCss: 'display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 6fr); gap: 9%; align-items: start' }
      } }, [
        b.el('terms', 'div', { name: 'Scope', collapseEmpty: true, styles: { layout: 'stack', gap: tok('space.md') } }, [
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.h3'), color: tok('color.brand'), maxWidth: '24em', customCss: 'text-wrap: pretty' } }),
          b.el('facts', 'dl', { name: 'Service terms', collapseEmpty: true, styles: { marginInlineStart: tok('space.xs') } }, [
            term(b, 'delivery', 'How we deliver it', ['suits', 'covers']),
            term(b, 'suits', 'Who it suits', ['covers']),
            term(b, 'covers', 'What we cover', [])
          ])
        ]),
        b.el('story', 'div', { name: 'The dependency in practice', collapseEmpty: true, styles: { layout: 'stack', gap: tok('space.lg'), maxWidth: '60ch' } }, [
          b.text('finding', 'h2', field('finding'), { name: 'Question', when: field('finding'), styles: { textStyle: tok('text.h2') } }),
          b.rich('body', { $entry: 'body' }, { name: 'What we do', when: { $entry: 'body' }, styles: { textStyle: tok('text.lead') } })
        ])
      ])
    ])
  ];
}

/** Each event connects directly to the service responsible for it. */
function otherServices(b: B): string[] {
  const service = b.el('service', 'div', { name: 'Service', link: { $item: 'entryLink' }, when: { $item: 'title' }, styles: {
    base: { layout: 'stack', color: tok('color.on-intro'), textDecorationLine: 'none', customCss: 'min-height: 44px' },
    'base:hover': { color: tok('color.brand'), textDecorationLine: 'underline' }
  } }, [
    b.text('other-event', 'p', { $item: 'field.event' }, { name: 'Event', when: { $item: 'field.event' }, styles: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } }),
    b.el('route', 'div', { name: 'Service for this event', styles: { layout: 'row', align: 'center', gap: tok('space.sm'), paddingBlockStart: tok('space.sm') } }, [
      b.el('bend', 'div', { name: 'Connection', when: { $item: 'field.event' }, styles: { customCss: 'width: 2rem; height: 1.5rem; flex: none; align-self: start; margin-block-start: -0.625rem; margin-inline-start: var(--so-space-xs); border-width: 0 0 2px 2px; border-style: solid; border-color: currentColor; border-radius: 0 0 0 1rem' } }, []),
      b.text('other-title', 'h3', { $item: 'title' }, { name: 'Service name', styles: { textStyle: tok('text.lead'), fontWeight: '500', customCss: LINK } })
    ])
  ]);
  return [
    b.el('others', 'section', { name: 'Other services', styles: { background: tok('color.intro'), color: tok('color.on-intro'), paddingBlock: tok('space.section'), paddingInline: tok('container.gutter') } }, [
      b.el('other-column', 'div', { name: 'Other services', styles: { base: column({ gap: tok('space.xl') }), desktop: { gap: tok('space.2xl') } } }, [
        b.text('other-heading', 'h2', 'Other services', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
        b.el('events', 'div', { name: 'Events and services', styles: {
          base: { customCss: 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--so-space-2xl) 8%' },
          phone: { customCss: 'grid-template-columns: minmax(0, 1fr); gap: var(--so-space-xl)' }
        } }, [each(b, 'other-services', 'Services', OTHERS(4), service)])
      ])
    ])
  ];
}

export const IT_SERVICE_ENTRY = entryLayout({
  id: 'it-services-service-entry',
  name: 'Service',
  description: 'An everyday task branches into its requirements and their inputs. The service terms, a practical question and related services follow.',
  tags: ['service', 'it', 'managed services'],
  kicker: 'Service',
  head: dependencies,
  main: scope,
  others: otherServices,
  rail: { heading: 'Service terms' },
  close: { heading: 'What needs to work?', lead: 'Tell us what you need to do and when. We will reply by email with any questions and suggest a time to talk.', primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact') }
});

export const IT_SERVICE_ARCHIVE = archiveLayout({
  id: 'it-services-service-archive',
  cue: 'See the service',
  name: 'Services',
  description: 'A sentence on how the services fit together and a table of them: the name, how each is delivered and what it covers.',
  tags: ['service', 'it', 'index'],
  lead: 'Some are recurring, some are projects, and most businesses use more than one. Each page says what the service covers and where it stops.',
  form: 'table',
  titleLabel: 'Service',
  summary: false,
  facts: [
    { label: 'How it is delivered', field: 'field.delivery' },
    { label: 'What it covers', field: 'field.covers' }
  ],
  close: enquiry('Not sure which one you need?')
});

export const IT_PROJECT_ENTRY = entryLayout({
  id: 'it-services-project-entry',
  prose: { as: 'hung' },
  name: 'Project',
  description: 'A project page in the theme\'s record grammar: the title and summary, who it was for and what we did at a glance beside the lead picture and the account, other projects and the enquiry route at the end.',
  tags: ['project', 'case study', 'it'],
  kicker: 'Example project',
  opening: 'masthead',
  back: { label: 'All projects', collection: 'projects' },
  rail: {
    heading: 'The project at a glance',
    facts: [
      { label: 'Example client', field: 'field.client' },
      { label: 'Sector', field: 'categories' },
      { label: 'The work', field: 'field.work' },
      { label: 'Engagement', field: 'field.engagement' }
    ],
    actions: enquire
  },
  picture: true,
  related: { eyebrow: 'More work', heading: 'Other projects', fields: { title: 'title', tag: 'categories', description: 'excerpt', link: 'entryLink' }, direction: 'desc' },
  close: { eyebrow: 'Talk to us', heading: 'Facing something similar?', lead: ENQUIRY_LEAD, primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact') }
});

export const IT_PROJECT_ARCHIVE = archiveLayout({
  id: 'it-services-project-archive',
  cue: 'Read the project',
  name: 'Projects',
  description: 'A sentence on what the examples are and a table of the projects: a small picture, the title, the sector, the work and the kind of engagement.',
  tags: ['project', 'case study', 'it', 'index'],
  lead: 'Each project says what the situation was, what we did and what the work produced, without numbers we cannot stand behind.',
  form: 'table',
  pictured: true,
  titleLabel: 'Project',
  summary: false,
  facts: [
    { label: 'Sector', field: 'categories' },
    { label: 'The work', field: 'field.work' },
    { label: 'Engagement', field: 'field.engagement' }
  ],
  close: enquiry('Facing something similar?')
});

export const IT_SERVICES_COLLECTION_LAYOUTS: CollectionLayout[] = [IT_SERVICE_ENTRY, IT_SERVICE_ARCHIVE, IT_PROJECT_ENTRY, IT_PROJECT_ARCHIVE];
