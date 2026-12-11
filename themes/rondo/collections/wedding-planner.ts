/**
 * The collection layouts of the Gathered Days kit: one celebration's page, and the celebrations index.
 *
 * A celebration opens with its kind in the marker face, the example note on its own line in plain small text, its
 * title at display size, and a ruled row of facts (setting, season, scope, guests). The cover runs the page's width;
 * below it a rail of a portrait and a square detail stands at the start beside the text, so a landscape, a portrait and
 * a square sit together; the gallery takes the entry's gallery field
 * (squares, portraits and landscapes alike). Every part reads a field and vanishes when the field is empty.
 */
import { tok } from '@catalogue/dsl';
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import { OPENING_RULE, ROW_LINK, WIDTH, archiveClose, archiveLead, archiveList, entryNav, enquiryRow, rowCue, rowFact, rowFacts, rowTitle } from './parts';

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
    description: 'A celebration: its kind, an example note, the title at display size, a ruled row of setting, season, scope and guests, the cover across the page, a portrait and a square detail beside the text, supplier credits, a gallery, an enquiry row and the next and previous celebrations.',
    tags: ['celebration', 'wedding', 'event', 'case study', 'planner'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    // The kind is a short label in the marker face; the example note is a sentence, so it sits on its own line in plain text.
    const meta = b.el('meta', 'div', { name: 'Kind and example note', collapseEmpty: true, styles: { base: { layout: 'stack', gap: tok('space.xs') } } }, [
      b.text('kind', 'p', { $entry: 'categories' }, { name: 'Kind of celebration', when: { $entry: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      b.text('example-note', 'p', { $entry: 'field.exampleNote' }, { name: 'Example note', when: { $entry: 'field.exampleNote' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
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
          base: { layout: 'grid', columns: 4, gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.strong'), borderBlockEnd: tok('border.default'), customCss: 'border-width: 2px 0 1px' },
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
        b.image('cover-image', { $entry: 'featuredImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover' } })
      ])
    ]);

    // The pictures' rail at the start, beside the text: the portrait, then the square detail under it, each the rail's
    // full width, so the rail is as full as the text beside it and three shapes (the cover's landscape, a portrait, a
    // square) sit on one page. The entry has no captions for them, so they carry none. On a phone the two sit side by
    // side above the text. Padded above only: the solid enquiry panel owns the gap at the end. The text keeps to the end
    // of the row, under the excerpt's step, so a celebration with no pictures yet still reads as a stepped column rather
    // than a left half beside nothing.
    const rail = b.el(
      'pictures',
      'div',
      {
        name: 'Pictures',
        collapseEmpty: true,
        styles: { base: { layout: 'stack', gap: tok('space.lg'), width: '34%', flexShrink: 0 }, phone: { layout: 'grid', gridTemplate: '1fr 1fr', gap: tok('space.md'), align: 'start', width: 'fill' } }
      },
      [
        b.el('portrait', 'div', { name: 'Portrait', when: { $entry: 'field.portrait' } }, [
          b.image('portrait-image', { $entry: 'field.portrait' }, { name: 'Portrait picture', styles: { width: 'fill' } })
        ]),
        b.el('detail', 'div', { name: 'Detail', when: { $entry: 'field.detail' } }, [
          b.image('detail-image', { $entry: 'field.detail' }, { name: 'Detail picture', styles: { width: 'fill', aspectRatio: '1 / 1', objectFit: 'cover' } })
        ])
      ]
    );
    const story = b.el('story', 'div', { name: 'Story', styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el(
        'story-row',
        'div',
        {
          name: 'Pictures and text',
          styles: {
            base: { layout: 'row', align: 'start', gap: tok('space.xl'), ...WIDTH },
            phone: { layout: 'stack', gap: tok('space.lg') }
          }
        },
        [
          rail,
          b.el('text-column', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xl'), flexGrow: 1, minWidth: '0', maxWidth: tok('container.reading'), marginInlineStart: 'auto' }, phone: { marginInlineStart: '0' } } }, [
            b.rich('body', { $entry: 'body' }, { name: 'Text', when: { $entry: 'body' } }),
            b.el('credits', 'div', { name: 'Supplier credits', collapseEmpty: true, when: { $entry: 'field.credits' }, styles: { base: { layout: 'stack', gap: tok('space.xs'), paddingBlockStart: tok('space.md'), ...OPENING_RULE } } }, [
              b.text('credits-label', 'p', 'Supplier credits', { name: 'Supplier credits label', styles: { textStyle: tok('text.eyebrow'), color: tok('color.muted') } }),
              b.text('credits-text', 'p', { $entry: 'field.credits' }, { name: 'Supplier credits', styles: { textStyle: tok('text.small') } })
            ])
          ])
        ]
      )
    ]);

    // The gallery is the theme's own Gallery, reading the entry's gallery field; the wrapper lets it vanish when the field is empty.
    const gallery = b.el('gallery', 'div', { name: 'Gallery', when: { $entry: 'field.gallery' }, styles: { base: { paddingBlockStart: tok('space.2xl') } } }, [
      b.place('media.gallery', { eyebrow: 'More pictures', heading: 'The rest of the day', lead: '', images: { $entry: 'field.gallery' } }, { variant: { tone: 'muted' } })
    ]);

    const enquire = enquiryRow(b, 'Planning something like this?', 'Enquire about your date', pageLink('enquire'), true);
    const nav = entryNav(b, 'Next celebration', 'Previous celebration', { label: 'All celebrations', link: collectionLink('celebrations') });

    return [b.el('article', 'article', { name: 'Celebration' }, [opening, cover, story, gallery, enquire, nav])];
  }
);

/**
 * The celebrations index: a stepped lead (the Builder sets the collection's name as the page's h1 above it), then a
 * ruled list, each celebration a row with its picture, kind, its own example note while it has one, title, excerpt,
 * facts and a cue, the whole row one link to its page. The picture steps in from one side; on a phone it
 * sits above the words.
 */
const celebrations = collectionLayout(
  {
    id: 'wedding-planner-celebrations',
    name: 'Celebrations index',
    description: 'The index of celebrations: a stepped lead, then a ruled list of rows, each with its cover, kind, example note, title, excerpt, and setting, season and scope; the whole row is one link to the celebration.',
    tags: ['celebrations', 'index', 'wedding', 'planner'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const words = b.el('row-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.md'), flexGrow: 1, minWidth: '0' } } }, [
      b.text('row-kind', 'p', { $item: 'categories' }, { name: 'Kind', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      // The celebration's own note while it is an example, as on its page: a real one, its note cleared, shows none.
      b.text('row-example-note', 'p', { $item: 'field.exampleNote' }, { name: 'Example note', when: { $item: 'field.exampleNote' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } }),
      rowTitle(b, 'row-title', 'h2', 'text.h2'),
      b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { color: tok('color.muted'), maxWidth: tok('container.reading') } }),
      rowFacts(b, 'row-facts', [rowFact(b, 'row-fact-setting', 'Setting', 'field.setting'), rowFact(b, 'row-fact-season', 'Season', 'field.season'), rowFact(b, 'row-fact-scope', 'Scope', 'field.scope')]),
      rowCue(b, 'row-link', 'Read the celebration')
    ]);
    const picture = b.el('row-picture', 'div', { name: 'Picture', when: { $item: 'cardImage' }, styles: { base: { width: '42%', flexShrink: 0 }, phone: { width: 'fill' } } }, [
      b.image('row-image', { $item: 'cardImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover' } })
    ]);
    const row = b.el(
      'row',
      'article',
      {
        name: 'Celebration',
        ...ROW_LINK,
        styles: {
          base: { layout: 'row', align: 'start', gap: tok('space.xl'), paddingBlock: tok('space.xl'), borderBlockEnd: tok('border.default') },
          phone: { layout: 'stack', gap: tok('space.md') }
        }
      },
      [picture, words]
    );
    return [
      archiveLead(b, 'Weddings, elopements and gatherings: where each was held, when, and how much of it was planned.'),
      archiveList(b, 'Celebrations on this page', row),
      archiveClose(b, 'Planning something like these?', 'Enquire about your date', pageLink('enquire'))
    ];
  }
);

export const WEDDING_PLANNER_COLLECTION_LAYOUTS: CollectionLayout[] = [celebration, celebrations];
