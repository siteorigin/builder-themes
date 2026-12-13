/**
 * Northpoint Technology's collection layouts: the entry and index layouts of its two collections, Services and Projects
 * (themes/bramwell/kits/it-services.ts).
 *
 * Services open with an everyday task and its dependencies. Projects are
 * told by the folder they leave behind: the questions somebody will ask later and the file that answers each.
 */
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, collectionLink, pageLink, type ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { linkedNames, closingBand, column, each, entryLayout, OTHERS, wayBack, ENTRY_LINK, entryTitle, RING_INSIDE, type EntryClose } from './entry';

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
    // The event as it looks on the day, with its words beside it; then what it depends on.
    b.el('header', 'header', { name: 'Service and event', styles: {
      base: { layout: 'stack', background: tok('color.background'), color: tok('color.text') },
      desktop: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr) auto' }
    } }, [
      b.el('heading', 'div', { name: 'Service', styles: {
        base: { layout: 'stack', gap: tok('space.lg'), minWidth: '0', paddingBlock: tok('space.lg'), paddingInline: tok('container.gutter') },
        desktop: { justify: 'space-between', customCss: 'padding-inline-start: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))' }
      } }, [
        b.el('name', 'div', { name: 'Name', styles: { base: { layout: 'row', wrap: true, align: 'center', justify: 'space-between', columnGap: tok('space.md') } } }, [
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Service name', styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), minWidth: '0' } } }),
          b.el('back', 'div', { name: 'Index', link: collectionLink('services'), styles: {
            base: { textStyle: tok('text.small'), fontWeight: '600', customCss: `display: flex; align-items: center; min-height: 44px; ${LINK}` },
            'base:hover': { textDecorationThickness: '2px' }
          } }, [b.text('back-name', 'span', 'All services')])
        ]),
        b.text('event', 'h2', field('event'), { name: 'Everyday event', when: field('event'), styles: {
          base: { textStyle: tok('text.display'), customCss: 'font-size: clamp(2.5rem, 5.8vw, 6rem); line-height: 1; letter-spacing: -0.04em; text-wrap: balance' }
        } })
      ]),
      b.image('moment', field('moment'), { name: 'What it looks like', when: field('moment'), styles: {
        base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', order: '-1', customCss: 'display: block' },
        desktop: { order: '0', width: '56vw', customCss: 'display: block; min-height: 100%; max-height: 52rem' }
      } })
    ]),
    b.el('drawing', 'section', { name: 'What depends on what', ariaLabel: 'What depends on what', when: field('event'), styles: {
      base: { background: tok('color.background'), color: tok('color.text'), paddingInline: tok('container.gutter'), paddingBlock: tok('space.2xl') },
      phone: { paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.xl') }
    } }, [
      b.el('branches', 'div', { name: 'Two requirements', collapseEmpty: true, styles: {
        base: column({ customCss: STACK }),
        phone: { customCss: 'grid-auto-flow: column; grid-template-columns: none; grid-template-rows: auto auto auto; grid-auto-columns: minmax(0, 1fr); margin-inline: calc(-1 * var(--so-space-xs))' }
      } }, [requirement(b, false), requirement(b, true)])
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
  description: 'An everyday event in a picture and a few large words, then the requirements it branches into and their inputs. The service terms, a practical question and related services follow.',
  tags: ['service', 'it', 'managed services'],
  kicker: 'Service',
  head: dependencies,
  main: scope,
  others: otherServices,
  rail: { heading: 'Service terms' },
  close: { heading: 'What needs to work?', lead: 'Tell us what you need to do and when. We will reply by email with any questions and suggest a time to talk.', primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact') }
});

/** The rails of the rack: a hole for every bolt, all the way down. */
const RAIL = 'background-image: radial-gradient(circle, var(--so-color-inverse) 0 0.28rem, transparent 0.32rem); background-size: 100% 1.5rem';
/** A panel's two bolts on each side. */
const BOLTS = ['0.4rem 0.4rem', 'calc(100% - 0.4rem) 0.4rem', '0.4rem calc(100% - 0.4rem)', 'calc(100% - 0.4rem) calc(100% - 0.4rem)'];
const bolts = `background-image: ${BOLTS.map(() => 'radial-gradient(circle, currentColor 0 0.22rem, transparent 0.26rem)').join(', ')}; background-size: 0.75rem 0.75rem; background-repeat: no-repeat; background-position: ${BOLTS.join(', ')}`;
/** Where the cable runs, measured from a panel's far edge. */
const CABLE = 'clamp(3.25rem, 8vw, 8rem)';

/** One unit of the rack: a service, the day it is needed, and the socket the cable passes through. */
function unit(b: B): string {
  return b.el('unit', 'div', { name: 'Service', ...ENTRY_LINK, styles: { base: { background: tok('color.surface'), color: tok('color.text'), textDecorationLine: 'none', customCss: `display: grid; grid-template-columns: minmax(0, 1fr) ${CABLE}; ${bolts}` }, ...RING_INSIDE } }, [
    b.el('unit-words', 'div', { name: 'Words', styles: { base: { layout: 'stack', justify: 'center', gap: tok('space.2xs'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'center', paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') } } }, [
      b.text('unit-title', 'h2', { $item: 'title' } as never, { name: 'Service', styles: entryTitle({ textStyle: tok('text.h2'), customCss: 'text-wrap: balance' }, { columnSpan: '7', textStyle: tok('text.h1') }) }),
      b.text('unit-event', 'p', { $item: 'field.event' } as never, { name: 'The day it is needed', when: { $item: 'field.event' } as never, styles: { base: { textStyle: tok('text.lead'), customCss: 'text-wrap: balance' }, desktop: { columnSpan: '5' } } })
    ]),
    // The cable drops out of the unit above, through this one's socket, and on.
    b.el('unit-cable', 'span', { name: 'Cable', styles: { base: { customCss: 'display: grid; justify-items: center; grid-template-rows: 1fr auto 1fr; margin-block: -2px' } } }, [
      b.el('unit-in', 'span', { name: 'Cable in', styles: { base: { background: tok('color.accent'), customCss: 'width: clamp(0.5rem, 1.1vw, 1rem)' } } }, []),
      b.el('unit-socket', 'span', { name: 'Socket', styles: { base: { background: tok('color.accent'), customCss: 'width: clamp(1.25rem, 3vw, 2.75rem); height: clamp(1.25rem, 3vw, 2.75rem); border-width: clamp(4px, 0.6vw, 9px); border-style: solid; border-color: var(--so-color-inverse)' } } }, []),
      b.el('unit-out', 'span', { name: 'Cable out', styles: { base: { background: tok('color.accent'), customCss: 'width: clamp(0.5rem, 1.1vw, 1rem)' } } }, [])
    ])
  ]);
}

export const IT_SERVICE_ARCHIVE = collectionLayout({
  id: 'it-services-service-archive',
  name: 'Services',
  description: 'The services as units bolted into one rack, each with the day it is needed, and a single cable running through them all.',
  tags: ['service', 'it', 'index'],
  target: 'archive',
  kind: 'structured'
}, (b) => [
  b.el('index', 'section', { name: 'Services', styles: { base: { background: tok('color.inverse'), color: tok('color.on-inverse'), paddingBlock: tok('space.lg'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.xl') } } }, [
    b.el('index-column', 'div', { name: 'Services', styles: { base: column({ gap: tok('space.lg') }) } }, [
      b.text('lead', 'p', 'Some run all year and some are done once. Most businesses need more than one, and they all depend on each other.', { name: 'Lead', styles: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: 'text-wrap: pretty' } }),
      b.el('rack', 'div', { name: 'Rack', styles: { base: { background: tok('color.border'), customCss: 'display: grid; grid-template-columns: clamp(0.875rem, 2.6vw, 2.5rem) minmax(0, 1fr) clamp(0.875rem, 2.6vw, 2.5rem)' } } }, [
        b.el('rail-start', 'span', { name: 'Rail', styles: { base: { customCss: RAIL } } }, []),
        b.el('units', 'div', { name: 'Units', styles: { base: { background: tok('color.inverse'), customCss: 'display: grid; gap: 4px; grid-auto-rows: 1fr; padding-block: 4px' } } }, [each(b, 'each', 'Services', { $archive: true }, unit(b))]),
        b.el('rail-end', 'span', { name: 'Rail', styles: { base: { customCss: RAIL } } }, [])
      ])
    ])
  ]),
  closingBand(b, { ...enquiry('Not sure which one you need?'), eyebrow: '' }, false, true)
]);

/** A folder: its tab in the accent, the folder itself on the dark ground under it. */
const TAB = { background: tok('color.accent'), color: tok('color.inverse'), paddingBlock: tok('space.xs'), paddingInline: tok('space.lg'), customCss: 'width: fit-content; max-width: 100%; border-start-start-radius: 0.5rem; border-start-end-radius: 0.5rem' };
const FOLDER = { background: tok('color.inverse'), color: tok('color.on-inverse'), customCss: 'border-width: 6px 0 0; border-style: solid; border-color: var(--so-color-accent)' };
const asked = 'font-size: clamp(1.625rem, 3.5vw, 2.75rem); line-height: 1.1; letter-spacing: -0.03em; text-wrap: balance';

/** The folder left behind: each question somebody will ask in two years, and the file that answers it. */
function folderLeftBehind(b: B): string[] {
  const file = b.el('file', 'div', { name: 'Question and file', styles: { base: { layout: 'stack', gap: tok('space.2xs') }, desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'baseline' } } }, [
    b.text('file-question', 'dt', { $item: 'question' } as never, { name: 'What somebody will ask', styles: { base: { textStyle: tok('text.h2'), customCss: asked }, desktop: { columnSpan: '8' } } }),
    b.text('file-name', 'dd', { $item: 'file' } as never, { name: 'The file that answers it', when: { $item: 'file' } as never, styles: { base: { textStyle: tok('text.lead'), color: tok('color.accent'), marginInline: '0', customCss: 'overflow-wrap: anywhere' }, desktop: { columnSpan: '4' } } })
  ]);
  return [
    b.el('header', 'header', { name: 'The folder', styles: { base: { background: tok('color.intro'), color: tok('color.on-intro'), paddingBlockStart: tok('space.md') } } }, [
      b.el('header-pad', 'div', { name: 'Name', styles: { base: { paddingInline: tok('container.gutter') } } }, [
        b.el('header-column', 'div', { name: 'Name', styles: { base: column({ gap: tok('space.sm') }) } }, [
          wayBack(b, 'projects', 'All projects'),
          b.text('title', 'h1', { $entry: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: '20em', customCss: 'text-wrap: balance' } }),
          b.text('excerpt', 'p', { $entry: 'excerpt' } as never, { name: 'Summary', when: { $entry: 'excerpt' } as never, styles: { textStyle: tok('text.lead'), maxWidth: '38em', customCss: 'text-wrap: pretty; padding-block-end: var(--so-space-xl)' } }),
          b.text('tab', 'p', field('folder') as never, { name: 'Folder name', when: field('folder') as never, styles: { base: { ...TAB, textStyle: tok('text.h3') } } })
        ])
      ])
    ]),
    b.el('folder', 'section', { name: 'In the folder', ariaLabel: 'In the folder', when: field('files') as never, styles: { base: { ...FOLDER, paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.2xl') } } }, [
      b.el('folder-column', 'div', { name: 'In the folder', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.text('folder-lead', 'h2', 'Two years from now, somebody will ask:', { name: 'Lead', styles: { textStyle: tok('text.lead') } }),
        b.el('files', 'dl', { name: 'Questions and files', styles: { base: { layout: 'stack', gap: tok('space.lg'), marginBlock: '0' } } }, [each(b, 'files-each', 'Files', { $entry: 'field.files' }, file)]),
        b.text('folder-note', 'p', 'An example of the folder we hand over with the job. It is yours, and it is written so that another firm could pick it up.', { name: 'What it is', styles: { textStyle: tok('text.body'), maxWidth: '36em', customCss: 'color: color-mix(in srgb, currentColor 82%, transparent); text-wrap: pretty' } })
      ])
    ])
  ];
}

/** The job that filled the folder, with the place it was done and the terms beside it. */
function howItWasFilled(b: B): string[] {
  const line = (name: string, source: unknown, label: string) =>
    b.el(`job-${name}`, 'div', { name: label, when: source as never, styles: { base: { layout: 'stack', gap: '0' } } }, [
      b.text(`job-${name}-label`, 'dt', label, { name: 'Label', styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
      b.text(`job-${name}-value`, 'dd', source as never, { name: label, styles: { textStyle: tok('text.body'), fontWeight: '600', marginInline: '0', customCss: 'text-wrap: pretty' } })
    ]);
  return [
    b.el('main', 'div', { name: 'The job', styles: { base: { background: tok('color.surface'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') }, desktop: { paddingBlock: tok('space.3xl') } } }, [
      b.el('main-grid', 'div', { name: 'Account and terms', styles: { base: column({ gap: tok('space.2xl') }), desktop: { layout: 'grid', gridTemplate: 'site', columnGap: tok('grid.gutter'), align: 'start' } } }, [
        b.el('text', 'div', { name: 'Account', styles: { base: { minWidth: '0' }, desktop: { columnSpan: '7' } } }, [
          b.rich('body', { $entry: 'body' } as never, { name: 'Account', when: { $entry: 'body' } as never, styles: { maxWidth: '46ch' } })
        ]),
        b.el('job', 'aside', { name: 'The job', ariaLabel: 'The job', styles: { base: { layout: 'stack', gap: tok('space.lg'), align: 'start' }, desktop: { columnSpan: '4', columnStart: '9', position: 'sticky', top: '7rem' } } }, [
          b.image('picture', { $entry: 'featuredImage' } as never, { name: 'Picture', when: { $entry: 'featuredImage' } as never, styles: { base: { width: 'fill', aspectRatio: '4/3', objectFit: 'cover' } } }),
          b.el('job-lines', 'dl', { name: 'The job', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), marginBlock: '0' } } }, [line('client', field('client'), 'Example client'), line('work', field('work'), 'The work'), line('engagement', field('engagement'), 'Afterwards')]),
          linkedNames(b, 'services', 'Services involved'),
          ...enquire(b)
        ])
      ])
    ])
  ];
}

/** One folder of the drawer: its tab, and the question it was made to answer. */
const folderInDrawer = (b: B): string =>
  b.el('drawer-folder', 'div', { name: 'Project', link: { $item: 'entryLink' } as never, styles: { base: { color: 'inherit', textDecorationLine: 'none', customCss: 'display: block' }, 'base:hover': { textDecorationLine: 'underline' } } }, [
    b.text('drawer-tab', 'p', { $item: 'field.folder' } as never, { name: 'Folder name', when: { $item: 'field.folder' } as never, styles: { base: { ...TAB, textStyle: tok('text.lead'), fontWeight: '600' } } }),
    b.el('drawer-body', 'div', { name: 'In the folder', styles: { base: { ...FOLDER, layout: 'stack', gap: tok('space.md'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('space.lg') } } }, [
      b.text('drawer-question', 'p', { $item: 'field.ask' } as never, { name: 'What somebody will ask', when: { $item: 'field.ask' } as never, styles: { textStyle: tok('text.display'), maxWidth: '20em', customCss: 'font-size: clamp(2rem, 5.2vw, 4.5rem); line-height: 1.04; letter-spacing: -0.04em; text-wrap: balance' } }),
      b.text('drawer-title', 'h2', { $item: 'title' } as never, { name: 'Title', styles: { textStyle: tok('text.lead'), fontWeight: '400', customCss: LINK } })
    ])
  ]);

/** The other folders of the drawer. */
function otherFolders(b: B): string[] {
  return [
    b.el('others', 'section', { name: 'Other folders', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('others-column', 'div', { name: 'Other folders', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.text('others-heading', 'h2', 'Other folders', { name: 'Heading', styles: { textStyle: tok('text.h3') } }),
        b.el('others-row', 'div', { name: 'Folders', styles: { base: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr)' } } }, [each(b, 'others-each', 'Folders', OTHERS(2), folderInDrawer(b))])
      ])
    ])
  ];
}

export const IT_PROJECT_ENTRY = entryLayout({
  id: 'it-services-project-entry',
  name: 'Project',
  description: 'A project by the folder it leaves behind: the questions somebody will ask in two years, each with the file that answers it; then the account of the job beside its picture and terms, the other folders and the enquiry route.',
  tags: ['project', 'case study', 'it'],
  kicker: 'Example project',
  head: folderLeftBehind,
  main: howItWasFilled,
  others: otherFolders,
  rail: { heading: 'The project at a glance' },
  close: { eyebrow: '', heading: 'Is there a folder for yours?', lead: ENQUIRY_LEAD, primaryLabel: 'Discuss your business needs', primaryLink: pageLink('contact') }
});

/** The projects as the folders left behind, one behind another, each by the question it was made to answer. */
export const IT_PROJECT_ARCHIVE = collectionLayout({
  id: 'it-services-project-archive',
  name: 'Projects',
  description: 'The projects as folders in a drawer: each a tab with the folder\'s name and, set large, a question somebody will ask that it answers.',
  tags: ['project', 'case study', 'it', 'index'],
  target: 'archive',
  kind: 'structured'
}, (b) => [
  b.el('index', 'section', { name: 'Folders', styles: { base: { background: tok('color.intro'), color: tok('color.on-intro'), paddingBlockEnd: '0', paddingInline: tok('container.gutter') } } }, [
    b.el('index-column', 'div', { name: 'Folders', styles: { base: column({ gap: tok('space.xl') }) } }, [
      b.text('lead', 'p', 'When we finish a job we leave a folder. These are three examples of what goes in one, by a question it answers.', { name: 'Lead', styles: { textStyle: tok('text.lead'), maxWidth: '34em', customCss: 'text-wrap: pretty' } }),
      b.el('drawer', 'div', { name: 'Folders', styles: { base: { customCss: 'display: grid; grid-template-columns: minmax(0, 1fr)' } } }, [each(b, 'each', 'Folders', { $archive: true }, folderInDrawer(b))])
    ])
  ]),
  closingBand(b, { ...enquiry('Is there a folder for yours?'), eyebrow: '' }, false, true)
]);

export const IT_SERVICES_COLLECTION_LAYOUTS: CollectionLayout[] = [IT_SERVICE_ENTRY, IT_SERVICE_ARCHIVE, IT_PROJECT_ENTRY, IT_PROJECT_ARCHIVE];
