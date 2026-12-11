/**
 * The index of a collection of people: a 4:5 portrait in a rounded frame, the name (a link to their page), their role
 * and a short introduction, four across on desktop, two on a tablet and one on a phone. A person without a portrait
 * keeps the same card with the name and role alone, so a team of one or of ten stays balanced.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { archiveLoop, item, TAP_TARGET, WIDTH } from './parts';

export const PERSON_ARCHIVE_LAYOUT = collectionLayout(
  {
    id: 'person-archive',
    name: 'People index',
    description: 'The people as portrait cards: a 4:5 portrait, the name, role and a short introduction, four across on desktop and one on a phone.',
    tags: ['team', 'people', 'practitioners', 'instructors', 'stylists', 'index', 'archive'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const card = b.el('card', 'article', { name: 'Person', styles: { base: { layout: 'stack', gap: tok('space.sm') } } }, [
      b.image('card-portrait', item('cardImage'), { name: 'Portrait', when: item('cardImage'), styles: { base: { width: 'fill', aspectRatio: '4/5', objectFit: 'cover', radius: tok('radius.lg') } } }),
      b.el('card-text', 'div', { name: 'Name and role', styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
        b.el('card-name', 'h2', { name: 'Name', styles: { base: { textStyle: tok('text.h3') } } }, [
          b.link('card-name-link', item('entryLink'), item('title'), 'plain', { name: 'Name link', styles: { base: { color: tok('color.text'), customCss: 'display: inline-flex; align-items: center; min-height: 44px; margin-block: -0.35rem' } } })
        ]),
        b.text('card-role', 'p', item('field.role'), { name: 'Role', when: item('field.role'), styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } } })
      ]),
      b.text('card-intro', 'p', item('excerpt'), { name: 'Introduction', when: item('excerpt'), styles: { base: { color: tok('color.muted') } } }),
      b.link('card-more', item('entryLink'), 'Read their profile', 'text', { name: 'Read their profile', styles: { base: { customCss: TAP_TARGET + '; justify-content: flex-start' } } })
    ]);
    const loop = archiveLoop(b, 'loop', [card], 'People on this page');
    const grid = b.el('grid', 'div', { name: 'People', styles: { base: { layout: 'grid', columns: 1, gap: tok('space.xl'), ...WIDTH }, tablet: { columns: 2 }, desktop: { columns: 4 } } }, [loop]);
    return [b.el('section', 'section', { name: 'People list', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [grid])];
  }
);
