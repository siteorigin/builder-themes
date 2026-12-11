/**
 * Mullion's layout for a journal or an essay: the title and the date over a wide picture, the text in one reading
 * column, and the previous and next entries. Every element reads the entry through `{ $entry: field }`.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';

const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'Article',
    description: 'The title and date over a wide picture, the text in one reading column, and the previous and next entries.',
    tags: ['journal', 'article', 'post', 'news', 'essay', 'insight'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const wide = { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' };
    const reading = { layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', gap: tok('space.lg') };
    const header = b.el('header', 'header', { name: 'Header', styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('header-column', 'div', { name: 'Header column', styles: { base: { ...wide, gap: tok('space.md') } } }, [
        b.text('category', 'p', { $entry: 'categories' }, { name: 'Category', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: '20ch' } }),
        b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
      ])
    ]);
    const picture = b.el('picture', 'div', { name: 'Picture', collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('picture-column', 'div', { name: 'Picture column', collapseEmpty: true, styles: { base: wide } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Featured picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', radius: tok('radius.md') } })
      ])
    ]);
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: reading } }, [b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })])
    ]);
    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.xl') } } }, [
      b.el(
        'more-row',
        'div',
        { name: 'Links', collapseEmpty: true, styles: { base: { ...wide, layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') } } },
        [
          b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
          b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
        ]
      )
    ]);
    return [b.el('article', 'article', { name: 'Article' }, [header, picture, content, nav])];
  }
);
