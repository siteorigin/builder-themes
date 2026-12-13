/**
 * Rondo's layout for an article (a blog post, a news item, a journal entry), and the one a new collection's entries
 * start with: the category as a label, the title at display size across the page, the excerpt stepped to the right
 * half under the heavy rule with the date, author and reading time beneath it, the featured image across the page, the
 * text in a reading column stepped in on a wide screen, its tags, and the previous and next entries. Every part reads
 * the entry through `{ $entry: field }` and vanishes when its field is empty, so it suits any collection of articles.
 */
import { tok } from '@catalogue/dsl';
import { type ContentBuilder, collectionLayout, collectionLink } from '@catalogue/content-dsl';
import { OPENING_RULE, WIDTH, entryNav } from './parts';

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'Article',
    description: 'An article: its category, the title at display size, the excerpt stepped right under a heavy rule with the date, author and reading time, the featured image across the page, the text in a stepped reading column, its tags, and the previous and next entries.',
    tags: ['blog', 'post', 'news', 'article', 'journal'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => article(b, false)
);

/** Only the kits' notes can assume a collection named journal. Keep the default article independent. */
export const JOURNAL_NOTE = collectionLayout(
  {
    id: 'journal-note',
    name: 'Journal note',
    description: 'An article with a cover, a short introduction and the next story set beside a link back to the journal.',
    tags: ['journal', 'article', 'blog', 'behind the scenes'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => article(b, true)
);

function article(b: ContentBuilder, journal: boolean) {
  const opening = b.el('opening', 'header', { name: 'Opening', styles: { base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('opening-column', 'div', { name: 'Opening column', styles: { base: { layout: 'stack', gap: tok('space.lg'), ...WIDTH } } }, [
      b.el('heading-group', 'div', { name: 'Heading', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
        b.text('category', 'p', { $entry: 'categories' }, { name: 'Category', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.display'), maxWidth: '16em', overflowWrap: 'break-word' } })
      ]),
      b.el('standfirst', 'div', { name: 'Standfirst', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.md'), paddingBlockStart: tok('space.lg'), ...OPENING_RULE }, desktop: { paddingInlineStart: '50%' } } }, [
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Excerpt', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead') } }),
        b.el('meta', 'p', { name: 'Date, author and reading time', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), rowGap: tok('space.2xs'), textStyle: tok('text.eyebrow'), color: tok('color.muted') } } }, [
          b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } }),
          b.text('author', 'span', { $entry: 'author' }, { name: 'Author', when: { $entry: 'author' } }),
          b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })
        ])
      ])
    ])
  ]);
  const cover = b.el('cover', 'div', { name: 'Cover', when: { $entry: 'featuredImage' }, styles: { base: { paddingInline: tok('container.gutter') } } }, [
    b.el('cover-frame', 'div', { name: 'Cover frame', styles: { base: { ...WIDTH } } }, [
      b.image('cover-image', { $entry: 'featuredImage' }, { name: 'Featured image', styles: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover' } })
    ])
  ]);
  // The text in a reading column, stepped in by a third of the page on a wide screen.
  const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('content-row', 'div', { name: 'Content row', styles: { base: { ...WIDTH }, desktop: { layout: 'grid', gridTemplate: 'minmax(0, 1fr) minmax(0, 2fr)', columnGap: tok('space.xl') } } }, [
      b.el('reading', 'div', { name: 'Reading column', styles: { base: { minWidth: '0', overflowWrap: 'anywhere', layout: 'stack', gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.reading') }, desktop: { columnStart: '2' } } }, [
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
        b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
      ])
    ])
  ]);
  const nav = journal
    ? entryNav(b, 'Next note', 'Previous note', { label: 'All notes', link: collectionLink('journal') }, 'pair')
    : entryNav(b, 'Next entry', 'Previous entry');
  return [b.el('article', 'article', { name: 'Article' }, [opening, cover, content, nav])];
}
