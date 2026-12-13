/* Rondo's contrast pairs: the colours its stylesheet and components set against each other. */
import type { ContrastPair } from '@shared/contrast';

/**
 * The colours Rondo's stylesheet and components set against each other, checked against base.css.ts:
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

export const RONDO_CONTRAST_PAIRS: ContrastPair[] = [
  { id: 'button', use: 'Button text', fg: 'color.on-brand', bg: 'color.brand', state: 'rest', group: 'button' },
  { id: 'field-text', use: 'Text on the solid field', fg: 'color.on-field', bg: 'color.field', state: 'rest', group: 'field-text' },
  { id: 'field-action', use: 'Button text on the solid field', fg: 'color.on-field-action', bg: 'color.field-action', state: 'rest', group: 'field-action' },
  { id: 'field-action-hover', use: 'Button text on the solid field on hover', fg: 'color.on-field-action', bg: { mix: ['color.field-action', 88, 'color.field'] }, state: 'hover', group: 'field-action' },
  { id: 'field-accent', use: 'Accent marks on the solid field', fg: 'color.field-accent', bg: 'color.field', state: 'rest', group: 'field-accent', fixable: false, min: 3 },
  { id: 'opening-text', use: 'Text on the opening', fg: 'color.on-opening', bg: 'color.opening', state: 'rest', group: 'opening-text' },
  { id: 'opening-support', use: 'Introductions, captions and notes on the opening', fg: 'color.on-opening', bg: 'color.opening', state: 'rest', group: 'opening-text', opacity: 0.8 },
  { id: 'opening-accent', use: 'Accent marks on the opening', fg: 'color.opening-accent', bg: 'color.opening', state: 'rest', group: 'opening-accent', fixable: false, min: 3 },
  { id: 'opening-field-text', use: 'Text on the opening’s field', fg: 'color.on-opening-field', bg: 'color.opening-field', state: 'rest', group: 'opening-field-text' },
  { id: 'opening-action', use: 'Button text on the opening', fg: 'color.on-opening-action', bg: 'color.opening-action', state: 'rest', group: 'opening-action' },
  { id: 'opening-action-hover', use: 'Button text on the opening on hover', fg: 'color.on-opening-action', bg: { mix: ['color.opening-action', 88, 'color.on-opening'] }, state: 'hover', group: 'opening-action' },
  { id: 'header-text', use: 'Text on the header', fg: 'color.on-header', bg: 'color.header', state: 'rest', group: 'header-text' },
  { id: 'header-link', use: 'Navigation links before hover', fg: 'color.on-header', bg: 'color.header', state: 'rest', group: 'header-text', opacity: 0.72 },
  { id: 'header-mark', use: 'Current page bar and menu square', fg: 'color.header-mark', bg: 'color.header', state: 'rest', group: 'header-mark', min: 3, fixable: false },
  { id: 'header-action', use: 'Header button text', fg: 'color.on-header-action', bg: 'color.header-action', state: 'rest', group: 'header-action' },
  { id: 'header-action-hover', use: 'Header button text on hover', fg: 'color.on-header-action', bg: { mix: ['color.header-action', 88, 'color.on-header'] }, state: 'hover', group: 'header-action' },
  { id: 'footer-text', use: 'Text on the footer', fg: 'color.on-footer', bg: 'color.footer', state: 'rest', group: 'footer-text' },
  { id: 'footer-link', use: 'Footer links and small print', fg: 'color.on-footer', bg: 'color.footer', state: 'rest', group: 'footer-text', opacity: 0.72 },
  { id: 'footer-accent', use: 'Accent marks on the footer', fg: 'color.accent', bg: 'color.footer', state: 'rest', group: 'footer-accent', fixable: false, min: 3 },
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
  { id: 'dark-error', use: 'Error messages in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-error-edge', use: 'Edges of fields to put right in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `menu-link-${bg.slice(6)}`, use: `Menu links on ${label}`, fg: 'color.text', bg, state: 'rest', group: 'text', opacity: 0.72 })),
  { id: 'dark-menu-link', use: 'Navigation on an inverse header', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text', opacity: 0.72 },
  { id: 'dark-menu-panel', use: 'Submenu on an inverse header', fg: 'color.on-inverse', bg: { mix: ['color.inverse', 94, 'color.on-inverse'] }, state: 'rest', group: 'dark-text', opacity: 0.72 },
  { id: 'dark-text', use: 'Text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text' },
  { id: 'dark-button', use: 'Button text in dark sections', fg: 'color.inverse', bg: 'color.on-inverse', state: 'rest', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-button-hover', use: 'Button text in dark sections on hover', fg: 'color.inverse', bg: { mix: ['color.on-inverse', 88, 'color.inverse'] }, state: 'hover', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-accent', use: 'Accent labels in dark sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  // The lime (or coral) mark: ink on the accent, as drawn on index markers, check tiles and small fields.
  { id: 'accent-field', use: 'Ink on accent marks and fields', fg: 'color.inverse', bg: 'color.accent', state: 'rest', group: 'accent-field' },
  { id: 'accent-field-text', use: 'Text on accent marks and fields', fg: 'color.text', bg: 'color.accent', state: 'rest', group: 'accent-field' },
  { id: 'callout-text', use: 'Text in callout boxes', fg: 'color.text', bg: calloutTint, state: 'rest', group: 'text' },
  { id: 'callout-muted', use: 'Muted text in callout boxes', fg: 'color.muted', bg: calloutTint, state: 'rest', group: 'muted' },
  { id: 'callout-brand', use: 'Brand-colored icons and eyebrows in callout boxes', fg: 'color.brand', bg: calloutTint, state: 'rest', group: 'brand-text', fixable: false },
  { id: 'callout-focus', use: 'Keyboard focus outline in callout boxes', fg: 'color.focus', bg: calloutTint, state: 'rest', group: 'focus', fixable: false, min: 3 }
];
