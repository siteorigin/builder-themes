/**
 * The index of a collection of services: each as a framed card with its picture, title, summary and the three facts
 * a visitor compares (how long, format, fee), in a grid that is three across on desktop, two on a tablet and one on a
 * phone. A card with no picture, or a fact its entry lacks, just has less in it. The collection's own heading is the
 * page's: this layout is the list.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { archiveLoop, item, linkText, TAP_TARGET, WIDTH } from './parts';

export const SERVICE_ARCHIVE_LAYOUT = collectionLayout(
  {
    id: 'service-archive',
    name: 'Services index',
    description: 'The services as framed cards: picture, title, summary and the facts to compare (how long, format, fee), three across on desktop and one on a phone.',
    tags: ['services', 'index', 'archive', 'treatments', 'classes', 'programmes'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const meta = (id: string, field: string, label: string) =>
      b.el(id, 'li', { name: label, when: item(field), styles: { base: { layout: 'row', wrap: true, gap: tok('space.xs'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
        b.text(`${id}-label`, 'span', `${label}:`, { name: `${label} label` }),
        b.text(`${id}-value`, 'span', item(field), { name: label, styles: { base: { color: tok('color.text') } } })
      ]);
    const facts = b.el('card-facts', 'ul', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlockStart: tok('space.sm'), borderBlockStart: tok('border.default'), customCss: 'list-style: none; margin: 0; padding-inline: 0' } } }, [
      meta('m-duration', 'field.duration', 'How long'),
      meta('m-format', 'field.format', 'Format'),
      meta('m-fee', 'field.fee', 'Fee')
    ]);
    const card = b.el('card', 'article', { name: 'Service', styles: { base: { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.lg') } } }, [
      b.image('card-picture', item('cardImage'), { name: 'Picture', when: item('cardImage'), styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } } }),
      linkText(b, b.text('card-title', 'h2', item('title'), { name: 'Title', styles: { base: { textStyle: tok('text.h3') } } }), item('entryLink')),
      b.text('card-summary', 'p', item('excerpt'), { name: 'Summary', when: item('excerpt'), styles: { base: { color: tok('color.muted') } } }),
      facts,
      b.link('card-more', item('entryLink'), 'Find out more', 'text', { name: 'Find out more', styles: { base: { customCss: TAP_TARGET + '; justify-content: flex-start; margin-block-start: auto' } } })
    ]);
    const loop = archiveLoop(b, 'loop', [card], 'Services on this page');
    // The loop renders no element of its own: the grid around it lays the cards out.
    const grid = b.el('grid', 'div', { name: 'Services', styles: { base: { layout: 'grid', columns: 1, gap: tok('space.xl'), ...WIDTH }, tablet: { columns: 2 }, desktop: { columns: 3 } } }, [loop]);
    return [b.el('section', 'section', { name: 'Services list', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [grid])];
  }
);
