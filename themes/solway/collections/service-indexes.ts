/**
 * Three more ways to index services, each for another kind of business, all reading the fields `service-archive` reads:
 * cards two across with the facts on a visit card over the picture, centred cards three across, and one wide row per
 * service with its picture cut on a slant. Each has its own cards cross the opening ground.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, type ContentBuilder } from '@catalogue/content-dsl';
import { archiveLoop, chooseNext, CROSSING, INDEX_SECTION, item, LINKED_TITLE, linkText, WIDTH } from './parts';

const title = (b: ContentBuilder, extra = '') =>
  linkText(b, b.text('title', 'h2', item('title'), { name: 'Title', styles: { base: { textStyle: tok('text.h3'), customCss: LINKED_TITLE + extra } } }), item('entryLink'));
const summary = (b: ContentBuilder) => b.text('summary', 'p', item('excerpt'), { name: 'Summary', when: item('excerpt'), styles: { base: { color: tok('color.muted') } } });
const suits = (b: ContentBuilder) =>
  b.el('suits', 'p', { name: 'Who it suits', when: item('field.suits'), styles: { base: { layout: 'stack', gap: '0' } } }, [
    b.text('suits-label', 'span', 'Who it suits', { name: 'Who it suits label', styles: { base: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: '600' } } }),
    b.text('suits-value', 'span', item('field.suits'), { name: 'Who it suits' })
  ]);
/** One fact as an icon and its words: the visit card's own line. */
const fact = (b: ContentBuilder, id: string, field: string, label: string, icon: string) =>
  b.el(id, 'li', { name: label, when: item(field), styles: { base: { layout: 'row', align: 'start', gap: tok('space.xs'), textStyle: tok('text.small'), fontWeight: '600' } } }, [
    b.icon(`${id}-icon`, icon, { name: `${label} icon`, styles: { base: { color: tok('color.brand'), flexShrink: 0, customCss: 'width: 1.25em; height: 1.25em; margin-block-start: 0.125em' } } }),
    b.el(`${id}-words`, 'span', { name: label }, [
      b.text(`${id}-label`, 'span', `${label}: `, { name: `${label} label`, styles: { base: { color: tok('color.muted'), fontWeight: '400' } } }),
      b.text(`${id}-value`, 'span', item(field), { name: label })
    ])
  ]);
const facts = (b: ContentBuilder, css = '') =>
  b.el('facts', 'ul', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'list-style-type: none; margin: 0; padding-inline: 0' + css } } }, [
    fact(b, 'duration', 'field.duration', 'How long', 'clock'),
    fact(b, 'format', 'field.format', 'Format', 'layers'),
    fact(b, 'fee', 'field.fee', 'Fee', 'tag')
  ]);

/** Cards two across: the picture, then the words on a visit card that crosses its foot. An odd last one lies across the row, its card beside its picture. */
export const SERVICE_CARDS_LAYOUT = collectionLayout(
  {
    id: 'service-cards',
    name: 'Services as cards',
    description: 'The services two across: a wide picture with the title, summary and facts on a visit card that crosses its foot.',
    tags: ['services', 'index', 'archive', 'cards', 'clinic', 'physiotherapy'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const picture = b.image('picture', item('cardImage'), { name: 'Picture', when: item('cardImage'), styles: { base: { width: 'fill', aspectRatio: '16/9', objectFit: 'cover', objectPosition: '50% 15%', radius: tok('radius.lg') } } });
    const card = b.el('card', 'div', { name: 'Visit card', styles: {
      base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, background: tok('color.surface'), border: tok('border.card'), radius: tok('radius.lg'), shadow: tok('shadow.card'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), customCss: 'margin-inline: var(--so-space-lg)', position: 'relative' },
      phone: { customCss: 'margin-inline: var(--so-space-sm)' }
    } }, [title(b), summary(b), suits(b), facts(b, '; margin-block-start: auto; padding-block-start: var(--so-space-md); border-block-start: 1px solid var(--so-color-border)')]);
    // The card is pulled up over the picture by the picture's own negative end margin, so a service without one starts with its card.
    (b.nodes[picture] as unknown as { styles: { base: Record<string, unknown> } }).styles.base.customCss = 'max-height: 20rem; margin-block-end: calc(-1 * var(--so-space-3xl))';
    const row = b.el('service', 'article', { name: 'Service', styles: { base: { minWidth: '0', customCss: 'flex: 1 1 min(100%, 24rem); display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr)); grid-template-rows: auto 1fr' } } }, [picture, card]);
    const grid = b.el('grid', 'div', { name: 'Services', styles: {
      base: { layout: 'row', wrap: true, gap: tok('space.xl'), ...WIDTH, customCss: CROSSING }
    } }, [archiveLoop(b, 'loop', [row], 'Services on this page')]);
    return [b.el('section', 'section', { name: 'Services', styles: INDEX_SECTION }, [grid]), chooseNext(b, { heading: 'Not sure where to start?', text: 'Ask us to call you back. We can talk through the choices and suggest a first appointment.', label: 'Ask us', page: 'location' })];
  }
);

