import { collectionLayout } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { archiveLoop, CROSSING, INDEX_SECTION, item, LINKED_TITLE, linkText, READING, WIDTH } from './parts';

/** One visit card over the edge of the opening colour. Each note has one way in, through its title. */
export const JOURNAL_LAYOUT = collectionLayout(
  {
    id: 'journal',
    name: 'Journal',
    description: 'A reading list with a picture beside each article, its author, date, linked title and a short introduction.',
    tags: ['blog', 'journal', 'news', 'articles', 'notes'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const meta = b.el('byline', 'p', {
      name: 'Date and author',
      collapseEmpty: true,
      styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), textStyle: tok('text.small'), color: tok('color.muted') } }
    }, [
      b.text('date', 'span', item('publishedAt'), { name: 'Date', when: item('publishedAt'), datetime: item('publishedAt') }),
      b.text('author', 'span', item('author'), { name: 'Author', when: item('author') })
    ]);
    const title = b.text('title', 'h2', item('title'), {
      name: 'Article title',
      styles: { base: { textStyle: tok('text.h2'), customCss: LINKED_TITLE } }
    });
    const copy = b.el('copy', 'div', {
      name: 'Introduction',
      styles: { base: { layout: 'stack', gap: tok('space.sm'), ...READING, minWidth: '0' } }
    }, [
      meta,
      linkText(b, title, item('entryLink')),
      b.text('excerpt', 'p', item('excerpt'), { name: 'Summary', when: item('excerpt'), styles: { base: { color: tok('color.muted') } } })
    ]);
    const picture = b.image('picture', item('featuredImage'), {
      name: 'Featured picture',
      when: item('featuredImage'),
      styles: {
        base: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md'), flexShrink: 0 },
        tablet: { width: '30%', aspectRatio: '1/1' },
        desktop: { width: '30%' }
      }
    });
    // The index supplies its own heading and pagination. Without a picture, keep the words at reading width.
    const row = b.el('row', 'article', {
      name: 'Article',
      styles: {
        base: {
          layout: 'stack', gap: tok('space.lg'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'),
          customCss: 'box-shadow: 0 1px 0 var(--so-color-border)'
        },
        tablet: { layout: 'row', align: 'start', gap: tok('space.xl'), paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') },
        desktop: { layout: 'row', align: 'center', gap: tok('space.2xl'), paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') }
      }
    }, [picture, copy]);
    const list = b.el('list', 'div', {
      name: 'Reading list',
      collapseEmpty: true,
      styles: {
        base: {
          ...WIDTH, background: tok('color.surface'), border: tok('border.card'), radius: tok('radius.lg'),
          shadow: tok('shadow.card'), overflow: 'hidden', customCss: CROSSING
        }
      }
    }, [archiveLoop(b, 'articles', [row], 'Articles on this page')]);
    return [b.el('journal', 'section', { name: 'Journal', styles: INDEX_SECTION }, [list])];
  }
);
