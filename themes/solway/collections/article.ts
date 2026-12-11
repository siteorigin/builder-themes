/**
 * Solway's layout for a blog's entries: the inner-page opening (the category, the title and the summary in the soft
 * inset panel, under a breadcrumb back to the blog's index), then one reading column with a line of date, author and
 * reading time, the featured picture in a rounded 3:2 frame and the text, then links to the previous and next entries.
 * Every element reads the entry through `{ $entry: field }`, so a new collection starts with a clean article that the
 * author edits like any page. The default entry layout.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { entry, READING, TAP_TARGET, WIDTH } from './parts';

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'Article',
    description: 'The category, title and summary in the soft inner-page panel with a way back to the index; the date, author and reading time, the featured picture and the text in one reading column; and links to the previous and next entries.',
    tags: ['blog', 'post', 'news', 'article', 'journal', 'notes'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    // The reading column, at the left of the page's content width, as the opening panel above it is.
    const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', ...READING, ...extra });
    const width = () => ({ ...WIDTH });
    // The opening is the theme's inner-page opening (intro.page), as on every static inner page: the soft rounded panel
    // inset from the page's edges with the category, the title and the summary, under a breadcrumb that leads back to
    // the blog's index.
    const opening = b.place('intro.page', { eyebrow: entry('categories'), heading: entry('title'), lead: entry('excerpt'), showBreadcrumbs: true }, { id: 'opening', name: 'Opening' });
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('content-width', 'div', { name: 'Content width', styles: { base: width() } }, [
        b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
          b.el('meta', 'p', { name: 'Date, author and reading time', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
            b.text('date', 'span', entry('publishedAt'), { name: 'Date', datetime: entry('publishedAt'), when: entry('publishedAt') }),
            b.text('author', 'span', entry('author'), { name: 'Author', when: entry('author') }),
            b.text('reading-time', 'span', entry('readingTime'), { name: 'Reading time', when: entry('readingTime') })
          ]),
          b.image('image', entry('featuredImage'), { name: 'Featured image', when: entry('featuredImage'), styles: { base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.lg') } } }),
          b.rich('body', entry('body'), { name: 'Text', when: entry('body') }),
          b.rich('tags', entry('tags.links'), { name: 'Tags', when: entry('tags.links'), styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } })
        ])
      ])
    ]);
    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: entry('entryNavLabel'), collapseEmpty: true, styles: { base: { paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('more-width', 'div', { name: 'Content width', collapseEmpty: true, styles: { base: width() } }, [
        b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlockStart: tok('space.lg'), borderBlockStart: tok('border.default') }) } }, [
          b.link('prev', entry('prevEntry'), entry('prevEntry.label'), 'link', { name: 'Previous entry', when: entry('prevEntry'), styles: { base: { customCss: TAP_TARGET } } }),
          b.link('next', entry('nextEntry'), entry('nextEntry.label'), 'link', { name: 'Next entry', when: entry('nextEntry'), styles: { base: { customCss: TAP_TARGET } } })
        ])
      ])
    ]);
    return [b.el('article', 'article', { name: 'Article' }, [opening, content, nav])];
  }
);
