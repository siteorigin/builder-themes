import type { ContrastPair } from '@shared/contrast';

/**
 * The colours Barrow draws together, checked against base.css.ts:
 * a primary button is Text on brand on Brand (Brand (strong) on hover); a light button, used on brand
 * panels, reverses them and hovers to a mix of the two; brand-coloured links and text buttons sit straight
 * on the page, cards and alternate sections; text sits on the same three; dark sections set Text on dark
 * sections and the accent on Dark sections. The keyboard focus outline is drawn in the focus colour on the three
 * light grounds; on dark and brand ones it takes their text colour instead, as do links, text buttons and check
 * marks there, and a primary button there reverses: Dark sections on Text on dark sections, hovering to a mix of
 * the two. Its fill lands on the section, not the page, hence the varying ground. A form's error messages, and the
 * edges of the fields to put right, are drawn in Errors on the three light grounds and in Errors on dark sections
 * in dark ones; an edge needs 3:1, as a focus outline does.
 */
/** The Callout box's tinted ground: a few percent of the brand colour in the card surface (components/block.callout). */
const calloutTint = { mix: ['color.brand', 6, 'color.surface'] as [string, number, string] };

const grounds: Array<[token: string, label: string]> = [
  ['color.background', 'the page'],
  ['color.surface', 'cards and panels'],
  ['color.surface-alt', 'alternate sections']
];

