/**
 * Vantage's collection layouts: what a collection's entries start with. News is an article under the page's own
 * opening; an offer (a service, a course, a hire item, a class) is an inner page with its facts and the way to ask.
 */
import type { CollectionLayout } from '@catalogue/content';
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import { archiveLoop, neighbours, TAP_TARGET } from './parts';

/**
 * The reading column every entry's text sits in, on the page's ground under the opening: at the start of the content
 * width, so its first line stands under the title's, never centred away from it.
 */
const column = (b: Parameters<Parameters<typeof collectionLayout>[1]>[0], children: string[]) =>
  b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('measure', 'div', { name: 'Content width', styles: { base: { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), gap: tok('space.md') } } }, children)
    ])
  ]);

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'News or article',
    description: 'The page’s opening on mist with the trail back to the index, the title and the excerpt, and the entry’s picture brought close in a circle on its edge; the date and the text in one reading column under the title; links to the previous and next entries.',
    tags: ['blog', 'post', 'news', 'article', 'guide', 'updates'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    // The picture is the opening's detail, on the band's edge, so the text starts on the first screen.
    const intro = b.place('intro.page', { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, detail: { $entry: 'featuredImage' }, showBreadcrumbs: true }, { variant: { tone: 'muted', layout: 'default' } });
    const content = column(b, [
      b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { base: { textStyle: tok('text.small'), color: tok('color.muted') } } }),
      b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } })
    ]);
    return [b.el('article', 'article', { name: 'Article' }, [intro, content, neighbours(b)])];
  }
);

export const OFFER_LAYOUT = collectionLayout(
  {
    id: 'offer',
    name: 'Service, course or item',
    description: 'An inner page for one thing you offer: the opening with its name and a sentence, its picture brought close in a circle on the opening’s edge, its description in a reading column under the name, and the way on to the others.',
    tags: ['service', 'course', 'class', 'hire', 'product', 'offer'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const intro = b.place('intro.page', { eyebrow: { $entry: 'categories' }, heading: { $entry: 'title' }, headingLevel: 'h1', lead: { $entry: 'excerpt' }, detail: { $entry: 'featuredImage' }, showBreadcrumbs: true }, { variant: { tone: 'muted', layout: 'default' } });
    const content = column(b, [
      b.rich('body', { $entry: 'body' }, { name: 'Description', when: { $entry: 'body' } })
    ]);
    return [b.el('offer', 'article', { name: 'Offer' }, [intro, content, neighbours(b)])];
  }
);

/**
 * The directory index, the old circle blog made a list: each entry a row with its date on a continuous column of mist,
 * its picture in a small circle on the column's edge, half on the mist and half on white, and its title and excerpt
 * beside it; the title is the link. On a phone the date is a strip of mist over the row and the circle starts the
 * row. With no picture the circle is left out and the words close up to the column. Custom CSS here names only site
 * tokens, as Studio requires.
 */
export const DIRECTORY_LAYOUT = collectionLayout(
  {
    id: 'directory',
    name: 'Directory',
    description: 'Each entry a row: its date on a column of mist, its picture in a small circle on the column’s edge, its title and excerpt beside it. For guides and news read by title.',
    tags: ['archive', 'index', 'list', 'directory', 'guides', 'news', 'blog'],
    target: 'archive',
    kind: 'editorial'
  },
  (b) => {
    const row = b.el('entry', 'article', {
      name: 'Entry',
      styles: {
        base: { layout: 'grid', gridTemplate: 'minmax(0, 3fr) minmax(0, 9fr)', columnGap: '0px', borderBlockEnd: tok('border.default'), customCss: 'align-items: stretch' },
        phone: { gridTemplate: 'minmax(0, 1fr)' }
      }
    }, [
      b.el('date-column', 'div', { name: 'Date column', styles: { base: { background: tok('color.surface-alt'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') }, phone: { paddingBlock: tok('space.xs'), paddingInline: tok('space.md') } } }, [
        b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: { textStyle: tok('text.small'), customCss: 'margin: 0; font-weight: 600; font-variant-numeric: tabular-nums' } })
      ]),
      b.el('words', 'div', {
        name: 'Copy',
        styles: {
          base: { layout: 'row', gap: tok('space.lg'), align: 'center', paddingBlock: tok('space.lg'), customCss: 'min-width: 0' },
          phone: { gap: tok('space.md'), align: 'start', paddingBlock: tok('space.md') }
        }
      }, [
        b.image('picture', { $item: 'featuredImage' }, {
          name: 'Picture',
          when: { $item: 'featuredImage' },
          styles: {
            base: { aspectRatio: '1/1', objectFit: 'cover', customCss: 'flex: none; width: var(--so-space-detail-sm); height: auto; border-radius: 50%; margin-inline-start: calc(var(--so-space-detail-sm) / -2); box-shadow: 0 0 0 6px var(--so-color-background)' },
            phone: { customCss: 'width: calc(var(--so-space-detail-sm) * 0.8); margin-inline-start: 0; box-shadow: none' }
          }
        }),
        b.el('text', 'div', { name: 'Title and excerpt', styles: { base: { layout: 'stack', gap: tok('space.xs'), customCss: 'min-width: 0; flex: 1; padding-inline-start: var(--so-space-md)' }, phone: { customCss: 'padding-inline-start: 0' } } }, [
          b.el('title', 'div', { name: 'Title', styles: { textStyle: tok('text.h3'), customCss: 'margin: 0; text-wrap: balance' } }, [
            b.link('title-link', { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title link', styles: { customCss: TAP_TARGET } })
          ]),
          b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body'), color: tok('color.muted'), customCss: 'margin: 0; max-width: 36em' } })
        ])
      ])
    ]);
    return [
      b.el('entries', 'section', { name: 'Entries', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section') } } }, [
        b.el('entries-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', gap: '0px', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto', borderBlockStart: tok('border.default') } } }, [
          archiveLoop(b, 'loop', 'Entries on this page', [row])
        ])
      ])
    ];
  }
);

export const VANTAGE_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, OFFER_LAYOUT, DIRECTORY_LAYOUT];
