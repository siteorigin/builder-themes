/**
 * Downloads (`block.download`), from PageSugar's `download-link-01`: the files a brochure site shares (a menu, a price
 * list, a form to fill in) as rows that say what each file is before the click. Each row is one link: a small
 * document-shaped tile carrying the file's format, its name with its size under it, an optional line on what is in it,
 * and a download arrow at the end that takes the brand colour while the row is hovered or focused.
 *
 * PageSugar's link is one file in one of three treatments. Here it is a list in one card, because a site rarely has
 * one file to share and a column of single-file cards reads as grey blocks (DESIGN §2: rows, not grey blocks); a list
 * of one is the single file. Its filled-button treatment is any button linked to a document. The format sits in the
 * tile only and the size on the line under the name, so the row's link reads "PDF, Fees and stages, 180 KB" once,
 * with no separator read aloud. A link to a document in the library downloads under the file's own name.
 *
 * The icon set has no download or document glyph, so the arrow is the theme's arrow turned to point down, and the tile
 * is drawn with a hairline rather than an icon.
 */
import { P, TreeBuilder, item, tok } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { headingLevel, mutedStyles } from './common';
import { CARD_CONTROLS, blockTone, card, hairline, oneLine } from './blocks';

const { managed } = FOUNDATION;

const file = (title: string, format: string, size: string, description: string) => ({ title, format, size, description, file: { type: 'none', target: '' } });

/** The row's state colour: the arrow and the name take it while the row is hovered or focused. */
const ROW_STATE = { transition: 'colors', transitionDuration: 150, transitionEasing: 'smooth' } as const;

/**
 * The block tones. On the dark tone the row's hover takes the accent, which the theme keeps readable there, instead of
 * the brand colour. The filled tones keep a transparent border in place of the card's hairline, so a card is the same
 * width inside in every tone and its files go two to a row at the same width.
 */
function tone() {
  const axis = blockTone(['file-size', 'file-description', 'glyph'], ['format']);
  const { muted, inverse } = axis.options;
  const keepBorder = (styles: typeof inverse.styles) => ({ ...styles, root: { base: { ...styles?.root?.base, border: '1px solid transparent' } } });
  const accentOnHover = { 'base:groupHover': { color: tok('color.accent') }, 'base:groupFocus': { color: tok('color.accent') } };
  return {
    ...axis,
    options: {
      ...axis.options,
      muted: { ...muted, styles: keepBorder(muted.styles) },
      inverse: {
        ...inverse,
        styles: { ...keepBorder(inverse.styles), glyph: { ...inverse.styles?.glyph, ...accentOnHover }, 'file-title': accentOnHover }
      }
    }
  };
}

/** A line of text drawn in the tile of a file with no format, so the tile still reads as a page. */
const tileLine = (b: TreeBuilder, id: string, width: string) =>
  b.el(id, 'span', { name: 'Line', styles: { width, height: '1px', background: 'color-mix(in srgb, currentColor 22%, transparent)' } }, []);

