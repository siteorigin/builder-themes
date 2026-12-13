/**
 * A bakery's notes, painted on the board it stands out on the pavement. The wall behind is the theme's opening ground,
 * which the header and the index's own title stand on; the board is the dark ground, with a keyline inside its edge, a
 * slot to carry it by and two feet, standing on a strip of the page's paper.
 *
 * The index puts every note on one board, each with its news written out, so nothing has to be opened to be read. A
 * note's own page is the same board with the rest of what it says and its picture. Everything reads the entry, and a
 * part it leaves empty closes up.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, collectionLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { TAP_TARGET, archiveLoop } from './parts';

const QUIET = 'color-mix(in srgb, currentColor 84%, var(--so-color-inverse))';

/** The wall, the board on it and the pavement it stands on. `after` goes on the pavement. */
function board(b: ContentBuilder, tag: 'div' | 'section', name: string, painted: string[], after: string[] = []): string[] {
  const foot = (id: string) => b.el(id, 'span', { name: 'Foot', styles: { base: { customCss: 'width: clamp(0.9rem, 2vw, 1.25rem); height: clamp(1.75rem, 4vw, 2.75rem); background-color: var(--so-color-inverse)' } } }, []);
  return [
    b.el('wall', tag, { name, styles: { base: { paddingInline: tok('container.gutter'), customCss: 'margin-block-start: -1px; padding-block: var(--so-space-lg) clamp(1.5rem, 4vw, 3rem); color: var(--so-color-on-inverse); background-image: linear-gradient(to top, var(--so-color-background) clamp(2.5rem, 6vw, 4.6rem), var(--so-color-opening) 0)' } } }, [
      b.el('stand', 'div', { name: 'Board', styles: { base: { width: 'fill', maxWidth: '41rem', marginInline: 'auto' } } }, [
        b.el('face', 'div', { name: 'Painted face', styles: { base: { layout: 'stack', align: 'center', textAlign: 'center', paddingBlock: 'var(--so-space-lg) clamp(2rem, 6vw, 3.5rem)', paddingInline: 'clamp(1.5rem, 7vw, 4rem)', customCss: 'border-radius: 6px 6px 0 0; background-color: var(--so-color-inverse); outline: 2px solid var(--so-color-accent); outline-offset: -12px' } } }, [
          b.el('slot', 'span', { name: 'Handle', styles: { base: { customCss: 'width: 5.5rem; height: 0.75rem; margin-block: var(--so-space-sm) var(--so-space-lg); border-radius: 99px; background-color: var(--so-color-accent)' } } }, []),
          ...painted
        ]),
        b.el('feet', 'div', { name: 'Feet', styles: { base: { layout: 'row', justify: 'space-between', customCss: 'padding-inline: clamp(1.5rem, 8vw, 4rem)' } } }, [foot('foot-start'), foot('foot-end')])
      ])
    ]),
    ...after
  ];
}

export const NOTICE_LAYOUT = collectionLayout(
  {
    id: 'notice',
    name: 'Notice on a board',
    description: 'A short note painted on a pavement board: the title, the news, the rest of the text, its picture and its date, with links to the other notes under it.',
    tags: ['notes', 'news', 'notice', 'bakery', 'cafe'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const painted = [
      b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), color: tok('color.accent'), customCss: 'text-wrap: balance' } }),
      b.text('news', 'p', { $entry: 'excerpt' }, { name: 'The news', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.h3'), marginBlockStart: tok('space.md'), customCss: 'text-wrap: balance' } }),
      b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' }, styles: { textStyle: tok('text.body'), marginBlockStart: tok('space.md'), maxWidth: '32rem', customCss: 'text-wrap: pretty' } }),
      b.image('picture', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '16/9', objectFit: 'cover', marginBlockStart: tok('space.lg') } }),
      b.el('meta', 'div', { name: 'Date and category', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, justify: 'center', columnGap: tok('space.md'), marginBlockStart: tok('space.md'), textStyle: tok('text.small'), customCss: `color: ${QUIET}` } } }, [
        b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } }),
        b.rich('category', { $entry: 'categories.links' }, { name: 'Categories', when: { $entry: 'categories.links' } })
      ])
    ];
    const link = (id: string, field: string, name: string) => b.link(id, { $entry: field }, { $entry: `${field}.label` }, 'link', { name, when: { $entry: field }, styles: { textAlign: 'center', customCss: TAP_TARGET } });
    const more = b.el('more', 'nav', { name: 'Other notes', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, justify: 'center', columnGap: tok('space.xl'), paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      link('prev', 'prevEntry', 'Previous entry'),
      b.link('all', collectionLink('notes'), 'All notes', 'link', { name: 'All notes', styles: { customCss: TAP_TARGET } }),
      link('next', 'nextEntry', 'Next entry')
    ]);
    return [b.el('article', 'article', { name: 'Note' }, board(b, 'div', 'Wall and board', painted, [more]))];
  }
);

export const NOTICES_LAYOUT = collectionLayout(
  {
    id: 'notices',
    name: 'Notices on one board',
    description: 'Every note on one pavement board: its title, its news written out in full and its date, so the index can be read without opening anything.',
    tags: ['notes', 'news', 'notice', 'index', 'archive', 'bakery', 'cafe'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const entry = b.el('entry', 'article', { name: 'Note', link: { $item: 'entryLink' }, ariaLabel: { $item: 'title' }, interactionGroup: true, styles: { base: { layout: 'stack', align: 'center', width: 'fill', borderBlockStart: '2px solid var(--so-color-accent)', paddingBlock: tok('space.lg') } } }, [
      b.text('title', 'h2', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h2'), color: tok('color.accent'), customCss: 'text-wrap: balance' }, 'base:groupHover': { textDecorationLine: 'underline' } } }),
      b.text('news', 'p', { $item: 'excerpt' }, { name: 'The news', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.lead'), marginBlockStart: tok('space.sm'), maxWidth: '30rem', customCss: 'text-wrap: balance' } }),
      b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: { textStyle: tok('text.small'), marginBlockStart: tok('space.sm'), customCss: `color: ${QUIET}` } })
    ]);
    const list = b.el('entries', 'div', { name: 'Notes', styles: { base: { layout: 'stack', width: 'fill' } } }, [archiveLoop(b, 'entries-loop', 'Notes on this page', [entry])]);
    return board(b, 'section', 'Wall and board', [list]);
  }
);
