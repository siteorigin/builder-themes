/**
 * The layout for one type of event in a caterer's collection of them: the page's printed title (Page introduction: the
 * trail back through the collection's index, the title over the double rule and what the service is as its
 * standfirst), then in one reading column a short row of its practical facts (usual size, how it is served, notice
 * needed) with the link to ask for a quote right under them, the picture and the description. The facts read the entry's own fields
 * (`field.<name>`), and a row with none collapses.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';

const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

export const EVENT_TYPE_LAYOUT = collectionLayout(
  {
    id: 'event-type',
    name: 'Event type',
    description: 'The printed page title with a breadcrumb back to the index, the event type and a short line on it; then its practical facts, a link to ask for a quote, the picture and the description in one reading column.',
    tags: ['event', 'catering', 'service', 'offer'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });
    const fact = (id: string, label: string, field: string) =>
      b.el(`${id}-fact`, 'div', { name: label, collapseEmpty: true, when: { $entry: field }, styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
        b.text(`${id}-label`, 'span', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
        b.text(`${id}-value`, 'span', { $entry: field }, { name: label, styles: { textStyle: tok('text.body') } })
      ]);
    // The title as every inner page of the theme has it, with the trail back to the collection's index.
    const intro = b.place('intro.page', { eyebrow: 'Event type', heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true });
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.el('facts', 'div', { name: 'Practical facts', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.xl'), rowGap: tok('space.md'), paddingBlockEnd: tok('space.md'), borderBlockEnd: '1px dotted currentColor' } } }, [
          fact('guests', 'Usual size', 'field.guests'),
          fact('service', 'How it is served', 'field.service'),
          fact('notice', 'Notice we need', 'field.notice')
        ]),
        b.link('quote', pageLink('quote'), 'Request a quote for this event', 'primary', { name: 'Request a quote', styles: { alignSelf: 'start' } }),
        b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', radius: tok('radius.sm') } }),
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
      ])
    ]);
    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el(
        'more-row',
        'div',
        { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') }) } },
        [
          b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
          b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
        ]
      )
    ]);
    return [b.el('article', 'article', { name: 'Event type' }, [intro, content, nav])];
  }
);
