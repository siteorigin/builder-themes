/**
 * Stator's layouts for a collection's entries. Each reads the entry through `{ $entry: field }` bindings, so a new
 * collection starts with a clean page the author then edits like any page:
 *
 * - `article`: a dated piece in one reading column (what a new blog starts with);
 * - `detail`: a product page, such as a use case or a workflow: a muted header band, the picture in an interface frame
 *   and the text in one reading column;
 * - `feature` and `guide`: the same page with one fact before the text, for a collection that has the field: where the
 *   feature is available (`availability`), or what the guide needs (`requires`). A layout shows only fields its
 *   collection has, since the Builder reports any other as a problem;
 * - `release`: a release note, with the kind of change in mono over a title that names the version, then the date and version;
 * - `example`: a hand-written example, labelled as static and with where it comes from before its text, undated;
 * - `list`: the collection's own address, every entry in one ruled, dated list.
 *
 * Every entry shares one header band (muted, its facts in mono), one picture treatment (the interface frame, at one
 * figure width, never taller than the screen can take, so a phone screenshot stands at phone size instead of filling
 * the page) and one previous/next pair (two labelled cells on a hairline). Styles are structured properties, not
 * custom CSS, so the generator emits every one of them.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import type { GraphNode } from '@shared/types';

/** The width every entry's picture shares: wider than the reading column, so interface text stays legible, and the
 * same on every layout, so the frame's edge never jumps between a feature, a guide, a release and an example. */
const FIGURE_WIDTH = '60rem';
/** How tall a picture may stand: a portrait phone screen shows whole at about phone size, a wide screen is unaffected.
 * On a phone the picture is cropped 4:5 to an interface's working area (past a sidebar, from the top), so it reads. */
const FIGURE_HEIGHT = '36rem';

const column = (extra: Record<string, unknown> = {}) => ({ layout: 'stack', width: 'fill', maxWidth: tok('container.reading'), marginInline: 'auto', ...extra });

/** One of the two cells every entry ends with: a mono label over the entry's title, the whole cell the link. */
function moreCell(b: ContentBuilder, id: 'prev' | 'next', label: string): string {
  const entry = { $entry: `${id}Entry` };
  return b.el(id, 'div', { name: id === 'prev' ? 'Previous entry' : 'Next entry', link: entry, when: entry, styles: { base: { layout: 'stack', gap: tok('space.2xs'), paddingBlock: tok('space.lg'), minHeight: '44px', textAlign: id === 'next' ? 'end' : 'start', gridArea: id }, phone: id === 'prev' ? { textAlign: 'start', borderBlockEnd: tok('border.default') } : { textAlign: 'start' } } }, [
    b.text(`${id}-label`, 'p', label, { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
    b.text(`${id}-title`, 'p', { $entry: `${id}Entry.title` }, { name: 'Title', styles: { textStyle: tok('text.h4'), color: tok('color.text') } })
  ]);
}

/** The previous and next entries every entry page ends with: two cells on one hairline, the next one at the end. */
function more(b: ContentBuilder): string {
  return b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'grid', gridTemplate: '1fr 1fr', gridTemplateAreas: '"prev next"', columnGap: tok('space.lg'), borderBlockStart: tok('border.default') }), phone: { gridTemplate: '1fr', gridTemplateAreas: '"prev" "next"' } } }, [
      moreCell(b, 'prev', 'Previous'),
      moreCell(b, 'next', 'Next')
    ])
  ]);
}

/** The header band: eyebrow, title, lead and the line of facts under it. */
function band(b: ContentBuilder, eyebrow: { $entry: string }, facts: string[], room: 'space.3xl' | 'space.xl' = 'space.3xl'): string {
  return b.el('header', 'header', { name: 'Header band', styles: { base: { paddingBlock: tok(room), paddingInline: tok('container.gutter'), background: tok('color.surface-alt'), color: tok('color.text'), borderBlockEnd: tok('border.default') } } }, [
    b.el('header-column', 'div', { name: 'Header column', styles: { base: column({ gap: tok('space.md') }) } }, [
      b.text('eyebrow', 'p', eyebrow, { name: 'Eyebrow', when: eyebrow, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
      b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1') } }),
      b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Lead', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted') } }),
      b.el('meta', 'p', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.lg'), textStyle: tok('text.small'), fontFamily: tok('font.mono'), color: tok('color.muted') } } }, facts)
    ])
  ]);
}

