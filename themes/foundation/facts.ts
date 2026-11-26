/**
 * Key facts (`block.facts`), from PageSugar's `key-value-display-01`: labels and their values as a description list,
 * for opening hours, a course's details, a property's specification or what a service includes. The move is a dense
 * hairline list with a quiet first column: each label in the muted ink in a column of its own, its value in the text
 * colour beside it on the same first line, a hairline above each pair and one under the last.
 *
 * Every row is a grid of its own with the same label column, so the values share one start edge down the list without
 * a subgrid; in a card narrower than 480px the label goes above its value. Values keep tabular numerals so times and
 * prices line up, and keep the line breaks their author typed. A value with a link shows as a link. A value left empty
 * shows a dash, so a row never reads as a label with nothing after it.
 *
 * PageSugar's announced empty marker ("Not provided" for screen readers) needs visually hidden text, which a managed
 * definition cannot set apart from the dash (docs/builder-gaps.md §16), so a screen reader hears the dash.
 */
import { P, item, tok } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { headingLevel, layoutAxis, mutedStyles } from './common';
import { CARD_CONTROLS, blockTone, card, hairline } from './blocks';

const { managed } = FOUNDATION;

const fact = (label: string, value: string) => ({ label, value, link: { type: 'none', target: '' } });

/** A hairline in the ink of whatever ground the list sits on. */
const RULE = hairline(14);

/** The inline layout's two columns: the labels' column, then the values in the rest. */
const INLINE = { layout: 'grid', gridTemplate: '10rem minmax(0, 1fr)', columnGap: tok('space.lg'), rowGap: '0' } as const;

/** Label over value, close: the stacked and grid layouts' rows at every width. */
const STACK = { layout: 'stack', rowGap: tok('space.2xs') } as const;

/** A pair in the grid layout, from a medium card: two rows of the list's grid, label over value. */
const PAIR = { layout: 'grid', gridTemplate: 'minmax(0, 1fr)', rowGap: tok('space.2xs'), customCss: 'grid-row: span 2; grid-template-rows: subgrid' } as const;

/** The value's type: the body style in the text colour, with numerals that line up and the author's line breaks. */
const VALUE = { textStyle: tok('text.body'), minWidth: '0', customCss: 'font-variant-numeric: tabular-nums; white-space: pre-line' } as const;

