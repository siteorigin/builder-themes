/**
 * The collection layouts of the Gathered Days kit: one celebration's page, and the celebrations index.
 *
 * A celebration opens with a mono note (the example mark, then its kind), its title at display size, and a ruled row
 * of facts (setting, season, scope, guests). The cover runs the page's width; below it a portrait picture stands
 * beside the text, so a landscape and a portrait picture sit together; the gallery takes the entry's gallery field
 * (squares, portraits and landscapes alike). Every part reads a field and vanishes when the field is empty.
 */
import { tok } from '@catalogue/dsl';
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, pageLink } from '@catalogue/content-dsl';

/** A link that fills a 44px tap target, its words centred in it. */
const TAP_TARGET = 'display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px';

/** The page's width, centred, inside the section's gutter. */
const WIDTH = { width: 'fill', maxWidth: tok('container.content'), marginInline: 'auto' } as const;

const FACTS = [
  ['setting', 'Setting'],
  ['season', 'Season'],
  ['scope', 'Scope'],
  ['guestCount', 'Guests']
] as const;

const celebration = collectionLayout(
  {
    id: 'wedding-planner-celebration',
    name: 'Celebration',
    description: 'A celebration: a mono example note, the title at display size, a ruled row of setting, season, scope and guests, the cover across the page, a portrait picture beside the text, supplier credits, a gallery and links to the next and previous celebrations.',
    tags: ['celebration', 'wedding', 'event', 'case study', 'planner'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    const meta = b.el('meta', 'p', { name: 'Example note and kind', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, columnGap: tok('space.md'), textStyle: tok('text.eyebrow'), color: tok('color.muted') } } }, [
      b.text('example-note', 'span', { $entry: 'field.exampleNote' }, { name: 'Example note', when: { $entry: 'field.exampleNote' }, styles: { color: tok('color.brand') } }),
      b.text('kind', 'span', { $entry: 'categories' }, { name: 'Kind of celebration', when: { $entry: 'categories' } })
    ]);
    const excerpt = b.el('excerpt-step', 'div', { name: 'Excerpt', collapseEmpty: true, styles: { base: { width: '58%', marginInlineStart: 'auto' }, phone: { width: 'fill' } } }, [
      b.text('excerpt', 'p', { $entry: 'excerpt' }, { name: 'Excerpt', when: { $entry: 'excerpt' }, styles: { textStyle: tok('text.lead'), color: tok('color.text') } })
    ]);
    const fact = (field: string, label: string) =>
      b.el(`fact-${field}`, 'div', { name: label, when: { $entry: `field.${field}` }, styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
        b.text(`fact-${field}-label`, 'dt', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
        b.text(`fact-${field}-value`, 'dd', { $entry: `field.${field}` }, { name: label, styles: { textStyle: tok('text.h4'), marginInline: '0' } })
      ]);
    const facts = b.el(
      'facts',
      'dl',
      {
        name: 'Facts',
        collapseEmpty: true,
        styles: {
          base: { layout: 'grid', columns: 4, gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.strong'), borderBlockEnd: tok('border.default') },
          tablet: { columns: 2 },
          phone: { columns: 1 }
        }
      },
      FACTS.map(([field, label]) => fact(field, label))
    );
    const opening = b.el('opening', 'header', { name: 'Opening', styles: { base: { paddingBlockStart: tok('space.3xl'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('opening-column', 'div', { name: 'Opening column', styles: { base: { layout: 'stack', gap: tok('space.xl'), ...WIDTH } } }, [
        b.el('heading-group', 'div', { name: 'Heading', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
          meta,
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.display') } })
        ]),
        excerpt,
        facts
      ])
    ]);

    const cover = b.el('cover', 'div', { name: 'Cover', when: { $entry: 'featuredImage' }, styles: { base: { paddingInline: tok('container.gutter') } } }, [
      b.el('cover-frame', 'div', { name: 'Cover frame', styles: { base: { ...WIDTH } } }, [
        b.image('cover-image', { $entry: 'featuredImage' }, { name: 'Cover', styles: { width: 'fill' } })
      ])
    ]);

    const story = b.el('story', 'div', { name: 'Story', styles: { base: { paddingBlock: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el(
        'story-row',
        'div',
        {
          name: 'Portrait and text',
          styles: {
            base: { layout: 'row', align: 'start', gap: tok('space.xl'), ...WIDTH },
            phone: { layout: 'stack', gap: tok('space.lg') }
          }
        },
        [
          b.el('portrait', 'div', { name: 'Portrait', when: { $entry: 'field.portrait' }, styles: { base: { width: '34%', flexShrink: 0 }, phone: { width: 'fill' } } }, [
            b.image('portrait-image', { $entry: 'field.portrait' }, { name: 'Portrait picture', styles: { width: 'fill' } })
          ]),
          b.el('text-column', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xl'), flexGrow: 1, minWidth: '0', maxWidth: tok('container.reading') } } }, [
            b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
            b.el('credits', 'div', { name: 'Supplier credits', collapseEmpty: true, when: { $entry: 'field.credits' }, styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlockStart: tok('space.md'), borderBlockStart: tok('border.strong') } } }, [
              b.text('credits-label', 'p', 'Supplier credits', { name: 'Supplier credits label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
              b.text('credits-text', 'p', { $entry: 'field.credits' }, { name: 'Supplier credits', styles: { textStyle: tok('text.small') } })
            ])
          ])
        ]
      )
    ]);

    // The detail picture (a square) steps in from the right, beside the portrait and the cover above it: three shapes on one page.
    const detail = b.el('detail', 'div', { name: 'Detail', when: { $entry: 'field.detail' }, styles: { base: { paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('detail-frame', 'div', { name: 'Detail frame', styles: { base: { ...WIDTH } } }, [
        b.el('detail-step', 'div', { name: 'Detail step', styles: { base: { width: '40%', marginInlineStart: 'auto' }, phone: { width: 'fill' } } }, [
          b.image('detail-image', { $entry: 'field.detail' }, { name: 'Detail picture', styles: { width: 'fill' } })
        ])
      ])
    ]);

    // The gallery is the theme's own Gallery, reading the entry's gallery field; the wrapper lets it vanish when the field is empty.
    const gallery = b.el('gallery', 'div', { name: 'Gallery', when: { $entry: 'field.gallery' } }, [
      b.place('media.gallery', { eyebrow: 'More pictures', heading: 'The rest of the day', lead: '', images: { $entry: 'field.gallery' } }, { variant: { tone: 'muted' } })
    ]);

    const enquire = b.el('enquire', 'div', { name: 'Enquire', styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('enquire-row', 'div', { name: 'Enquire row', styles: { base: { layout: 'row', wrap: true, align: 'center', justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.default'), ...WIDTH } } }, [
        b.text('enquire-text', 'p', 'Planning something like this?', { name: 'Enquire text', styles: { textStyle: tok('text.h3') } }),
        b.link('enquire-link', pageLink('enquire'), 'Enquire about your date', 'primary', { name: 'Enquire' })
      ])
    ]);

    const nav = b.el('more', 'nav', { name: 'Previous and next', ariaLabel: { $entry: 'entryNavLabel' }, collapseEmpty: true, styles: { base: { paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('more-row', 'div', { name: 'Links', collapseEmpty: true, styles: { base: { layout: 'row', wrap: true, justify: 'space-between', gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.strong'), ...WIDTH } } }, [
        b.link('prev', { $entry: 'prevEntry' }, { $entry: 'prevEntry.label' }, 'link', { name: 'Previous celebration', when: { $entry: 'prevEntry' }, styles: { customCss: TAP_TARGET } }),
        b.link('next', { $entry: 'nextEntry' }, { $entry: 'nextEntry.label' }, 'link', { name: 'Next celebration', when: { $entry: 'nextEntry' }, styles: { customCss: TAP_TARGET } })
      ])
    ]);

    return [b.el('article', 'article', { name: 'Celebration' }, [opening, cover, story, detail, gallery, enquire, nav])];
  }
);

/**
 * The celebrations index: the page's heading and a ruled list, each celebration a row with its picture, kind, title,
 * its facts and its excerpt. The picture steps in from one side; on a phone it sits above the words.
 */
const celebrations = collectionLayout(
  {
    id: 'wedding-planner-celebrations',
    name: 'Celebrations index',
    description: 'The index of celebrations: a heading, then a ruled list of rows, each with its cover, kind, title, setting, season and scope, and excerpt.',
    tags: ['celebrations', 'index', 'wedding', 'planner'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const fact = (field: string, label: string) =>
      b.el(`row-fact-${field}`, 'div', { name: label, when: { $item: `field.${field}` }, styles: { base: { layout: 'row', gap: tok('space.sm') } } }, [
        b.text(`row-fact-${field}-label`, 'dt', label, { name: `${label} label`, styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
        b.text(`row-fact-${field}-value`, 'dd', { $item: `field.${field}` }, { name: label, styles: { textStyle: tok('text.small'), marginInline: '0' } })
      ]);
    const words = b.el('row-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.sm'), flexGrow: 1, minWidth: '0' } } }, [
      b.text('row-kind', 'p', { $item: 'categories' }, { name: 'Kind', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      b.text('row-title', 'h2', { $item: 'title' }, { name: 'Title', styles: { textStyle: tok('text.h2') } }),
      b.el('row-facts', 'dl', { name: 'Facts', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.2xs') } } }, [
        fact('setting', 'Setting'),
        fact('season', 'Season'),
        fact('scope', 'Scope')
      ]),
      b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { color: tok('color.muted') } }),
      b.link('row-link', { $item: 'entryLink' }, 'Read the celebration', 'link', { name: 'Read the celebration', styles: { customCss: TAP_TARGET } })
    ]);
    const picture = b.el('row-picture', 'div', { name: 'Picture', when: { $item: 'cardImage' }, styles: { base: { width: '46%', flexShrink: 0 }, phone: { width: 'fill' } } }, [
      b.image('row-image', { $item: 'cardImage' }, { name: 'Cover', styles: { width: 'fill' } })
    ]);
    const row = b.el(
      'row',
      'article',
      {
        name: 'Celebration',
        styles: {
          base: { layout: 'row', align: 'start', gap: tok('space.xl'), paddingBlock: tok('space.xl'), borderBlockStart: tok('border.strong') },
          phone: { layout: 'stack', gap: tok('space.md') }
        }
      },
      [picture, words]
    );
    // The loop renders no element of its own (a list cannot take styles): the section around it holds the rows to the page width.
    (b.nodes as Record<string, unknown>)['rows'] = { id: 'rows', kind: 'repeat', name: 'Celebrations on this page', list: { $archive: true }, children: [row] };
    const list = b.el('rows-list', 'div', { name: 'Celebrations list', styles: { base: { layout: 'stack', ...WIDTH, borderBlockEnd: tok('border.strong') } } }, ['rows']);
    const section = b.el('rows-section', 'section', { name: 'Celebrations', styles: { base: { paddingBlockEnd: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [list]);
    const intro = b.place('intro.page', { eyebrow: 'Celebrations', heading: 'Days we have planned', lead: 'Three example celebrations, written to show how a page for your own days would read: the place, the season, how much we held, and the day in pictures. The people and the days are invented.' });
    return [intro, section];
  }
);

export const WEDDING_PLANNER_COLLECTION_LAYOUTS: CollectionLayout[] = [celebration, celebrations];
