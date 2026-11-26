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
const card = { layout: 'stack', gap: tok('space.md'), width: 'fill', paddingBlock: tok('space.lg'), paddingInline: tok('space.lg'), background: tok('color.surface'), color: tok('color.text'), border: tok('border.default'), radius: tok('radius.lg') } as const;

/** The style controls a block's card offers, so a placement can restyle it to suit the layout it sits in. */
const CARD_CONTROLS = ['background', 'color', 'border', 'radius', 'shadow', 'paddingBlock', 'paddingInline'];

/**
 * A block's tone: as the theme draws it, on the soft background, or dark. `muted` nodes take a quieter ink on the dark
 * tone (the dark tone's text mixed a little towards its ground: a solid colour, not an opacity, so nothing inside
 * them fades with it), and `accent` ones (an eyebrow, an icon) take the accent colour there, which stays readable. A filled tone drops
 * the card's outline, unless the block keeps its own edge (`keepBorder`, a callout's bar).
 */
function blockTone(muted: string[], accent: string[], opts: { defaultLabel?: string; keepBorder?: boolean } = {}): VariantAxis {
  const fill = (background: StyleValue, color?: StyleValue): ResponsiveStyles => ({ base: { background, ...(color ? { color } : {}), ...(opts.keepBorder ? {} : { border: '0' }) } });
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
const hairline = (strength: number) => `1px solid color-mix(in srgb, currentColor ${strength}%, transparent)`;

/** A box one line of `text` tall, so a mark or badge inside it stays level with that text's first line. */
const oneLine = (text: string) => ({ textStyle: tok(text), customCss: 'height: 1lh', layout: 'row', align: 'center', flexShrink: 0 }) as const;

/**
 * A text button that keeps its visible spacing but gives a coarse pointer a 44px target: padding makes the target and
 * equal negative margins take it back, so the label sits where the spacing around it says. A label long enough to
 * wrap stays on the start edge, its arrow level with its last line. (Laid out as running text instead, the arrow
 * would follow the last word, but with no space before it: the theme draws it as the button's ::after, spaced by the
 * button's flex gap.)
 */
const textLinkTarget = { justify: 'start', textAlign: 'start', minHeight: '44px', paddingBlock: tok('space.sm'), marginBlockStart: 'calc(-1 * var(--so-space-sm))', marginBlockEnd: 'calc(-1 * var(--so-space-sm))', customCss: 'align-items: last baseline' } as const;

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

export const statCard = managed({
  componentId: 'block.stat',
  name: 'Stat card',
  description: 'One large figure with a short label and an optional note. A block: it goes inside a column, a grid cell or a component’s slot.',
  category: 'social-proof',
  tags: ['stat', 'statistic', 'number', 'figure', 'metric', 'result', 'fact', 'card', 'block'],
  icon: 'chart-no-axes-column',
  insertAs: 'element',
  properties: {
    value: P.str('Value', '98%'),
    label: P.str('Label', 'Clients who return'),
    note: P.text('Note', '')
  },
  parts: {
    root: { nodeId: 'root', label: 'Card', styleControls: CARD_CONTROLS },
    value: { nodeId: 'value', label: 'Value', styleControls: ['textStyle', 'color'] },
    label: { nodeId: 'label', label: 'Label', styleControls: ['textStyle', 'color'] },
    note: { nodeId: 'note', label: 'Note', styleControls: ['textStyle', 'color'] }
  },
  variantAxes: { tone: blockTone(['label', 'note'], ['value']) },
  build: (b) =>
    b.el('root', 'div', { name: 'Card', styles: { ...card, gap: tok('space.sm') } }, [
      b.el('figure', 'dl', { name: 'Figure', styles: { layout: 'stack', gap: tok('space.xs') } }, [
        // A term comes before its description in a <dl>; `order` still shows the figure above its label.
        b.text('label', 'dt', { $prop: 'label' }, { name: 'Label', styles: { ...mutedStyles, textStyle: tok('text.small') } }),
        b.text('value', 'dd', { $prop: 'value' }, { name: 'Value', styles: { textStyle: tok('text.stat'), color: tok('color.brand'), order: -1 } })
      ]),
      b.text('note', 'p', { $prop: 'note' }, { name: 'Note', when: { $prop: 'note' }, styles: { ...mutedStyles, textStyle: tok('text.small') } })
    ])
});

export const testimonialCard = managed({
  componentId: 'block.testimonial',
  name: 'Testimonial card',
  description: 'One quote from a client with their name, role and an optional portrait. A block: it goes inside a column, a grid cell or a component’s slot.',
  category: 'social-proof',
  tags: ['testimonial', 'quote', 'review', 'client', 'feedback', 'card', 'block'],
  icon: 'message-square-quote',
  insertAs: 'element',
  properties: {
    quote: P.text('Quote', 'They listened properly, explained every option and delivered exactly what was promised.'),
    name: P.str('Name', 'Amelia Hart'),
    role: P.str('Role', 'Homeowner, Ashford'),
    portrait: P.image('Portrait')
  },
  parts: {
    root: { nodeId: 'root', label: 'Card', styleControls: CARD_CONTROLS },
    quote: { nodeId: 'quote', label: 'Quote', styleControls: ['textStyle', 'color'] },
    attribution: { nodeId: 'attribution', label: 'Attribution', styleControls: ['gap'] },
    portrait: { nodeId: 'portrait', label: 'Portrait', styleControls: ['width', 'radius'] }
  },
  variantAxes: { tone: blockTone(['role'], ['quote-mark']) },
  build: (b) =>
    b.el('root', 'figure', { name: 'Card', styles: { ...card, justify: 'space-between', gap: tok('space.lg') } }, [
      b.el('quote-block', 'blockquote', { name: 'Quote block', styles: { layout: 'stack', gap: tok('space.sm') } }, [
        b.icon('quote-mark', 'quote', { name: 'Quote mark', styles: { color: tok('color.accent'), fontSize: '1.4rem' } }),
        b.text('quote', 'p', { $prop: 'quote' }, { name: 'Quote', styles: { fontSize: '1.05rem', lineHeight: '1.6' } })
      ]),
      b.el('attribution', 'figcaption', { name: 'Attribution', collapseEmpty: true, styles: { layout: 'row', align: 'center', gap: tok('space.sm') } }, [
        b.image('portrait', { $prop: 'portrait' }, { name: 'Portrait', when: { $prop: 'portrait' }, fallbackAlt: { $prop: 'name' }, styles: { width: '44px', minHeight: '0', aspectRatio: '1/1', radius: tok('radius.pill'), objectFit: 'cover' } }),
        b.el('person', 'div', { name: 'Name and role', collapseEmpty: true, styles: { layout: 'stack' } }, [
          b.text('name', 'cite', { $prop: 'name' }, { name: 'Name', when: { $prop: 'name' }, styles: { fontWeight: '600', fontSize: '0.95rem' } }),
          b.text('role', 'span', { $prop: 'role' }, { name: 'Role', when: { $prop: 'role' }, styles: { textStyle: tok('text.small'), ...mutedStyles } })
        ])
      ])
    ])
});

export const calloutBox = managed({
  componentId: 'block.callout',
  name: 'Callout box',
  description: 'A highlighted box with a short heading, a sentence or two and an optional button, for a note, an offer or a next step. A block: it goes inside a column, a grid cell or a component’s slot.',
  category: 'conversion',
  tags: ['callout', 'note', 'notice', 'highlight', 'tip', 'offer', 'cta', 'box', 'block'],
  icon: 'badge-info',
  insertAs: 'element',
  properties: {
    eyebrow: P.str('Eyebrow', ''),
    heading: P.str('Heading', 'Free first consultation'),
    headingLevel: headingLevel('h3'),
    text: P.text('Text', 'Tell us what you have in mind and we will suggest the next step, with no obligation.'),
    actionLabel: P.str('Button label', 'Book a call'),
    actionLink: P.link('Button link')
  },
  parts: {
    root: { nodeId: 'root', label: 'Box', styleControls: [...CARD_CONTROLS, 'borderInlineStart'] },
    heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
    text: { nodeId: 'text', label: 'Text', styleControls: ['textStyle', 'color'] },
    action: { nodeId: 'action', label: 'Button' }
  },
  // The bar down its leading edge marks it out on every tone.
  variantAxes: { tone: blockTone(['text'], ['eyebrow'], { defaultLabel: 'Light', keepBorder: true }) },
  build: (b) =>
    b.el('root', 'div', { name: 'Box', styles: { ...card, align: 'start', border: '0', borderInlineStart: '4px solid var(--so-color-brand)' } }, [
      b.text('eyebrow', 'p', { $prop: 'eyebrow' }, { name: 'Eyebrow', when: { $prop: 'eyebrow' }, styles: eyebrowStyles }),
      b.text('heading', { $prop: 'headingLevel' }, { $prop: 'heading' }, { name: 'Heading', when: { $prop: 'heading' }, styles: { textStyle: tok('text.h3') } }),
      b.text('text', 'p', { $prop: 'text' }, { name: 'Text', when: { $prop: 'text' }, styles: mutedStyles }),
      b.link('action', { $prop: 'actionLink' }, { $prop: 'actionLabel' }, 'primary', { name: 'Button', when: { $prop: 'actionLabel' }, styles: { marginBlockStart: tok('space.xs') } })
    ])
});
