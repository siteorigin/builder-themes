/**
 * Cruet's layout for a collection's entries: a title page (Page introduction: the trail back through the
 * collection's index, the category, the title and the excerpt, centred over the featured image), then in one reading
 * column a line of date, author and reading time and the text; and links to the previous
 * and next entries. A one-minute read says no reading time. Every element reads the entry it is shown for through `{ $entry: field }`, so a new
 * collection starts with a clean page that the author then edits like any page.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { neighbours } from './parts';

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'Note or article',
    description: 'A centered title page with a breadcrumb back to the index, the category, title and excerpt over the featured image; the date, author and reading time and the text in one reading column; and links to the previous and next entries.',
    tags: ['blog', 'post', 'news', 'article', 'journal', 'notes'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    // The title as every inner page of the theme has it, with the trail back to the collection's index.
    const intro = b.place('intro.page', { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, showBreadcrumbs: true, image: { $entry: 'featuredImage' } }, { variant: { tone: 'default', layout: 'centered' } });
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', gap: tok('space.md') } } }, [
        b.el('meta', 'p', { name: 'Date, author and reading time', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'overflow-wrap: anywhere' } } }, [
          b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } }),
          b.text('author', 'span', { $entry: 'author' }, { name: 'Author', when: { $entry: 'author' } }),
          // A short notice is not worth timing: the reading time shows from two minutes.
          b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' }, unless: { ref: { $entry: 'readingTime' }, eq: 1 } })
        ]),
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
        b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
      ])
    ]);
    return [b.el('article', 'article', { name: 'Article' }, [intro, content, neighbours(b)])];
  }
);
