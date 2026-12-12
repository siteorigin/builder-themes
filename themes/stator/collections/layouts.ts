/**
 * Stator's layouts for a collection's entries. Each reads the entry through `{ $entry: field }` bindings, so a new
 * collection starts with a clean page the author then edits like any page:
 *
 * - `article`: a dated piece in one reading column (what a new blog starts with);
 * - `detail`: a product page, such as a use case or a workflow: the title and the picture on the stage, the text in one
 *   reading column;
 * - `feature`: the same page with one fact before the text, where the feature is available (`availability`). A layout
 *   shows only fields its collection has, since the Builder reports any other as a problem;
 * - `guide`: the text beside the command it is about (`command`) and what that prints (`output`), on the stage;
 * - `release`: a release note, with the kind of change in mono over a title that names the version, then the date and version;
 * - `patch`: a release note read like a diff, its changes in three list fields (`added`, `changed`, `fixed`);
 * - `example`: a hand-written example, labelled as static and with where it comes from before its text, undated;
 * - `list`: the collection's own address, every entry in one ruled, dated list.
 *
 * Every other entry opens on the look's product stage, as its kit's Home does: the title large, its facts in mono, and the
 * picture standing on the stage's foot, cropped by it and by the page's edge. All share one previous/next pair (two labelled cells on a hairline). Styles are structured properties, not
 * custom CSS, so the generator emits every one of them.
 */
import { tok } from '@catalogue/dsl';
import { collectionLayout } from '@catalogue/content-dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';
import type { CollectionLayout } from '@catalogue/content';
import type { GraphNode } from '@shared/types';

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
function more(b: ContentBuilder, inColumn = false, [before, after] = ['Previous', 'Next']): string {
  return b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), ...(inColumn ? {} : { paddingInline: tok('container.gutter') }) } } }, [
    b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: column({ layout: 'grid', gridTemplate: '1fr 1fr', gridTemplateAreas: '"prev next"', columnGap: tok('space.lg'), borderBlockStart: tok('border.default') }), phone: { gridTemplate: '1fr', gridTemplateAreas: '"prev" "next"' } } }, [
      moreCell(b, 'prev', before),
      moreCell(b, 'next', after)
    ])
  ]);
}

/** How an entry's picture stands in its opening: a wide screen, its end running off the page's edge; or one beside a
 * large title, at half the row. A release's is a phone screen, as tall as the opening. */
type Stand = 'wide' | 'half' | 'phone';

/** The ink of the opening's small text: the stage's own, a little quieter. */
const QUIET = { token: 'color.on-stage', alpha: 0.84 };
/** From the content's end edge to the window's. */
const TO_EDGE = 'calc(-1 * max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2))';
/** The stage's fine rings, as the theme's heroes draw them. */
const RINGS = 'background-image: repeating-radial-gradient(circle at 84% 135%, transparent 0 calc(var(--so-space-stage-ring) - 1.5px), var(--so-color-stage-line) calc(var(--so-space-stage-ring) - 1px) var(--so-space-stage-ring));';

/** The entry's picture, standing on the opening's foot and cropped by it, as a screen sliding out of the page. */
function screen(b: ContentBuilder, stand: Stand): string {
  const phone = stand === 'phone';
  return b.el('picture-column', 'div', {
    name: 'Picture column', collapseEmpty: true,
    styles: {
      base: { width: phone ? '26rem' : stand === 'wide' ? '58%' : '50%', maxWidth: phone ? '40%' : '100%', flexShrink: 0, alignSelf: 'end', paddingBlockStart: tok('space.2xl'), ...(phone ? {} : { marginInlineEnd: TO_EDGE }) },
      tablet: { width: phone ? '20rem' : 'fill', maxWidth: phone ? '45%' : 'none', ...(phone ? {} : { alignSelf: 'stretch', paddingBlockStart: '0' }) },
      phone: { width: 'fill', maxWidth: 'none', alignSelf: 'stretch', paddingBlockStart: '0' }
    }
  }, [
    b.image('image', { $entry: 'featuredImage' }, {
      name: 'Picture', when: { $entry: 'featuredImage' },
      styles: {
        base: {
          width: '100%', objectFit: 'cover', objectPosition: '0% 0%', shadow: tok('shadow.lg'),
          ...(phone ? { maxHeight: '33rem', customCss: 'border-start-start-radius: var(--so-radius-lg); border-start-end-radius: var(--so-radius-lg)' } : { aspectRatio: '3/2', customCss: 'border-start-start-radius: var(--so-radius-lg)' })
        },
        ...(phone ? { phone: { maxHeight: '26rem' } } : {})
      }
    })
  ]);
}