export const BARROW_CONTRAST_PAIRS: ContrastPair[] = [
  { id: 'button', use: 'Button text', fg: 'color.on-brand', bg: 'color.brand', state: 'rest', group: 'button' },
  { id: 'button-hover', use: 'Button text on hover', fg: 'color.on-brand', bg: 'color.brand-strong', state: 'hover', group: 'button' },
  { id: 'light-button', use: 'Light button text', fg: 'color.brand-strong', bg: 'color.on-brand', state: 'rest', group: 'light-button', fixable: false, varyingGround: true },
  { id: 'light-button-hover', use: 'Light button text on hover', fg: 'color.brand-strong', bg: { mix: ['color.on-brand', 88, 'color.brand'] }, state: 'hover', group: 'light-button', fixable: false, varyingGround: true },
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `brand-text-${bg.slice(6)}`, use: `Brand-colored links on ${label}`, fg: 'color.brand', bg, state: 'rest', group: 'brand-text', fixable: false })),
  // The secondary button: its text at rest and over its hover tint, and its edge (3:1, as a field's edge), on the three
  // light grounds. Untouched its text is the text around it (Primary text on these grounds) and its edge a shade of its
  // text, which the Builder measures as such (BUTTON_INK in its contrast.ts). On dark and brand grounds they follow the
  // text there.
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `secondary-button-${bg.slice(6)}`, use: `Secondary button text on ${label}`, fg: 'color.button-secondary', bg, state: 'rest', group: 'secondary-button' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `secondary-button-hover-${bg.slice(6)}`, use: `Secondary button text on hover on ${label}`, fg: 'color.button-secondary', bg: { mix: ['color.button-secondary', 6, bg] }, state: 'hover', group: 'secondary-button' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `secondary-button-edge-${bg.slice(6)}`, use: `Secondary button edges on ${label}`, fg: 'color.button-secondary-edge', bg, state: 'rest', group: 'secondary-button-edge', fixable: false, min: 3 })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `text-${bg.slice(6)}`, use: `Text on ${label}`, fg: 'color.text', bg, state: 'rest', group: 'text' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `muted-${bg.slice(6)}`, use: `Muted text on ${label}`, fg: 'color.muted', bg, state: 'rest', group: 'muted' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `focus-${bg.slice(6)}`, use: `Keyboard focus outline on ${label}`, fg: 'color.focus', bg, state: 'rest', group: 'focus', fixable: false, min: 3 })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `error-${bg.slice(6)}`, use: `Error messages on ${label}`, fg: 'color.error', bg, state: 'rest', group: 'error', fixable: false })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `error-edge-${bg.slice(6)}`, use: `Edges of fields to put right on ${label}`, fg: 'color.error', bg, state: 'rest', group: 'error-edge', fixable: false, min: 3 })),
  // The border is translucent over the control's own fill. The quieter text on a disabled control
  // and the secondary footer links must still be readable on their respective grounds.
  { id: 'field-edge', use: 'Field outlines', fg: 'color.text', bg: 'color.surface', opacity: 0.55, min: 3, state: 'rest', group: 'field', fixable: false },
  { id: 'field-readonly', use: 'Read-only field hints', fg: 'color.muted', bg: { mix: ['color.text', 5, 'color.surface'] }, state: 'rest', group: 'muted' },
  { id: 'dark-field-edge', use: 'Field outlines on dark panels', fg: 'color.on-inverse', bg: { mix: ['color.on-inverse', 7, 'color.inverse'] }, opacity: 0.45, min: 3, state: 'rest', group: 'field', fixable: false },
  { id: 'dark-footer-links', use: 'Footer links and small print on dark panels', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark', opacity: 0.72 },
  { id: 'light-footer-links', use: 'Footer links and small print on light panels', fg: 'color.text', bg: 'color.surface-alt', state: 'rest', group: 'text', opacity: 0.86 },
  // A transparent product card reads on the page. Prices follow its text until a look or an owner
  // gives them their own colour. The Builder skips currentColor and starts measuring on that first edit.
  { id: 'product-title', use: 'Product names and quick add buttons on product cards', fg: 'color.text', bg: 'color.product-card', state: 'rest', group: 'text' },
  { id: 'product-meta', use: 'Vendors and regular prices on product cards', fg: 'color.muted', bg: 'color.product-card', state: 'rest', group: 'muted' },
  { id: 'product-price', use: 'Prices on product cards', fg: 'color.price', bg: 'color.product-card', state: 'rest', group: 'price' },
  { id: 'product-focus', use: 'Keyboard focus on product cards', fg: 'color.focus', bg: 'color.product-card', state: 'rest', group: 'focus', fixable: false, min: 3 },
  { id: 'product-badge', use: 'Sale and sold-out labels', fg: 'color.background', bg: 'color.text', state: 'rest', group: 'badge', fixable: false },
  { id: 'picture-initial', use: 'Category initials on the picture ground', fg: 'color.inverse', bg: 'color.picture-mat', state: 'rest', group: 'picture-initial', fixable: false },
  // The campaign panel, a ground of Barrow's own: an opening's words, its eyebrow and the header's links stand on it.
  { id: 'text-campaign', use: 'Text and form errors on campaign panels', fg: 'color.text', bg: 'color.campaign', state: 'rest', group: 'text' },
  { id: 'brand-text-campaign', use: 'Brand-colored text on campaign panels', fg: 'color.brand', bg: 'color.campaign', state: 'rest', group: 'brand-text', fixable: false },
  { id: 'links-campaign', use: 'Navigation, footer links and form hints on campaign panels', fg: 'color.text', bg: 'color.campaign', state: 'rest', group: 'text', opacity: 0.86 },
  { id: 'edge-campaign', use: 'Search and form edges on campaign panels', fg: 'color.text', bg: 'color.campaign', state: 'rest', group: 'text', opacity: 0.66, min: 3 },
  { id: 'focus-campaign', use: 'Keyboard focus outline on campaign panels', fg: 'color.focus', bg: 'color.campaign', state: 'rest', group: 'focus', fixable: false, min: 3 },
  { id: 'dark-error', use: 'Error messages in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-error-edge', use: 'Edges of fields to put right in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-text', use: 'Text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text' },
  { id: 'dark-button', use: 'Button text in dark sections', fg: 'color.inverse', bg: 'color.on-inverse', state: 'rest', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-button-hover', use: 'Button text in dark sections on hover', fg: 'color.inverse', bg: { mix: ['color.on-inverse', 88, 'color.inverse'] }, state: 'hover', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-accent', use: 'Accent labels in dark sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  { id: 'callout-text', use: 'Text in callout boxes', fg: 'color.text', bg: calloutTint, state: 'rest', group: 'text' },
  { id: 'callout-muted', use: 'Muted text in callout boxes', fg: 'color.muted', bg: calloutTint, state: 'rest', group: 'muted' },
  { id: 'callout-brand', use: 'Brand-colored icons and eyebrows in callout boxes', fg: 'color.brand', bg: calloutTint, state: 'rest', group: 'brand-text', fixable: false },
  { id: 'callout-focus', use: 'Keyboard focus outline in callout boxes', fg: 'color.focus', bg: calloutTint, state: 'rest', group: 'focus', fixable: false, min: 3 }
];
