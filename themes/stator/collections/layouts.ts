/**
 * Stator's layouts for a collection's entries. Each reads the entry through `{ $entry: field }` bindings, so a new
 * collection starts with a clean page the author then edits like any page:
 *
 * - `article`: a dated piece in one reading column (what a new blog starts with);
 * - `detail`: a product page for a feature, a use case or a guide: a muted header band that says, before the text,
 *   where it is available and what it needs (the entry's `availability` and `requires` fields, when it has them), the
 *   picture in an interface frame and the text in one reading column;
 * - `release`: a release note, with the kind of change in mono over a title that names the version, then the date and version;
 * - `example`: a hand-written example, labelled as static and with where it comes from before its text.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';

/** A link that fills a 44px tap target (WCAG 2.5.5), its words centred in it, however short the link text is. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';
/** The interface frame's edge: a hairline and the theme's low shadow, on a picture. */
const FRAME = 'border: 1px solid var(--so-color-border); box-shadow: var(--so-shadow-md)';

const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });

/** The previous and next links every entry page ends with. */
function more(b: ContentBuilder): string {
  return b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') }) } }, [
      b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous entry', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
      b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next entry', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
    ])
  ]);
}

/** The header band: eyebrow, title, lead and the line of facts under it. */
function band(b: ContentBuilder, eyebrow: { $entry: string }, facts: string[], muted = true): string {
  return b.el('header', 'header', { name: 'Header band', styles: { base: { paddingBlock: tok('space.3xl'), paddingInline: tok('container.gutter'), background: muted ? tok('color.surface-alt') : tok('color.background'), color: tok('color.text') } } }, [
    b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
      b.text('eyebrow', 'p', eyebrow, { name: 'Eyebrow', when: eyebrow, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
      b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Lead', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
      b.el('meta', 'p', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), textStyle: tok('text.small'), color: tok('color.muted') } } }, facts)
    ])
  ]);
}

const dateFact = (b: ContentBuilder) => b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } });

function content(b: ContentBuilder, parts: string[]): string {
  return b.el('content', 'div', { name: 'Content', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('column', 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, parts)
  ]);
}

const body = (b: ContentBuilder) => b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } });
const picture = (b: ContentBuilder, cap = false) => b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { width: 'fill', radius: tok('radius.lg'), customCss: cap ? `${FRAME}; max-height: 30rem; object-fit: cover; object-position: top` : FRAME } });
const tags = (b: ContentBuilder) => b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } });

export const ARTICLE_LAYOUT = collectionLayout(
  { id: 'article', name: 'Article', description: 'A header band with the category, title, lead, date, author and reading time; the picture and the text in one reading column; and links to the previous and next entries.', tags: ['blog', 'post', 'news', 'article', 'update'], target: 'entry', kind: 'editorial' },
  (b) => [
    b.el('article', 'article', { name: 'Article' }, [
      band(b, { $entry: 'categories' }, [dateFact(b), b.text('author', 'span', { $entry: 'author' }, { name: 'Author', when: { $entry: 'author' } }), b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })]),
      content(b, [picture(b), body(b), tags(b)]),
      more(b)
    ])
  ]
);

export const DETAIL_LAYOUT = collectionLayout(
  { id: 'detail', name: 'Product detail', description: 'A feature, use case or guide page: a muted header band with the title and lead, the picture in an interface frame, the text in one reading column and links to the next and previous entries.', tags: ['feature', 'use case', 'guide', 'documentation', 'product'], target: 'entry' },
  (b) => [
    b.el('detail', 'article', { name: 'Detail' }, [
      band(b, { $entry: 'categories' }, [
        b.text('availability', 'span', { $entry: 'field.availability' }, { name: 'Where it is available', when: { $entry: 'field.availability' } }),
        b.text('requires', 'span', { $entry: 'field.requires' }, { name: 'What it needs', when: { $entry: 'field.requires' } }),
        b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })
      ]),
      b.el('picture-band', 'div', { name: 'Picture', collapseEmpty: true, styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
        b.el('picture-column', 'div', { name: 'Picture column', collapseEmpty: true, styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, [picture(b)])
      ]),
      content(b, [body(b), tags(b)]),
      more(b)
    ])
  ]
);

export const RELEASE_LAYOUT = collectionLayout(
  { id: 'release', name: 'Release note', description: 'A release: the kind of change in mono above the title, which names the version, then the date and version, then what changed in one reading column, with links to the newer and older releases.', tags: ['release', 'changelog', 'version', 'update', 'notes'], target: 'entry' },
  (b) => [
    b.el('release', 'article', { name: 'Release note' }, [
      band(
        b,
        { $entry: 'field.kind' },
        [dateFact(b), b.text('version', 'span', { $entry: 'field.version' }, { name: 'Version', when: { $entry: 'field.version' } }), b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })],
        false
      ),
      content(b, [picture(b, true), body(b)]),
      more(b)
    ])
  ]
);

export const EXAMPLE_LAYOUT = collectionLayout(
  { id: 'example', name: 'Static example', description: 'A hand-written example: a muted header band, a visible note that it is a static example and where it comes from, then the example text in one reading column.', tags: ['example', 'sample', 'demo', 'output', 'walkthrough'], target: 'entry' },
  (b) => [
    b.el('example', 'article', { name: 'Static example' }, [
      band(b, { $entry: 'categories' }, [dateFact(b)]),
      content(b, [
        b.el('provenance', 'aside', { name: 'Provenance', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.md'), paddingInline: tok('space.lg'), radius: tok('radius.md'), background: tok('color.surface'), customCss: 'border: 1px solid var(--so-color-border); border-inline-start: 3px solid var(--so-color-brand)' } } }, [
          b.text('provenance-label', 'p', 'Static example', { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
          b.text('provenance-text', 'p', { $entry: 'field.provenance' }, { name: 'Where it comes from', when: { $entry: 'field.provenance' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
        ]),
        picture(b),
        body(b)
      ]),
      more(b)
    ])
  ]
);

export const STATOR_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, DETAIL_LAYOUT, RELEASE_LAYOUT, EXAMPLE_LAYOUT];