/** The opening every entry shares: the stage across the page, the title large on it, and the entry's picture standing
 * on its foot at the end. With no picture the title has the row to itself. */
function opening(b: ContentBuilder, eyebrow: { $entry: string }, facts: string[], stand: Stand): string {
  return b.el('header', 'header', { name: 'Opening', styles: { base: { paddingInline: tok('container.gutter'), background: tok('color.stage'), color: tok('color.on-stage'), overflow: 'clip', customCss: RINGS } } }, [
    b.el('header-row', 'div', { name: 'Opening row', styles: {
      base: { layout: 'row', align: 'center', gap: tok('space.2xl'), width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' },
      ...(stand === 'phone' ? {} : { tablet: { layout: 'stack', align: 'stretch', gap: '0' } }),
      phone: { layout: 'stack', align: 'stretch', gap: '0' }
    } }, [
      b.el('header-column', 'div', { name: 'Words', styles: { base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0', maxWidth: '56rem', paddingBlock: tok('space.section') }, phone: { paddingBlock: tok('space.2xl') } } }, [
        b.text('eyebrow', 'p', eyebrow, { name: 'Eyebrow', when: eyebrow, styles: { textStyle: tok('text.eyebrow'), color: QUIET } }),
        b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok(stand === 'wide' ? 'text.h1' : 'text.display') } }),
        b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Lead', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: QUIET, maxWidth: '34rem' } }),
        b.el('meta', 'p', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.lg'), textStyle: tok('text.small'), fontFamily: tok('font.mono'), color: QUIET } } }, facts)
      ]),
      screen(b, stand)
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
const tags = (b: ContentBuilder) => b.rich('tags', { $entry: 'tags.links' }, { name: 'Tags', when: { $entry: 'tags.links' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } });

export const ARTICLE_LAYOUT = collectionLayout(
  { id: 'article', name: 'Article', description: 'The category, title, lead, date, author and reading time on the stage with the picture standing beside them; the text in one reading column; and links to the previous and next entries.', tags: ['blog', 'post', 'news', 'article', 'update'], target: 'entry', kind: 'editorial' },
  (b) => [
    b.el('article', 'article', { name: 'Article' }, [
      opening(b, { $entry: 'categories' }, [dateFact(b), b.text('author', 'span', { $entry: 'author' }, { name: 'Author', when: { $entry: 'author' } }), b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })], 'half'),
      content(b, [body(b), tags(b)]),
      more(b)
    ])
  ]
);

/** A product page: the opening, with the one fact the collection's entries carry (when they carry one) before the
 * reading time, then the text and the next entry. */
const productPage = (id: string, name: string, stand: Stand, fact?: { field: string; name: string }) => (b: ContentBuilder) => [
  b.el(id, 'article', { name }, [
    opening(b, { $entry: 'categories' }, [
      ...(fact ? [b.text(fact.field, 'span', { $entry: `field.${fact.field}` }, { name: fact.name, when: { $entry: `field.${fact.field}` } })] : []),
      b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })
    ], stand),
    content(b, [body(b), tags(b)]),
    more(b)
  ])
];

export const DETAIL_LAYOUT = collectionLayout(
  { id: 'detail', name: 'Product detail', description: 'A use case, workflow or other product page: the title and lead large on the stage with the picture running off the page’s edge beside them, the text in one reading column and links to the next and previous entries.', tags: ['use case', 'workflow', 'product', 'detail'], target: 'entry' },
  productPage('detail', 'Detail', 'wide')
);

export const FEATURE_LAYOUT = collectionLayout(
  { id: 'feature', name: 'Feature', description: 'A feature page: the title and lead large on the stage, where the feature is available (the Availability field) under them and the picture running off the page’s edge beside them, the text in one reading column and links to the next and previous entries.', tags: ['feature', 'product', 'plan', 'availability'], target: 'entry' },
  productPage('feature', 'Feature', 'wide', { field: 'availability', name: 'Where it is available' })
);

/** Where the page's own words start: the content's start edge. */
const FROM_EDGE = 'max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2)';

/** A guide is a manual beside its terminal: the words at the start, and down the whole end side the stage with the
 * command the guide is about and what it prints, in view while the words go by. On a phone the sample comes straight
 * after the title. A guide with no sample shows its picture there; with neither, the words have the page. */
export const GUIDE_LAYOUT = collectionLayout(
  { id: 'guide', name: 'Guide', description: 'A guide beside its terminal: the title, what the guide needs (the Requires field) and the text at the start; and down the end side, on the stage, the command the guide is about (Command) and what it prints (Output), or its picture, in view while the text goes by. Links to the next and previous guides follow the text.', tags: ['guide', 'documentation', 'how to', 'tutorial'], target: 'entry' },
  (b) => {
    const start = { base: { paddingInlineStart: FROM_EDGE, paddingInlineEnd: tok('space.2xl') }, phone: { paddingInline: tok('container.gutter') } };
    const words = (extra: Record<string, unknown>, order: number) => ({ base: { ...start.base, ...extra }, phone: { ...start.phone, customCss: `order: ${order}` } });
    const has = { $entry: 'field.command' };
    return [b.el('guide', 'article', { name: 'Guide', styles: { base: { layout: 'row', align: 'stretch' }, phone: { layout: 'stack' } } }, [
      b.el('manual', 'div', { name: 'Manual', styles: { base: { layout: 'stack', flexGrow: 1, flexBasis: '0', minWidth: '0' }, phone: { customCss: 'display: contents' } } }, [
        b.el('header', 'header', { name: 'Opening', styles: words({ layout: 'stack', gap: tok('space.md'), paddingBlockStart: tok('space.2xl'), paddingBlockEnd: tok('space.lg') }, 1) }, [
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h1'), maxWidth: '18em' } }),
          b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Lead', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.muted'), maxWidth: '34rem' } }),
          b.text('requires', 'p', { $entry: 'field.requires' }, { name: 'What it needs', when: { $entry: 'field.requires' }, styles: { textStyle: tok('text.small'), fontFamily: tok('font.mono'), color: tok('color.muted') } })
        ]),
        b.el('content', 'div', { name: 'Content', styles: words({ paddingBlock: tok('space.lg') }, 3) }, [
          b.el('column', 'div', { name: 'Reading column', styles: { base: { layout: 'stack', gap: tok('space.xl'), maxWidth: tok('container.reading') } } }, [body(b), tags(b)])
        ]),
        b.el('after', 'div', { name: 'After the text', styles: words({}, 4) }, [more(b, true)])
      ]),
      b.el('sample', 'aside', { name: 'Sample', collapseEmpty: true, ariaLabel: 'Sample output', styles: {
        base: { width: '44%', flexShrink: 0, background: tok('color.stage'), color: tok('color.on-stage'), paddingInline: tok('space.xl'), customCss: RINGS },
        phone: { width: 'fill', paddingInline: tok('container.gutter'), customCss: 'order: 2' }
      } }, [
        b.el('terminal', 'div', { name: 'Terminal', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.lg'), position: 'sticky', insetBlockStart: '5rem', paddingBlock: tok('space.2xl'), containerType: 'inline-size' }, phone: { position: 'static', gap: tok('space.md'), paddingBlock: tok('space.xl') } } }, [
          b.text('command', 'p', has, { name: 'Command', when: has, styles: { textStyle: tok('text.h2'), fontFamily: tok('font.mono'), customCss: "overflow-wrap: anywhere; font-size: clamp(var(--so-text-body-size), 100cqi / 16.4, var(--so-text-h2-size)); line-height: 1.3" } }),
          b.text('output', 'div', { $entry: 'field.output' }, { name: 'Output', when: { $entry: 'field.output' }, styles: { fontFamily: tok('font.mono'), whiteSpace: 'pre', overflow: 'auto', customCss: 'font-size: clamp(var(--so-text-small-size) * 0.9, 100cqi / 23.4, var(--so-text-lead-size) * 1.1); line-height: 1.6' } }),
          b.image('image', { $entry: 'featuredImage' }, { name: 'Picture', when: { $entry: 'featuredImage' }, styles: { base: { width: '100%', radius: tok('radius.md') } } })
        ])
      ])
    ])];
  }
);

