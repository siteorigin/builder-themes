/**
 * Pavilion's two layouts for any collection, the ones a new collection starts with:
 *
 * - `detail`, an entry's page: a header band on a hairline with the category as a small highlighted tag, the title,
 *   the excerpt and a line of date, author and reading time; the featured image and the text in one 720 px column; and
 *   ruled links to the previous and next entries.
 * - `listing`, an index or archive page: the entries as programme cards, a white panel on a hairline with a 4:3
 *   picture, the category as a plain label, the title, the date and the excerpt, the whole card one link.
 *
 * Every element reads the entry it is shown for through `{ $entry: field }` (a loop's through `{ $item: field }`), so a
 * collection starts with clean pages that the author then edits like any page. They bind only the fields every
 * collection has, and each has its `when`, so a page leaves out what an entry lacks: a record without a date shows no
 * date. A collection of structured records has facts of its own that no generic layout can name; its kit's layouts
 * show them.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short an author's link text makes it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

/** The reading column every part of an entry's page sits in. */
const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });

export const DETAIL_LAYOUT = collectionLayout(
  {
    id: 'detail',
    name: 'Detail',
    description: 'A header band with the category, title, excerpt, date, author and reading time; the featured image and the text in one reading column; and links to the previous and next entries.',
    tags: ['blog', 'post', 'news', 'article', 'story', 'programme', 'event'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    const band = b.el(
      'header',
      'header',
      {
        name: 'Header band',
        styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), background: tok('color.surface'), color: tok('color.text'), borderBlockEnd: tok('border.default') } }
      },
      [
        b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
          // The highlight is a small cue: a tag that names the category in words, never the only sign of it.
          b.text('category', 'p', { $entry: 'categories' }, {
            name: 'Category',
            when: { $entry: 'categories' },
            styles: {
              base: {
                alignSelf: 'start',
                paddingBlock: tok('space.2xs'),
                paddingInline: tok('space.sm'),
                radius: tok('radius.sm'),
                background: tok('color.accent'),
                color: tok('color.text'),
                textStyle: tok('text.small'),
                fontWeight: 650
              }
            }
          }),
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Excerpt', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
          b.el(
            'meta',
            'p',
            {
              name: 'Date, author and reading time',
              collapseEmpty: true,
              styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.lg'), rowGap: tok('space.2xs'), paddingBlockStart: tok('space.sm'), textStyle: tok('text.small'), color: tok('color.muted'), fontFeatureSettings: '"tnum"' } }
            },
            [
              b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } }),
              b.text('author', 'span', { $entry: 'author' }, { name: 'Author', when: { $entry: 'author' } }),
              b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })
            ]
          )
        ])
      ]
    );
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, [
        b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', when: { $entry: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.md') } }),
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
        // The entry's tags, each linking to its archive while there is one; nothing for an entry without tags.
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
          b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: `${TAP_TARGET}; margin-inline-start: auto` } })
        ]
      )
    ]);
    return [b.el('article', 'article', { name: 'Article' }, [band, content, nav])];
  }
);

/** A collection loop over the entries the archive page lists. The builder's helpers make loops over a component's own list only. */
function archiveLoop(b: ContentBuilder, id: string, name: string, children: string[]): string {
  (b.nodes as Record<string, unknown>)[id] = { id, kind: 'repeat', name, list: { $archive: true }, children };
  return id;
}

export const LISTING_LAYOUT = collectionLayout(
  {
    id: 'listing',
    name: 'Listing',
    description: 'The entries as cards: a picture, the category, the title, the date and the excerpt, each card one link to its page, three across on a wide screen and one on a phone.',
    tags: ['index', 'archive', 'list', 'cards', 'programmes', 'events', 'news', 'stories'],
    target: 'archive'
  },
  (b) => {
    const label = b.text('card-category', 'p', { $item: 'categories' }, { name: 'Category', when: { $item: 'categories' }, styles: { textStyle: tok('text.small'), color: tok('color.brand'), fontWeight: 650 } });
    const title = b.text('card-title', 'h2', { $item: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h3') } });
    const date = b.text('card-date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: { textStyle: tok('text.small'), color: tok('color.muted'), fontFeatureSettings: '"tnum"' } });
    const excerpt = b.text('card-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } });
    const arrow = b.icon('card-arrow', 'arrow-right', { name: 'Arrow', styles: { color: tok('color.brand'), marginBlockStart: 'auto' } });
    const body = b.el('card-body', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), flexGrow: 1 } } }, [label, title, date, excerpt, arrow]);
    // A card without a picture is a typographic panel: its text, with no empty box above it.
    const picture = b.image('card-image', { $item: 'cardImage' }, { name: 'Picture', when: { $item: 'cardImage' }, styles: { width: 'fill', aspectRatio: '4/3', objectFit: 'cover' } });
    const card = b.el(
      'card',
      'article',
      {
        name: 'Entry',
        link: { $item: 'entryLink' },
        styles: { base: { layout: 'stack', background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.md'), overflow: 'hidden' } }
      },
      [picture, body]
    );
    const loop = archiveLoop(b, 'entries-loop', 'Entries on this page', [card]);
    const row = b.el(
      'entries',
      'div',
      {
        name: 'Entries list',
        styles: {
          base: { layout: 'grid', columns: 3, gap: tok('space.xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' },
          tablet: { columns: 2 },
          phone: { columns: 1 }
        }
      },
      [loop]
    );
    return [b.el('section', 'section', { name: 'Entries', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [row])];
  }
);

export const PAVILION_GENERIC_COLLECTION_LAYOUTS: CollectionLayout[] = [DETAIL_LAYOUT, LISTING_LAYOUT];