const dateFact = (b: ContentBuilder) => b.text('date', 'span', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' } });

function content(b: ContentBuilder, parts: string[], id = '', room: 'space.2xl' | 'space.lg' = 'space.2xl'): string {
  return b.el(`${id}content`, 'div', { name: 'Content', styles: { base: { paddingBlock: tok(room), paddingInline: tok('container.gutter') } } }, [
    b.el(`${id}column`, 'div', { name: 'Reading column', styles: { base: column({ gap: tok('space.xl') }) } }, parts)
  ]);
}

const body = (b: ContentBuilder) => b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } });
/** The entry's picture in the interface frame (a hairline, the large radius, the theme's low shadow), at the shared
 * figure width and centred, in its own band between the header and the text. A phone crops it from the top: to 4:5 by
 * default, or to 3:2 for the product pages, whose pictures are close-ups drawn at 3:2. A release keeps its picture
 * whole and flat (WHOLE_ON_PHONE), as a gallery's phone screens stand, since it is usually a screen of the app, which
 * a crop would cut through: on a phone at 18rem wide at most, its height its own. */
const WIDE_ON_PHONE = { aspectRatio: '3/2', objectPosition: '0% 0%' };
const WHOLE_ON_PHONE = null;
const figure = (b: ContentBuilder, after = false, phoneCrop: Record<string, string> | null = { aspectRatio: '4/5', objectPosition: '38% 0%' }, gap: 'space.2xl' | 'space.lg' = 'space.2xl') =>
  b.el('picture-band', 'div', { name: 'Picture', collapseEmpty: true, styles: { base: after ? { paddingBlockEnd: tok(gap), paddingInline: tok('container.gutter') } : { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
    b.el('picture-column', 'div', { name: 'Picture column', collapseEmpty: true, styles: { base: { layout: 'stack', align: 'center', width: 'fill', maxWidth: FIGURE_WIDTH, marginInline: 'auto' } } }, [
      b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { base: { width: 'auto', maxWidth: '100%', maxHeight: FIGURE_HEIGHT, radius: tok('radius.lg'), border: tok('border.default'), ...(phoneCrop ? { shadow: tok('shadow.md') } : {}), background: tok('color.surface') }, phone: phoneCrop ? { width: 'fill', objectFit: 'cover', ...phoneCrop } : { maxWidth: '18rem', maxHeight: '48rem' } } })
    ])
  ]);
const tags = (b: ContentBuilder) => b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } });

export const ARTICLE_LAYOUT = collectionLayout(
  { id: 'article', name: 'Article', description: 'A header band with the category, title, lead, date, author and reading time; the picture and the text in one reading column; and links to the previous and next entries.', tags: ['blog', 'post', 'news', 'article', 'update'], target: 'entry', kind: 'editorial' },
  (b) => [
    b.el('article', 'article', { name: 'Article' }, [
      band(b, { $entry: 'categories' }, [dateFact(b), b.text('author', 'span', { $entry: 'author' }, { name: 'Author', when: { $entry: 'author' } }), b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })]),
      figure(b),
      content(b, [body(b), tags(b)]),
      more(b)
    ])
  ]
);

/** A product page: the band, with the one fact the collection's entries carry (when they carry one) before the reading
 * time, then the picture in its frame, the text and the next entry. */
const productPage = (id: string, name: string, fact?: { field: string; name: string }) => (b: ContentBuilder) => [
  b.el(id, 'article', { name }, [
    band(b, { $entry: 'categories' }, [
      ...(fact ? [b.text(fact.field, 'span', { $entry: `field.${fact.field}` }, { name: fact.name, when: { $entry: `field.${fact.field}` } })] : []),
      b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })
    ]),
    figure(b, false, WIDE_ON_PHONE),
    content(b, [body(b), tags(b)]),
    more(b)
  ])
];

export const DETAIL_LAYOUT = collectionLayout(
  { id: 'detail', name: 'Product detail', description: 'A use case, workflow or other product page: a muted header band with the title and lead, the picture in an interface frame, the text in one reading column and links to the next and previous entries.', tags: ['use case', 'workflow', 'product', 'detail'], target: 'entry' },
  productPage('detail', 'Detail')
);

export const FEATURE_LAYOUT = collectionLayout(
  { id: 'feature', name: 'Feature', description: 'A feature page: a muted header band that says where the feature is available (the Availability field) under the title and lead, the picture in an interface frame, the text in one reading column and links to the next and previous entries.', tags: ['feature', 'product', 'plan', 'availability'], target: 'entry' },
  productPage('feature', 'Feature', { field: 'availability', name: 'Where it is available' })
);

export const GUIDE_LAYOUT = collectionLayout(
  { id: 'guide', name: 'Guide', description: 'A guide: a muted header band that says what the guide needs (the Requires field) under the title and lead, the picture in an interface frame, the text in one reading column and links to the next and previous entries.', tags: ['guide', 'documentation', 'how to', 'tutorial'], target: 'entry' },
  productPage('guide', 'Guide', { field: 'requires', name: 'What it needs' })
);

