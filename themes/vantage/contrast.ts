/* Started from Foundation's contrast.ts: restyle it freely, within the theme contract (shared/core-contract.ts). */
import type { ContrastPair } from '@shared/contrast';

/**
 * The colours Foundation's stylesheet and components set against each other, checked against base.css.ts:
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

/** In a dark section the form lifts the fields just above the panel, including the area under the border. */
const darkField = { mix: ['color.on-inverse', 7, 'color.inverse'] as [string, number, string] };

const grounds: Array<[token: string, label: string]> = [
  ['color.background', 'the page'],
  ['color.surface', 'cards and panels'],
  ['color.surface-alt', 'alternate sections']
];

export const VANTAGE_CONTRAST_PAIRS: ContrastPair[] = [
  { id: 'button', use: 'Button text', fg: 'color.on-brand', bg: 'color.brand', state: 'rest', group: 'button' },
  { id: 'button-hover', use: 'Button text on hover', fg: 'color.on-brand', bg: 'color.brand-strong', state: 'hover', group: 'button' },
  { id: 'light-button', use: 'Light button text', fg: 'color.brand-strong', bg: 'color.on-brand', state: 'rest', group: 'light-button', fixable: false, varyingGround: true },
  { id: 'light-button-hover', use: 'Light button text on hover', fg: 'color.brand-strong', bg: { mix: ['color.on-brand', 88, 'color.brand'] }, state: 'hover', group: 'light-button', fixable: false, varyingGround: true },
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `brand-text-${bg.slice(6)}`, use: `Brand-colored links on ${label}`, fg: 'color.brand', bg, state: 'rest', group: 'brand-text', fixable: false })),
  // The secondary button: its text at rest and over its hover tint, and its edge (3:1, as a field's edge), on the three
  // light grounds. Untouched its text is the text around it (Primary text on these grounds) and its edge a shade of its
  // text, which Studio measures as such (BUTTON_INK in its contrast.ts). On dark and brand grounds they follow the
  // text there.
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `secondary-button-${bg.slice(6)}`, use: `Secondary button text on ${label}`, fg: 'color.button-secondary', bg, state: 'rest', group: 'secondary-button' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `secondary-button-hover-${bg.slice(6)}`, use: `Secondary button text on hover on ${label}`, fg: 'color.button-secondary', bg: { mix: ['color.button-secondary', 6, bg] }, state: 'hover', group: 'secondary-button' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `secondary-button-edge-${bg.slice(6)}`, use: `Secondary button edges on ${label}`, fg: 'color.button-secondary-edge', bg, state: 'rest', group: 'secondary-button-edge', fixable: false, min: 3 })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `text-${bg.slice(6)}`, use: `Text on ${label}`, fg: 'color.text', bg, state: 'rest', group: 'text' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `muted-${bg.slice(6)}`, use: `Muted text on ${label}`, fg: 'color.muted', bg, state: 'rest', group: 'muted' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `focus-${bg.slice(6)}`, use: `Keyboard focus outline on ${label}`, fg: 'color.focus', bg, state: 'rest', group: 'focus', fixable: false, min: 3 })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `error-${bg.slice(6)}`, use: `Error messages on ${label}`, fg: 'color.error', bg, state: 'rest', group: 'error', fixable: false })),
  // A field's edge is its text at 55% (the contact form's and the shop search's), its only boundary at rest: 3:1.
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `field-edge-${bg.slice(6)}`, use: `Edges of fields on ${label}`, fg: 'color.text', bg, opacity: 0.55, state: 'rest', group: 'field-edge', fixable: false, min: 3 })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `error-edge-${bg.slice(6)}`, use: `Edges of fields to put right on ${label}`, fg: 'color.error', bg, state: 'rest', group: 'error-edge', fixable: false, min: 3 })),
  // Text on the picture surround: a featured post's card, and a hero on a soft background, which takes its color.
  { id: 'mat-text', use: 'Text on the picture surround', fg: 'color.text', bg: 'color.mat', state: 'rest', group: 'text' },
  { id: 'mat-muted', use: 'Quiet text on the picture surround', fg: 'color.text', bg: 'color.mat', opacity: 0.82, state: 'rest', group: 'text', fixable: false },
  // A form on it: a form block's Picture surround tone.
  { id: 'mat-field-edge', use: 'Edges of fields on the picture surround', fg: 'color.text', bg: 'color.mat', opacity: 0.55, state: 'rest', group: 'field-edge', fixable: false, min: 3 },
  { id: 'mat-brand', use: 'Brand-colored labels on the picture surround', fg: 'color.brand', bg: 'color.mat', state: 'rest', group: 'brand-text', fixable: false },
  { id: 'mat-focus', use: 'Keyboard focus outline on the picture surround', fg: 'color.focus', bg: 'color.mat', state: 'rest', group: 'focus', fixable: false, min: 3 },
  // The Business strips and invitation use the soft surround as a ground. The worktop is drawn in the same two
  // colours in every look. Notebook rules are optional decoration and may be transparent.
  { id: 'mat-soft-text', use: 'Text on the soft picture surround', fg: 'color.text', bg: 'color.mat-soft', state: 'rest', group: 'text' },
  { id: 'mat-soft-brand', use: 'Links and actions on the soft picture surround', fg: 'color.brand', bg: 'color.mat-soft', state: 'rest', group: 'brand-text', fixable: false },
  { id: 'mat-soft-focus', use: 'Keyboard focus outline on the soft picture surround', fg: 'color.focus', bg: 'color.mat-soft', state: 'rest', group: 'focus', fixable: false, min: 3 },
  { id: 'mat-drawing', use: 'Details on the worktop drawing', fg: 'color.mat-soft', bg: 'color.mat-strong', state: 'rest', group: 'drawing', fixable: false, min: 3 },
  // The concertina's shaded folds are a step darker than the accent behind the other stages (patterns/drawn.ts).
  { id: 'fold-text', use: 'Text on the shaded folds of the process pattern', fg: 'color.inverse', bg: { mix: ['color.accent', 90, 'color.inverse'] }, state: 'rest', group: 'fold', fixable: false },
  { id: 'dark-field-text', use: 'Answers in fields on dark sections', fg: 'color.on-inverse', bg: darkField, state: 'rest', group: 'dark-text' },
  { id: 'dark-field-edge', use: 'Edges of fields in dark sections', fg: 'color.on-inverse', bg: darkField, opacity: 0.45, state: 'rest', group: 'field-edge', fixable: false, min: 3 },
  { id: 'dark-field-error-edge', use: 'Error outline against the field in dark sections', fg: 'color.error-on-inverse', bg: darkField, state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-error', use: 'Error messages in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-error-edge', use: 'Edges of fields to put right in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-text', use: 'Text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text' },
  // Leads, captions and notes in dark sections are their text at 78% (components' --tone-inverse rules).
  { id: 'dark-muted', use: 'Secondary text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', opacity: 0.78, state: 'rest', group: 'dark-text' },
  // A secondary button's edge on brand and dark grounds is their text mixed into the ground (base.css.ts SURFACES).
  { id: 'brand-secondary-edge', use: 'Secondary button edges on the brand color', fg: 'color.on-brand', bg: 'color.brand', opacity: 0.56, state: 'rest', group: 'secondary-button-edge', fixable: false, min: 3 },
  { id: 'dark-secondary-edge', use: 'Secondary button edges in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', opacity: 0.52, state: 'rest', group: 'secondary-button-edge', fixable: false, min: 3 },
  { id: 'dark-button', use: 'Button text in dark sections', fg: 'color.inverse', bg: 'color.on-inverse', state: 'rest', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-button-hover', use: 'Button text in dark sections on hover', fg: 'color.inverse', bg: { mix: ['color.on-inverse', 88, 'color.inverse'] }, state: 'hover', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-accent', use: 'Accent labels in dark sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  { id: 'callout-text', use: 'Text in callout boxes', fg: 'color.text', bg: calloutTint, state: 'rest', group: 'text' },
  { id: 'callout-muted', use: 'Muted text in callout boxes', fg: 'color.muted', bg: calloutTint, state: 'rest', group: 'muted' },
  { id: 'callout-brand', use: 'Brand-colored icons and eyebrows in callout boxes', fg: 'color.brand', bg: calloutTint, state: 'rest', group: 'brand-text', fixable: false },
  { id: 'callout-focus', use: 'Keyboard focus outline in callout boxes', fg: 'color.focus', bg: calloutTint, state: 'rest', group: 'focus', fixable: false, min: 3 }
];
