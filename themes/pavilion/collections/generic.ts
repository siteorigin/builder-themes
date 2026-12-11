/* Starting point only: the generic-layouts agent redesigns this in Pavilion's language. */
/**
 * Foundation's layout for a collection's entries: a header band with the category, the title, the excerpt and a line
 * of date, author and reading time; the featured image and the text in one reading column; and links to the previous
 * and next entries. Every element reads the entry it is shown for through `{ $entry: field }`, so a new collection
 * starts with a clean article page that the author then edits like any page.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short an author's link text makes it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

export const DETAIL_LAYOUT = collectionLayout(
  {
    id: 'detail',
    name: 'Detail',
    description: 'A header band with the category, title, excerpt, date, author and reading time; the featured image and the text in one reading column; and links to the previous and next entries.',
    tags: ['blog', 'post', 'news', 'article', 'journal'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });
    const band = b.el(
      'header',
      'header',
      { name: 'Header band', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') } } },
      [
        b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
          b.text('category', 'p', { $entry: 'categories' }, { name: 'Category', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Excerpt', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
          b.el('meta', 'p', { name: 'Date, author and reading time', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
            b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } }),
            b.text('author', 'span', { $entry: 'author' }, { name: 'Author', when: { $entry: 'author' } }),
            b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })
          ])
        ])
      ]
    );
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', when: { $entry: 'featuredImage' }, styles: { width: 'fill', radius: tok('radius.md') } }),
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
        // The post's tags, each linking to its archive while there is one; nothing for a post without tags.
        b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
      ])
    ]);
    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el(
        'more-row',
        'div',
        { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') }) } },
        [
          // Two links of one kind: their labels already say which way each goes ("Previous: …", "Next: …"). Each is a
          // full fingertip tall, its label centred, so a phone's tap-target check passes on a new collection's page.
          b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
          b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
        ]
      )
    ]);
    return [b.el('article', 'article', { name: 'Article' }, [band, content, nav])];
  }
);


import type { CollectionLayout } from '@catalogue/content';
export const PAVILION_GENERIC_COLLECTION_LAYOUTS: CollectionLayout[] = [DETAIL_LAYOUT];