export const RELEASE_LAYOUT = collectionLayout(
  { id: 'release', name: 'Release note', description: 'A release: the kind of change in mono above the title, which names the version, then the date and version, with a phone screen standing beside them, then what changed in one reading column, with links to the newer and older releases.', tags: ['release', 'changelog', 'version', 'update', 'notes'], target: 'entry' },
  (b) => [
    b.el('release', 'article', { name: 'Release note' }, [
      opening(
        b,
        { $entry: 'field.kind' },
        [dateFact(b), b.text('version', 'span', { $entry: 'field.version' }, { name: 'Version', when: { $entry: 'field.version' } }), b.text('reading-time', 'span', { $entry: 'readingTime' }, { name: 'Reading time', when: { $entry: 'readingTime' } })],
        'phone'
      ),
      content(b, [body(b)]),
      more(b)
    ])
  ]
);

/** A release as a diff (for a tool its readers run from a terminal): the release before it as the line taken out, this
 * one as the line put in, then every change behind its own sign in one gutter. What was added lies on the stage across
 * the page, as added lines do in a diff; what changed and was fixed follows on the page's own ground. The lists are the
 * collection's fields, so each line is a row of its own; the entry's text, if it has any, comes after them. */
export const PATCH_LAYOUT = collectionLayout(
  { id: 'patch', name: 'Release as a diff', description: 'A release note read like a diff: the release before it as the line taken out and this one, large, as the line put in; then each thing added (the Added field) behind a plus, on the stage across the page, and each thing changed or fixed (Changed, Fixed) behind a tilde, with the entry’s text and links to the newer and older releases after them.', tags: ['release', 'changelog', 'version', 'diff', 'developer'], target: 'entry' },
  (b) => {
    // Every sign stands in one column down the page, and every line starts from the one beside it.
    const line = (id: string, tag: 'div' | 'li', sign: string, words: string, size: 'text.display' | 'text.h2' | 'text.h3', styles: Record<string, unknown> = {}) =>
      b.el(id, tag, { name: 'Line', styles: { base: { layout: 'grid', gridTemplate: '5rem minmax(0, 1fr)', align: 'baseline', ...styles }, phone: { gridTemplate: '1.75rem minmax(0, 1fr)' } } }, [
        b.text(`${id}-sign`, 'span', sign, { name: 'Sign', styles: { base: { textStyle: tok(size), fontFamily: tok('font.mono') }, phone: { textStyle: tok(size === 'text.display' ? 'text.h1' : 'text.lead'), fontFamily: tok('font.mono'), customCss: 'font-weight: 700' } } }),
        words
      ]);
    const wide = { layout: 'stack', width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' };
    const changes = (field: 'added' | 'changed' | 'fixed', heading: string, sign: string) => {
      const list = { $entry: `field.${field}` };
      const added = field === 'added';
      const size = added ? 'text.h2' : 'text.h3';
      const row = line(`${field}-line`, 'li', sign, b.text(`${field}-text`, 'p', { $item: 'text' }, { name: 'Change', styles: { base: { textStyle: tok(size), fontFamily: tok('font.mono'), maxWidth: added ? '32em' : '44em', customCss: 'font-weight: 400; overflow-wrap: anywhere; text-wrap: pretty' }, phone: { textStyle: tok('text.lead'), fontFamily: tok('font.mono'), customCss: 'font-weight: 400; overflow-wrap: anywhere' } } }), size);
      (b.nodes as Record<string, GraphNode>)[`${field}-rows`] = { id: `${field}-rows`, kind: 'repeat', name: heading, list, children: [row] } as unknown as GraphNode;
      return b.el(field, 'section', { name: heading, when: list, styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: added ? tok('space.2xl') : tok('space.xl'), ...(added ? { background: tok('color.stage'), color: tok('color.on-stage') } : {}) } } }, [
        b.el(`${field}-column`, 'div', { name: 'Column', styles: { base: { ...wide, gap: tok('space.lg') } } }, [
          b.text(`${field}-heading`, 'h2', heading, { name: 'Heading', styles: { base: { textStyle: tok('text.h4'), paddingInlineStart: '5rem' }, phone: { paddingInlineStart: '1.75rem' } } }),
          b.el(`${field}-list`, 'ul', { name: 'Changes', styles: { base: { layout: 'stack', gap: tok('space.lg'), customCss: 'list-style: none; margin: 0; padding: 0' }, phone: { gap: tok('space.md') } } }, [`${field}-rows`])
        ])
      ]);
    };
    const older = { $entry: 'nextEntry' };
    return [b.el('patch', 'article', { name: 'Release note' }, [
      b.el('header', 'header', { name: 'Opening', styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.2xl') } } }, [
        b.el('header-column', 'div', { name: 'Column', styles: { base: { ...wide, gap: tok('space.md') } } }, [
          b.el('older', 'div', { name: 'The release before', when: older, link: older, styles: { color: tok('color.muted'), minHeight: '44px' } }, [
            line('older-line', 'div', '\u2212', b.text('older-title', 'p', { $entry: 'nextEntry.title' }, { name: 'Its title', styles: { base: { textStyle: tok('text.h3'), fontFamily: tok('font.mono'), customCss: 'font-weight: 400; text-decoration: line-through; text-decoration-thickness: 1px' }, phone: { textStyle: tok('text.body'), fontFamily: tok('font.mono'), customCss: 'text-decoration: line-through; text-decoration-thickness: 1px' } } }), 'text.h3')
          ]),
          line('title-line', 'div', '+', b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { base: { textStyle: tok('text.display'), maxWidth: '20em', customCss: 'overflow-wrap: anywhere; text-wrap: balance' }, phone: { textStyle: tok('text.h1'), customCss: 'overflow-wrap: anywhere' } } }), 'text.display', { color: tok('color.text') }),
          b.text('date', 'p', { $entry: 'publishedAt' }, { name: 'Date', datetime: { $entry: 'publishedAt' }, when: { $entry: 'publishedAt' }, styles: { base: { textStyle: tok('text.small'), fontFamily: tok('font.mono'), color: tok('color.muted'), paddingInlineStart: '5rem' }, phone: { paddingInlineStart: '1.75rem' } } })
        ])
      ]),
      changes('added', 'Added', '+'),
      changes('changed', 'Changed', '~'),
      changes('fixed', 'Fixed', '~'),
      b.el('content', 'div', { name: 'Content', when: { $entry: 'body' }, styles: { base: { paddingInline: tok('container.gutter'), paddingBlock: tok('space.xl') } } }, [
        b.el('column', 'div', { name: 'Column', styles: { base: wide } }, [
          b.el('text-column', 'div', { name: 'Reading column', styles: { base: { maxWidth: tok('container.reading'), marginInlineStart: '5rem' }, phone: { marginInlineStart: '1.75rem' } } }, [body(b)])
        ])
      ]),
      b.el('after', 'div', { name: 'After the notes', styles: { base: { paddingInline: tok('container.gutter') } } }, [
        b.el('after-column', 'div', { name: 'Column', styles: { base: wide } }, [
          b.el('after-text', 'div', { name: 'Beside the signs', styles: { base: { maxWidth: tok('container.reading'), marginInlineStart: '5rem' }, phone: { marginInlineStart: '0' } } }, [more(b, true, ['Newer', 'Older'])])
        ])
      ])
    ])];
  }
);

