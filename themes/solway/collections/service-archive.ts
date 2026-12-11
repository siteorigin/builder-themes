/**
 * The index of a collection of services, as the theme's service guide: one hairline-ruled list, each service a row of
 * a small 3:2 picture, its title and summary, then the facts a visitor compares (how long, format, fee) set as aligned
 * label and value pairs, and its one link. Rows rather than a grid of cards, so four or five services never leave a
 * stranded card, and a row without a picture is simply shorter. On a phone the picture is left out (the entry has it)
 * and the facts follow the summary. The page closes with the one next step, an enquiry. The collection's own heading is the
 * page's: this layout is the list.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import { archiveLoop, item, TAP_TARGET, WIDTH } from './parts';

export const SERVICE_ARCHIVE_LAYOUT = collectionLayout(
  {
    id: 'service-archive',
    name: 'Services index',
    description: 'The services as a hairline-ruled list: a small picture, the title and summary, the facts to compare (how long, format, fee) as aligned pairs, and one link each, then the next step.',
    tags: ['services', 'index', 'archive', 'treatments', 'classes', 'programmes'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    // A fact: its label in a fixed column and its value beside it, so a long value wraps under itself, not the label.
    const meta = (id: string, field: string, label: string) =>
      b.el(id, 'li', { name: label, when: item(field), styles: { base: { layout: 'row', gap: tok('space.sm'), align: 'start' } } }, [
        b.text(`${id}-label`, 'span', label, { name: `${label} label`, styles: { base: { width: '4.75rem', flexShrink: 0, textStyle: tok('text.small'), color: tok('color.muted'), paddingBlockStart: '0.1em' } } }),
        b.text(`${id}-value`, 'span', item(field), { name: label, styles: { base: { minWidth: '0', textStyle: tok('text.small'), color: tok('color.text') } } })
      ]);
    const facts = b.el('row-facts', 'ul', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'list-style-type: none; margin: 0; padding-inline: 0' } } }, [
      meta('m-duration', 'field.duration', 'How long'),
      meta('m-format', 'field.format', 'Format'),
      meta('m-fee', 'field.fee', 'Fee')
    ]);
    const text = b.el('row-text', 'div', { name: 'Title and summary', styles: { base: { layout: 'stack', gap: tok('space.xs'), minWidth: '0' }, desktop: { flexGrow: 1, flexBasis: '0' } } }, [
      // The title is the row's link, plain until a pointer is over it: an underlined serif heading on every row reads as a list of links, not of services.
      // On a phone a small square of the picture sits beside the title alone, so a row of a long list is recognisable
      // at a glance and everything under the title keeps the full width.
      b.el('row-head', 'div', { name: 'Picture and title', styles: { base: { layout: 'row', align: 'center', gap: tok('space.md') } } }, [
        b.image('row-thumb', item('cardImage'), { name: 'Small picture', when: item('cardImage'), styles: {
          base: { width: '3.5rem', flexShrink: 0, aspectRatio: '1/1', objectFit: 'cover', radius: tok('radius.sm') },
          tablet: { hidden: true },
          desktop: { hidden: true }
        } }),
        b.el('row-title', 'h2', { name: 'Title', styles: { base: { textStyle: tok('text.h3'), minWidth: '0' } } }, [
          b.link('row-title-link', item('entryLink'), item('title'), 'plain', { name: 'Title link', styles: { base: { color: tok('color.text'), customCss: 'display: inline-flex; align-items: center; min-height: 44px; margin-block: -0.35rem' } } })
        ])
      ]),
      b.text('row-summary', 'p', item('excerpt'), { name: 'Summary', when: item('excerpt'), styles: { base: { color: tok('color.muted') } } }),
      // Who it suits: the fact that tells one service from the next, so it sits with the words, not in the facts column.
      b.el('row-suits', 'p', { name: 'Who it suits', when: item('field.suits'), styles: { base: { layout: 'stack', gap: '0', marginBlockStart: tok('space.2xs') } } }, [
        b.text('row-suits-label', 'span', 'Who it suits', { name: 'Who it suits label', styles: { base: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: '600' } } }),
        b.text('row-suits-value', 'span', item('field.suits'), { name: 'Who it suits', styles: { base: { color: tok('color.text') } } })
      ])
    ]);
    const side = b.el('row-side', 'div', { name: 'Facts and link', styles: { base: { layout: 'stack', gap: tok('space.sm') }, desktop: { width: '22rem', flexShrink: 0 } } }, [
      facts,
      b.link('row-more', item('entryLink'), 'Find out more', 'text', { name: 'Find out more', styles: { base: { customCss: TAP_TARGET + '; justify-content: flex-start' } } })
    ]);
    const row = b.el('row', 'article', { name: 'Service', styles: {
      base: { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.xl'), borderBlockEnd: tok('border.default') },
      tablet: { layout: 'row', align: 'start', gap: tok('space.xl') },
      desktop: { layout: 'row', align: 'start', gap: tok('space.xl') }
    } }, [
      b.image('row-picture', item('cardImage'), { name: 'Picture', when: item('cardImage'), styles: {
        base: { width: '12rem', flexShrink: 0, aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') },
        phone: { hidden: true },
        desktop: { width: '14rem' }
      } }),
      b.el('row-body', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0' }, desktop: { layout: 'row', align: 'start', gap: tok('space.2xl') } } }, [text, side])
    ]);
    const loop = archiveLoop(b, 'loop', [row], 'Services on this page');
    // The loop renders no element of its own: the list around it rules the rows off.
    const list = b.el('list', 'div', { name: 'Services', styles: { base: { layout: 'stack', gap: '0', borderBlockStart: tok('border.default'), ...WIDTH } } }, [loop]);
    // The next step, worded for someone still choosing, to the page where the site takes enquiries: Contact, Book or
    // Location and booking, whichever it has (a link to a page the site lacks is left out, and so is the band when none is there).
    const next = b.el('next', 'div', { name: 'Next step', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, gap: tok('space.sm'), align: 'center', paddingBlockStart: tok('space.2xl'), ...WIDTH } } }, [
      b.link('next-contact', pageLink('contact'), 'Ask which is right for you', 'primary', { name: 'Next step: Contact' }),
      b.link('next-book', pageLink('book'), 'Ask which is right for you', 'primary', { name: 'Next step: Book' }),
      b.link('next-location', pageLink('location'), 'Ask which is right for you', 'primary', { name: 'Next step: Location and booking' })
    ]);
    return [b.el('section', 'section', { name: 'Services list', styles: { base: { paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.section'), paddingInline: tok('container.gutter') } } }, [list, next])];
  }
);
