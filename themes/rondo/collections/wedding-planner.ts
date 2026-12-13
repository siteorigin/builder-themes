/**
 * The collection layouts of the Gathered Days kit: one celebration's page, and the celebrations index.
 *
 * A celebration opens on its pictures, the cover and a portrait edge to edge, then its kind, the example note on its own
 * line, its title at display size, and a ruled row of facts (setting, season, scope, guests). Then a picture from among
 * the guests, from edge to edge, a line from the day and the text; the detail joined to a field with one piece of the
 * planning; and a last picture with how the day closed. Without the planning, the detail stands beside the text. The
 * gallery takes the entry's gallery field (squares, portraits and landscapes alike). Every part reads a field and
 * vanishes when the field is empty.
 */
import { tok } from '@catalogue/dsl';
import type { CollectionLayout } from '@catalogue/content';
import { collectionLayout, collectionLink, pageLink } from '@catalogue/content-dsl';
import { OPENING_RULE, ROW_LINK, WIDTH, archiveClose, archiveLead, archiveList, entryNav, enquiryRow, rowTitle } from './parts';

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
    description: 'A celebration: its cover and a portrait edge to edge, then its kind, an example note, the title at display size, a ruled row of setting, season, scope and guests, a picture from among the guests, a line from the day and the text, a detail joined to one piece of the planning, a last picture with how the day closed, supplier credits, a gallery, an enquiry row and the next and previous celebrations.',
    tags: ['celebration', 'wedding', 'event', 'case study', 'planner'],
    target: 'entry',
    kind: 'structured'
  },
  (b) => {
    // The kind is a short label in the label face; the example note is a sentence, so it sits on its own line in plain text.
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
          base: { layout: 'grid', columns: 4, gap: tok('space.lg'), paddingBlock: tok('space.lg'), borderBlockStart: tok('border.strong'), borderBlockEnd: tok('border.default'), customCss: 'border-width: var(--so-space-rule) 0 1px' },
          tablet: { columns: 2 },
          phone: { columns: 1 }
        }
      },
      FACTS.map(([field, label]) => fact(field, label))
    );
    const opening = b.el('opening', 'header', { name: 'Opening', styles: { base: { paddingBlockStart: tok('space.xl'), paddingBlockEnd: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('opening-column', 'div', { name: 'Opening column', styles: { base: { layout: 'stack', gap: tok('space.xl'), ...WIDTH } } }, [
        b.el('heading-group', 'div', { name: 'Heading', styles: { base: { layout: 'stack', gap: tok('space.md') } } }, [
          meta,
          b.text('title', 'h1', { $entry: 'title' }, { name: 'Title', styles: { textStyle: tok('text.display') } })
        ]),
        excerpt,
        facts
      ])
    ]);

    // Two pictures edge to edge under the header, the cover two thirds of the page and the portrait the rest, the same
    // height; either alone takes the whole width.
    const cover = b.el('cover', 'div', { name: 'Pictures', collapseEmpty: true, styles: { base: { layout: 'row', gap: '0' }, phone: { layout: 'stack' } } }, [
      b.el('cover-frame', 'div', { name: 'Cover', when: { $entry: 'featuredImage' }, styles: { base: { minWidth: '0', customCss: 'flex: 2 1 0' }, phone: { customCss: 'flex: none' } } }, [
        b.image('cover-image', { $entry: 'featuredImage' }, { name: 'Cover', styles: { width: 'fill', aspectRatio: '3 / 2', objectFit: 'cover' } })
      ]),
      b.el('portrait', 'div', { name: 'Portrait', when: { $entry: 'field.portrait' }, styles: { base: { minWidth: '0', customCss: 'flex: 1 1 0' }, phone: { hidden: true } } }, [
        b.image('portrait-image', { $entry: 'field.portrait' }, { name: 'Portrait picture', styles: { width: 'fill', aspectRatio: '3 / 4', objectFit: 'cover' } })
      ])
    ]);

    // A picture from edge to edge, tall on a phone, so the people in it stay people.
    const wide = (id: string, field: string, name: string) =>
      b.el(id, 'div', { name, when: { $entry: `field.${field}` } }, [
        b.image(`${id}-image`, { $entry: `field.${field}` }, { name, styles: { base: { width: 'fill', aspectRatio: '2 / 1', objectFit: 'cover' }, phone: { aspectRatio: '4 / 5' } } })
      ]);
    // The line the day is remembered by, in display type, a step in from the start; the text follows under the excerpt's step.
    const line = b.el('line', 'div', { name: 'A line from the day', when: { $entry: 'field.arrivalLine' }, styles: { base: { paddingBlockStart: tok('space.2xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('line-column', 'div', { name: 'A line from the day (content)', styles: { base: { ...WIDTH } } }, [
        b.text('line-text', 'p', { $entry: 'field.arrivalLine' }, { name: 'Line', styles: { base: { textStyle: tok('text.h1'), maxWidth: '18em', textWrap: 'balance' } } })
      ])
    ]);
    // Square, and as tall as the field beside it when its words run longer.
    const square = { base: { width: 'fill', aspectRatio: '1 / 1', objectFit: 'cover', minHeight: '100%' } } as const;
    const planning = b.el('planning', 'div', { name: 'Planning', when: { $entry: 'field.planningLine' }, styles: { base: { layout: 'grid', gridTemplate: '1fr 2fr', gap: '0', marginBlockStart: tok('space.3xl') }, phone: { gridTemplate: '1fr', marginBlockStart: tok('space.2xl') } } }, [
      b.el('planning-pictures', 'div', { name: 'Detail', collapseEmpty: true, styles: { base: { layout: 'row', gap: '0', minWidth: '0' } } }, [
        b.el('planning-detail', 'div', { name: 'Detail', when: { $entry: 'field.detail' }, styles: { base: { minWidth: '0', customCss: 'flex: 1 1 0' } } }, [
          b.image('planning-detail-image', { $entry: 'field.detail' }, { name: 'Detail picture', styles: square })
        ]),
        // The opening shows one picture on a phone; its second comes here, beside the detail.
        b.el('planning-portrait', 'div', { name: 'Portrait on a phone', when: { $entry: 'field.portrait' }, styles: { base: { hidden: true, minWidth: '0', customCss: 'flex: 1 1 0' }, phone: { hidden: false } } }, [
          b.image('planning-portrait-image', { $entry: 'field.portrait' }, { name: 'Portrait picture', styles: square })
        ])
      ]),
      b.el('planning-field', 'div', { name: 'Planning field', styles: { base: { layout: 'stack', justify: 'center', gap: tok('space.md'), minWidth: '0', paddingBlock: tok('space.2xl'), paddingInline: tok('space.3xl'), background: tok('color.field'), color: tok('color.on-field') }, tablet: { paddingInline: tok('space.xl') }, phone: { paddingInline: tok('container.gutter') } } }, [
        b.text('planning-line', 'h2', { $entry: 'field.planningLine' }, { name: 'Planning line', styles: { base: { textStyle: tok('text.h2'), color: 'inherit', textWrap: 'balance' } } }),
        b.text('planning-text', 'p', { $entry: 'field.planningText' }, { name: 'Planning text', when: { $entry: 'field.planningText' }, styles: { base: { textStyle: tok('text.lead'), color: 'inherit', maxWidth: '32em' } } })
      ])
    ]);
    const closing = b.el('closing', 'div', { name: 'Close of the day', when: { $entry: 'field.closingText' }, styles: { base: { paddingBlockStart: tok('space.xl'), paddingInline: tok('container.gutter') } } }, [
      b.el('closing-column', 'div', { name: 'Close of the day (content)', styles: { base: { ...WIDTH } } }, [
        b.text('closing-text', 'p', { $entry: 'field.closingText' }, { name: 'Close of the day', styles: { base: { textStyle: tok('text.lead'), maxWidth: '34em' } } })
      ])
    ]);

    // Without a piece of planning, the detail in a rail at the start, beside the text. The text keeps to the end of the row, under the excerpt's
    // step, so a celebration with no pictures yet still reads as a stepped column rather than a half beside nothing.
    const rail = b.el(
      'pictures',
      'div',
      {
        name: 'Pictures',
        collapseEmpty: true,
        styles: { base: { layout: 'stack', gap: tok('space.lg'), width: '34%', flexShrink: 0 }, phone: { width: 'fill' } }
      },
      [
        b.el('detail', 'div', { name: 'Detail', when: { $entry: 'field.detail' }, unless: { $entry: 'field.planningLine' } }, [
          b.image('detail-image', { $entry: 'field.detail' }, { name: 'Detail picture', styles: { width: 'fill', aspectRatio: '3 / 4', objectFit: 'cover' } })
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

    const enquire = enquiryRow(b, 'Where are you imagining the table?', 'Enquire about your date', pageLink('enquire'), 'field');
    const nav = entryNav(b, 'Next celebration', 'Previous celebration', { label: 'All celebrations', link: collectionLink('celebrations') }, 'pair');

    return [b.el('article', 'article', { name: 'Celebration' }, [cover, opening, wide('arrival', 'arrivalImage', 'Among the guests'), line, story, planning, wide('close-of-day', 'closingImage', 'Close of the day'), closing, gallery, enquire, nav])];
  }
);

/**
 * The celebrations index: a stepped lead (the Builder sets the collection's name as the page's h1 above it), then tall
 * pictures three to a line from edge to edge, each over its title, kind, excerpt and its own example note while it has
 * one, the whole card one link to its page. A phone mounts each picture in two album corners, its words centred under it.
 */
const celebrations = collectionLayout(
  {
    id: 'wedding-planner-celebrations',
    name: 'Celebrations index',
    description: 'The index of celebrations: a stepped lead, then tall pictures three to a line, each over its title, kind, excerpt and example note; the whole card is one link to the celebration.',
    tags: ['celebrations', 'index', 'wedding', 'planner'],
    target: 'archive',
    kind: 'structured'
  },
  (b) => {
    const words = b.el('row-words', 'div', { name: 'Text', styles: { base: { layout: 'stack', gap: tok('space.xs'), flexGrow: 1, minWidth: '0', paddingInlineStart: tok('container.gutter'), paddingInlineEnd: tok('space.md') }, tablet: { paddingInline: tok('space.sm') }, phone: { align: 'center', textAlign: 'center', paddingInline: tok('container.gutter') } } }, [
      rowTitle(b, 'row-title', 'h2', 'text.h2'),
      b.text('row-kind', 'p', { $item: 'categories' }, { name: 'Kind', when: { $item: 'categories' }, styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
      b.text('row-excerpt', 'p', { $item: 'excerpt' }, { name: 'Excerpt', when: { $item: 'excerpt' }, styles: { flexGrow: 1, maxWidth: tok('container.reading') } }),
      // The celebration's own note while it is an example, as on its page: a real one, its note cleared, shows none.
      b.text('row-example-note', 'p', { $item: 'field.exampleNote' }, { name: 'Example note', when: { $item: 'field.exampleNote' }, styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
    ]);
    // The cover, cropped tall (square on a phone, where it is held into the page by two green album corners, cut out of the picture): the place is
    // what tells one celebration from another. Its portrait when it has no cover.
    const tall = { base: { width: 'fill', aspectRatio: '3 / 4', objectFit: 'cover' }, phone: { aspectRatio: '1 / 1', clipPath: 'polygon(16% 0, 100% 0, 100% 84%, 84% 100%, 0 100%, 0 16%)' } } as const;
    const picture = b.el('row-picture', 'div', { name: 'Picture', collapseEmpty: true, styles: { phone: { background: tok('color.brand'), customCss: 'margin-inline: var(--so-container-gutter)' } } }, [
      b.image('row-portrait', { $item: 'field.portrait' }, { name: 'Portrait', when: { $item: 'field.portrait' }, unless: { $item: 'cardImage' }, styles: tall }),
      b.image('row-image', { $item: 'cardImage' }, { name: 'Cover', when: { $item: 'cardImage' }, styles: tall })
    ]);
    const row = b.el(
      'row',
      'article',
      {
        name: 'Celebration',
        ...ROW_LINK,
        styles: {
          base: { layout: 'stack', gap: tok('space.md'), minWidth: '0' }
        }
      },
      [picture, words]
    );
    return [
      archiveLead(b, 'Weddings, elopements and gatherings: where each was held, when, and how much of it was planned.'),
      archiveList(b, 'Celebrations on this page', row, { base: { layout: 'grid', columns: 3, columnGap: tok('space.2xs'), rowGap: tok('space.2xl') }, phone: { columns: 1, rowGap: tok('space.2xl') } }, true),
      archiveClose(b, 'Save us a dance.', 'Enquire about your date', pageLink('enquire'), 'line')
    ];
  }
);

export const WEDDING_PLANNER_COLLECTION_LAYOUTS: CollectionLayout[] = [celebration, celebrations];
