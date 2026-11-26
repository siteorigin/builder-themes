/**
 * Foundation's blocks: compact components made to sit inside a layout (a column, a Bento grid's cell, a component's
 * slot) rather than stand as one of a page's sections. None has a section's full-bleed root, its vertical padding or
 * its page-width container: each is one card that fills the width it is given. They insert as elements
 * (`insertAs: 'element'`), so Insert puts one into the selected column, and one dropped between a page's sections
 * gets a Section of its own around it.
 */
import type { ResponsiveStyles, StyleValue, VariantAxis } from '@shared/types';
import { P, tok } from '@catalogue/dsl';
import { FOUNDATION } from './pack';
import { eyebrowStyles, headingLevel, mutedStyles } from './common';

const { managed } = FOUNDATION;

/** A block's card: padded, on the surface colour, with the theme's border and corners. */
export const card = { layout: 'stack', gap: tok('space.md'), width: 'fill', paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), background: tok('color.surface'), color: tok('color.text'), border: tok('border.default'), radius: tok('radius.lg') } as const;

/** The style controls a block's card offers, so a placement can restyle it to suit the layout it sits in. */
export const CARD_CONTROLS = ['background', 'color', 'border', 'radius', 'shadow', 'paddingBlock', 'paddingInline'];

/**
 * A block's tone: as the theme draws it, on the soft background, or dark. `muted` nodes take a quieter ink on the dark
 * tone (the dark tone's text mixed a little towards its ground: a solid colour, not an opacity, so nothing inside
 * them fades with it), and `accent` ones (an eyebrow, an icon) take the accent colour there, which stays readable. A filled tone drops
 * the card's outline.
 */
export function blockTone(muted: string[], accent: string[], opts: { defaultLabel?: string } = {}): VariantAxis {
  const fill = (background: StyleValue, color?: StyleValue): ResponsiveStyles => ({ base: { background, ...(color ? { color } : {}), border: '0' } });
  const inverse: Record<string, ResponsiveStyles> = { root: fill(tok('color.inverse'), tok('color.on-inverse')) };
  for (const id of muted) inverse[id] = { base: { color: 'color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse))' } };
  for (const id of accent) inverse[id] = { base: { color: tok('color.accent') } };
  return {
    label: 'Tone',
    default: 'default',
    options: {
      default: { label: opts.defaultLabel ?? 'Card' },
      muted: { label: 'Soft background', styles: { root: fill(tok('color.surface-alt')) } },
      inverse: { label: 'Dark', styles: inverse }
    }
  };
}

/** A hairline in the ink of whatever ground the block sits on, for a picture's edge or a badge's outline. */
export const hairline = (strength: number) => `1px solid color-mix(in srgb, currentColor ${strength}%, transparent)`;

/** A box one line of `text` tall, so a mark or badge inside it stays level with that text's first line. */
export const oneLine = (text: string) => ({ textStyle: tok(text), customCss: 'height: 1lh', layout: 'row', align: 'center', flexShrink: 0 }) as const;

/**
 * A text button that keeps its visible spacing but gives a coarse pointer a 44px target: padding makes the target and
 * equal negative margins take it back, so the label sits where the spacing around it says. A label long enough to
 * wrap stays on the start edge, its arrow level with its last line. (Laid out as running text instead, the arrow
 * would follow the last word, but with no space before it: the theme draws it as the button's ::after, spaced by the
 * button's flex gap.)
 */
const textLinkTarget = { justify: 'start', textAlign: 'start', minHeight: '44px', paddingBlock: tok('space.sm'), paddingInline: '0', marginBlockStart: 'calc(-1 * var(--so-space-sm))', marginBlockEnd: 'calc(-1 * var(--so-space-sm))', customCss: 'align-items: last baseline' } as const;

/*
 * Ported from PageSugar's feature-card-01. The icon is drawn plain at 24px in the ink, labelling the title rather than
 * sitting in a tinted tile (DESIGN §3.7); a picture, when there is one, takes its place in a frame inset 8px from the
 * card's edge, its corners sharing the card's centre. A badge sits level with the title's first line and drops below
 * a title too long to share the row. The card grows to fill its grid cell and the link is pinned to its foot, so the
 * links in a row of cards line up whatever each description runs to.
 */
