/**
 * Feature bento (`features.bento`), from PageSugar's `bento-grid-01`: a grid of cards of more than one size, led by a
 * featured card two columns wide and two rows tall with a real picture filling its foot, and the other cards around it.
 *
 * The featured card is its own property rather than the first of the list: the style vocabulary cannot size one item
 * of a repeat by its position or by a field of its own, so the lead is a node of its own with its span written into the
 * design, and every theme draws it. A placement can still widen any other card (Column span and Row span on the Card
 * part, for one card at a time), which is how an author fills a row the cards leave short.
 */
import { P, item, tok } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { headingBlock, headingLevel, layoutAxis, mutedStyles, sectionShell, toneAxis } from './common';

const { managed } = FOUNDATION;

/** A field of the featured card's property. */
const featured = (field: string) => ({ $prop: 'featured', field });

/**
 * A card: a raised fill on its hairline, rounded, clipping the picture at its foot to its corners. The featured card
 * takes the large radius, the others the medium one, so the lead reads as the larger object at a glance.
 */
const card = { layout: 'stack', minWidth: '0px', background: tok('color.surface'), border: tok('border.default'), radius: tok('radius.md'), overflow: 'hidden' } as const;

/**
 * A card's words: the title, its description a step below and an optional text link a step further, padded alike in
 * every card, so the featured card's title and its neighbours' share one line.
 */
