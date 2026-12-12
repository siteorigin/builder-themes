/**
 * Foundation's layout for a collection's index and its category and tag pages: the entries as a ruled list, each a row
 * of date, words and picture across the page, as the front page's index is set. The archive's own heading, filters and
 * page links come before and after. Every part reads the entry through `{ $item: field }`, and one it leaves empty is
 * left out. A collection with no entries yet says so, kindly, in place of the list.
 */
import type { GraphNode } from '@shared/types';
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';

export const INDEX_LAYOUT = collectionLayout(
  {
    id: 'index',
    name: 'Index',
    description: 'The entries as a ruled list: the category and date, the title and excerpt, and a picture at the end of each row.',
    tags: ['blog', 'archive', 'index', 'list', 'journal'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const small = { textStyle: tok('text.small'), color: tok('color.muted') };
    const label = b.el('label', 'div', { name: 'Category and date', styles: { base: { layout: 'stack', gap: tok('space.2xs') }, tablet: { customCss: 'grid-column: 1; grid-row: 1' } } }, [
      b.text('category', 'p', { $item: 'categories' }, { name: 'Category', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: small })
    ]);
    const words = b.el('words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.sm'), minWidth: '0px', maxWidth: '34rem' }, tablet: { customCss: 'grid-column: 1; grid-row: 2' } } }, [
      b.text('title', 'h2', { $item: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.h2'), customCss: 'text-wrap: balance' }, tablet: { textStyle: tok('text.h3') }, phone: { textStyle: tok('text.h3') } } }),
      b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body'), color: tok('color.muted') } }),
      b.text('author', 'p', { $item: 'author' }, { name: 'Author', when: { $item: 'author' }, styles: small })
    ]);
    const picture = b.image('picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.picture') }, tablet: { customCss: 'grid-column: 2; grid-row: 1 / 3' } } });
    const row = b.el(
      'entry',
      'article',
      {
        name: 'Entry',
        // The whole row is the link, picture and words, as a card on the front page is.
        link: { $item: 'entryLink' },
        styles: {
          base: { layout: 'grid', gridTemplate: 'minmax(0, 2fr) minmax(0, 6fr) minmax(0, 4fr)', columnGap: tok('space.xl'), rowGap: tok('space.md'), align: 'start', paddingBlock: tok('space.xl'), borderBlockStart: tok('border.default'), color: tok('color.text'), textDecorationLine: 'none' },
          'base:hover': { color: tok('color.brand') },
          tablet: { gridTemplate: 'minmax(0, 7fr) minmax(0, 5fr)', columnGap: tok('space.lg'), rowGap: tok('space.sm') },
          phone: { layout: 'stack', paddingBlock: tok('space.lg') }
        }
      },
      [label, words, picture]
    );
    (b.nodes as Record<string, GraphNode>).loop = { id: 'loop', kind: 'repeat', name: 'Entries on this page', list: { $archive: true }, children: [row] } as GraphNode;
    // What the page says before the first entry is published. Only a query's list can carry a message, so this one looks
    // for a single entry of the collection, on whichever page it is, and draws nothing when it finds it.
    const found = b.el('found', 'div', { name: 'Nothing to draw', styles: { base: { customCss: 'display: none' } } }, []);
    (b.nodes as Record<string, GraphNode>).none = {
      id: 'none',
      kind: 'repeat',
      name: 'Message while there are no entries',
      list: { $query: { collectionId: '$current', limit: 1 }, empty: 'There is nothing here just yet. Please come back soon.' },
      children: [found]
    } as GraphNode;
    // The message takes the column's text; every part of a row sets its own.
    const column = b.el('rows', 'div', { name: 'Rows', styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', textStyle: tok('text.lead'), color: tok('color.muted') } } }, ['loop', 'none']);
    return [b.el('index', 'section', { name: 'Index', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section') } } }, [column])];
  }
);
