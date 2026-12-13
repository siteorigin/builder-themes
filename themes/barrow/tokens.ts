/**
 * Barrow's tokens: a clean shop floor that lets the merchandise carry the colour. One sans family (Manrope), a confident
 * display weight over quiet text, pictures with square corners and controls with 4 px ones, and no resting shadow. Its
 * own tokens, read by its components with a fallback, set what a style variation changes besides hue: the campaign
 * panel's ground, the shelf's gaps, the pictures' corners and mats. Colour roles follow the Barrow brief (BRIEF.md).
 */
import type { TokenDef } from '@shared/types';
import { MANROPE } from './fonts';

const display = { token: 'font.display' };
const body = { token: 'font.body' };

const SANS = MANROPE.stack;

export const BARROW_TOKENS: TokenDef[] = [
  // Colors
  { id: 'color.background', label: 'Background', group: 'color', value: '#ffffff' },
  { id: 'color.surface', label: 'Cards and panels', group: 'color', value: '#ffffff' },
  { id: 'color.surface-alt', label: 'Alternate background', group: 'color', value: '#f1f4f1' },
  { id: 'color.text', label: 'Primary text', group: 'color', value: '#17201d' },
  { id: 'color.muted', label: 'Muted text', group: 'color', value: '#55605b' },
  { id: 'color.brand', label: 'Brand', group: 'color', value: '#154c42' },
  { id: 'color.brand-strong', label: 'Brand (strong)', group: 'color', value: '#0d382f' },
  { id: 'color.on-brand', label: 'Text on brand color', group: 'color', value: '#ffffff' },
  { id: 'color.accent', label: 'Accent', group: 'color', value: '#bcd6c4' },
  { id: 'color.inverse', label: 'Dark sections', group: 'color', value: '#1c1f1b' },
  { id: 'color.on-inverse', label: 'Text on dark sections', group: 'color', value: '#ffffff' },
  { id: 'color.border', label: 'Border', group: 'color', value: '#dbe2dd' },
  {
    id: 'color.campaign',
    label: 'Campaign panel',
    group: 'color',
    value: '#dce6de',
    description: 'The ground beside a campaign picture: the opening’s copy, and an edge-to-edge story.'
  },
  {
    id: 'color.picture-mat',
    label: 'Product picture ground',
    group: 'color',
    value: '#eceeeb',
    description: 'What shows behind a product’s picture until it loads, or where the picture is see-through.'
  },
  {
    id: 'color.product-card',
    label: 'Product card',
    group: 'color',
    value: 'transparent',
    description: 'The ground under a product’s name and price. Give it a colour, and Product card inset a size, and each product stands as a tile.'
  },
  {
    id: 'color.price',
    label: 'Prices in product lists',
    group: 'color',
    value: 'currentColor',
    description: 'Follows the text around it until it is given a color.'
  },
  { id: 'color.focus', label: 'Keyboard focus outline', group: 'color', value: '#255bd0' },
  { id: 'color.error', label: 'Errors', group: 'color', value: '#b52c37' },
  { id: 'color.error-on-inverse', label: 'Errors on dark sections', group: 'color', value: '#ff9ea4' },
  // The secondary (outlined) button: its text follows the text around it, and its edge is a softer shade of that text,
  // until a site gives them colours of their own. On dark and brand grounds it always follows the text there.
  {
    id: 'color.button-secondary',
    label: 'Secondary button',
    group: 'color',
    value: 'currentColor',
    description: 'The text of every secondary (outlined) button. Follows the text around it until it is given a color.'
  },
  {
    id: 'color.button-secondary-edge',
    label: 'Secondary button edge',
    group: 'color',
    value: 'color-mix(in srgb, currentColor 52%, transparent)',
    description: "The edge of every secondary button. A softer shade of the button's text until it is given a color."
  },

  // Font families
  { id: 'font.body', label: 'Body font', group: 'font', value: SANS },
  { id: 'font.display', label: 'Display font', group: 'font', value: SANS },

  // Text styles: one family, three weights (450, 500, 650). Hierarchy comes from size, weight and space; labels and
  // prices carry the shopping information, so they are as readable as the headings.
  { id: 'text.display', label: 'Display', group: 'text', value: { family: display, size: 'clamp(2.25rem, 1.5rem + 2.95vw, 3.875rem)', lineHeight: '1.02', weight: 650, tracking: '-0.045em' } },
  { id: 'text.h1', label: 'Heading 1', group: 'text', value: { family: display, size: 'clamp(2rem, 1.5rem + 1.9vw, 3rem)', lineHeight: '1.06', weight: 650, tracking: '-0.04em' } },
  { id: 'text.h2', label: 'Heading 2', group: 'text', value: { family: display, size: 'clamp(1.625rem, 1.3rem + 1.35vw, 2.375rem)', lineHeight: '1.14', weight: 650, tracking: '-0.032em' } },
  { id: 'text.h3', label: 'Heading 3', group: 'text', value: { family: body, size: '1.125rem', lineHeight: '1.35', weight: 650, tracking: '-0.015em' } },
  // A subheading inside text (posts, text blocks): a step above the text around it, so its size is in em, and its
  // font, leading, spacing and case are the surrounding text's until a site sets its own.
  {
    id: 'text.h4',
    label: 'Heading 4',
    group: 'text',
    value: { family: 'inherit', size: '1.05em', lineHeight: 'inherit', weight: 600, tracking: 'inherit', transform: 'inherit' }
  },
  { id: 'text.lead', label: 'Lead', group: 'text', value: { family: body, size: 'clamp(1.0625rem, 1rem + 0.25vw, 1.1875rem)', lineHeight: '1.5', weight: 450, tracking: '-0.012em' } },
  { id: 'text.body', label: 'Body', group: 'text', value: { family: body, size: '1rem', lineHeight: '1.55', weight: 450, tracking: '-0.005em' } },
  { id: 'text.small', label: 'Small', group: 'text', value: { family: body, size: '0.875rem', lineHeight: '1.45', weight: 450, tracking: '0em' } },
  { id: 'text.eyebrow', label: 'Label', group: 'text', value: { family: body, size: '0.875rem', lineHeight: '1.35', weight: 650, tracking: '0em', transform: 'none' } },
  { id: 'text.shop-name', label: 'Shop name', group: 'text', value: { family: display, size: 'clamp(1.5rem, 6.5vw, 1.625rem)', lineHeight: '1.2', weight: 650, tracking: '-0.032em' } },
  { id: 'text.navigation', label: 'Navigation', group: 'text', value: { family: body, size: '0.9375rem', lineHeight: '1.35', weight: 650, tracking: '-0.005em' } },
  { id: 'text.stat', label: 'Statistic', group: 'text', value: { family: display, size: 'clamp(2.5rem, 1.9rem + 2vw, 3.5rem)', lineHeight: '1', weight: 650, tracking: '-0.045em' } },
  {
    id: 'text.button',
    label: 'Button label',
    group: 'text',
    value: { family: body, size: '1rem', lineHeight: '1.2', weight: 650, tracking: '-0.01em', transform: 'none' },
    description: "The label of every button the theme draws. Its size sets the button's size too: the padding is in em."
  },
  // Barrow's own, read by its shop components with a fallback (they stay portable): a product's title in a grid, and a
  // price, set in tabular figures where the component draws it.
  {
    id: 'text.card-title',
    label: 'Product title',
    group: 'text',
    value: { family: body, size: '0.9375rem', lineHeight: '1.35', weight: 500, tracking: '-0.01em' },
    description: "A product's title on its card in a grid or a search."
  },
  {
    id: 'text.price',
    label: 'Price',
    group: 'text',
    value: { family: body, size: '1.0625rem', lineHeight: '1.3', weight: 650, tracking: '-0.015em' },
    description: 'A price: the runtime formats the amount; this sets how it is drawn.'
  },

  // Spacing
  { id: 'space.2xs', label: '2XS', group: 'space', value: '4px' },
  { id: 'space.xs', label: 'XS', group: 'space', value: '8px' },
  { id: 'space.sm', label: 'Small', group: 'space', value: '12px' },
  { id: 'space.md', label: 'Medium', group: 'space', value: '16px' },
  { id: 'space.lg', label: 'Large', group: 'space', value: '24px' },
  { id: 'space.xl', label: 'XL', group: 'space', value: '32px' },
  { id: 'space.2xl', label: '2XL', group: 'space', value: '48px' },
  { id: 'space.3xl', label: '3XL', group: 'space', value: '72px' },
  { id: 'space.section', label: 'Section', group: 'space', value: 'clamp(3.25rem, 1.9rem + 5.4vw, 6.5rem)' },

  // Containers
  { id: 'container.reading', label: 'Reading width', group: 'container', value: '720px' },
  { id: 'container.content', label: 'Content width', group: 'container', value: '1440px' },
  {
    id: 'container.headline',
    label: 'Opening headline width',
    group: 'container',
    value: '13ch',
    description: 'How long a line of an opening’s headline runs before it turns.'
  },
  { id: 'container.gutter', label: 'Page gutter', group: 'container', value: 'clamp(1rem, 0.5rem + 2.2vw, 2rem)' },

  // The site grid: the columns and the space between them that sections lay out on and the Builder's column grid
  // shows. The Builder has no group of its own for them yet, so the count sits with the page widths and the gutter
  // with the spacing sizes (docs/builder-gaps.md). The count is the desktop one: a section that lays out on it narrows
  // it on tablet and phone itself, so no breakpoint rule ever overrides a site's own count.
  {
    id: 'grid.columns',
    label: 'Grid columns',
    group: 'container',
    value: '12',
    description: 'How many columns sections lay out on at desktop width. Sections use fewer on tablets and phones.'
  },
  {
    id: 'grid.gutter',
    label: 'Grid gutter',
    group: 'space',
    value: { token: 'space.lg' },
    description: 'The space between grid columns. Follows Large spacing until it is given a value of its own.'
  },

  // Radii
  { id: 'radius.sm', label: 'Small', group: 'radius', value: '4px' },
  { id: 'radius.md', label: 'Medium', group: 'radius', value: '4px' },
  { id: 'radius.lg', label: 'Large', group: 'radius', value: '6px' },
  { id: 'radius.pill', label: 'Pill', group: 'radius', value: '999px' },
  {
    id: 'radius.button',
    label: 'Button corners',
    group: 'radius',
    value: '4px',
    description: 'The corners of every button the theme draws. Barrow draws them with small corners; set Pill to round them.'
  },
  {
    id: 'radius.picture',
    label: 'Picture corners',
    group: 'radius',
    value: '0px',
    description: 'The corners of every product and story picture. Pictures that run to the screen’s edge stay square.'
  },
  {
    id: 'space.shelf-gap',
    label: 'Shelf gap',
    group: 'space',
    value: '2px',
    description: 'The gap between the products of a shelf. The narrower it is, the more the shelf reads as one surface.'
  },
  {
    id: 'space.product-gap',
    label: 'Product grid gap',
    group: 'space',
    value: '20px',
    description: 'The space between products in a grid, from tablet up.'
  },
  {
    id: 'space.product-inset',
    label: 'Product card inset',
    group: 'space',
    value: '0px',
    description: 'The room beside and under a product’s name and price, for product cards with a ground of their own.'
  },
  {
    id: 'space.bay-height',
    label: 'Tall bay height',
    group: 'space',
    value: 'clamp(18rem, 36vw, 42rem)',
    description: 'How tall the pictures stand in Tall bays, from tablet up.'
  },
  {
    id: 'space.opening',
    label: 'Opening title padding',
    group: 'space',
    value: '1.5rem',
    description: 'The room over and under a title that runs across an opening, from tablet up.'
  },
  {
    id: 'space.campaign-inset',
    label: 'Campaign inset',
    group: 'space',
    value: '0px',
    description: 'How far campaign pictures and panels stand in from the screen’s edges. At 0 they run edge to edge.'
  },
  {
    id: 'space.lost-shirts',
    label: 'Wrong address: shirts',
    group: 'space',
    value: 'clamp(12rem, 24vw, 22rem)',
    description: 'How tall the rail with a missing shirt stands under “Page not found”. At 0 there is no drawing.'
  },
  {
    id: 'space.lost-furniture',
    label: 'Wrong address: furniture',
    group: 'space',
    value: '0px',
    description: 'How tall a drawing of furniture with one piece gone stands under “Page not found”. At 0 there is none.'
  },
  {
    id: 'space.lost-drops',
    label: 'Wrong address: drops',
    group: 'space',
    value: '0px',
    description: 'How tall a drawing of clear drops with one gone stands under “Page not found”. At 0 there is none.'
  },
  {
    id: 'space.lost-cups',
    label: 'Wrong address: coffee cups',
    group: 'space',
    value: '0px',
    description: 'How tall the counter with a missing cup stands under “Page not found”. At 0 there is no drawing.'
  },
  {
    id: 'space.lost-tapes',
    label: 'Wrong address: cassettes',
    group: 'space',
    value: '0px',
    description: 'How tall the row with a missing tape stands under “Page not found”. At 0 there is no drawing.'
  },
  {
    id: 'space.empty-rail',
    label: 'Empty cart: clothes rail',
    group: 'space',
    value: 'clamp(13rem, 25vw, 23rem)',
    description: 'How tall a drawing of a rail of bare hangers stands in an empty cart. At 0 there is none.'
  },
  {
    id: 'space.empty-table',
    label: 'Empty cart: table',
    group: 'space',
    value: '0px',
    description: 'How tall a drawing of a bare table stands in an empty cart. At 0 there is none.'
  },
  {
    id: 'space.empty-jar',
    label: 'Empty cart: jar',
    group: 'space',
    value: '0px',
    description: 'How tall a drawing of an empty jar stands in an empty cart. At 0 there is none.'
  },
  {
    id: 'space.empty-bag',
    label: 'Empty cart: coffee bag',
    group: 'space',
    value: '0px',
    description: 'How tall a drawing of an empty coffee bag stands in an empty cart. At 0 there is none.'
  },
  {
    id: 'space.empty-box',
    label: 'Empty cart: shipping carton',
    group: 'space',
    value: '0px',
    description: 'How tall the open carton stands in an empty cart. At 0 there is no drawing.'
  },
  {
    id: 'space.button-secondary-edge',
    label: 'Secondary button edge width',
    group: 'space',
    value: '1px',
    description: 'How thick the edge of every secondary button is. The button keeps its size: its padding gives way.'
  },

  // Borders and shadows
  { id: 'border.default', label: 'Standard border', group: 'border', value: '1px solid var(--so-color-border)' },
  { id: 'border.strong', label: 'Strong border', group: 'border', value: '1px solid var(--so-color-text)' },
  { id: 'shadow.sm', label: 'Small', group: 'shadow', value: '0 1px 1px rgb(20 24 22 / 0.05)' },
  { id: 'shadow.md', label: 'Medium', group: 'shadow', value: '0 2px 8px rgb(20 24 22 / 0.06)' },
  { id: 'shadow.lg', label: 'Large', group: 'shadow', value: '0 12px 32px -12px rgb(20 24 22 / 0.22)' }
];
