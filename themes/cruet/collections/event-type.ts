/**
 * The layout for one type of event in a caterer's collection of them: a header band with the title and what the
 * service is, a short row of its practical facts (usual size, how it is served, notice needed) and the link to ask
 * for a quote right under them, then the picture and the description in one reading column. The facts read the entry's own fields
 * (`field.<name>`), and a row with none collapses.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';

const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

export const EVENT_TYPE_LAYOUT = collectionLayout(
  {
    id: 'event-type',
    name: 'Event type',
    description: 'A header band with the event type, a short line on it, its practical facts and a link to ask for a quote; then the picture and the description in one reading column.',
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
    const band = b.el(
      'header',
      'header',
      {
        name: 'Header band',
        styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text'), borderBlockStart: '2px solid currentColor' } }
      },
      [
        b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
          b.text('kicker', 'p', 'Event type', { name: 'Kicker', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Summary', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
          b.el('facts', 'div', { name: 'Practical facts', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.xl'), rowGap: tok('space.md'), paddingBlockStart: tok('space.md'), borderBlockStart: '1px dotted currentColor' } } }, [
            fact('guests', 'Usual size', 'field.guests'),
            fact('service', 'How it is served', 'field.service'),
            fact('notice', 'Notice we need', 'field.notice')
          ]),
          b.link('quote', pageLink('quote'), 'Request a quote for this event', 'primary', { name: 'Request a quote' })
        ])
      ]
    );
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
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
    return [b.el('article', 'article', { name: 'Event type' }, [band, content, nav])];
  }
);
