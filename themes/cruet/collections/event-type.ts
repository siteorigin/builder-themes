/**
 * The layout for one type of event in a caterer's collection of them: the page's opening (Page introduction: the
 * trail back through the collection's index, the title and what the service is, beside its picture to the window's
 * edge), then its practical facts (usual size, how it is served, notice needed) as a ruled list beside the
 * description, with the link to ask for a quote under it. The facts read the entry's own fields
 * (`field.<name>`), and a row with none collapses.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';

const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

export const EVENT_TYPE_LAYOUT = collectionLayout(
  {
    id: 'event-type',
    name: 'Event type',
    description: 'The title with a breadcrumb back to the index and a short line on the event type, beside its picture; then its practical facts beside the description, with a link to ask for a quote.',
    tags: ['event', 'catering', 'service', 'offer'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', ...extra });
    const fact = (id: string, label: string, field: string) =>
      b.el(`${id}-fact`, 'div', { name: label, collapseEmpty: true, when: { $entry: field }, styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
        b.text(`${id}-label`, 'span', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
        b.text(`${id}-value`, 'span', { $entry: field }, { name: label, styles: { textStyle: tok('text.h3') } })
      ]);
    // The title as every inner page of the theme has it, with the trail back to the collection's index.
    const intro = b.place('intro.page', { eyebrow: 'Event type', heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true, image: { $entry: 'featuredImage' } }, { variant: { tone: 'default', layout: 'split' } });
    // The facts as a ruled list at the start, the description at the size of an introduction beside them and the way to
    // ask under it: the row wraps to one column when there is no room for two.
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.section'), paddingInline: tok('container.gutter') } } }, [
      b.el('row', 'div', { name: 'Facts and description', styles: { base: { layout: 'row', wrap: true, width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', columnGap: tok('space.3xl'), rowGap: tok('space.2xl') } } }, [
        b.el('facts', 'div', { name: 'Practical facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), paddingBlockStart: tok('space.md'), borderBlockStart: '2px solid currentColor', customCss: 'flex: 1 1 16rem' } } }, [
          fact('guests', 'Usual size', 'field.guests'),
          fact('service', 'How it is served', 'field.service'),
          fact('notice', 'Notice we need', 'field.notice')
        ]),
        b.el('column', 'div', { name: 'Description', styles: { base: { layout: 'stack', gap: tok('space.xl'), customCss: 'flex: 2 1 22rem' } } }, [
          b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' }, styles: { textStyle: tok('text.lead') } }),
          b.link('quote', pageLink('quote'), 'Request a quote for this event', 'primary', { name: 'Request a quote', styles: { alignSelf: 'start' } })
        ])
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
