/**
 * The layouts for a caterer's types of event.
 *
 * One type: the title on the dresser's green, and what stood on the shelf (`SHELF_FIELD`) brought forward onto the edge
 * of a sheet that says how many it feeds, how it is served, the notice it needs and where to ask for a quote; then the
 * line that sums it up, the description, the entry's own photograph and the neighbouring types. An entry with no
 * picture for the shelf stands its own there, in the shape its owner chose (`servingPiece`).
 * The index: a dresser, a shelf to each type with what is served standing on it, its name and its usual size.
 *
 * Everything reads the entry's own fields, and a part whose field is empty is left out.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import { TAP_TARGET, archiveLoop } from './parts';
import { servingPiece } from './serving-piece';

export const EVENT_TYPE_LAYOUT = collectionLayout(
  {
    id: 'event-type',
    name: 'Event type',
    description: 'What is served, taken down from the index’s shelf and stood on a sheet with the usual size, the service, the notice needed and a link to ask for a quote; then the description and a photograph of it in use.',
    tags: ['event', 'catering', 'service', 'offer'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const line = (id: string, name: string, field: string, textStyle: string, phone: string, customCss = '') =>
      b.text(id, 'p', { $entry: field }, { name, when: { $entry: field }, styles: { base: { textStyle: tok(textStyle), customCss: `text-wrap: balance${customCss}` }, phone: { textStyle: tok(phone) } } });
    // The dresser's own green. What stood on the shelf stands on the edge of the sheet, at its own height, and the sheet
    // says what anyone asks first: how many, how it is served, how much notice, and where to ask.
    const opening = b.el('opening', 'header', { name: 'Opening', styles: { base: { layout: 'stack', align: 'center', paddingBlockStart: tok('space.lg'), paddingInline: tok('container.gutter'), customCss: 'background-color: var(--so-color-opening); color: var(--so-color-on-opening); text-align: center' }, phone: { paddingBlockStart: tok('space.md') } } }, [
      b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.display'), paddingBlockEnd: tok('space.sm'), customCss: 'text-wrap: balance' } } }),
      b.el('stand', 'div', { name: 'From the shelf', when: { $entry: 'field.shelf' }, styles: { base: { width: 'fill', maxWidth: '40rem' } } }, [
        b.image('shelf-picture', { $entry: 'field.shelf' } as never, { name: 'Picture', styles: { width: 'fill', customCss: 'display: block; height: auto' } })
      ]),
      // With no picture for the shelf, the entry's own stands here in the shape of what is served.
      b.el('piece-stand', 'div', { name: 'Piece', when: { $entry: 'featuredImage' }, unless: { $entry: 'field.shelf' }, styles: { base: { width: 'fill', maxWidth: '30rem', marginBlock: 'var(--so-space-sm) var(--so-space-lg)' } } } as never, [servingPiece(b, '$entry')]),
      b.el('sheet', 'div', { name: 'Sheet', styles: { base: { layout: 'stack', width: 'fill', maxWidth: '60rem', align: 'center', gap: tok('space.2xs'), paddingBlock: 'var(--so-space-lg) var(--so-space-md)', paddingInline: tok('space.md'), customCss: 'background-color: var(--so-color-background); color: var(--so-color-text)' } } }, [
        line('guests', 'Usual size', 'field.guests', 'text.h1', 'text.h1'),
        line('service', 'How it is served', 'field.service', 'text.h3', 'text.h3'),
        b.el('notice', 'p', { name: 'Notice', when: { $entry: 'field.notice' }, styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), marginBlockStart: tok('space.xs'), customCss: 'font-style: italic; text-wrap: balance' } } }, [
          b.text('notice-label', 'span', 'Notice we need: ', { name: 'Label' }),
          b.text('notice-value', 'span', { $entry: 'field.notice' }, { name: 'Notice we need' })
        ]),
        b.link('quote', pageLink('quote'), 'Request a quote for this event', 'primary', { name: 'Request a quote', styles: { base: { marginBlockStart: tok('space.sm') }, phone: { width: 'fill' } } })
      ])
    ]);
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: 'var(--so-space-xl) var(--so-space-2xl)', paddingInline: tok('container.gutter') }, phone: { paddingBlock: 'var(--so-space-lg) var(--so-space-xl)' } } }, [
      b.el('column', 'div', { name: 'Description', styles: { base: { layout: 'stack', width: 'fill', maxWidth: '38rem', marginInline: 'auto', gap: tok('space.lg') }, phone: { gap: tok('space.md') } } }, [
        b.text('summary', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' } }),
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' }, styles: { textStyle: tok('text.lead') } }),
        // The same food in use, plainly, where the piece has not already shown it.
        b.el('in-use', 'div', { name: 'In use', when: { $entry: 'featuredImage' } }, [
          b.image('in-use-picture', { $entry: 'featuredImage' } as never, { name: 'Picture', when: { $entry: 'field.shelf' }, styles: { width: 'fill', customCss: 'display: block; height: auto' } } as never)
        ])
      ])
    ]);
    const neighbour = (id: string, field: string, end: boolean) =>
      b.link(id, { $entry: field }, { $entry: `${field}.label` }, 'link', { name: end ? 'Next entry' : 'Previous entry', when: { $entry: field }, styles: { customCss: `${TAP_TARGET}${end ? '; margin-inline-start: auto' : ''}` } });
    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { layout: 'stack', align: 'center', gap: tok('space.sm'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.link('up', collectionLink('event-types'), 'All event types', 'link', { name: 'Back to the index', styles: { textStyle: tok('text.h3'), customCss: TAP_TARGET } }),
      b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', columnGap: tok('space.lg') } } }, [
        neighbour('prev', 'prevEntry', false),
        neighbour('next', 'nextEntry', true)
      ])
    ]);
    return [b.el('article', 'article', { name: 'Event type' }, [opening, content, nav])];
  }
);

/** The collection field for what stands on the index's shelf: a picture taken straight on, on the shelf's own green. */
export const SHELF_FIELD = { type: 'image', label: 'Picture on the shelf', default: { assetId: null, alt: '' }, description: 'What goes out for this kind of event, photographed straight on, cut out and standing at the foot of the picture. Left empty, the shelf has the name alone.' };

