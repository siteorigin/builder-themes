/**
 * The layouts for a caterer's types of event.
 *
 * One type: the title across the page, then its picture in the shape of what comes to the guest's hands
 * (`servingPiece`), with how many it feeds at one side and how it is served at the other; the line that sums it up;
 * the description in one column with the notice it needs and the way to ask for a quote; and the neighbouring types.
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
    description: 'The title over its picture, set in the shape of what is served (a platter, a lunch box, a tray or a plate), with the usual size and the service at its sides; then the description, the notice needed and a link to ask for a quote.',
    tags: ['event', 'catering', 'service', 'offer'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const centred = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', marginInline: 'auto', textAlign: 'center', ...extra });
    const side = (id: string, name: string, field: string, end: boolean) =>
      b.text(id, 'p', { $entry: field }, {
        name,
        when: { $entry: field },
        styles: {
          base: { textStyle: tok('text.h3'), customCss: `flex: 1 1 0; min-width: 0; text-wrap: balance; text-align: ${end ? 'start' : 'end'}` },
          phone: { customCss: `order: ${end ? 3 : 2}; flex: 0 0 100%; text-wrap: balance; text-align: center` }
        }
      });
    const opening = b.el('opening', 'header', { name: 'Opening', styles: { base: { paddingBlockStart: tok('space.md'), paddingInline: tok('container.gutter') } } }, [
      b.el('opening-width', 'div', { name: 'Width', styles: { base: centred({ align: 'center', maxWidth: tok('container.content') }) } }, [
        b.link('up', collectionLink('event-types'), 'All event types', 'link', { name: 'Back to the index', styles: { textStyle: tok('text.small'), customCss: TAP_TARGET } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' } }),
        b.el('served', 'div', { name: 'Picture, size and service', collapseEmpty: true, styles: {
          base: { layout: 'row', width: 'fill', align: 'center', justify: 'center', columnGap: tok('space.xl'), marginBlockStart: tok('space.xl') },
          phone: { wrap: true, rowGap: '0px', marginBlockStart: tok('space.lg') }
        } }, [
          side('guests', 'Usual size', 'field.guests', false),
          b.el('stand', 'div', { name: 'Piece', when: { $entry: 'featuredImage' }, styles: { base: { customCss: 'flex: 0 1 37rem; min-width: 0' }, tablet: { customCss: 'flex: 0 0 24rem; min-width: 0' }, phone: { customCss: 'order: 1; flex: 0 0 100%; margin-block-end: var(--so-space-lg)' } } }, [servingPiece(b, '$entry')]),
          side('service', 'How it is served', 'field.service', true)
        ])
      ])
    ]);
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: 'var(--so-space-2xl) var(--so-space-section)', paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Description', styles: { base: { layout: 'stack', width: 'fill', maxWidth: '38rem', marginInline: 'auto', gap: tok('space.lg') } } }, [
        b.text('summary', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' } }),
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' }, styles: { textStyle: tok('text.lead') } }),
        b.el('notice', 'p', { name: 'Notice', when: { $entry: 'field.notice' }, styles: { base: { textStyle: tok('text.h3'), customCss: 'font-style: italic; text-wrap: balance' } } }, [
          b.text('notice-label', 'span', 'Notice we need: ', { name: 'Label', styles: { color: tok('color.brand') } }),
          b.text('notice-value', 'span', { $entry: 'field.notice' }, { name: 'Notice we need' })
        ]),
        b.link('quote', pageLink('quote'), 'Request a quote for this event', 'primary', { name: 'Request a quote', styles: { alignSelf: 'start' } })
      ])
    ]);
    const neighbour = (id: string, field: string, end: boolean) =>
      b.link(id, { $entry: field }, { $entry: `${field}.label` }, 'link', { name: end ? 'Next entry' : 'Previous entry', when: { $entry: field }, styles: { customCss: `${TAP_TARGET}${end ? '; margin-inline-start: auto' : ''}` } });
    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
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