/** Centred cards, as many across as fit: for classes and quiet studios. */
export const SERVICE_CENTERED_LAYOUT = collectionLayout(
  {
    id: 'service-centered',
    name: 'Services, centred',
    description: 'The services as centred cards, up to three across: a tall picture with a round top, the title, a summary and the facts set down the middle.',
    tags: ['classes', 'index', 'archive', 'yoga', 'pilates', 'studio', 'centred'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const picture = b.image('picture', item('cardImage'), { name: 'Picture', when: item('cardImage'), styles: {
      base: { width: 'fill', aspectRatio: '1/1', objectFit: 'cover', customCss: 'border-radius: 999px 999px var(--so-radius-lg) var(--so-radius-lg)' }
    } });
    const row = b.el('service', 'article', { name: 'Class', styles: {
      base: { layout: 'stack', align: 'center', gap: tok('space.md'), minWidth: '0', textAlign: 'center', flexGrow: 0, customCss: 'flex: 0 1 20.5rem' },
      phone: { customCss: 'flex: 1 1 100%' }
    } }, [picture, title(b, '; justify-content: center'), summary(b), facts(b, '; align-items: center')]);
    // A wrapping row rather than a grid, so five classes leave the last two in the middle.
    const list = b.el('list', 'div', { name: 'Classes', styles: { base: { layout: 'row', wrap: true, justify: 'center', customCss: CROSSING + '; gap: var(--so-space-2xl) var(--so-space-xl)', ...WIDTH } } }, [archiveLoop(b, 'loop', [row], 'Classes on this page')]);
    return [b.el('section', 'div', { name: 'Classes', styles: INDEX_SECTION }, [list]), chooseNext(b, { heading: 'Which class first?', text: 'Tell us what you have done before and which days suit you. We will suggest one to begin with.', label: 'Ask the studio', page: 'book' }, true)];
  }
);

/** One wide row per service: the picture, cut on a slant, then large words and facts. */
export const SERVICE_ROWS_LAYOUT = collectionLayout(
  {
    id: 'service-rows',
    name: 'Services as wide rows',
    description: 'Each service a wide row: a large picture cut on a slant beside a large title, the summary, who it suits and the facts.',
    tags: ['programmes', 'index', 'archive', 'training', 'coaching', 'courses'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const picture = b.image('picture', item('cardImage'), { name: 'Picture', when: item('cardImage'), styles: {
      base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover' },
      tablet: { width: '46%', flexShrink: 0 },
      desktop: { width: '54%', flexShrink: 0, customCss: 'clip-path: polygon(0 0, 100% 0, 86% 100%, 0 100%)' }
    } });
    const words = b.el('words', 'div', { name: 'Words', styles: {
      base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0', paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') },
      tablet: { paddingInline: tok('space.xl'), paddingBlock: tok('space.lg') },
      desktop: { paddingInline: tok('space.xl'), paddingBlock: tok('space.xl') }
    } }, [linkText(b, b.text('title', 'h2', item('title'), { name: 'Title', styles: { base: { textStyle: tok('text.h2'), customCss: LINKED_TITLE } } }), item('entryLink')), summary(b), suits(b), facts(b)]);
    const row = b.el('service', 'article', { name: 'Programme', styles: {
      base: { layout: 'stack', gap: '0', background: tok('color.surface'), border: tok('border.card'), radius: tok('radius.lg'), shadow: tok('shadow.card'), overflow: 'hidden' },
      tablet: { layout: 'row', align: 'center', gap: '0' },
      desktop: { layout: 'row', align: 'center', gap: '0' }
    } }, [picture, words]);
    const list = b.el('list', 'div', { name: 'Programmes', styles: { base: { layout: 'stack', gap: tok('space.xl'), ...WIDTH, customCss: CROSSING } } }, [archiveLoop(b, 'loop', [row], 'Programmes on this page')]);
    return [b.el('section', 'section', { name: 'Programmes', styles: INDEX_SECTION }, [list]), chooseNext(b, { heading: 'Two look right?', text: 'Most people are between two of these. Tell me your goal and your week, and I will say which I would pick.', label: 'Ask me' })];
  }
);