export const EVENT_TYPES_LAYOUT = collectionLayout(
  {
    id: 'event-types',
    name: 'Event types index',
    description: 'A dresser ready to go out: every type of event has a shelf of its own, with what is served standing on it beside the name and the usual size.',
    tags: ['event', 'catering', 'index', 'archive'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    // Each entry carries its own shelf, so one entry is a shelf and eleven are a dresser. The picture keeps one scale on
    // every shelf, and the shelf is as tall as what stands on it.
    const board = 'box-shadow: inset 0 -10px 0 color-mix(in srgb, var(--so-color-opening) 66%, black), inset 0 -12px 0 color-mix(in srgb, var(--so-color-on-opening) 30%, var(--so-color-opening))';
    const entry = b.el('entry', 'article', {
      name: 'Event type',
      link: { $item: 'entryLink' },
      ariaLabel: { $item: 'title' },
      interactionGroup: true,
      styles: {
        base: { customCss: `display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 44%); align-items: center; min-height: 9rem; padding-block-end: 12px; padding-inline-start: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2)); ${board}` },
        phone: { customCss: `display: grid; grid-template-columns: minmax(0, 1fr); padding-block: var(--so-space-lg) 12px; padding-inline: 0; min-height: 0; ${board}` }
      }
    }, [
      b.el('words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlock: tok('space.lg') }, phone: { paddingBlock: '0px', paddingInline: tok('container.gutter') } } }, [
        b.text('name', 'h2', { $item: 'title' }, { name: 'Name', styles: { base: { textStyle: tok('text.h1'), customCss: 'text-wrap: balance' }, phone: { textStyle: tok('text.h2') }, 'base:groupHover': { textDecorationLine: 'underline' } } }),
        b.text('size', 'p', { $item: 'field.guests' }, { name: 'Usual size', when: { $item: 'field.guests' }, styles: { base: { textStyle: tok('text.lead'), customCss: 'color: color-mix(in srgb, var(--so-color-on-opening) 84%, var(--so-color-opening))' } } })
      ]),
      b.el('stand', 'div', { name: 'On the shelf', collapseEmpty: true, when: { $item: 'field.shelf' }, styles: {
        base: { customCss: 'align-self: end; margin-block-start: var(--so-space-md)' },
        phone: { customCss: 'justify-self: end; width: 90%; margin-block-start: var(--so-space-xs)' }
      } }, [
        b.image('shelf-picture', { $item: 'field.shelf' } as never, { name: 'Picture', styles: { width: 'fill', customCss: 'display: block; height: auto' } })
      ])
    ]);
    return [
      b.el('section', 'section', { name: 'Event types', styles: { base: { customCss: 'background-color: var(--so-color-opening); color: var(--so-color-on-opening); overflow: hidden; margin-block-start: -1px', paddingBlockEnd: tok('space.2xl') } } }, [
        b.el('entries', 'div', { name: 'Shelves', styles: { base: { width: 'fill' } } }, [archiveLoop(b, 'entries-loop', 'Event types on this page', [entry])])
      ])
    ];
  }
);