export const EXAMPLE_LAYOUT = collectionLayout(
  { id: 'example', name: 'Static example', description: 'A hand-written example: the title and lead large on the stage with the picture beside them, a visible note that it is a static example and where it comes from, then the example text in one reading column.', tags: ['example', 'sample', 'demo', 'output', 'walkthrough'], target: 'entry' },
  (b) => [
    b.el('example', 'article', { name: 'Static example' }, [
      // No date: an example shows a format, and is not news. 
      opening(b, { $entry: 'categories' }, [], 'wide'),
      content(b, [
        b.el('provenance', 'aside', { name: 'Provenance', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlock: tok('space.md'), paddingInline: tok('space.lg'), radius: tok('radius.md'), background: tok('color.surface'), border: tok('border.default') } } }, [
          b.text('provenance-label', 'p', 'Static example', { name: 'Label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.text') } }),
          b.text('provenance-text', 'p', { $entry: 'field.provenance' }, { name: 'Where it comes from', when: { $entry: 'field.provenance' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
        ])
      ], 'provenance-', 'space.lg'),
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

export const STATOR_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, DETAIL_LAYOUT, FEATURE_LAYOUT, GUIDE_LAYOUT, RELEASE_LAYOUT, PATCH_LAYOUT, EXAMPLE_LAYOUT, LIST_LAYOUT];
