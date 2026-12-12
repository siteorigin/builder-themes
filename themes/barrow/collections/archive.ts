/**
 * Barrow's layouts for a collection's index, beside the Builder's own cards (a lead story, then the rest in columns).
 * Each repeats over the entries of the page being shown; the collection's title stands over them on the campaign
 * ground, as base.css.ts sets it.
 *
 * - Stories: each entry a picture the width of the page, its title at display size under it with the excerpt beside.
 *   For a few long pieces, such as the people a shop buys from.
 * - Titles: a ruled list, the title at heading size with its line of copy beside it and a small picture at the end. For
 *   practical notes a shopper looks up.
 * - Windows: tall pictures side by side to the page's edges, each title over its own on the campaign ground. For guides
 *   that start from a question about a room or a thing in it.
 * - Column: the titles at display size on the campaign ground, their pictures touching in one tall column at the page's
 *   edge. For a few guides a shopper picks between by name.
 *
 * Each ends on a link to the shop, and says so kindly when the collection has no entries yet.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { GraphNode } from '@shared/types';

/** A title's link is a fingertip tall however short the title is, and gives the extra room back to the space around it. */
const TITLE_TARGET = 'display: inline-block; padding-block: max(0px, calc((44px - 1lh) / 2)); margin-block: min(0px, calc((1lh - 44px) / 2))';

const title = (b: ContentBuilder, style: string, tablet = style) =>
  b.el('title', 'div', { name: 'Title', styles: { base: { textStyle: tok(style), customCss: 'text-wrap: balance' }, tablet: { textStyle: tok(tablet) } } }, [
    b.link('title-link', { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title link', styles: { customCss: TITLE_TARGET } })
  ]);
const excerpt = (b: ContentBuilder, style: string) =>
  b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { textStyle: tok(style), color: tok('color.muted') } });
/** The entries of the page shown. The loop draws no element of its own, so the column around it spaces them. */
const loop = (b: ContentBuilder, row: string): string => {
  (b.nodes as Record<string, GraphNode>).loop = { id: 'loop', kind: 'repeat', name: 'Entries on this page', list: { $archive: true }, children: [row] } as GraphNode;
  return 'loop';
};
/**
 * What the page says before its first entry is published. Only a query's loop can carry a message, so this one looks
 * for a single entry of the collection, on whichever page of the archive it is, and draws nothing when it finds one.
 */
const none = (b: ContentBuilder): string => {
  const found = b.el('found', 'span', { name: 'Nothing to draw', unless: { $item: 'entryLink' } }, []);
  (b.nodes as Record<string, GraphNode>).none = {
    id: 'none',
    kind: 'repeat',
    name: 'Message while there are no entries',
    list: { $query: { collectionId: '$current', limit: 1 }, empty: 'There is nothing to read here yet. The first one will appear on this page.' },
    children: [found]
  } as GraphNode;
  return 'none';
};
/** Under the entries: the message while there are none, then the way on. */
const foot = (b: ContentBuilder): string =>
  b.el('foot', 'div', { name: 'Message and way on', styles: { base: { layout: 'stack', gap: tok('space.sm'), align: 'start', textStyle: tok('text.lead') } } }, [
    none(b),
    b.link('onward', pageLink('shop'), 'Go to the shop', 'text', { name: 'Shop link', icon: 'arrow-right', iconPosition: 'end' })
  ]);
const section = (b: ContentBuilder, gap: string, row: string) => [
  b.el('entries', 'section', { name: 'Entries', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section') } } }, [
    b.el('entries-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', gap: tok('space.xl') } } }, [
      b.el('rows', 'div', { name: 'Rows', collapseEmpty: true, styles: { base: { layout: 'stack', gap } } }, [loop(b, row)]),
      foot(b)
    ])
  ])
];

/** On a screen wider than the site, copy that runs to the page's edge still starts where the title over it does. */
const COLUMN_START = 'padding-inline-start: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))';
/**
 * The entries to the page's edges, nothing between them, and the way on under them at the page's gutter. They start
 * where the title's ground ends, over the space the page keeps under a title.
 */