export const featureCard = managed({
  componentId: 'block.feature',
  name: 'Feature card',
  description: 'One card with an icon or a picture, a title with an optional badge, a short description and an optional link pinned to its foot, so the links in a row of cards line up. A block: it goes inside a column, a grid cell or a component’s slot.',
  category: 'content',
  tags: ['feature', 'service', 'benefit', 'card', 'icon', 'image', 'badge', 'block', 'column'],
  icon: 'square-star',
  insertAs: 'element',
  properties: {
    icon: P.icon('Icon', 'ruler'),
    image: P.image('Picture'),
    title: P.str('Title', 'Two-hour site visit'),
    headingLevel: headingLevel('h3'),
    badge: P.str('Badge', 'Fixed fee'),
    description: P.text('Description', 'We measure every room, photograph what is there and talk through how you use the space, then send a written summary within the week.'),
    linkLabel: P.str('Link label', 'What the visit covers'),
    link: P.link('Link')
  },
  parts: {
    root: { nodeId: 'root', label: 'Card', styleControls: CARD_CONTROLS },
    icon: { nodeId: 'icon', label: 'Icon', styleControls: ['color'] },
    image: { nodeId: 'image', label: 'Picture', styleControls: ['aspectRatio', 'objectPosition'] },
    title: { nodeId: 'title', label: 'Title', styleControls: ['textStyle', 'color'] },
    badge: { nodeId: 'badge', label: 'Badge', styleControls: ['color', 'background', 'border'] },
    description: { nodeId: 'description', label: 'Description', styleControls: ['textStyle', 'color'] },
    link: { nodeId: 'link', label: 'Link' }
  },
  variantAxes: { tone: blockTone(['description'], ['badge']) },
  examples: [
    { description: 'A bakery explaining next-day collection, in a row of three services', props: { icon: 'clock', title: 'Order by 2pm, collect tomorrow', badge: '', description: 'Choose loaves and pastries online before 2pm and we bake them overnight. Collect from Market Street from 7am.', linkLabel: 'Start an order' } }
  ],
  build: (b) =>
    // Grows to its grid cell's height (and its column's, in a stack), so a row of cards shares one foot.
    b.el('root', 'div', { name: 'Card', styles: { ...card, gap: tok('space.sm'), flexGrow: 1 } }, [
      b.el(
        'media',
        'div',
        {
          name: 'Picture frame',
          when: { $prop: 'image' },
          styles: {
            // The picture reads this frame's width: a wide card takes a shallower crop, so the picture does not crowd out
            // the text.
            containerType: 'inline-size',
            // Pulled out to 8px from the card's edge on three sides; the corners share the card's centre.
            marginBlockStart: 'calc(var(--so-space-xs) - var(--so-space-lg))',
            marginInlineStart: 'calc(var(--so-space-xs) - var(--so-space-lg))',
            marginInlineEnd: 'calc(var(--so-space-xs) - var(--so-space-lg))',
            marginBlockEnd: tok('space.sm'),
            radius: 'calc(var(--so-radius-lg) - var(--so-space-xs))',
            overflow: 'clip',
            // A pale photograph keeps its edge, and a faint fill holds the frame while it loads.
            border: hairline(9),
            background: 'color-mix(in srgb, currentColor 4%, transparent)'
          }
        },
        [b.image('image', { $prop: 'image' }, { name: 'Picture', fallbackAlt: '', styles: { base: { aspectRatio: '3/2', objectFit: 'cover', width: 'fill' }, 'cq-wide': { aspectRatio: '21/9' } } })]
      ),
      b.icon('icon', { $prop: 'icon' }, { name: 'Icon', when: { $prop: 'icon' }, unless: { $prop: 'image' }, styles: { width: '24px', height: '24px', marginBlockEnd: tok('space.2xs') } }),
      b.el('title-row', 'div', { name: 'Title and badge', collapseEmpty: true, styles: { layout: 'row', wrap: true, align: 'start', justify: 'start', columnGap: tok('space.sm'), rowGap: tok('space.xs') } }, [
        b.text('title', { $prop: 'headingLevel' }, { $prop: 'title' }, { name: 'Title', when: { $prop: 'title' }, styles: { textStyle: tok('text.h3'), minWidth: '0' } }),
        // The badge's box is one title line tall, so it stays level with the title's first line.
        b.el('badge-line', 'p', { name: 'Badge line', when: { $prop: 'badge' }, styles: oneLine('text.h3') }, [
          b.text('badge', 'span', { $prop: 'badge' }, { name: 'Badge', styles: { textStyle: tok('text.eyebrow'), color: tok('color.brand'), border: hairline(35), radius: tok('radius.pill'), paddingBlock: tok('space.2xs'), paddingInline: tok('space.xs') } })
        ])
      ]),
      b.text('description', 'p', { $prop: 'description' }, { name: 'Description', when: { $prop: 'description' }, styles: { ...mutedStyles, maxWidth: '34em' } }),
      // Pinned to the card's foot, a full step below the description however short it is.
      b.el('foot', 'div', { name: 'Link row', when: { $prop: 'link' }, collapseEmpty: true, styles: { marginBlockStart: 'auto', paddingBlockStart: tok('space.sm') } }, [
        b.link('link', { $prop: 'link' }, { $prop: 'linkLabel' }, 'text', { name: 'Link', when: { $prop: 'linkLabel' }, styles: textLinkTarget })
      ])
    ])
});

