/**
 * Three more ways to index people, all reading the fields `person-archive` reads: a directory read across on one long
 * visit card, round portraits with centred words, and tall portraits with the words on a card over their foot.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, type ContentBuilder } from '@catalogue/content-dsl';
import { archiveLoop, CROSSING, INDEX_SECTION, item, LINKED_TITLE, linkText, WIDTH } from './parts';

const name = (b: ContentBuilder, extra = '') =>
  linkText(b, b.text('name', 'h2', item('title'), { name: 'Name', styles: { base: { textStyle: tok('text.h3'), customCss: LINKED_TITLE + extra } } }), item('entryLink'));
const role = (b: ContentBuilder) => b.text('role', 'p', item('field.role'), { name: 'Role', when: item('field.role'), styles: { base: { textStyle: tok('text.small'), color: tok('color.muted'), fontWeight: '600' } } });
const intro = (b: ContentBuilder) => b.text('intro', 'p', item('excerpt'), { name: 'Introduction', when: item('excerpt'), styles: { base: { color: tok('color.muted') } } });
const fact = (b: ContentBuilder, id: string, label: string, field: string) =>
  b.el(id, 'div', { name: label, when: item(field), styles: { base: { layout: 'stack', gap: '0', minWidth: '0', textStyle: tok('text.small') } } }, [
    b.text(`${id}-label`, 'span', label, { name: `${label} label`, styles: { base: { color: tok('color.muted'), fontWeight: '600' } } }),
    b.text(`${id}-value`, 'span', item(field), { name: label })
  ]);
const facts = (b: ContentBuilder, styles: Record<string, unknown> = {}) =>
  b.el('facts', 'div', { name: 'Focus and days', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.sm') }, ...styles } }, [fact(b, 'focus', 'Areas of focus', 'field.specialisms'), fact(b, 'days', 'Days', 'field.days')]);
const portrait = (b: ContentBuilder, styles: Record<string, Record<string, unknown>>) => b.image('portrait', item('cardImage'), { name: 'Portrait', when: item('cardImage'), styles });

/** A directory read across: portrait, name and words, then what they see people for and when. */
export const PERSON_ROSTER_LAYOUT = collectionLayout(
  {
    id: 'person-roster',
    name: 'People as a directory',
    description: 'The people on one long visit card, a row each: a square portrait, the name, role and introduction, then their areas of focus and days.',
    tags: ['team', 'people', 'practitioners', 'index', 'archive', 'directory', 'clinic'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const words = b.el('words', 'div', { name: 'Name and introduction', styles: { base: { layout: 'stack', gap: tok('space.xs'), flexGrow: 1, flexBasis: '0', minWidth: '0' } } }, [name(b), role(b), intro(b)]);
    const row = b.el('person', 'article', { name: 'Person', styles: {
      base: { layout: 'row', align: 'start', gap: tok('space.xl'), paddingBlock: tok('space.xl'), paddingInline: tok('space.xl'), customCss: 'box-shadow: 0 1px 0 var(--so-color-border)' },
      phone: { layout: 'row', wrap: true, gap: tok('space.md'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') },
      tablet: { gap: tok('space.lg') }
    } }, [
      portrait(b, {
        base: { width: '12rem', flexShrink: 0, aspectRatio: '1/1', objectFit: 'cover', radius: tok('radius.md'), customCss: 'object-position: 50% 22%' },
        phone: { width: '5rem' },
        tablet: { width: '8rem' }
      }),
      words,
      facts(b, { phone: { width: 'fill', flexShrink: 0 }, tablet: { width: '12rem', flexShrink: 0 }, desktop: { width: '17rem', flexShrink: 0 } })
    ]);
    const list = b.el('list', 'div', { name: 'People', styles: { base: { layout: 'stack', gap: '0', ...WIDTH, background: tok('color.surface'), border: tok('border.card'), radius: tok('radius.lg'), shadow: tok('shadow.card'), overflow: 'hidden', customCss: CROSSING } } }, [archiveLoop(b, 'loop', [row], 'People on this page')]);
    return [b.el('section', 'section', { name: 'People', styles: INDEX_SECTION }, [list])];
  }
);

/** The directory under three ordinary things that get harder, drawn: what brings people in, then who to tell. */
export const PERSON_ROSTER_EVERYDAY_LAYOUT = collectionLayout(
  {
    id: 'person-roster-everyday',
    name: 'People, under three everyday things',
    description: 'Three drawings of ordinary things people find harder, then the people a row each on the page itself: a portrait, the name, role and introduction, then their areas of focus and days.',
    tags: ['team', 'people', 'practitioners', 'index', 'archive', 'physiotherapist', 'drawing', 'clinic'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const opening = b.place('hero.harder', { headingLevel: 'h2', lead: 'Tell any of us. Whoever you start with is who you will usually see.' }, { id: 'opening', name: 'What has got harder' });
    const words = b.el('words', 'div', { name: 'Name and introduction', styles: { base: { layout: 'stack', gap: tok('space.xs'), flexGrow: 1, flexBasis: '0', minWidth: '0' } } }, [name(b), role(b), intro(b)]);
    const row = b.el('person', 'article', { name: 'Person', styles: {
      base: { layout: 'row', align: 'start', gap: tok('space.2xl') },
      phone: { layout: 'row', wrap: true, gap: tok('space.md') },
      tablet: { gap: tok('space.lg') }
    } }, [
      portrait(b, {
        base: { width: '12rem', flexShrink: 0, aspectRatio: '1/1', objectFit: 'cover', radius: tok('radius.md'), customCss: 'object-position: 50% 22%' },
        phone: { width: '5rem' },
        tablet: { width: '8rem' }
      }),
      words,
      facts(b, { phone: { width: 'fill', flexShrink: 0 }, tablet: { width: '12rem', flexShrink: 0 }, desktop: { width: '17rem', flexShrink: 0 } })
    ]);
    const list = b.el('list', 'div', { name: 'People', styles: { base: { layout: 'stack', gap: tok('space.2xl'), ...WIDTH } } }, [archiveLoop(b, 'loop', [row], 'People on this page')]);
    // The band behind the collection's name is deep, for a card to cross; the question comes up into it instead.
    const raised = b.el('raised', 'section', { name: 'Opening', styles: { base: { customCss: CROSSING } } }, [opening]);
    return [raised, b.el('section', 'section', { name: 'People', styles: { base: { paddingBlock: tok('space.section'), paddingInline: tok('container.gutter') } } }, [list])];
  }
);

/** Round portraits with everything set down the middle. */
export const PERSON_CENTERED_LAYOUT = collectionLayout(
  {
    id: 'person-centered',
    name: 'People, centred',
    description: 'The people as round portraits with the name, role, introduction, focus and days centred beneath, up to three across.',
    tags: ['team', 'people', 'instructors', 'teachers', 'index', 'archive', 'centred', 'studio'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const row = b.el('person', 'article', { name: 'Person', styles: {
      base: { layout: 'stack', align: 'center', gap: tok('space.sm'), textAlign: 'center', minWidth: '0', customCss: 'flex: 0 1 20rem' },
      phone: { customCss: 'flex: 1 1 100%' }
    } }, [
      portrait(b, { base: { width: '17rem', aspectRatio: '1/1', objectFit: 'cover', radius: tok('radius.pill'), marginBlockEnd: tok('space.sm'), customCss: 'object-position: 50% 18%; max-width: 100%; border-width: 6px; border-style: solid; border-color: var(--so-color-background)' }, phone: { width: '13rem' } }),
      name(b, '; justify-content: center'),
      role(b),
      intro(b),
      facts(b, { base: { layout: 'stack', gap: tok('space.sm'), align: 'center' } })
    ]);
    const list = b.el('list', 'div', { name: 'People', styles: { base: { layout: 'row', wrap: true, justify: 'center', ...WIDTH, customCss: CROSSING + '; gap: var(--so-space-2xl) var(--so-space-xl)' } } }, [archiveLoop(b, 'loop', [row], 'People on this page')]);
    return [b.el('section', 'div', { name: 'People', styles: INDEX_SECTION }, [list])];
  }
);

/** Tall portraits, the words on a card over their foot. */
export const PERSON_PORTRAITS_LAYOUT = collectionLayout(
  {
    id: 'person-portraits',
    name: 'People as tall portraits',
    description: 'The people as tall portraits, up to three across, with the name, role, introduction, focus and days on a visit card over each portrait’s foot.',
    tags: ['team', 'people', 'stylists', 'index', 'archive', 'portraits', 'salon'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const card = b.el('card', 'div', { name: 'Visit card', styles: {
      base: { layout: 'stack', gap: tok('space.sm'), flexGrow: 1, background: tok('color.surface'), border: tok('border.card'), radius: tok('radius.lg'), shadow: tok('shadow.card'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), customCss: 'margin-inline: var(--so-space-md)', position: 'relative' }
    } }, [name(b), role(b), intro(b), facts(b, { base: { layout: 'stack', gap: tok('space.sm'), customCss: 'margin-block-start: auto; padding-block-start: var(--so-space-md); border-block-start: 1px solid var(--so-color-border)' } })]);
    const row = b.el('person', 'article', { name: 'Person', styles: { base: { layout: 'stack', gap: '0', minWidth: '0' } } }, [
      portrait(b, { base: { width: 'fill', aspectRatio: '3/4', objectFit: 'cover', radius: tok('radius.lg'), customCss: 'object-position: 50% 20%; margin-block-end: calc(-1 * var(--so-space-3xl))' }, phone: { aspectRatio: '1/1' } }),
      card
    ]);
    const grid = b.el('grid', 'div', { name: 'People', styles: {
      base: { layout: 'grid', columns: 1, gap: tok('space.xl'), ...WIDTH, customCss: CROSSING },
      tablet: { columns: 2 },
      desktop: { columns: 3, gap: tok('space.lg') }
    } }, [archiveLoop(b, 'loop', [row], 'People on this page')]);
    return [b.el('section', 'section', { name: 'People', styles: INDEX_SECTION }, [grid])];
  }
);
