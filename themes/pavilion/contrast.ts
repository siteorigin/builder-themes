/* Pavilion's contrast pairs, checked against its base stylesheet and components. */
import type { ContrastPair } from '@shared/contrast';

/**
 * Pavilion's boards each have their own ground and ink. Check the tint under a current page, a hovered detail
 * or a button as well as the resting colour. The rule across the header (color.header-rule) and the seams
 * between details (color.strip-rule) are decorative. The current page has its own tab, and every linked cell
 * has an arrow and an inset focus ring in the cell ink. Only the edges that identify controls need 3:1.
 */
/** The tinted Callout uses six percent brand ink in the card surface. */
const calloutTint = { mix: ['color.brand', 6, 'color.surface'] as [string, number, string] };

const grounds: Array<[token: string, label: string]> = [
  ['color.background', 'the page'],
  ['color.surface', 'cards and panels'],
  ['color.surface-alt', 'alternate sections']
];

export const PAVILION_CONTRAST_PAIRS: ContrastPair[] = [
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
  // Field edges are drawn over the field's fill. Error words stay on the panel, even in the dark signup.
  { id: 'field-edge', use: 'Contact field edges', fg: 'color.text', opacity: 0.55, bg: 'color.surface', state: 'rest', group: 'field-edge', fixable: false, min: 3 },
  { id: 'signup-edge', use: 'Signup field edges', fg: 'color.text', opacity: 0.65, bg: 'color.surface', state: 'rest', group: 'field-edge', fixable: false, min: 3 },
  { id: 'dark-signup-edge', use: 'Field edges on a dark signup', fg: 'color.on-inverse', opacity: 0.55, bg: { mix: ['color.on-inverse', 8, 'color.inverse'] }, state: 'rest', group: 'dark-field-edge', fixable: false, min: 3 },
  { id: 'dark-signup-text', use: 'Text in dark signup fields', fg: 'color.on-inverse', bg: { mix: ['color.on-inverse', 8, 'color.inverse'] }, state: 'rest', group: 'dark-text', fixable: false },
  { id: 'dark-signup-error-edge', use: 'Edges of dark signup fields to put right', fg: 'color.error-on-inverse', bg: { mix: ['color.on-inverse', 8, 'color.inverse'] }, state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-error', use: 'Error messages in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-error-edge', use: 'Edges of fields to put right in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-text', use: 'Text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text' },
  { id: 'dark-muted', use: 'Supporting text in dark sections', fg: 'color.on-inverse', opacity: 0.82, bg: 'color.inverse', state: 'rest', group: 'dark-text', fixable: false },
  { id: 'brand-muted', use: 'Supporting text on brand boards', fg: 'color.on-brand', opacity: 0.88, bg: 'color.brand', state: 'rest', group: 'button', fixable: false },
  { id: 'dark-secondary-hover', use: 'Outlined buttons on dark sections on hover', fg: 'color.on-inverse', bg: { mix: ['color.on-inverse', 6, 'color.inverse'] }, state: 'hover', group: 'dark-text', fixable: false },
  { id: 'brand-secondary-hover', use: 'Outlined buttons on brand sections on hover', fg: 'color.on-brand', bg: { mix: ['color.on-brand', 6, 'color.brand'] }, state: 'hover', group: 'button', fixable: false },
  { id: 'dark-button', use: 'Button text in dark sections', fg: 'color.inverse', bg: 'color.on-inverse', state: 'rest', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-button-hover', use: 'Button text in dark sections on hover', fg: 'color.inverse', bg: { mix: ['color.on-inverse', 88, 'color.inverse'] }, state: 'hover', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-accent', use: 'Accent labels in dark sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  // The highlight is a small cue (a date chip, a category tag): dark text on the lime, and the lime as a mark on dark.
  { id: 'highlight-text', use: 'Text on the highlight (date chips, tags)', fg: 'color.on-accent', bg: 'color.accent', state: 'rest', group: 'highlight', fixable: false },
  { id: 'highlight-hover-text', use: 'Text on a highlighted button on hover', fg: 'color.on-accent', bg: { mix: ['color.accent', 85, 'color.on-accent'] }, state: 'hover', group: 'highlight', fixable: false },
  { id: 'highlight-inverse-text', use: 'Dark-section text on the highlight', fg: 'color.inverse', bg: 'color.accent', state: 'rest', group: 'highlight', fixable: false },
  // The opening ground (the home page's first section and a page's introduction), its board, the strip of detail cells and
  // the header, which each look colours for itself.
  { id: 'opening-text', use: 'Text on the opening ground', fg: 'color.on-opening', bg: 'color.opening', state: 'rest', group: 'opening' },
  { id: 'opening-muted', use: 'Muted text on the opening ground', fg: 'color.on-opening-muted', bg: 'color.opening', state: 'rest', group: 'opening' },
  { id: 'opening-link', use: 'Links on the opening ground', fg: 'color.board-link', bg: 'color.opening', state: 'rest', group: 'opening', fixable: false },
  { id: 'board-text', use: 'Text in the title cell', fg: 'color.on-board', bg: 'color.board', state: 'rest', group: 'board' },
  { id: 'board-muted', use: 'Muted text in the title cell', fg: 'color.on-board-muted', bg: 'color.board', state: 'rest', group: 'board' },
  { id: 'board-link', use: 'Links in the title cell', fg: 'color.board-link', bg: 'color.board', state: 'rest', group: 'board', fixable: false },
  { id: 'board-button', use: 'Button text in the title cell', fg: 'color.on-board-action', bg: 'color.board-action', state: 'rest', group: 'board-button' },
  { id: 'board-button-hover', use: 'Button text in the title cell on hover', fg: 'color.on-board-action', bg: 'color.board-action-hover', state: 'hover', group: 'board-button' },
  { id: 'strip-text', use: 'Text in the detail cells', fg: 'color.on-strip', bg: 'color.strip', state: 'rest', group: 'strip' },
  { id: 'strip-muted', use: 'Labels in the detail cells', fg: 'color.on-strip-muted', bg: 'color.strip', state: 'rest', group: 'strip' },
  { id: 'strip-hover', use: 'Linked details on hover', fg: 'color.on-strip', bg: { mix: ['color.on-strip', 8, 'color.strip'] }, state: 'hover', group: 'strip', fixable: false },
  { id: 'strip-muted-hover', use: 'Labels of linked details on hover', fg: 'color.on-strip-muted', bg: { mix: ['color.on-strip', 8, 'color.strip'] }, state: 'hover', group: 'strip', fixable: false },
  { id: 'header-text', use: 'Text in the header', fg: 'color.on-header', bg: 'color.header', state: 'rest', group: 'header' },
  { id: 'header-mark', use: 'The current page in the header', fg: 'color.header-mark', bg: 'color.header', state: 'rest', group: 'header', fixable: false },
  { id: 'header-button', use: 'Button text in the header', fg: 'color.on-header-action', bg: 'color.header-action', state: 'rest', group: 'header-button' },
  { id: 'header-button-hover', use: 'Button text in the header on hover', fg: 'color.on-header-action', bg: { mix: ['color.header-action', 86, 'color.on-header'] }, state: 'hover', group: 'header-button' },
  { id: 'header-current', use: 'Current page on its tinted tab', fg: 'color.header-mark', bg: { mix: ['color.header-mark', 9, 'color.header'] }, state: 'rest', group: 'header', fixable: false },
  { id: 'header-current-dark', use: 'Current page on a dark header', fg: 'color.on-inverse', bg: { mix: ['color.accent', 9, 'color.inverse'] }, state: 'rest', group: 'dark-text', fixable: false },
  { id: 'header-notice-dark', use: 'Notice over a dark header', fg: 'color.on-inverse', bg: { mix: ['color.on-inverse', 10, 'color.inverse'] }, state: 'rest', group: 'dark-text', fixable: false },
  { id: 'header-menu-edge', use: 'Menu button edge', fg: 'color.on-header', opacity: 0.66, bg: 'color.header', state: 'rest', group: 'header', fixable: false, min: 3 },
  { id: 'header-menu-edge-dark', use: 'Menu button edge in a dark header', fg: 'color.on-inverse', opacity: 0.52, bg: 'color.inverse', state: 'rest', group: 'dark-text', fixable: false, min: 3 },
  { id: 'closing-text', use: 'Text on the closing band', fg: 'color.on-closing', bg: 'color.closing', state: 'rest', group: 'closing' },
  { id: 'closing-muted', use: 'Muted text on the closing band', fg: 'color.on-closing-muted', bg: 'color.closing', state: 'rest', group: 'closing' },
  { id: 'closing-link', use: 'Links on the closing band', fg: 'color.closing-action', bg: 'color.closing', state: 'rest', group: 'closing', fixable: false },
  { id: 'closing-button', use: 'Button text on the closing band', fg: 'color.on-closing-action', bg: 'color.closing-action', state: 'rest', group: 'closing-button' },
  { id: 'closing-button-hover', use: 'Button text on the closing band on hover', fg: 'color.on-closing-action', bg: { mix: ['color.closing-action', 88, 'color.closing'] }, state: 'hover', group: 'closing-button' },
  { id: 'footer-contact', use: 'Contact details in the footer', fg: 'color.on-inverse', bg: { mix: ['color.on-inverse', 11, 'color.inverse'] }, state: 'rest', group: 'dark-text', fixable: false },
  { id: 'footer-contact-light', use: 'Contact details in a light footer', fg: 'color.text', bg: { mix: ['color.text', 11, 'color.surface-alt'] }, state: 'rest', group: 'text', fixable: false },
  { id: 'footer-label-light', use: 'Contact labels in a light footer', fg: 'color.muted', bg: { mix: ['color.text', 11, 'color.surface-alt'] }, state: 'rest', group: 'muted', fixable: false },
  { id: 'callout-text', use: 'Text in callout boxes', fg: 'color.text', bg: calloutTint, state: 'rest', group: 'text' },
  { id: 'callout-muted', use: 'Muted text in callout boxes', fg: 'color.muted', bg: calloutTint, state: 'rest', group: 'muted' },
  { id: 'callout-brand', use: 'Brand-colored icons and eyebrows in callout boxes', fg: 'color.brand', bg: calloutTint, state: 'rest', group: 'brand-text', fixable: false },
  { id: 'callout-focus', use: 'Keyboard focus outline in callout boxes', fg: 'color.focus', bg: calloutTint, state: 'rest', group: 'focus', fixable: false, min: 3 }
];