/*
 * Ported from PageSugar's metric-display-01, without its signed trend. The figure leads, set in the statistic style in
 * the text colour with tabular numerals; its unit sits beside it on the same baseline, smaller and muted; the label
 * follows close under it so the pair reads as one, and a footnote for the source or date stands a full step off at the
 * card's foot. The card grows to its grid cell, so a row of figures shares one line of footnotes.
 */
export const statCard = managed({
  componentId: 'block.stat',
  name: 'Stat card',
  description: 'One large figure with an optional unit, a short label and a footnote for its source or date. A block: it goes inside a column, a grid cell or a component’s slot.',
  category: 'social-proof',
  tags: ['stat', 'statistic', 'number', 'figure', 'metric', 'result', 'fact', 'card', 'block'],
  icon: 'chart-no-axes-column',
  insertAs: 'element',
  properties: {
    value: P.str('Value', '6–10'),
    unit: P.str('Unit', 'weeks'),
    label: P.str('Label', 'First meeting to final drawings'),
    footnote: P.text('Footnote', 'For most projects. We agree your schedule with you at the start.')
  },
  parts: {
    root: { nodeId: 'root', label: 'Card', styleControls: CARD_CONTROLS },
    value: { nodeId: 'value', label: 'Value', styleControls: ['textStyle', 'color'] },
    unit: { nodeId: 'unit', label: 'Unit', styleControls: ['textStyle', 'color'] },
    label: { nodeId: 'label', label: 'Label', styleControls: ['textStyle', 'color'] },
    footnote: { nodeId: 'footnote', label: 'Footnote', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: { tone: blockTone(['label', 'unit', 'footnote'], []) },
  examples: [{ description: 'A dental clinic’s average wait', props: { value: '6', unit: 'minutes', label: 'Average wait in reception', footnote: 'Check-in to chair, September 2026.' } }],
  build: (b) =>
    b.el('root', 'div', { name: 'Card', styles: { ...card, gap: tok('space.lg'), flexGrow: 1 } }, [
      b.el('figure', 'dl', { name: 'Figure', styles: { layout: 'stack', gap: tok('space.xs') } }, [
        // A term comes before its description in a <dl>; `order` still shows the figure above its label.
        b.text('label', 'dt', { $prop: 'label' }, { name: 'Label', styles: { textStyle: tok('text.body'), ...mutedStyles, maxWidth: '28em', customCss: 'text-wrap: pretty' } }),
        b.el('figure-value', 'dd', { name: 'Value and unit', styles: { layout: 'row', wrap: true, align: 'baseline', columnGap: tok('space.xs'), order: -1 } }, [
          b.text('value', 'span', { $prop: 'value' }, { name: 'Value', styles: { textStyle: tok('text.stat'), customCss: 'font-variant-numeric: tabular-nums' } }),
          b.text('unit', 'span', { $prop: 'unit' }, { name: 'Unit', when: { $prop: 'unit' }, styles: { textStyle: tok('text.lead'), ...mutedStyles } })
        ])
      ]),
      b.text('footnote', 'p', { $prop: 'footnote' }, { name: 'Footnote', when: { $prop: 'footnote' }, styles: { textStyle: tok('text.small'), ...mutedStyles, maxWidth: '34em', marginBlockStart: 'auto' } })
    ])
});

/*
 * Ported from PageSugar's testimonial-card-01: the quote set in the lead style in the text colour, under a small mark,
 * and the attribution pinned to the card's foot so a row of cards shares one line of names. The attribution carries
 * what real provenance needs (DESIGN §3.9): a portrait, or the initials in a quiet disc when there is none; the name
 * and what they had done; a link to where the quote first appeared; and a disclosure for anything the speaker
 * received. The default says in that disclosure line that it is a sample, so an unedited card never passes as a real
 * endorsement. The featured size sets the quote in the section-title style, for one quote standing between sections.
 */
export const testimonialCard = managed({
  componentId: 'block.testimonial',
  name: 'Testimonial card',
  description: 'One quote from a client with their name, what they had done and a portrait or their initials, plus an optional link to where the quote first appeared and a disclosure. Set as a card for a grid or as a large featured quote. A block: it goes inside a column, a grid cell or a component’s slot.',
  category: 'social-proof',
  tags: ['testimonial', 'quote', 'review', 'client', 'feedback', 'card', 'block'],
  icon: 'message-square-quote',
  insertAs: 'element',
  properties: {
    quote: P.text('Quote', 'We had a narrow terrace and no idea what to do with the back room. After the site visit we had a plan and a fixed fee, and ten weeks later a kitchen we actually cook in.'),
    name: P.str('Name', 'Amelia Hart'),
    role: P.str('Role or project', 'Kitchen and dining room, Ashford'),
    portrait: P.image('Portrait'),
    initials: P.str('Initials', 'AH', { description: 'Shown in a disc in place of the portrait when there is none.' }),
    sourceLabel: P.str('Source link label', '', { description: 'Where the quote first appeared, such as a review or a case study.' }),
    sourceLink: P.link('Source link'),
    disclosure: P.text('Disclosure', 'A sample testimonial: replace it with a client’s own words, used with their permission.')
  },
  parts: {
    root: { nodeId: 'root', label: 'Card', styleControls: CARD_CONTROLS },
    quote: { nodeId: 'quote', label: 'Quote', styleControls: ['textStyle', 'color'] },
    attribution: { nodeId: 'attribution', label: 'Attribution', styleControls: ['gap'] },
    portrait: { nodeId: 'portrait', label: 'Portrait', styleControls: ['width', 'radius'] },
    source: { nodeId: 'source', label: 'Source link' }
  },
  variantAxes: {
    size: {
      label: 'Size',
      default: 'default',
      options: {
        default: { label: 'Card' },
        featured: {
          label: 'Featured quote',
          styles: {
            root: { base: { gap: tok('space.xl') }, tablet: { paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') }, desktop: { paddingBlock: tok('space.xl'), paddingInline: tok('space.xl') } },
            'quote-mark': { base: { width: '32px', height: '32px' } },
            // Balanced, so a short quote set large does not leave one or two words on its last line.
            quote: { base: { textStyle: tok('text.h2'), maxWidth: '24em', customCss: 'text-wrap: balance' } },
            name: { base: { textStyle: tok('text.body'), fontWeight: '600' } }
          }
        }
      }
    },
    tone: blockTone(['role', 'disclosure', 'initials'], ['quote-mark'])
  },
  examples: [{ description: 'A bakery customer’s note about a wedding cake', props: { quote: 'The lemon and elderflower cake fed sixty guests, arrived on time and perfectly level, and three people asked for the bakery’s name before the speeches.', name: 'Ellie Marsh', role: 'Wedding cake, June 2026', initials: 'EM' } }],
  build: (b) =>
    // Grows to its grid cell's height, so a row of cards shares one line of names.
    b.el('root', 'figure', { name: 'Card', styles: { ...card, gap: tok('space.lg'), flexGrow: 1 } }, [
      b.el('quote-block', 'blockquote', { name: 'Quote block', styles: { layout: 'stack', gap: tok('space.sm') } }, [
        // The icon set's quote is a closing mark; turned over, it opens the quote.
        b.icon('quote-mark', 'quote', { name: 'Quote mark', styles: { width: '24px', height: '24px', color: tok('color.accent'), rotate: 180 } }),
        b.text('quote', 'p', { $prop: 'quote' }, { name: 'Quote', styles: { textStyle: tok('text.lead'), maxWidth: '31em' } })
      ]),
      b.el('attribution', 'figcaption', { name: 'Attribution', collapseEmpty: true, styles: { layout: 'stack', gap: tok('space.xs'), marginBlockStart: 'auto' } }, [
        b.el('attribution-row', 'div', { name: 'Speaker and source', collapseEmpty: true, styles: { layout: 'row', wrap: true, align: 'center', justify: 'start', columnGap: tok('space.lg'), rowGap: tok('space.md') } }, [
          // The portrait hangs from the top of a name that wraps, and the text is centred beside it while it is shorter; with
          // no portrait or initials, the byline takes its own height.
          b.el('speaker', 'div', { name: 'Speaker', collapseEmpty: true, styles: { layout: 'row', align: 'stretch', gap: tok('space.sm'), minWidth: '0' } }, [
            // A hairline in the ink keeps a pale portrait's edge on a pale card.
            b.image('portrait', { $prop: 'portrait' }, { name: 'Portrait', when: { $prop: 'portrait' }, fallbackAlt: '', styles: { width: '48px', minHeight: '0', aspectRatio: '1/1', radius: tok('radius.pill'), objectFit: 'cover', flexShrink: 0, alignSelf: 'start', border: hairline(10) } }),
            b.el('initials-disc', 'div', { name: 'Initials', when: { $prop: 'initials' }, unless: { $prop: 'portrait' }, styles: { layout: 'row', align: 'center', justify: 'center', width: '48px', height: '48px', flexShrink: 0, alignSelf: 'start', radius: tok('radius.pill'), background: 'color-mix(in srgb, currentColor 7%, transparent)' } }, [
              b.text('initials', 'span', { $prop: 'initials' }, { name: 'Initials text', styles: { textStyle: tok('text.small'), color: tok('color.muted') } })
            ]),
            b.el('person', 'div', { name: 'Name and role', collapseEmpty: true, styles: { layout: 'stack', justify: 'center', minWidth: '0' } }, [
              b.text('name', 'p', { $prop: 'name' }, { name: 'Name', when: { $prop: 'name' }, styles: { textStyle: tok('text.small'), fontWeight: '600' } }),
              b.text('role', 'p', { $prop: 'role' }, { name: 'Role', when: { $prop: 'role' }, styles: { textStyle: tok('text.small'), ...mutedStyles } })
            ])
          ]),
          b.link('source', { $prop: 'sourceLink' }, { $prop: 'sourceLabel' }, 'text', { name: 'Source link', when: { $prop: 'sourceLabel' }, styles: textLinkTarget })
        ]),
        b.text('disclosure', 'p', { $prop: 'disclosure' }, { name: 'Disclosure', when: { $prop: 'disclosure' }, styles: { textStyle: tok('text.small'), ...mutedStyles, maxWidth: '40em' } })
      ])
    ])
});

/*
 * Ported from PageSugar's inset-panel-01, minus the coloured strip down its edge (DESIGN §3.5, §6.11). A tinted panel
 * with its icon hung in a start gutter, in a box one heading line tall so it stays level with the heading's first line,
 * and a hairline running on from the icon beside the text: an inset rule inside the padding, not a border on the
 * panel's edge. An eyebrow takes a row of its own above the text column, so the icon stays level with the heading
 * however the eyebrow is drawn or wraps. Every part of the gutter is logical, so it moves to the right for right-to-left
 * text. In a narrow box the button spans the text column, so a long label never wraps inside a button narrower than
 * the text.
 */
export const calloutBox = managed({
  componentId: 'block.callout',
  name: 'Callout box',
  description: 'A tinted box with an icon, a short heading, a sentence or two and an optional button, for a note, an offer or a next step. A block: it goes inside a column, a grid cell or a component’s slot.',
  category: 'conversion',
  tags: ['callout', 'note', 'notice', 'highlight', 'tip', 'offer', 'cta', 'box', 'block'],
  icon: 'badge-info',
  insertAs: 'element',
  properties: {
    icon: P.icon('Icon', 'calendar'),
    eyebrow: P.str('Eyebrow', ''),
    heading: P.str('Heading', 'Free first consultation'),
    headingLevel: headingLevel('h3'),
    text: P.text('Text', 'Tell us about the rooms you have in mind and we will suggest a sensible next step, with no obligation.'),
    actionLabel: P.str('Button label', 'Book a call'),
    actionLink: P.link('Button link')
  },
  parts: {
    root: { nodeId: 'root', label: 'Box', styleControls: CARD_CONTROLS },
    icon: { nodeId: 'gutter', label: 'Icon and rule', styleControls: ['color'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    text: { nodeId: 'text', label: 'Text', styleControls: ['textStyle', 'color'] },
    action: { nodeId: 'action', label: 'Button' }
  },
  variantAxes: { tone: blockTone(['text'], ['eyebrow', 'gutter'], { defaultLabel: 'Tinted' }) },
  examples: [{ description: 'A dental clinic’s note for new patients', props: { icon: 'stethoscope', heading: 'Note: arrive ten minutes early for your first visit', text: 'We need a few minutes to check your details. Parking is free behind the practice.', actionLabel: '' } }],
  build: (b) =>
    b.el(
      'root',
      'div',
      {
        name: 'Box',
        styles: {
          base: {
            ...card,
            layout: 'grid',
            gridTemplate: 'auto minmax(0, 1fr)',
            columnGap: tok('space.sm'),
            rowGap: tok('space.xs'),
            radius: tok('radius.md'),
            // The button reads this box's width (below).
            containerType: 'inline-size',
            border: '0',
            // A few percent of the brand colour in the card surface (the "callout-*" contrast pairs check it).
            background: 'color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface))'
          },
          // Column sizes apply from tablet up unless a phone value is set: the gutter stays beside the text everywhere.
          phone: { gridTemplate: 'auto minmax(0, 1fr)' }
        }
      },
      [
        // Over the text column; the gutter and the text share the row below it.
        b.text('eyebrow', 'p', { $prop: 'eyebrow' }, { name: 'Eyebrow', when: { $prop: 'eyebrow' }, styles: { ...eyebrowStyles, customCss: 'grid-column: 2' } }),
        b.el('gutter', 'div', { name: 'Icon and rule', styles: { layout: 'stack', align: 'center', gap: tok('space.2xs'), color: tok('color.brand') } }, [
          b.el('icon-line', 'div', { name: 'Icon line', when: { $prop: 'icon' }, styles: { ...oneLine('text.h3'), justify: 'center' } }, [b.icon('icon', { $prop: 'icon' }, { name: 'Icon' })]),
          b.el('rail', 'div', { name: 'Rule', styles: { flexGrow: 1, width: '1px', marginBlockEnd: tok('space.2xs'), radius: tok('radius.pill'), background: 'color-mix(in srgb, currentColor 18%, transparent)' } }, [])
        ]),
        b.el('content', 'div', { name: 'Content', collapseEmpty: true, styles: { layout: 'stack', gap: tok('space.xs'), align: 'start', minWidth: '0' } }, [
          b.text('heading', { $prop: 'headingLevel' }, { $prop: 'heading' }, { name: 'Heading', when: { $prop: 'heading' }, styles: { textStyle: tok('text.h3') } }),
          b.text('text', 'p', { $prop: 'text' }, { name: 'Text', when: { $prop: 'text' }, styles: { ...mutedStyles, maxWidth: '30em' } }),
          b.link('action', { $prop: 'actionLink' }, { $prop: 'actionLabel' }, 'primary', { name: 'Button', when: { $prop: 'actionLabel' }, styles: { base: { marginBlockStart: tok('space.md') }, 'cq-narrow': { width: 'fill' } } })
        ])
      ]
    )
});