export const factList = managed({
  componentId: 'block.facts',
  name: 'Key facts',
  description:
    'Labels and their values as a list, such as opening hours, a course’s details or what a service includes, each value optionally a link. Set with the labels beside the values, above them, or as a grid of pairs. A block: it goes inside a column, a grid cell or a component’s slot.',
  category: 'content',
  tags: ['facts', 'details', 'hours', 'opening hours', 'specification', 'key value', 'at a glance', 'summary', 'list', 'block'],
  icon: 'list',
  insertAs: 'element',
  properties: {
    heading: P.str('Heading', 'A consultation at a glance'),
    headingLevel: headingLevel('h3'),
    items: P.list(
      'Facts',
      'Fact',
      {
        label: P.required(P.str('Label', 'Label')),
        value: P.text('Value', 'Value'),
        link: { ...P.link('Link'), description: 'Makes the value a link, such as a telephone number or a map.' }
      },
      [
        fact('Fee', '$350, fixed'),
        fact('Time in your home', 'Two hours'),
        fact('What you receive', 'A written summary and budget guidance, within the week'),
        fact('Studio hours', 'Monday to Friday, 9am – 5pm')
      ],
      { titleField: 'label', min: 1, max: 16 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Card', styleControls: CARD_CONTROLS },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    row: { nodeId: 'row', label: 'Fact', styleControls: ['gridTemplate', 'paddingBlock', 'border'] },
    label: { nodeId: 'label', label: 'Label', styleControls: ['textStyle', 'color'] },
    value: { nodeId: 'value', label: 'Value', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: {
    tone: blockTone(['label', 'empty'], []),
    layout: layoutAxis({
      default: { label: 'Labels beside values' },
      // Each label sits close over its value, so a list of long values reads down one column.
      stacked: { label: 'Labels above values', styles: { row: { base: { layout: 'stack', gap: tok('space.2xs') }, 'cq-medium': STACK, 'cq-wide': STACK } } },
      // Pairs, label over value, in one column in a narrow card, two in a medium one and three in a wide one, each pair
      // under its own hairline; the list's closing rule goes, since the pairs do not end on one line. Side by side, each
      // pair takes two rows of the list's grid (Custom CSS: there is no row template, so no subgrid), so the values of a
      // row of pairs start on one line however far a label wraps.
      grid: {
        label: 'Grid of pairs',
        styles: {
          list: { base: { layout: 'grid', columns: 1, columnGap: tok('space.xl'), borderBlockEnd: '0' }, 'cq-medium': { columns: 2 }, 'cq-wide': { columns: 3 } },
          row: { base: { layout: 'stack', gap: tok('space.2xs') }, 'cq-medium': PAIR, 'cq-wide': PAIR }
        }
      }
    })
  },
  examples: [
    {
      description: 'A dental practice’s opening hours beside its address',
      props: {
        heading: 'Opening hours',
        items: [
          { label: 'Monday to Thursday', value: '8am – 8pm' },
          { label: 'Friday', value: '8am – 5pm' },
          { label: 'Saturday', value: '9am – 1pm' },
          { label: 'Sunday', value: 'Closed' },
          { label: 'Emergencies', value: '+1 555 0177', link: { type: 'tel', target: '+15550177' } }
        ]
      }
    }
  ],
  build: (b) =>
    // The rows read the card's width (below).
    b.el('root', 'div', { name: 'Card', styles: { ...card, gap: tok('space.md'), flexGrow: 1, containerType: 'inline-size' } }, [
      b.text('heading', { $prop: 'headingLevel' }, { $prop: 'heading' }, { name: 'Heading', when: { $prop: 'heading' }, styles: { textStyle: tok('text.h3'), maxWidth: '32em', customCss: 'text-wrap: balance' } }),
      b.el('list', 'dl', { name: 'Facts', collapseEmpty: true, styles: { layout: 'stack', gap: '0', borderBlockEnd: RULE } }, [
        b.repeat('facts', 'items', [
          b.el(
            'row',
            'div',
            {
              name: 'Fact',
              // Label over value in a narrow card; beside it from 480px. Both on the body style, so their first lines
              // share a baseline however either wraps.
              styles: {
                base: { layout: 'stack', gap: tok('space.2xs'), paddingBlock: tok('space.sm'), borderBlockStart: RULE },
                'cq-medium': INLINE,
                'cq-wide': INLINE
              }
            },
            [
              b.text('label', 'dt', item('label'), { name: 'Label', styles: { textStyle: tok('text.body'), ...mutedStyles, minWidth: '0' } }),
              b.el('value-cell', 'dd', { name: 'Value', styles: { minWidth: '0', maxWidth: '30em' } }, [
                b.text('value', 'span', item('value'), { name: 'Value text', when: item('value'), unless: item('link'), styles: VALUE }),
                // An inline link, only while it has words to show: its block padding makes a 44px target without moving the
                // line it sits on.
                b.el('value-link-wrap', 'span', { name: 'Value link', when: item('value'), collapseEmpty: true }, [
                  b.link('value-link', item('link'), item('value'), 'link', { name: 'Value link', when: item('link'), styles: { ...VALUE, textAlign: 'start', paddingBlock: tok('space.sm') } })
                ]),
                // A dash in the muted ink stands in for a value left empty.
                b.text('empty', 'span', '—', { name: 'No value', unless: item('value'), styles: { textStyle: tok('text.body'), ...mutedStyles } })
              ])
            ]
          )
        ])
      ])
    ])
});