const bleed = (b: ContentBuilder, rows: string, ground?: ReturnType<typeof tok>) => [
  b.el('entries', 'section', { name: 'Entries', styles: { base: { layout: 'stack', gap: '0px', paddingBlockEnd: tok('space.section'), customCss: 'margin-block-start: calc(-1px - var(--so-space-3xl))', ...(ground ? { background: ground } : {}) } } }, [
    rows,
    b.el('foot-column', 'div', { name: 'Under the entries', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.2xl'), ...(ground ? { customCss: COLUMN_START } : {}) } } }, [foot(b)])
  ])
];

export const STORIES_LAYOUT = collectionLayout(
  {
    id: 'stories',
    name: 'Stories',
    description: 'Each entry a picture the width of the page, its title at display size under it with the excerpt beside. For a few longer pieces, such as producers or makers.',
    tags: ['archive', 'index', 'stories', 'producers', 'makers'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) =>
    bleed(
      b,
      b.el('rows', 'div', { name: 'Rows', collapseEmpty: true, styles: { base: { layout: 'stack', gap: '0px' } } }, [
        loop(
          b,
          b.el('entry', 'article', { name: 'Entry', styles: { base: { layout: 'stack', gap: '0px' } } }, [
            b.image('picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: 'fill', aspectRatio: '5/2', objectFit: 'cover', customCss: 'max-height: 46rem' }, phone: { aspectRatio: '4/3' } } }),
            b.el('words', 'div', { name: 'Copy', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', gap: tok('space.xl'), align: 'end', width: 'fill', maxWidth: 'calc(var(--so-container-content) + 2 * var(--so-container-gutter))', marginInline: 'auto', paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.lg'), paddingBlockEnd: tok('space.2xl') }, phone: { layout: 'stack', gap: tok('space.sm'), align: 'start', paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.xl') } } }, [
              title(b, 'text.display'),
              excerpt(b, 'text.lead')
            ])
          ])
        )
      ])
    )
);

export const TITLES_LAYOUT = collectionLayout(
  {
    id: 'titles',
    name: 'Titles',
    description: 'A ruled list of titles at heading size, each with its line of copy beside it and a small picture at the end. For practical notes and guides.',
    tags: ['archive', 'index', 'list', 'guides', 'notes'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) =>
    section(
      b,
      '0px',
      b.el('entry', 'article', { name: 'Entry', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 5fr) minmax(0, 5fr) minmax(5rem, 2fr)', columnGap: tok('space.xl'), align: 'center', paddingBlock: tok('space.lg'), borderBlockEnd: tok('border.default') }, phone: { gridTemplate: 'minmax(0, 1fr) 5rem', columnGap: tok('space.md'), rowGap: tok('space.xs') } } }, [
        title(b, 'text.h2'),
        b.el('words', 'div', { name: 'Copy', styles: { base: { minWidth: '0' }, phone: { customCss: 'grid-row: 2' } } }, [excerpt(b, 'text.body')]),
        b.image('picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '4/3', objectFit: 'cover', radius: tok('radius.sm') } })
      ])
    )
);

export const WINDOWS_LAYOUT = collectionLayout(
  {
    id: 'windows',
    name: 'Windows',
    description: 'Tall pictures side by side to the page edges, each title above its own and the excerpt below. For guides about rooms, furniture or anything seen at full height.',
    tags: ['archive', 'index', 'pictures', 'guides', 'rooms'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) =>
    bleed(
      b,
      b.el('rows', 'div', { name: 'Windows', collapseEmpty: true, styles: { base: { layout: 'grid', gap: '0px', customCss: 'grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr))' } } }, [
        loop(
          b,
          // Three shared rows, so that titles of one line and of three all stand on their pictures.
          b.el('entry', 'article', { name: 'Entry', styles: { base: { layout: 'grid', gap: '0px', minWidth: '0', customCss: 'grid-row: span 3; grid-template-rows: subgrid' } } }, [
            b.el('head', 'div', { name: 'Title ground', styles: { base: { layout: 'stack', justify: 'end', background: tok('color.campaign'), paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.lg') }, phone: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.md') } } }, [title(b, 'text.h1', 'text.h2')]),
            b.image('picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: 'fill', aspectRatio: '3/4', objectFit: 'cover', customCss: 'max-height: 48rem' }, phone: { aspectRatio: '1/1' } } }),
            b.el('words', 'div', { name: 'Copy', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockStart: tok('space.md'), paddingBlockEnd: tok('space.lg'), customCss: 'grid-row: 3' } } }, [excerpt(b, 'text.lead')])
          ])
        )
      ])
    )
);

export const COLUMN_LAYOUT = collectionLayout(
  {
    id: 'column',
    name: 'Column',
    description: 'Titles at display size on the strong ground, their pictures touching in one tall column at the edge of the page. For a few guides a visitor picks by name.',
    tags: ['archive', 'index', 'list', 'guides', 'bold'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) =>
    bleed(
      b,
      b.el('rows', 'div', { name: 'Rows', collapseEmpty: true, styles: { base: { layout: 'stack', gap: '0px' } } }, [
        loop(
          b,
          b.el('entry', 'article', { name: 'Entry', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', gap: '0px', align: 'stretch' }, phone: { gridTemplate: 'minmax(0, 2fr) minmax(0, 1fr)' } } }, [
            b.el('words', 'div', { name: 'Copy', styles: { base: { layout: 'stack', justify: 'center', gap: tok('space.sm'), minWidth: '0', paddingInline: tok('container.gutter'), paddingBlock: tok('space.lg'), customCss: COLUMN_START }, phone: { paddingBlock: tok('space.md'), paddingInlineEnd: tok('space.sm') } } }, [
              title(b, 'text.display', 'text.h2'),
              b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { base: { textStyle: tok('text.lead'), maxWidth: '34ch' }, phone: { textStyle: tok('text.small') } } })
            ]),
            b.image('picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: 'fill', height: 'fill', aspectRatio: '4/3', objectFit: 'cover' }, phone: { aspectRatio: '2/3' } } })
          ])
        )
      ]),
      tok('color.campaign')
    )
);
