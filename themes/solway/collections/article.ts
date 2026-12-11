/**
 * Solway's layout for a blog's entries: a quiet header (the category, the title, the summary and a line of date,
 * author and reading time) over a hairline, the featured picture in a rounded 3:2 frame and the text in one reading
 * column, then links to the previous and next entries. Every element reads the entry through `{ $entry: field }`, so
 * a new collection starts with a clean article that the author edits like any page. The default entry layout.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { entry, READING, TAP_TARGET } from './parts';

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'Article',
    description: 'A quiet header with the category, title, summary, date, author and reading time; the featured picture and the text in one reading column; and links to the previous and next entries.',
    tags: ['blog', 'post', 'news', 'article', 'journal', 'notes'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', ...READING, marginInline: 'auto', ...extra });
    const header = b.el('header', 'header', { name: 'Header', styles: { base: { paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text') } } }, [
      b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
        b.text('category', 'p', entry('categories'), { name: 'Category', when: entry('categories'), styles: { base: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } } }),
        b.text('title', 'h1', entry('title'), { name: 'Title', styles: { base: { textStyle: tok('text.h1') } } }),
        b.text('excerpt', 'p', entry('excerpt'), { name: 'Summary', when: entry('excerpt'), styles: { base: { textStyle: tok('text.lead'), color: tok('color.muted') } } }),
        b.el('meta', 'p', { name: 'Date, author and reading time', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
          b.text('date', 'span', entry('publishedAt'), { name: 'Date', datetime: entry('publishedAt'), when: entry('publishedAt') }),
          b.text('author', 'span', entry('author'), { name: 'Author', when: entry('author') }),
          b.text('reading-time', 'span', entry('readingTime'), { name: 'Reading time', when: entry('readingTime') })
        ])
      ])
    ]);
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.image('image', entry('featuredImage'), { name: 'Featured image', when: entry('featuredImage'), styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.lg') } } }),
        b.rich('body', entry('body'), { name: 'Text', when: entry('body') }),
        b.rich('tags', entry('tags.links'), { name: 'Tags', when: entry('tags.links'), styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } })
      ])
    ]);
    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: entry('entryNavLabel'), collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') }) } }, [
        b.link('prev', entry('prevEntry'), entry('prevEntry.label'), 'link', { name: 'Previous entry', when: entry('prevEntry'), styles: { base: { customCss: TAP_TARGET } } }),
        b.link('next', entry('nextEntry'), entry('nextEntry.label'), 'link', { name: 'Next entry', when: entry('nextEntry'), styles: { base: { customCss: TAP_TARGET } } })
      ])
    ]);
    return [b.el('article', 'article', { name: 'Article' }, [header, content, nav])];
  }
);
