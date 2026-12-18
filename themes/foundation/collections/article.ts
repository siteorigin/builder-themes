/**
 * Foundation's layout for a collection's entries: an opening spread with the category, the title, the excerpt and
 * a line of date, author and reading time beside the featured image; the text in one reading column; links to the previous
 * and next entries; and three others with their pictures. Every element reads the entry it is shown for through `{ $entry: field }`, so a new collection
 * starts with a clean article page that the author then edits like any page.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short an author's link text makes it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

export const ARTICLE_LAYOUT = collectionLayout(
  {
    id: 'article',
    name: 'Article',
    description: 'An opening spread with the category, title, excerpt, date, author and reading time beside the featured image; the text in one reading column; links to the previous and next entries; and three others with their pictures.',
    tags: ['blog', 'post', 'news', 'article', 'journal'],
    target: 'entry',
    kind: 'editorial'
  },
  (b) => {
    // The notebook's margin line runs down the text, where the site's look has one.
    const MARGIN_LINE = { paddingInlineStart: tok('space.sheet-margin'), borderInlineStart: '2px solid var(--so-color-sheet-rule)' };
    const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });
    // The opening spread: the picture in the theme's surround beside the words, as a page's hero is. With no picture the
    // words keep their column and the surround is gone.
    const band = b.el(
      'header',
      'header',
      { name: 'Opening', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter'), color: tok('color.text') }, phone: { paddingBlock: tok('space.xl') } } },
      [
        b.el(
          'header-row',
          'div',
          {
            name: 'Spread',
            styles: {
              base: { layout: 'grid', gridTemplate: 'minmax(0, 5fr) minmax(0, 7fr)', columnGap: tok('space.2xl'), rowGap: tok('space.xl'), align: 'center', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' },
              tablet: { layout: 'stack' },
              phone: { layout: 'stack' }
            }
          },
          [
            b.el('header-column', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.md'), minWidth: '0px' } } }, [
              // The category leads to its archive, a fingertip tall.
              b.rich('category', { $entry: 'categories.links' }, { name: 'Category', when: { $entry: 'categories.links' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand'), customCss: 'line-height: 44px; margin-block-end: -1rem' } }),
              b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
              b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Excerpt', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
              // A div, since the byline is rich text, which brings its own paragraph.
              b.el('meta', 'div', { name: 'Date, author and reading time', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.md'), textStyle: tok('text.small'), color: tok('color.muted') } } }, [
                b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } }),
                // Each of the site's authors leads to their archive; a name written out stays text. Lines of names that
                // wrap stand a fingertip apart, and the negative margins keep a single line where the date is. The
                // condition reads `author`, by which Studio leaves the byline off a record's page.
                b.rich('author', { $entry: 'authors.links' }, { name: 'Author', when: { $entry: 'author' }, styles: { customCss: 'line-height: 44px; margin-block: calc((var(--so-text-small-line-height) * 1em - 44px) / 2)' } }),
                b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })
              ])
            ]),
            b.el('picture', 'div', { name: 'Picture surround', when: { $entry: 'featuredImage' }, styles: { base: { width: 'fill', minWidth: '0px', paddingBlock: tok('space.mat'), paddingInline: tok('space.mat'), background: tok('color.mat'), border: tok('border.mat'), radius: tok('radius.frame'), shadow: tok('shadow.frame') } } }, [
              b.image('image', { $entry: 'featuredImage' }, { name: 'Featured image', when: { $entry: 'featuredImage' }, styles: { width: 'fill', aspectRatio: '3/2', objectFit: 'cover', radius: tok('radius.picture') } })
            ])
          ]
        )
      ]
    );
    const content = b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: '0px', paddingInline: tok('container.gutter'), background: tok('color.surface-alt') }, phone: { paddingBlockStart: tok('space.2xl') } } }, [
      b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl'), paddingBlockEnd: tok('space.sm'), ...MARGIN_LINE }) } }, [
        b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
        // The post's tags, each linking to its archive while there is one; nothing for a post without tags.
        b.el('filed', 'div', { name: 'Tags', when: { $entry: 'tags.links' }, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.xs'), textStyle: tok('text.small'), color: tok('color.muted'), customCss: 'line-height: 44px' } } }, [
          b.text('filed-label', 'span', 'Filed under', { name: 'Label' }),
          b.rich('tags', { $entry: 'tags.links' }, { name: 'Tag links', when: { $entry: 'tags.links' } })
        ])
      ])
    ]);
    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlockEnd: tok('space.3xl'), paddingInline: tok('container.gutter'), background: tok('color.surface-alt') } } }, [
      b.el(
        'more-row',
        'div',
        { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: '1px solid color-mix(in srgb, currentColor 14%, transparent)', ...MARGIN_LINE }) } },
        [
          // Two links of one kind: their labels already say which way each goes ("Previous: …", "Next: …"). Each is a
          // full fingertip tall, its label centred, so a phone's tap-target check passes on a new collection's page.
          b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { textStyle: tok('text.body'), customCss: TAP_TARGET } }),
          b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { textStyle: tok('text.body'), customCss: TAP_TARGET } })
        ]
      )
    ]);
    // Three others with their pictures, so the last line of one leads somewhere. The list leaves out the entry it is on;
    // a collection of one has neither neighbours nor others, and shows neither.
    const others = b.place(
      'blog.posts',
      { eyebrow: '', heading: 'More to read', headingLevel: 'h2', lead: '', collection: '', count: 3, columns: '3', showExcerpt: false },
      { name: 'More to read', variant: { layout: 'grid' }, overrides: { root: { base: { paddingBlock: tok('space.3xl') }, phone: { paddingBlock: tok('space.2xl') } } } }
    );
    (b.nodes[others] as { when?: unknown }).when = { $entry: 'entryNavLabel' };
    return [b.el('article', 'article', { name: 'Article' }, [band, content, nav]), others];
  }
);
