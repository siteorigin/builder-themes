/**
 * The Journal kit's two layouts, which keep its collection as the notebook its Home opens on.
 *
 * A note is one sheet from its title to its last line, with a margin that is used as one: the date and the writer stand
 * in it, then a drawing made while deciding, the first thought struck out and what was done instead, in the brand's ink. The index is the notebook
 * lying open, two notes to a spread on either side of the fold, each known by its drawing. Both read three fields the
 * kit's collection declares (`drawing`, `crossedOut` and `changed`); what a note leaves empty is not there.
 */
import type { GraphNode, StyleProps } from '@shared/types';
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';

/** The margin's line: the look's own ink, thinned, so there is one on every ground. */
const RULE = '2px solid color-mix(in srgb, var(--so-color-brand) 38%, transparent)';
/** The narrow margin left on a phone and a tablet, where the notes in it move into the text. */
export const SLIM = { paddingInlineStart: tok('space.md'), borderInlineStart: RULE };
const FINGERTIP = 'display: inline-flex; align-items: center; min-height: 44px; min-width: 44px';

/** One row of the sheet: what stands in the margin, and what is written beside it, parted by the line. On a narrow sheet
 * the margin's words come first, or `after` the text when they answer it. */
export function row(b: ContentBuilder, id: string, name: string, margin: string[], page: string[], pad: { start: string; end: string }, after = false): string {
  const y: StyleProps = { paddingBlockStart: pad.start === '0' ? '0px' : tok(pad.start), paddingBlockEnd: pad.end === '0' ? '0px' : tok(pad.end) };
  const below: StyleProps = after ? { customCss: 'order: 1', paddingBlockStart: '0px' } : {};
  return b.el(id, 'div', {
    name,
    styles: {
      base: { layout: 'grid', gridTemplate: 'minmax(0, 3fr) minmax(0, 9fr)', gap: '0px' },
      tablet: { layout: 'stack', gap: '0px', marginInlineStart: tok('space.md') },
      phone: { layout: 'stack', gap: '0px', marginInlineStart: tok('space.sm') }
    }
  }, [
    b.el(`${id}-margin`, 'div', {
      name: 'Margin',
      styles: { base: { layout: 'stack', gap: tok('space.md'), minWidth: '0px', paddingInline: tok('space.lg'), ...y }, tablet: { ...SLIM, ...below, paddingInlineEnd: tok('space.md'), paddingBlockEnd: tok('space.md') }, phone: { ...SLIM, ...below, paddingInlineEnd: tok('space.sm'), paddingBlockEnd: tok('space.md') } }
    }, margin),
    b.el(`${id}-page`, 'div', {
      name: 'Page',
      styles: { base: { layout: 'stack', gap: tok('space.lg'), minWidth: '0px', borderInlineStart: RULE, paddingInlineStart: tok('space.xl'), paddingInlineEnd: tok('space.2xl'), ...y }, tablet: { ...SLIM, paddingInlineEnd: tok('space.lg'), paddingBlockStart: '0px' }, phone: { ...SLIM, paddingInlineEnd: tok('space.md'), paddingBlockStart: '0px' } }
    }, page)
  ]);
}

