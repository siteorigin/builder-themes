/** A dated index. The sheet of text fills the row when a note has no photograph. */
import { collectionLayout } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';
import { ROW_LINK, archiveList, rowCue, rowTitle } from './parts';

export const JOURNAL_INDEX = collectionLayout(
  {
    id: 'journal-index',
    name: 'Journal index',
    description: 'A ruled list of notes with dates, subjects and an optional print beside each title. Each row links to its story.',
    tags: ['journal', 'news', 'blog', 'stories', 'index'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const picture = b.el('picture', 'div', {
      name: 'Print', when: { $item: 'featuredImage' },
      styles: {
        base: { width: '25%', minWidth: '0', customCss: 'flex-shrink: 0' },
        tablet: { width: '33%' }, phone: { width: 'fill' }
      }
    }, [
      b.image('image', { $item: 'featuredImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '4 / 3', objectFit: 'cover' } })
    ]);
    const margin = b.el('margin', 'div', {
      name: 'Date and subject', collapseEmpty: true,
      styles: {
        base: { layout: 'stack', gap: tok('space.xs'), minWidth: '0', textStyle: tok('text.eyebrow') },
        tablet: { layout: 'row', wrap: true, columnGap: tok('space.md') }
      }
    }, [
      b.text('date', 'span', { $item: 'publishedAt' }, {
        name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: { color: tok('color.muted') }
      }),
      b.text('subject', 'span', { $item: 'categories' }, {
        name: 'Subject', when: { $item: 'categories' }, styles: { color: tok('color.brand') }
      })
    ]);
    const summary = b.el('summary', 'div', {
      name: 'Summary', styles: { base: { layout: 'stack', gap: tok('space.md'), minWidth: '0', maxWidth: tok('container.reading') } }
    }, [
      rowTitle(b, 'title', 'h2', 'text.h2'),
      b.text('excerpt', 'p', { $item: 'excerpt' }, {
        name: 'Excerpt', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body'), customCss: 'text-wrap: pretty' }
      }),
      rowCue(b, 'read', 'Read the note')
    ]);
    const text = b.el('text', 'div', {
      name: 'Text',
      styles: {
        base: { layout: 'stack', gap: tok('space.md'), minWidth: '0', overflowWrap: 'anywhere', customCss: 'flex-grow: 1' },
        desktop: { layout: 'grid', gridTemplate: 'minmax(0, 1fr) minmax(0, 3fr)', gap: tok('space.xl') }
      }
    }, [margin, summary]);
    const row = b.el('row', 'article', {
      name: 'Journal note', ...ROW_LINK,
      styles: {
        base: {
          layout: 'row', align: 'start', gap: tok('space.xl'), borderBlockEnd: tok('border.default'), paddingBlock: tok('space.xl')
        },
        phone: { layout: 'stack', gap: tok('space.md'), paddingBlock: tok('space.lg') }
      }
    }, [picture, text]);
    return [archiveList(b, 'Journal', row)];
  }
);
