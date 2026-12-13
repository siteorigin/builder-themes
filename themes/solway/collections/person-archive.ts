/**
 * The index of a collection of people, as the theme's team visit cards (team.grid): a white card with a hairline, a
 * 4:5 portrait running to its edges, the name (the card's one link, to their page) and role, a short introduction, then
 * a tinted foot with what they see people for and the days they are in, where the entry has them. Three across on
 * desktop, never more, so three people fill the row rather than leave an empty column; on a tablet each card lies on its
 * side, the portrait beside the words, one under another; on a phone a small square portrait sits beside the name, so
 * three people are not three screens. A person without a portrait starts with the name, with no empty frame.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { archiveLoop, CROSSING, INDEX_SECTION, item, linkText, LINKED_TITLE, WIDTH } from './parts';

/** A small label over its value in the card's foot: what the person sees people for, or their days. */
const LABEL = { textStyle: tok('text.small'), color: tok('color.muted'), fontWeight: '600' };
const VALUE = { textStyle: tok('text.small'), color: tok('color.text') };

export const PERSON_ARCHIVE_LAYOUT = collectionLayout(
  {
    id: 'person-archive',
    name: 'People index',
    description: 'The people as visit cards: a 4:5 portrait, the name and role, a short introduction and a tinted foot with their areas of focus and days, three across on desktop.',
    tags: ['team', 'people', 'practitioners', 'instructors', 'stylists', 'index', 'archive'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    // The card is a grid whose first column is the portrait's own width, so a card without a portrait loses the column
    // and its words take the whole card. Phone: the portrait small and square beside the name, the introduction and
    // foot full width under them. Tablet: the portrait down the card's side, the words beside it. Desktop: the portrait
    // across the top, then the words and the foot, the card taking four rows of the list's grid (a subgrid), so in a row
    // of cards the names, the introductions and the tinted feet each start on one line, as team.grid's do.
    // The portrait's box takes its place in the grid and the photograph fills the box, so a row is as tall as the box in
    // every browser and never as tall as the photograph.
    const portrait = b.el('card-portrait-box', 'div', { name: 'Portrait box', when: item('cardImage'), styles: {
      base: { customCss: 'overflow: hidden' },
      phone: { width: '4.5rem', aspectRatio: '1/1', radius: tok('radius.sm'), customCss: 'overflow: hidden; grid-column: 1; grid-row: 1; align-self: center; margin-inline-start: var(--so-space-lg)' },
      tablet: { width: '13rem', customCss: 'overflow: hidden; grid-column: 1; grid-row: 1 / -1; height: 100%; min-height: 16.25rem' },
      desktop: { width: 'fill', aspectRatio: '4/5', customCss: 'overflow: hidden; grid-column: 1; grid-row: 1' }
    } }, [
      b.image('card-portrait', item('cardImage'), { name: 'Portrait', styles: {
        base: { width: 'fill', objectFit: 'cover', customCss: 'object-position: 50% 30%; height: 100%' }
      } })
    ]);
    // The name and role, then the short introduction. With a portrait they take the card's second and third rows, under
    // it; without one (an owner who has pictures for only some people) they start at the top of the card instead, so a
    // row that mixes the two never leaves a portrait-tall gap above a name: the white card takes the slack above the
    // foot, and the feet still share a line.
    const words = (suffix: string, pictured: boolean) => {
      const head = b.el(`card-head${suffix}`, 'div', { name: 'Name and role', styles: {
        base: { layout: 'stack', gap: '0', minWidth: '0', paddingInline: tok('space.lg'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.sm') },
        phone: { paddingBlockStart: '0', customCss: 'grid-column: 2; grid-row: 1; align-self: center' },
        tablet: { customCss: 'grid-column: 2; grid-row: 1' },
        desktop: { customCss: pictured ? 'grid-column: 1; grid-row: 2' : 'grid-column: auto; grid-row: auto' }
      } }, [
        // The name is the card's one link: it says whose page it opens, and a link reading "Read their profile" under
        // every card would not. Underlined at rest, as team.grid's linked names are, since nothing else on the card says
        // it leads on.
        linkText(b, b.text(`card-name${suffix}`, 'h2', item('title'), { name: 'Name', styles: { base: { textStyle: tok('text.h3'), customCss: LINKED_TITLE } } }), item('entryLink')),
        b.text(`card-role${suffix}`, 'p', item('field.role'), { name: 'Role', when: item('field.role'), styles: { base: { textStyle: tok('text.small'), color: tok('color.muted'), fontWeight: '600' } } })
      ]);
      const intro = b.text(`card-intro${suffix}`, 'p', item('excerpt'), { name: 'Introduction', when: item('excerpt'), styles: {
        base: { color: tok('color.muted'), paddingInline: tok('space.lg'), paddingBlockEnd: tok('space.lg') },
        phone: { paddingBlockStart: tok('space.md'), customCss: 'grid-column: 1 / -1; grid-row: 2' },
        tablet: { customCss: 'grid-column: 2; grid-row: 2' },
        desktop: { customCss: pictured ? 'grid-column: 1; grid-row: 3' : 'grid-column: auto; grid-row: auto' }
      } });
      return [head, intro];
    };
    const pictured = b.el('card-words', 'div', { name: 'Name, role and introduction', when: item('cardImage'), styles: { base: { customCss: 'display: contents' } } }, words('', true));
    // Without a portrait the name and introduction are one block across the card's first three rows on desktop, so the
    // row's shared portrait height becomes space under the introduction, not a gap above or inside the words.
    const unpictured = b.el('card-words-plain', 'div', { name: 'Name, role and introduction (no portrait)', unless: item('cardImage'), styles: {
      base: { customCss: 'display: contents' },
      desktop: { customCss: 'display: flex; flex-direction: column; grid-column: 1; grid-row: 1 / span 3; align-self: start; min-width: 0' }
    } }, words('-plain', false));
    // The foot: the practical half of the visit card on a soft tint under a hairline, each detail a small label over
    // its words. It goes with its details, and the card then ends on the introduction's own padding.
    const fact = (id: string, label: string, field: string) =>
      b.el(id, 'div', { name: label, when: item(field), styles: { base: { layout: 'stack', gap: '0', minWidth: '0' } } }, [
        b.text(`${id}-label`, 'span', label, { name: `${label} label`, styles: { base: LABEL } }),
        b.text(`${id}-value`, 'span', item(field), { name: label, styles: { base: VALUE } })
      ]);
    const foot = b.el('card-foot', 'div', { name: 'Focus and days', collapseEmpty: true, styles: {
      base: {
        layout: 'stack',
        gap: tok('space.sm'),
        paddingBlock: tok('space.md'),
        paddingInline: tok('space.lg'),
        borderBlockStart: tok('border.default'),
        customCss: 'background-color: color-mix(in srgb, var(--so-color-surface-alt) 70%, var(--so-color-surface)); align-self: end'
      },
      phone: { customCss: 'background-color: color-mix(in srgb, var(--so-color-surface-alt) 70%, var(--so-color-surface)); align-self: end; grid-column: 1 / -1; grid-row: 3' },
      tablet: { customCss: 'background-color: color-mix(in srgb, var(--so-color-surface-alt) 70%, var(--so-color-surface)); align-self: end; grid-column: 2; grid-row: 3' },
      desktop: { customCss: 'background-color: color-mix(in srgb, var(--so-color-surface-alt) 70%, var(--so-color-surface)); align-self: stretch; grid-column: 1; grid-row: 4' }
    } }, [
      fact('focus', 'Areas of focus', 'field.specialisms'),
      fact('days', 'Days', 'field.days')
    ]);

    const card = b.el('card', 'article', { name: 'Person', styles: {
      base: {
        background: tok('color.surface'),
        color: tok('color.text'),
        border: tok('border.default'),
        radius: tok('radius.md'),
        minWidth: '0',
        customCss: 'display: grid; overflow: hidden'
      },
      phone: { customCss: 'display: grid; overflow: hidden; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto auto 1fr; padding-block-start: var(--so-space-lg)' },
      tablet: { customCss: 'display: grid; overflow: hidden; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto auto 1fr' },
      desktop: { customCss: 'display: grid; overflow: hidden; grid-template-columns: minmax(0, 1fr); grid-row: span 4; grid-template-rows: subgrid; row-gap: 0; margin-block-end: var(--so-space-lg)' }
    } }, [portrait, pictured, unpictured, foot]);
    const loop = archiveLoop(b, 'loop', [card], 'People on this page');
    // At most three across, each a third of the row: three people fill it, and a fourth starts the next row rather than
    // squeezing four portraits in.
    const grid = b.el('grid', 'div', { name: 'People', styles: {
      base: { layout: 'grid', columns: 1, gap: tok('space.lg'), ...WIDTH, customCss: CROSSING },
      // The cards' own end margin is the space between rows of cards, as their rows are the grid's; the grid gives the
      // last one back.
      desktop: { customCss: CROSSING + '; grid-template-columns: repeat(auto-fill, minmax(max(16rem, calc((100% - 2 * var(--so-space-lg)) / 3)), 1fr)); row-gap: 0; margin-block-end: calc(-1 * var(--so-space-lg))' }
    } }, [loop]);
    return [b.el('section', 'section', { name: 'People list', styles: INDEX_SECTION }, [grid])];
  }
);