/** The sheet the layouts, and the kit's Contact, are written on. */
export const SHEET = { background: tok('color.surface'), color: tok('color.text'), radius: tok('radius.frame'), shadow: tok('shadow.frame'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' };

export const NOTEBOOK_LAYOUT = collectionLayout(
  {
    id: 'notebook',
    name: 'Notebook page',
    description: 'One sheet with a working margin: the date and the writer in it, then a drawing, the first thought crossed out and what was done instead. The picture is pasted across the line, and the text runs down the page beside it.',
    tags: ['blog', 'journal', 'notes', 'article', 'drawing', 'corrections'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const opening = row(b, 'opening', 'Opening', [
      b.el('who', 'div', { name: 'Date and writer', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.2xs') }, tablet: { layout: 'row', wrap: true, columnGap: tok('space.sm') }, phone: { layout: 'row', wrap: true, columnGap: tok('space.sm') } } }, [
        b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), customCss: 'font-style: italic' }, tablet: { customCss: 'font-style: italic; font-weight: 400; font-size: 1.1875rem; line-height: 1.5' }, phone: { customCss: 'font-style: italic; font-weight: 400; font-size: 1.1875rem; line-height: 1.5' } } }),
        b.text('writer', 'p', { $entry: 'author' }, { name: 'Writer', when: { $entry: 'author' }, styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), customCss: 'font-style: italic' }, tablet: { customCss: 'font-style: italic; font-weight: 400; font-size: 1.1875rem; line-height: 1.5' }, phone: { customCss: 'font-style: italic; font-weight: 400; font-size: 1.1875rem; line-height: 1.5' } } })
      ])
    ], [
      b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.display'), customCss: 'text-wrap: balance' } } }),
      b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Excerpt', when: { $entry: 'excerpt' }, styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: '34em' } } })
    ], { start: 'space.2xl', end: 'space.xl' });

    // Pasted across the line, a little askew, as the note that opens Home is.
    const picture = b.el('pasted', 'div', { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 3fr) minmax(0, 9fr)' }, tablet: { layout: 'grid', gridTemplate: 'minmax(0, 1fr)', marginInlineStart: tok('space.md') }, phone: { layout: 'grid', gridTemplate: 'minmax(0, 1fr)', marginInlineStart: tok('space.sm') } } }, [
      b.el('pasted-line', 'div', { name: 'Margin line', styles: { base: { borderInlineStart: RULE, customCss: 'grid-column: 2; grid-row: 1' }, tablet: { customCss: 'grid-column: 1; grid-row: 1' }, phone: { customCss: 'grid-column: 1; grid-row: 1' } } }, []),
      // Its size is this box's, which stands straight; only the picture in it is askew.
      b.el('pasted-size', 'div', { name: 'Picture size', styles: {
        base: { aspectRatio: '2/1', width: 'calc(100% - 14%)', marginInlineStart: '9%', customCss: 'grid-column: 1 / -1; grid-row: 1' },
        tablet: { aspectRatio: '3/2', width: 'calc(100% - 1rem)', marginInlineStart: '-0.5rem', customCss: 'grid-column: 1; grid-row: 1' },
        phone: { aspectRatio: '5/4', width: 'calc(100% - 0.5rem)', marginInlineStart: '-0.375rem', customCss: 'grid-column: 1; grid-row: 1' }
      } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', when: { $entry: 'featuredImage' }, styles: { base: { width: '100%', height: '100%', objectFit: 'cover', radius: tok('radius.picture'), customCss: 'rotate: -0.9deg' } } })
      ])
    ]);

    const writing = row(b, 'writing', 'Note', [
      b.el('second-thoughts', 'div', { name: 'Drawing and second thoughts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md') }, tablet: { layout: 'row', align: 'center', gap: tok('space.lg') }, phone: { layout: 'row', align: 'center', gap: tok('space.md') } } }, [
        b.image('drawing', { $entry: 'field.drawing' }, { name: 'Drawing', when: { $entry: 'field.drawing' }, styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.picture') }, tablet: { customCss: 'flex: 0 0 42%; width: 42%' }, phone: { customCss: 'flex: 0 0 46%; width: 46%' } } }),
        // The first thought struck out, and under it what was done instead, in the ink the notebook keeps for that.
        b.el('words', 'div', { name: 'Second thoughts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.2xs'), minWidth: '0px', customCss: 'rotate: -1.5deg' }, tablet: { customCss: 'flex: 1 1 0; rotate: -1.5deg' }, phone: { customCss: 'flex: 1 1 0; rotate: -1.5deg' } } }, [
          b.text('crossed-out', 'p', { $entry: 'field.crossedOut' }, { name: 'First thought', when: { $entry: 'field.crossedOut' }, styles: { textStyle: tok('text.body'), color: tok('color.muted'), customCss: 'text-decoration: line-through' } }),
          b.text('changed', 'p', { $entry: 'field.changed' }, { name: 'Changed since', when: { $entry: 'field.changed' }, styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), customCss: 'font-style: italic; font-weight: 400; text-wrap: pretty' }, phone: { customCss: 'font-style: italic; font-weight: 400; font-size: 1.1875rem; line-height: 1.35; text-wrap: pretty' } } })
        ])
      ])
    ], [
      b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' }, styles: { base: { maxWidth: tok('container.reading'), customCss: 'font-size: 1.125rem; line-height: 1.7' } } })
    ], { start: 'space.2xl', end: 'space.lg' });
    const closing = row(b, 'closing', 'Closing', [], [
      b.el('filed', 'div', { name: 'Filed under', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.sm'), textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'line-height: 44px' } } }, [
        b.rich('category', { $entry: 'categories.links' }, { name: 'Category', when: { $entry: 'categories.links' } }),
        b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' } })
      ])
    ], { start: '0', end: 'space.lg' });

    const turn = { base: { textStyle: tok('text.h3'), customCss: `${FINGERTIP}; flex: 0 1 45%; text-wrap: balance` }, phone: { customCss: `${FINGERTIP}; flex: 1 1 100%` } };
    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, justify: 'space-between', columnGap: tok('space.lg'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', paddingBlockStart: tok('space.lg') } } }, [
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous note', when: { $entry: 'prevEntry' }, styles: turn }),
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next note', when: { $entry: 'nextEntry' }, styles: { ...turn, base: { ...turn.base, customCss: `${turn.base.customCss}; justify-content: flex-end; text-align: end; margin-inline-start: auto` }, phone: { customCss: `${turn.phone.customCss}; justify-content: flex-start; text-align: start` } } })
    ]);
    return [
      b.el('article', 'article', { name: 'Note', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.3xl') }, phone: { paddingInline: tok('space.sm'), paddingBlockStart: tok('space.sm'), paddingBlockEnd: tok('space.2xl') } } }, [
        b.el('sheet', 'div', { name: 'Sheet', styles: { base: SHEET } }, [opening, picture, writing, closing]),
        nav
      ])
    ];
  }
);

