/**
 * Barrow's layouts for a collection's index, beside the Builder's own cards (a lead story, then the rest in columns).
 * Each repeats over the entries of the page being shown; the collection's title stands over them on the campaign
 * ground, as base.css.ts sets it.
 *
 * - Stories: one entry to a row with a large picture and its copy beside it. For a few long pieces, such as the
 *   people a shop buys from.
 * - Titles: a ruled list, the title at heading size with its line of copy beside it and a small picture at the end. For
 *   practical notes a shopper looks up.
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

export const STORIES_LAYOUT = collectionLayout(
  {
    id: 'stories',
    name: 'Stories',
    description: 'One entry to a row: a large picture with the title and excerpt beside it. For a few longer pieces, such as producers or makers.',
    tags: ['archive', 'index', 'stories', 'producers', 'makers'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) =>
    section(
      b,
      tok('space.2xl') as unknown as string,
      b.el('entry', 'article', { name: 'Entry', styles: { base: { layout: 'grid', gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', columnGap: tok('space.2xl'), rowGap: tok('space.lg'), align: 'center' }, tablet: { gridTemplate: 'minmax(0, 1fr) minmax(0, 1fr)', columnGap: tok('space.xl') }, phone: { layout: 'stack', gap: tok('space.md') } } }, [
        b.image('picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.sm') } }),
        b.el('words', 'div', { name: 'Copy', styles: { base: { layout: 'stack', gap: tok('space.sm'), minWidth: '0' } } }, [title(b, 'text.h1', 'text.h2'), excerpt(b, 'text.lead')])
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
