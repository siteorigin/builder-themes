/**
 * Foundation's layout for a collection's index and its category and tag pages: each entry's title large and
 * hung from the page's edge, its other lines and everything after them drawn in, with the date in the space that leaves. The archive's own heading, filters and
 * page links come before and after. Every part reads the entry through `{ $item: field }`, and one it leaves empty is
 * left out. A collection with no entries yet says so, kindly, in place of the list.
 */
import type { GraphNode, StyleProps } from '@shared/types';
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';

export const INDEX_LAYOUT = collectionLayout(
  {
    id: 'index',
    name: 'Index',
    description: 'Each title large and hung from the edge of the page, with the date, the excerpt and a small picture drawn in under it.',
    tags: ['blog', 'archive', 'index', 'list', 'journal'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    // The indent every line of an entry after its first keeps to: the title's, and all that follows it.
    const indent = { base: 'clamp(7rem, 20vw, 15rem)', phone: '2.25rem' };
    const small: StyleProps = { textStyle: tok('text.small'), color: tok('color.muted') };
    const title = b.text('title', 'h2', { $item: 'title' }, { name: 'Title', styles: {
      base: { textStyle: tok('text.display'), color: tok('color.brand'), paddingInlineStart: indent.base, maxWidth: '13.5em', customCss: `text-indent: calc(-1 * ${indent.base}); font-size: clamp(2.5rem, 1rem + 3.6vw, 4.25rem); line-height: 1.06; overflow-wrap: anywhere` },
      phone: { paddingInlineStart: indent.phone, customCss: `text-indent: -${indent.phone}; font-size: clamp(1.875rem, 8.6vw, 2.375rem); line-height: 1.1` }
    } });
    const label = b.el('label', 'div', { name: 'Date, category and author', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.2xs'), width: indent.base, paddingInlineEnd: tok('space.md'), customCss: 'flex: none' }, phone: { layout: 'row', wrap: true, columnGap: tok('space.sm'), width: 'fill' } } }, [
      b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: small }),
      b.text('category', 'p', { $item: 'categories' }, { name: 'Category', when: { $item: 'categories' }, styles: small }),
      b.text('author', 'p', { $item: 'author' }, { name: 'Author', when: { $item: 'author' }, styles: small })
    ]);
    const excerpt = b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { base: { textStyle: tok('text.lead'), color: tok('color.text'), maxWidth: '30em', minWidth: '0px', customCss: 'flex: 1 1 0%; text-wrap: pretty' }, phone: { customCss: 'flex: none' } } });
    const picture = b.image('picture', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: 'clamp(10rem, 20vw, 16rem)', aspectRatio: '1/1', objectFit: 'cover', marginInlineStart: 'auto', customCss: 'flex: none' }, phone: { width: '11rem', marginInlineStart: indent.phone } } });
    const rest = b.el('rest', 'div', { name: 'Details', styles: { base: { layout: 'row', align: 'start', gap: '0px' }, phone: { layout: 'stack', gap: tok('space.sm'), paddingInlineStart: indent.phone } } }, [label, excerpt]);
    const words = b.el('words', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.lg'), minWidth: '0px', customCss: 'flex: 1 1 0%' }, phone: { gap: tok('space.sm'), customCss: 'flex: none' } } }, [title, rest]);
    const row = b.el(
      'entry',
      'article',
      {
        name: 'Entry',
        // The whole entry is the link, picture and words.
        link: { $item: 'entryLink' },
        styles: {
          base: { layout: 'row', align: 'start', gap: tok('space.2xl'), color: tok('color.text'), textDecorationLine: 'none' },
          'base:hover': { textDecorationLine: 'underline', customCss: 'text-decoration-thickness: 2px; text-underline-offset: 0.15em; text-decoration-color: var(--so-color-brand)' },
          phone: { layout: 'stack', gap: tok('space.md') }
        }
      },
      [words, picture]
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
    const column = b.el('rows', 'div', { name: 'Rows', styles: { base: { layout: 'stack', gap: tok('space.3xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', textStyle: tok('text.lead'), color: tok('color.muted') } } }, ['loop', 'none']);
    return [b.el('index', 'section', { name: 'Index', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section') } } }, [column])];
  }
);