export const SPREAD_LAYOUT = collectionLayout(
  {
    id: 'spread',
    name: 'Open notebook',
    description: 'The notes on an open notebook, two to a spread on either side of the fold, each with its drawing, or its picture where it has none.',
    tags: ['blog', 'archive', 'index', 'journal', 'notes', 'drawing'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    // On a phone a note is its drawing and its title side by side, with the rest under both.
    const art = { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.picture') }, phone: { width: 'auto', customCss: 'flex: 0 0 47%; min-width: 0' } };
    const note = b.el('entry', 'article', {
      name: 'Note',
      link: { $item: 'entryLink' },
      styles: {
        base: { layout: 'stack', gap: tok('space.md'), minWidth: '0px', paddingBlock: tok('space.2xl'), paddingInline: tok('space.2xl'), color: tok('color.text'), textDecorationLine: 'none', customCss: 'flex: 0 0 50%' },
        'base:hover': { color: tok('color.brand') },
        tablet: { paddingBlock: tok('space.xl'), paddingInline: tok('space.lg') },
        phone: { layout: 'row', wrap: true, align: 'center', columnGap: tok('space.md'), rowGap: tok('space.sm'), paddingBlock: tok('space.lg'), paddingInline: tok('space.md'), customCss: 'flex: 1 0 100%' }
      }
    }, [
      b.image('drawing', { $item: 'field.drawing' }, { name: 'Drawing', when: { $item: 'field.drawing' }, styles: art }),
      b.image('picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, unless: { $item: 'field.drawing' }, styles: art }),
      b.text('title', 'h2', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' }, phone: { minWidth: '0px', customCss: 'flex: 1 1 40%; font-size: 1.375rem; line-height: 1.2; text-wrap: balance; overflow-wrap: anywhere' } } }),
      b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { base: { textStyle: tok('text.body'), color: tok('color.muted'), maxWidth: '32em' }, phone: { maxWidth: 'none', customCss: 'flex: 1 1 100%' } } }),
      b.el('who', 'p', { name: 'Date and writer', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.sm'), textStyle: tok('text.h3'), color: tok('color.brand'), customCss: 'font-style: italic; font-weight: 400; font-size: 1.1875rem; line-height: 1.5' }, phone: { customCss: 'flex: 1 1 100%; font-style: italic; font-weight: 400; font-size: 1.1875rem; line-height: 1.5' } } }, [
        b.text('date', 'span', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' } }),
        b.text('writer', 'span', { $item: 'author' }, { name: 'Writer', when: { $item: 'author' } })
      ])
    ]);
    const nodes = b.nodes as Record<string, GraphNode>;
    nodes.loop = { id: 'loop', kind: 'repeat', name: 'Notes on this page', list: { $archive: true }, children: [note] } as GraphNode;
    // Only a query's list can carry a message: this one draws nothing when it finds a note.
    nodes.none = {
      id: 'none',
      kind: 'repeat',
      name: 'Message while there are no notes',
      list: { $query: { collectionId: '$current', limit: 1 }, empty: 'The first page is still blank.' },
      children: [b.el('found', 'div', { name: 'Nothing to draw', styles: { base: { customCss: 'display: none' } } }, [])]
    } as GraphNode;
    // The reader's page: ruled and left blank. After an odd note it is the page facing it; after an even one it runs
    // across the foot of both.
    const yours = b.el('yours', 'div', {
      name: 'Your page',
      styles: {
        base: { layout: 'stack', gap: '0px', justify: 'center', radius: tok('radius.frame'), minWidth: '0px', paddingInline: tok('space.2xl'), paddingBlock: tok('space.2xl'), customCss: 'flex: 1 1 50%; align-self: stretch; min-height: 14.875rem; background-image: repeating-linear-gradient(180deg, transparent 0 2.9375rem, color-mix(in srgb, var(--so-color-brand) 26%, transparent) 2.9375rem 3rem); background-size: auto' },
        tablet: { paddingInline: tok('space.lg') },
        phone: { paddingInline: tok('space.md'), customCss: 'flex: 1 1 100%; min-height: 11.875rem' }
      }
    }, [
      b.text('yours-words', 'p', 'This page is yours. Tried it at home?', { name: 'Words', styles: { base: { textStyle: tok('text.h2'), color: tok('color.brand'), customCss: 'font-style: italic; font-weight: 400; line-height: 3rem; max-width: 10em' }, phone: { customCss: 'font-style: italic; font-weight: 400; font-size: 1.5rem; line-height: 3rem' } } }),
      b.link('yours-link', pageLink('contact'), 'Tell us how it went', 'link', { name: 'Link', styles: { base: { textStyle: tok('text.lead'), customCss: 'line-height: 3rem; align-self: start' } } })
    ]);
    // The fold runs down the middle of the sheet whatever lies on it: a note alone has a blank page facing it.
    const spread = b.el('spread', 'div', {
      name: 'Open notebook',
      styles: {
        base: { ...SHEET, layout: 'row', wrap: true, gap: '0px', align: 'start', background: 'linear-gradient(90deg, transparent 47%, color-mix(in srgb, var(--so-color-text) 7%, transparent) 49.9%, color-mix(in srgb, var(--so-color-text) 22%, transparent) 50%, color-mix(in srgb, var(--so-color-text) 5%, transparent) 50.1%, transparent 52%), var(--so-color-surface)' },
        phone: { background: tok('color.surface') }
      }
    }, [
      // A line of its own over the reader's page, set for the message alone: while there are notes it has no height.
      b.el('first-page', 'div', { name: 'First page', styles: { base: { textStyle: tok('text.h3'), color: tok('color.brand'), customCss: 'flex: 0 0 100%; font-weight: 400; font-style: italic; font-size: 1.5rem; line-height: 12rem; text-indent: 3rem' }, phone: { customCss: 'flex: 0 0 100%; font-weight: 400; font-style: italic; font-size: 1.25rem; line-height: 6rem; text-indent: 1.5rem' } } }, ['none']),
      'loop',
      yours
    ]);
    return [b.el('index', 'section', { name: 'Index', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section') }, phone: { paddingInline: tok('space.sm') } } }, [spread])];
  }
);
