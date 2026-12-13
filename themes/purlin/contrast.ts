import type { ContrastPair } from '@shared/contrast';

/**
 * Match the surfaces in base.css.ts and in the components. A sign takes its own ink, separate from the brand.
 * A filled button on a sign, dark ground or highlight hovers 12% towards its label. Muted details and field
 * outlines are drawn over their actual grounds. Edges and graphic keys need 3:1, running text needs 4.5:1.
 */
/** The Callout box's tinted ground: a few percent of the brand colour in the card surface (components/block.callout). */
const calloutTint = { mix: ['color.brand', 6, 'color.surface'] as [string, number, string] };

const grounds: Array<[token: string, label: string]> = [
  ['color.background', 'the page'],
  ['color.surface', 'cards and panels'],
  ['color.surface-alt', 'alternate sections']
];

export const PURLIN_CONTRAST_PAIRS: ContrastPair[] = [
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
  { id: 'dark-error', use: 'Error messages in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-error-edge', use: 'Edges of fields to put right in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-text', use: 'Text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text' },
  { id: 'dark-button', use: 'Button text in dark sections', fg: 'color.inverse', bg: 'color.on-inverse', state: 'rest', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-button-hover', use: 'Button text in dark sections on hover', fg: 'color.inverse', bg: { mix: ['color.on-inverse', 88, 'color.inverse'] }, state: 'hover', group: 'dark-button', fixable: false, varyingGround: true },
  // An outlined button on a brand section: its edge is its text (Text on brand) at 72% over the brand colour.
  { id: 'brand-secondary-button-edge', use: 'Secondary button edges on brand sections', fg: 'color.on-brand', opacity: 0.72, bg: 'color.brand', state: 'rest', group: 'brand-secondary-button-edge', fixable: false, min: 3 },
  { id: 'dark-accent', use: 'Accent labels in dark sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  // The highlight's one light-ground use: a small label in the text colour on the accent (an urgent-service or
  // availability tag the owner supplies).
  { id: 'accent-label', use: 'Highlight labels (text on the accent)', fg: 'color.on-accent', bg: 'color.accent', state: 'rest', group: 'accent-label', fixable: false },
  // The opening sign: its text, its small label, and its filled button at rest and on hover.
  { id: 'sign-text', use: 'Text on the opening sign', fg: 'color.on-sign', bg: 'color.sign', state: 'rest', group: 'sign-text' },
  { id: 'sign-label', use: 'Labels on the opening sign', fg: 'color.sign-action', bg: 'color.sign', state: 'rest', group: 'sign-label' },
  { id: 'sign-button', use: 'Button text on the opening sign', fg: 'color.on-sign-action', bg: 'color.sign-action', state: 'rest', group: 'sign-button' },
  { id: 'sign-button-hover', use: 'Button text on the opening sign on hover', fg: 'color.on-sign-action', bg: { mix: ['color.sign-action', 88, 'color.on-sign-action'] }, state: 'hover', group: 'sign-button', fixable: false },
  { id: 'call-text', use: 'Phone number on its tab', fg: 'color.on-call', bg: 'color.call', state: 'rest', group: 'call-text' },
  // The job sheet under the sign: its names, and the quieter line of detail (the name's ink at 84%).
  { id: 'sheet-text', use: 'Text on the job sheet', fg: 'color.on-sheet', bg: 'color.sheet', state: 'rest', group: 'sheet-text' },
  { id: 'sheet-note', use: 'Details on the job sheet', fg: 'color.on-sheet', opacity: 0.84, bg: 'color.sheet', state: 'rest', group: 'sheet-text', fixable: false },
  // Service keys and label marks on their own surfaces.
  { id: 'brand-mark', use: 'Label marks on brand sections', fg: 'color.brand-mark', bg: 'color.brand', state: 'rest', group: 'brand-mark', min: 3, fixable: false },
  { id: 'sign-mark', use: 'Label marks on the sign', fg: 'color.sign-mark', bg: 'color.sign', state: 'rest', group: 'sign-mark', min: 3, fixable: false },
  { id: 'sheet-mark', use: 'Service marks on the job sheet', fg: 'color.sheet-mark', bg: 'color.sheet', state: 'rest', group: 'sheet-mark', min: 3, fixable: false },
  { id: 'brand-note', use: 'Details on brand panels', fg: 'color.on-brand', opacity: 0.84, bg: 'color.brand', state: 'rest', group: 'brand-note', fixable: false },
  { id: 'sign-note', use: 'Details on the sign', fg: 'color.on-sign', opacity: 0.88, bg: 'color.sign', state: 'rest', group: 'sign-text', fixable: false },
  { id: 'dark-note', use: 'Details in dark sections', fg: 'color.on-inverse', opacity: 0.8, bg: 'color.inverse', state: 'rest', group: 'dark-text', fixable: false },
  { id: 'accent-note', use: 'Details on highlighted panels', fg: 'color.on-accent', opacity: 0.84, bg: 'color.accent', state: 'rest', group: 'accent-label', fixable: false },
  { id: 'accent-button', use: 'Button text on highlighted panels', fg: 'color.accent', bg: 'color.on-accent', state: 'rest', group: 'accent-button', fixable: false, varyingGround: true },
  { id: 'accent-button-hover', use: 'Button text on highlighted panels on hover', fg: 'color.accent', bg: { mix: ['color.on-accent', 88, 'color.accent'] }, state: 'hover', group: 'accent-button', fixable: false, varyingGround: true },
  { id: 'reversed-button-hover', use: 'Button text on a reversed sign on hover', fg: 'color.on-sign', bg: { mix: ['color.sign', 88, 'color.sign-action'] }, state: 'hover', group: 'sign-text', fixable: false, varyingGround: true },
  { id: 'sign-secondary-button-edge', use: 'Secondary button edges on the sign', fg: 'color.on-sign', opacity: 0.72, bg: 'color.sign', state: 'rest', group: 'sign-secondary-button-edge', fixable: false, min: 3 },
  { id: 'dark-secondary-button-edge', use: 'Secondary button edges in dark sections', fg: 'color.on-inverse', opacity: 0.52, bg: 'color.inverse', state: 'rest', group: 'dark-secondary-button-edge', fixable: false, min: 3 },
  { id: 'accent-secondary-button-edge', use: 'Secondary button edges on highlighted panels', fg: 'color.on-accent', opacity: 0.72, bg: 'color.accent', state: 'rest', group: 'accent-secondary-button-edge', fixable: false, min: 3 },
  // The contact form tints the fields on dark grounds and on the sign.
  { id: 'field-edge', use: 'Field edges on cards', fg: 'color.text', opacity: 0.62, bg: 'color.surface', state: 'rest', group: 'field-edge', fixable: false, min: 3 },
  { id: 'dark-field-edge', use: 'Field edges in dark sections', fg: 'color.on-inverse', opacity: 0.62, bg: 'color.inverse', state: 'rest', group: 'dark-field-edge', fixable: false, min: 3 },
  { id: 'sign-field', use: 'Field text on the sign', fg: 'color.on-sign', bg: { mix: ['color.on-sign', 8, 'color.sign'] }, state: 'rest', group: 'sign-text', fixable: false },
  { id: 'sign-placeholder', use: 'Field hints on the sign', fg: 'color.on-sign', opacity: 0.88, bg: { mix: ['color.on-sign', 8, 'color.sign'] }, state: 'rest', group: 'sign-text', fixable: false },
  { id: 'dark-field', use: 'Field text in dark sections', fg: 'color.on-inverse', bg: { mix: ['color.on-inverse', 8, 'color.inverse'] }, state: 'rest', group: 'dark-text', fixable: false },
  { id: 'callout-text', use: 'Text in callout boxes', fg: 'color.text', bg: calloutTint, state: 'rest', group: 'text' },
  { id: 'callout-muted', use: 'Muted text in callout boxes', fg: 'color.muted', bg: calloutTint, state: 'rest', group: 'muted' },
  { id: 'callout-brand', use: 'Brand-colored icons and eyebrows in callout boxes', fg: 'color.brand', bg: calloutTint, state: 'rest', group: 'brand-text', fixable: false },
  { id: 'callout-focus', use: 'Keyboard focus outline in callout boxes', fg: 'color.focus', bg: calloutTint, state: 'rest', group: 'focus', fixable: false, min: 3 }
];