export const downloadList = managed({
  componentId: 'block.download',
  name: 'Downloads',
  description:
    'Files to download, such as a menu, a price list or a form, each a row with the file’s format, name and size and an optional line on what is in it. A block: it goes inside a column, a grid cell or a component’s slot.',
  category: 'content',
  tags: ['download', 'file', 'document', 'pdf', 'brochure', 'menu', 'price list', 'form', 'block'],
  icon: 'file-down',
  insertAs: 'element',
  properties: {
    heading: P.str('Heading', 'Before your first visit'),
    headingLevel: headingLevel('h3'),
    files: P.list(
      'Files',
      'File',
      {
        title: P.required(P.str('Name', 'Price list')),
        format: { ...P.str('Format', 'PDF'), description: 'Shown in the file’s tile, such as PDF, DOCX or ZIP. Four letters fit.' },
        size: { ...P.str('Size', ''), description: 'As it should read, such as 240 KB or 2.4 MB.' },
        description: P.text('Description', ''),
        file: { ...P.link('File'), description: 'Choose a document from the library, so it downloads under its own file name.' }
      },
      [
        file('Fees and stages, 2026', 'PDF', '180 KB', 'What each stage costs, what it includes and when it is invoiced.'),
        file('Room-by-room brief', 'DOCX', '64 KB', 'Fill it in before the visit, or bring it with you.'),
        file('A sample set of drawings', 'PDF', '2.4 MB', '')
      ],
      { titleField: 'title', min: 1, max: 12 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Card', styleControls: CARD_CONTROLS },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    list: { nodeId: 'list', label: 'Files', styleControls: ['gap'] },
    tile: { nodeId: 'tile', label: 'File tile', styleControls: ['background', 'border', 'radius'] },
    title: { nodeId: 'file-title', label: 'File name', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: { tone: tone() },
  examples: [
    {
      description: 'A restaurant’s menus, beside its opening hours',
      props: {
        heading: 'Menus',
        files: [
          { title: 'Lunch, Tuesday to Saturday', format: 'PDF', size: '220 KB', description: '' },
          { title: 'Dinner', format: 'PDF', size: '310 KB', description: 'Changes with the season; this one runs to the end of March.' },
          { title: 'Allergens for every dish', format: 'PDF', size: '95 KB', description: '' }
        ]
      }
    }
  ],
  build: (b) =>
    // The list reads the card's width (below).
    b.el('root', 'div', { name: 'Card', styles: { ...card, gap: tok('space.md'), flexGrow: 1, containerType: 'inline-size' } }, [
      b.text('heading', { $prop: 'headingLevel' }, { $prop: 'heading' }, { name: 'Heading', when: { $prop: 'heading' }, styles: { textStyle: tok('text.h3') } }),
      // One file a row; in a card wider than 720px, two, so a file's arrow never sits a page-width from its name.
      b.el('list', 'ul', { name: 'Files', collapseEmpty: true, styles: { base: { layout: 'grid', columns: 1, rowGap: tok('space.xs'), columnGap: tok('space.xl') }, 'cq-wide': { columns: 2 } } }, [
        b.repeat('file-items', 'files', [
          b.el('file-item', 'li', { name: 'File' }, [
            // The whole row is the link (a div while it has nowhere to go), at least a thumb's height, and no wider than
            // keeps its arrow within reach of the name.
            b.el(
              'row',
              'div',
              {
                name: 'Row',
                link: item('file'),
                interactionGroup: true,
                styles: { base: { layout: 'row', align: 'start', gap: tok('space.md'), maxWidth: '36rem', minHeight: '44px', paddingBlock: tok('space.xs') }, 'cq-narrow': { gap: tok('space.sm') } }
              },
              [
                // A page standing on end, as tall as the name and size beside it, with the format at its foot.
                b.el(
                  'tile',
                  'div',
                  {
                    name: 'File tile',
                    styles: {
                      layout: 'stack',
                      justify: 'end',
                      align: 'center',
                      flexShrink: 0,
                      width: '44px',
                      height: '52px',
                      paddingBlockEnd: tok('space.xs'),
                      border: hairline(22),
                      radius: tok('radius.sm'),
                      background: 'color-mix(in srgb, currentColor 3%, transparent)'
                    }
                  },
                  [
                    b.text('format', 'span', item('format'), { name: 'Format', when: item('format'), styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand') } }),
                    b.el('tile-lines', 'span', { name: 'Page lines', unless: item('format'), styles: { layout: 'stack', align: 'start', gap: tok('space.2xs'), width: '24px', marginBlockEnd: tok('space.2xs') } }, [
                      tileLine(b, 'tile-line-1', '100%'),
                      tileLine(b, 'tile-line-2', '100%'),
                      tileLine(b, 'tile-line-3', '60%')
                    ])
                  ]
                ),
                b.el('file-text', 'div', { name: 'Name and details', styles: { layout: 'stack', gap: '0', minWidth: '0', flexGrow: 1 } }, [
                  b.text('file-title', 'p', item('title'), { name: 'Name', styles: { base: { textStyle: tok('text.body'), fontWeight: '600', ...ROW_STATE }, 'base:groupHover': { color: tok('color.brand') }, 'base:groupFocus': { color: tok('color.brand') } } }),
                  b.text('file-size', 'p', item('size'), { name: 'Size', when: item('size'), styles: { textStyle: tok('text.small'), ...mutedStyles, customCss: 'font-variant-numeric: tabular-nums' } }),
                  b.text('file-description', 'p', item('description'), { name: 'Description', when: item('description'), styles: { textStyle: tok('text.small'), ...mutedStyles, maxWidth: '30em', marginBlockStart: tok('space.2xs') } })
                ]),
                // One name line tall, so the arrow stays level with the name's first line however it wraps. Only on a row
                // that goes somewhere: a row without a file promises no download (docs/builder-gaps.md §8: its name still
                // takes the hover colour).
                b.el('glyph-line', 'div', { name: 'Arrow line', when: item('file'), styles: oneLine('text.body') }, [
                  b.icon('glyph', 'arrow-right', {
                    name: 'Download arrow',
                    styles: { base: { width: '20px', height: '20px', rotate: 90, ...mutedStyles, ...ROW_STATE }, 'base:groupHover': { color: tok('color.brand') }, 'base:groupFocus': { color: tok('color.brand') } }
                  })
                ])
              ]
            )
          ])
        ])
      ])
    ])
});