export const RELEASE_LAYOUT = collectionLayout(
  { id: 'release', name: 'Release note', description: 'A release: the kind of change in mono above the title, which names the version, then the date and version, then what changed in one reading column and the picture after it, with links to the newer and older releases.', tags: ['release', 'changelog', 'version', 'update', 'notes'], target: 'entry' },
  (b) => [
    b.el('release', 'article', { name: 'Release note' }, [
      band(
        b,
        { $entry: 'field.kind' },
        [dateFact(b), b.text('version', 'span', { $entry: 'field.version' }, { name: 'Version', when: { $entry: 'field.version' } }), b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })]
      ),
      content(b, [body(b)]),
      figure(b, true, WHOLE_ON_PHONE),
      more(b)
    ])
  ]
);

export const EXAMPLE_LAYOUT = collectionLayout(
  { id: 'example', name: 'Static example', description: 'A hand-written example: a muted header band, a visible note that it is a static example and where it comes from, then the example text in one reading column.', tags: ['example', 'sample', 'demo', 'output', 'walkthrough'], target: 'entry' },
  (b) => [
    b.el('example', 'article', { name: 'Static example' }, [
      // No date: an example shows a format, and is not news. Its band and note are low, so the example itself shows at once.
      band(b, { $entry: 'categories' }, [], 'space.xl'),
      content(b, [
        b.el('provenance', 'aside', { name: 'Provenance', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.md'), paddingInline: tok('space.lg'), radius: tok('radius.md'), background: tok('color.surface'), border: tok('border.default') } } }, [
          b.text('provenance-label', 'p', 'Static example', { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.text') } }),
          b.text('provenance-text', 'p', { $entry: 'field.provenance' }, { name: 'Where it comes from', when: { $entry: 'field.provenance' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
        ])
      ], 'provenance-', 'space.lg'),
      // The example as a picture first, then the same one as text to read and copy.
      figure(b, true, WIDE_ON_PHONE, 'space.lg'),
      content(b, [body(b)], '', 'space.lg'),
      more(b)
    ])
  ]
);

/** The list a collection's own address shows: the date in mono at the start, the title and summary beside it and the
 * entry's picture, when it has one, at the end, on hairlines, as the theme's own lists of posts are. */
export const LIST_LAYOUT = collectionLayout(
  { id: 'list', name: 'Dated list', description: 'Every entry in one ruled list: its date in mono, its title and summary, and its picture in a small frame at the end.', tags: ['archive', 'blog', 'changelog', 'list', 'index'], target: 'archive', kind: 'editorial' },
  (b) => {
    const row = b.el('entry', 'article', { name: 'Entry', styles: { base: { layout: 'grid', gridTemplate: '9rem minmax(0, 1fr) auto', columnGap: tok('space.xl'), rowGap: tok('space.sm'), align: 'start', paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default') }, phone: { layout: 'stack' } } }, [
      b.text('date', 'p', { $item: 'publishedAt' }, { name: 'Date', datetime: { $item: 'publishedAt' }, when: { $item: 'publishedAt' }, styles: { textStyle: tok('text.small'), fontFamily: tok('font.mono'), color: tok('color.muted') } }),
      b.el('words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xs'), minWidth: '0', maxWidth: '38rem' } } }, [
        b.el('entry-heading', 'div', { name: 'Title', styles: { base: { textStyle: tok('text.h3') } } }, [
          // A finger tall however short the title, its line taking the room back.
          b.link('title', { $item: 'entryLink' }, { $item: 'title' }, 'plain', { name: 'Title link', styles: { customCss: 'display: inline-block; padding-block: max(0px, calc((44px - 1lh) / 2)); margin-block: min(0px, calc((1lh - 44px) / 2))' } })
        ]),
        b.text('excerpt', 'p', { $item: 'excerpt' }, { name: 'Summary', when: { $item: 'excerpt' }, styles: { textStyle: tok('text.body'), color: tok('color.muted') } })
      ]),
      b.image('image', { $item: 'featuredImage' }, { name: 'Picture', when: { $item: 'featuredImage' }, styles: { base: { width: '13rem', aspectRatio: '3/2', objectFit: 'cover', objectPosition: '0% 0%', radius: tok('radius.md'), border: tok('border.default'), background: tok('color.surface') }, phone: { width: '100%' } } })
    ]);
    // The loop draws no element of its own: the column around it sets the rows one under another.
    (b.nodes as Record<string, GraphNode>).loop = { id: 'loop', kind: 'repeat', name: 'Entries on this page', list: { $archive: true }, children: [row] } as GraphNode;
    return [b.el('list', 'section', { name: 'List', styles: { base: { paddingInline: tok('container.gutter'), paddingBlockEnd: tok('space.section') } } }, [
      b.el('list-column', 'div', { name: 'Column', styles: { base: { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } } }, ['loop'])
    ])];
  }
);

export const STATOR_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, DETAIL_LAYOUT, FEATURE_LAYOUT, GUIDE_LAYOUT, RELEASE_LAYOUT, EXAMPLE_LAYOUT, LIST_LAYOUT];