const body = {
  base: { layout: 'stack', paddingBlock: tok('space.lg'), paddingInline: tok('space.lg') },
  tablet: { paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') },
  desktop: { paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') }
} as const;

/** On the dark tone a card is a lift of the ground's own ink rather than a white card, so its words keep the tone's colours. */
const DARK_CARD = { base: { background: 'color-mix(in srgb, currentColor 6%, transparent)', border: '1px solid color-mix(in srgb, currentColor 14%, transparent)' } };

/** A thumb-sized text link under a card's description. */
const cardLink = { width: 'fit', minHeight: '44px', justify: 'start', textAlign: 'start', marginBlockStart: tok('space.xs') } as const;

const cardFields = {
  title: P.str('Title', 'Feature'),
  description: P.text('Description', 'Say what this is and who it is for, in a sentence or two.'),
  image: P.image('Picture', ''),
  linkLabel: P.str('Link label', ''),
  link: P.link('Link')
};

export const featuresBento = managed({
  componentId: 'features.bento',
  name: 'Feature bento',
  description:
    'A grid of cards in two sizes: a featured card two columns wide and two rows tall with a large picture, and smaller cards around it, each with a title, description and optional picture and link. Two or five cards beside the featured one fill whole rows.',
  category: 'content',
  tags: ['bento', 'features', 'services', 'grid', 'mosaic', 'highlights', 'what we offer', 'facilities', 'asymmetric'],
  icon: 'layout-grid',
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'Working with us'),
      heading: P.str('Heading', 'One studio, from first sketch to last cushion'),
      headingLevel: headingLevel('h2'),
      lead: P.text('Supporting text', 'What every project with us includes, whichever rooms you start with.')
    }),
    featured: P.object(
      'Featured card',
      {
        title: P.str('Title', 'One designer, start to finish'),
        description: P.text('Description', 'The designer who walks your rooms on the first visit draws the plans, chooses the finishes with you and is there on handover day.'),
        image: P.image('Picture', 'A designer laying fabric and tile samples out on a table'),
        linkLabel: P.str('Link label', ''),
        link: P.link('Link')
      },
      { description: 'Two columns wide and two rows tall, with its picture filling the foot of the card.' }
    ),
    items: P.list(
      'Cards',
      'Card',
      cardFields,
      [
        { title: 'Fixed fees', description: 'Each stage is priced before it starts, so the figure you agree is the figure you pay.', image: { assetId: null, alt: '' }, linkLabel: '', link: { type: 'none', target: '' } },
        { title: 'Drawings any builder can price', description: 'Measured plans and elevations that are yours to keep, whether or not we manage the build.', image: { assetId: null, alt: '' }, linkLabel: '', link: { type: 'none', target: '' } },
        { title: 'Samples at home', description: 'Take fabrics, tiles and timber home for a week and choose them in your own light.', image: { assetId: null, alt: '' }, linkLabel: '', link: { type: 'none', target: '' } },
        { title: 'Trade prices', description: 'Furniture and lighting ordered at trade prices, with every delivery tracked for you.', image: { assetId: null, alt: '' }, linkLabel: '', link: { type: 'none', target: '' } },
        { title: 'A note every Friday', description: 'Through the build: what was done, what comes next and anything we need from you.', image: { assetId: null, alt: '' }, linkLabel: '', link: { type: 'none', target: '' } }
      ],
      { titleField: 'title', min: 2, max: 8 }
    )
  },
  parts: {
    root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    grid: { nodeId: 'grid', label: 'Card grid', styleControls: ['columns', 'gridAutoFlow', 'gap'] },
    featured: { nodeId: 'feature', label: 'Featured card', styleControls: ['background', 'border', 'radius', 'shadow'] },
    featuredImage: { nodeId: 'feature-image', label: 'Featured picture', styleControls: ['objectPosition'] },
    card: { nodeId: 'cell', label: 'Card', styleControls: ['columnSpan', 'rowSpan', 'background', 'border', 'radius', 'shadow'] },
    cardTitle: { nodeId: 'cell-title', label: 'Card title', styleControls: ['textStyle', 'color'] },
    cardImage: { nodeId: 'cell-image', label: 'Card picture', styleControls: ['aspectRatio', 'objectPosition'] }
  },
  variantAxes: {
    tone: (() => {
      const axis = toneAxis(['lead', 'feature-text', 'cell-text']);
      const inverse = axis.options.inverse;
      return { ...axis, options: { ...axis.options, inverse: { ...inverse, styles: { ...inverse.styles, feature: DARK_CARD, cell: DARK_CARD } } } };
    })(),
    layout: layoutAxis({
      default: { label: 'Featured card first' },
      // From desktop the featured card takes the two columns on the end side, and the cards beside it stack in the
      // first. It stays first in the page's order, so a screen reader and the Tab key still meet it first.
      'featured-end': { label: 'Featured card on the end side', styles: { feature: { desktop: { customCss: 'grid-column: 2 / span 2; grid-row: 1 / span 2' } } } }
    })
  },
  examples: [
    {
      description: 'What a garden centre offers, its café leading',
      props: {
        eyebrow: 'Fernhill Garden Centre',
        heading: 'More than plants, and open every day',
        featured: { title: 'The glasshouse café', description: 'Breakfast from 9, lunch until 3, and cakes baked in our own kitchen each morning.', image: { assetId: null, alt: 'Tables among the plants in the glasshouse café' } },
        items: [
          { title: 'Plant clinic', description: 'Bring a sick plant to the help desk on Saturday mornings.' },
          { title: 'Free local delivery', description: 'On orders over 50 within eight miles, most days of the week.' },
          { title: 'Workshops', description: 'Pruning, potting and seed sowing, two hours each, all tools provided.' },
          { title: 'Children’s corner', description: 'A covered play area beside the café, in sight of the tables.' },
          { title: 'Parking', description: 'Free, with spaces by the door for blue badge holders.' }
        ]
      }
    }
  ],
  build: (b) =>
    sectionShell(b, [
      headingBlock(b),
      b.el(
        'grid',
        'ul',
        {
          name: 'Card grid',
          styles: {
            // One column on a phone; from tablet the featured card spans the row and the others pair up beneath it; from
            // desktop it takes two columns and two rows of three. Rows are as tall as their content, so a card grows with
            // its words instead of clipping them, and cards fill the grid in their order (no packing), so what is seen,
            // read and tabbed through agree.
            base: { layout: 'grid', columns: 1, gap: tok('space.md') },
            tablet: { columns: 2 },
            desktop: { columns: 3 }
          }
        },
        [
          b.el('feature', 'li', { name: 'Featured card', styles: { base: { ...card, radius: tok('radius.lg'), columnSpan: '2' }, desktop: { rowSpan: '2' } } }, [
            b.el('feature-body', 'div', { name: 'Featured text', styles: body }, [
              b.text('feature-title', 'h3', featured('title'), { name: 'Title', styles: { textStyle: tok('text.h3') } }),
              b.text('feature-text', 'p', featured('description'), { name: 'Description', when: featured('description'), styles: { ...mutedStyles, maxWidth: '32em', marginBlockStart: tok('space.xs') } }),
              b.link('feature-link', featured('link'), featured('linkLabel'), 'text', { name: 'Link', when: featured('linkLabel'), styles: cardLink })
            ]),
            // The section's one large picture: it fills whatever height the featured card has below its words (at least
            // a generous landscape on its own), cropped to cover.
            b.image('feature-image', featured('image'), {
              name: 'Picture',
              styles: {
                base: { width: 'fill', objectFit: 'cover', aspectRatio: '4/3' },
                tablet: { aspectRatio: '16/9' },
                desktop: { aspectRatio: 'auto', minHeight: '280px', customCss: 'flex: 1 1 0' }
              }
            })
          ]),
          b.repeat('cells', 'items', [
            b.el('cell', 'li', { name: 'Card', styles: card }, [
              b.el('cell-body', 'div', { name: 'Card text', styles: body }, [
                b.text('cell-title', 'h3', item('title'), { name: 'Title', styles: { textStyle: tok('text.h3') } }),
                b.text('cell-text', 'p', item('description'), { name: 'Description', when: item('description'), styles: { ...mutedStyles, maxWidth: '30em', marginBlockStart: tok('space.xs') } }),
                b.link('cell-link', item('link'), item('linkLabel'), 'text', { name: 'Link', when: item('linkLabel'), styles: cardLink })
              ]),
              // A card's picture is optional and sits on its foot, so the pictures in a row start on one line however
              // long each description runs.
              b.image('cell-image', item('image'), { name: 'Picture', when: item('image'), styles: { width: 'fill', aspectRatio: '16/9', objectFit: 'cover', marginBlockStart: 'auto' } })
            ])
          ])
        ]
      )
    ])
});
