/**
 * The index of a collection of services, as the theme's service guide: one long visit card that crosses the opening ground, each service a row of
 * a small 3:2 picture, its title (the row's one link) and summary, then the facts a visitor compares (how long, format,
 * fee) set as aligned label and value pairs. Rows rather than a grid of cards, so four or five services never leave a
 * stranded card, and a row without a picture is simply shorter. On a phone the picture is left out (the entry has it)
 * and the facts follow the summary. The page closes with the one next step, an enquiry. The collection's own heading is the
 * page's: this layout is the list.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { archiveLoop, chooseNext, CROSSING, INDEX_SECTION, item, LINKED_TITLE, linkText, WIDTH } from './parts';

const serviceArchive = (look: { id: string; name: string; description: string; compare: boolean; next: Parameters<typeof chooseNext>[1] }) => collectionLayout(
  {
    id: look.id,
    name: look.name,
    description: look.description,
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
    const compared = () => b.el('row-facts', 'ul', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'list-style-type: none; margin: 0; padding-inline: 0' } } }, [
      meta('m-duration', 'field.duration', 'How long'),
      meta('m-format', 'field.format', 'Format'),
      meta('m-fee', 'field.fee', 'Fee')
    ]);
    // Who it suits: the fact that tells one service from the next. It sits with the words, or beside them where there is
    // nothing to compare.
    const suits = () => b.el('row-suits', 'p', { name: 'Who it suits', when: item('field.suits'), styles: { base: { layout: 'stack', gap: '0', marginBlockStart: tok('space.2xs') }, ...(look.compare ? {} : { desktop: { width: '20rem', flexShrink: 0, marginBlockStart: '0' } }) } }, [
      b.text('row-suits-label', 'span', 'Who it suits', { name: 'Who it suits label', styles: { base: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: '600' } } }),
      b.text('row-suits-value', 'span', item('field.suits'), { name: 'Who it suits', styles: { base: { color: tok('color.text') } } })
    ]);
    const text = b.el('row-text', 'div', { name: 'Title and summary', styles: { base: { layout: 'stack', gap: tok('space.xs'), minWidth: '0' }, desktop: { flexGrow: 1, flexBasis: '0' } } }, [
      // The title is the row's one link, so a list of six services is six links named by what they lead to, not six
      // "Find out more"s, and one tab stop a row (LINKED_TITLE: a 44px target and a soft underline that says it leads on).
      // On a phone a small square of the picture sits beside the title alone, so a row of a long list is recognisable
      // at a glance and everything under the title keeps the full width.
      b.el('row-head', 'div', { name: 'Picture and title', styles: { base: { layout: 'row', align: 'center', gap: tok('space.md') } } }, [
        b.image('row-thumb', item('cardImage'), { name: 'Small picture', when: item('cardImage'), styles: {
          base: { width: '3.5rem', flexShrink: 0, aspectRatio: '1/1', objectFit: 'cover', objectPosition: '50% 15%', radius: tok('radius.sm') },
          tablet: { hidden: true },
          desktop: { hidden: true }
        } }),
        linkText(b, b.text('row-title', 'h2', item('title'), { name: 'Title', styles: { base: { textStyle: tok(look.compare ? 'text.h3' : 'text.h2'), minWidth: '0', customCss: LINKED_TITLE } } }), item('entryLink'))
      ]),
      b.text('row-summary', 'p', item('excerpt'), { name: 'Summary', when: item('excerpt'), styles: { base: { color: tok('color.muted') } } }),
      ...(look.compare ? [suits()] : [])
    ]);
    const side = look.compare
      ? b.el('row-side', 'div', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.sm') }, desktop: { width: '22rem', flexShrink: 0 } } }, [compared()])
      : suits();
    const row = b.el('row', 'article', { name: 'Service', styles: {
      base: { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.xl'), paddingInline: tok('space.xl'), customCss: 'box-shadow: 0 1px 0 var(--so-color-border)' },
      phone: { paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') },
      tablet: { layout: 'row', align: 'start', gap: tok('space.xl') },
      desktop: { layout: 'row', align: 'start', gap: tok('space.xl') }
    } }, [
      b.image('row-picture', item('cardImage'), { name: 'Picture', when: item('cardImage'), styles: {
        base: { width: '12rem', flexShrink: 0, aspectRatio: '3/2', objectFit: 'cover', objectPosition: '50% 15%', radius: tok('radius.md') },
        phone: { hidden: true },
        desktop: { width: '14rem' }
      } }),
      b.el('row-body', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0' }, desktop: { layout: 'row', align: 'start', gap: tok('space.2xl') } } }, [text, side])
    ]);
    const loop = archiveLoop(b, 'loop', [row], 'Services on this page');
    // The loop renders no element of its own: the list around it rules the rows off.
    const list = b.el('list', 'div', { name: 'Services', styles: { base: { layout: 'stack', gap: '0', ...WIDTH, background: tok('color.surface'), border: tok('border.card'), radius: tok('radius.lg'), shadow: tok('shadow.card'), overflow: 'hidden', customCss: CROSSING } } }, [loop]);
    return [b.el('section', 'section', { name: 'Services list', styles: INDEX_SECTION }, [list]), chooseNext(b, look.next)];
  }
);

/** Services to compare: how long, the format and the fee stand in a column of their own. */
export const SERVICE_ARCHIVE_LAYOUT = serviceArchive({
  id: 'service-archive',
  name: 'Services index',
  description: 'The services on one long visit card, hairlines between: a small picture, the linked title and summary and the facts to compare (how long, format, fee) as aligned pairs, then the next step.',
  compare: true,
  next: { heading: 'Not sure which you need?', text: 'Tell us who the appointment is for and what kind of visit you have in mind. We will say which appointment to ask for.', label: 'Ask the practice', page: 'location' }
});
/** Services that share their arrangements (a counsellor's areas of support): larger titles, and who each one suits beside them. */
export const SERVICE_LIST_LAYOUT = serviceArchive({
  id: 'service-list',
  name: 'Services index, words first',
  description: 'The services on one long visit card with large titles: a small picture, the title and summary, and who each one suits beside them. For services that share one length, format and fee.',
  compare: false,
  next: { heading: 'None of these quite fits?', text: 'You do not need a name for it. Say a little about what is going on and we can work out the rest together.', label: 'Get in touch' }
});
