/* Mullion's contrast pairs: every colour the stylesheet and components set against each other. */
import type { ContrastPair } from '@shared/contrast';

/**
 * The colours Mullion's stylesheet and components set against each other, checked against base.css.ts:
 * a primary button is Text on brand on Brand (Brand (strong) on hover); a light button, used on brand
 * panels, reverses them and hovers to a mix of the two; brand-coloured links and text buttons sit straight
 * on the page, cards, reading sheets and alternate sections. Dark sections set Text on dark
 * sections and the accent on Dark sections. The keyboard focus outline is drawn in the focus colour on the four
 * light grounds; on dark and brand ones it takes their text colour instead, as do links, text buttons and check
 * marks there, and a primary button there reverses: Dark sections on Text on dark sections, hovering to a mix of
 * the two. Its fill lands on the section, not the page, hence the varying ground. A form's error messages, and the
 * edges of the fields to put right, are drawn in Errors on the light grounds and in Errors on dark sections
 * in dark ones; an edge needs 3:1, as a focus outline does.
 */
/** The Callout box's tinted ground: a few percent of the brand colour in the card surface (components/block.callout). */
const calloutTint = { mix: ['color.brand', 6, 'color.surface'] as [string, number, string] };
/** The surface under a field, a sheet of questions or a contact form on a dark section. */
const darkField = { mix: ['color.on-inverse', 7, 'color.inverse'] as [string, number, string] };

const grounds: Array<[token: string, label: string]> = [
  ['color.background', 'the page'],
  ['color.surface', 'cards and panels'],
  ['color.surface-alt', 'alternate sections'],
  ['color.sheet', 'reading sheets']
];

export const MULLION_CONTRAST_PAIRS: ContrastPair[] = [
  { id: 'button', use: 'Button text', fg: 'color.on-brand', bg: 'color.brand', state: 'rest', group: 'button' },
  { id: 'button-hover', use: 'Button text on hover', fg: 'color.on-brand', bg: 'color.brand-strong', state: 'hover', group: 'button' },
  { id: 'light-button', use: 'Light button text', fg: 'color.brand-strong', bg: 'color.on-brand', state: 'rest', group: 'light-button', fixable: false, varyingGround: true },
  { id: 'light-button-hover', use: 'Light button text on hover', fg: 'color.brand-strong', bg: { mix: ['color.on-brand', 88, 'color.brand'] }, state: 'hover', group: 'light-button', fixable: false, varyingGround: true },
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `brand-text-${bg.slice(6)}`, use: `Brand-colored links on ${label}`, fg: 'color.brand', bg, state: 'rest', group: 'brand-text', fixable: false })),
  // The secondary button: its text at rest and over its hover tint, and its edge (3:1, as a field's edge), on the four
  // light grounds. Untouched its text is the text around it (Primary text on these grounds) and its edge a shade of its
  // text, which the Builder measures as such (BUTTON_INK in its contrast.ts). On dark and brand grounds they follow the
  // text there.
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `secondary-button-${bg.slice(6)}`, use: `Secondary button text on ${label}`, fg: 'color.button-secondary', bg, state: 'rest', group: 'secondary-button' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `secondary-button-hover-${bg.slice(6)}`, use: `Secondary button text on hover on ${label}`, fg: 'color.button-secondary', bg: { mix: ['color.button-secondary', 6, bg] }, state: 'hover', group: 'secondary-button' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `secondary-button-edge-${bg.slice(6)}`, use: `Secondary button edges on ${label}`, fg: 'color.button-secondary-edge', bg, state: 'rest', group: 'secondary-button-edge', fixable: false, min: 3 })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `text-${bg.slice(6)}`, use: `Text on ${label}`, fg: 'color.text', bg, state: 'rest', group: 'text' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `muted-${bg.slice(6)}`, use: `Muted text on ${label}`, fg: 'color.muted', bg, state: 'rest', group: 'muted' })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `focus-${bg.slice(6)}`, use: `Keyboard focus outline on ${label}`, fg: 'color.focus', bg, state: 'rest', group: 'focus', fixable: false, min: 3 })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `control-edge-${bg.slice(6)}`, use: `Control edges on ${label}`, fg: 'color.text', bg, state: 'rest', group: 'control-edge', fixable: false, min: 3, opacity: 0.6 })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `error-${bg.slice(6)}`, use: `Error messages on ${label}`, fg: 'color.error', bg, state: 'rest', group: 'error', fixable: false })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `error-edge-${bg.slice(6)}`, use: `Edges of fields to put right on ${label}`, fg: 'color.error', bg, state: 'rest', group: 'error-edge', fixable: false, min: 3 })),
  { id: 'dark-error', use: 'Error messages in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-error-edge', use: 'Edges of fields to put right in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-text', use: 'Text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text' },
  // Mixing ink into a solid ground in sRGB gives the same colour as drawing the ink at that opacity on it.
  { id: 'dark-quiet', use: 'Quiet text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text', opacity: 0.72 },
  { id: 'dark-caption', use: 'Picture captions in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text', opacity: 0.78 },
  { id: 'dark-field', use: 'Answers and field text in dark sections', fg: 'color.on-inverse', bg: darkField, state: 'rest', group: 'dark-text' },
  // A field already contains 7% ink. Its hint is 72% ink in total, so the remaining 65 points come from the other 93.
  { id: 'dark-field-quiet', use: 'Hints and quiet answers in dark sections', fg: 'color.on-inverse', bg: darkField, state: 'rest', group: 'dark-text', opacity: 65 / 93 },
  { id: 'dark-field-edge', use: 'Field edges in dark sections', fg: 'color.on-inverse', bg: darkField, state: 'rest', group: 'dark-text', opacity: 0.55, min: 3 },
  { id: 'dark-field-error', use: 'Errors on dark forms', fg: 'color.error-on-inverse', bg: darkField, state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-focus', use: 'Keyboard focus in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text', min: 3 },
  { id: 'dark-secondary-hover', use: 'Secondary buttons on hover in dark sections', fg: 'color.on-inverse', bg: { mix: ['color.on-inverse', 6, 'color.inverse'] }, state: 'hover', group: 'dark-text' },
  { id: 'dark-secondary-edge', use: 'Secondary button edges in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text', min: 3, opacity: 0.6 },
  { id: 'brand-quiet', use: 'Quiet text on the brand colour', fg: 'color.on-brand', bg: 'color.brand', state: 'rest', group: 'button', opacity: 0.76 },
  { id: 'brand-focus', use: 'Keyboard focus on the brand colour', fg: 'color.on-brand', bg: 'color.brand', state: 'rest', group: 'button', min: 3 },
  { id: 'brand-secondary-hover', use: 'Secondary buttons on hover on the brand colour', fg: 'color.on-brand', bg: { mix: ['color.on-brand', 6, 'color.brand'] }, state: 'hover', group: 'button' },
  { id: 'brand-secondary-edge', use: 'Secondary button edges on the brand colour', fg: 'color.on-brand', bg: 'color.brand', state: 'rest', group: 'button', min: 3, opacity: 0.6 },
  { id: 'dark-button', use: 'Button text in dark sections', fg: 'color.inverse', bg: 'color.on-inverse', state: 'rest', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-button-hover', use: 'Button text in dark sections on hover', fg: 'color.inverse', bg: { mix: ['color.on-inverse', 88, 'color.inverse'] }, state: 'hover', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-accent', use: 'Accent labels in dark sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  { id: 'search-match', use: 'Highlighted search terms on the page', fg: 'color.text', bg: { mix: ['color.accent', 28, 'color.background'] }, state: 'rest', group: 'text' },
  { id: 'search-match-soft', use: 'Highlighted search terms on alternate sections', fg: 'color.text', bg: { mix: ['color.accent', 28, 'color.surface-alt'] }, state: 'rest', group: 'text' },
  { id: 'search-match-dark', use: 'Highlighted search terms on dark sections', fg: 'color.on-inverse', bg: { mix: ['color.accent', 28, 'color.inverse'] }, state: 'rest', group: 'dark-text' },
  { id: 'callout-text', use: 'Text in callout boxes', fg: 'color.text', bg: calloutTint, state: 'rest', group: 'text' },
  { id: 'callout-muted', use: 'Muted text in callout boxes', fg: 'color.muted', bg: calloutTint, state: 'rest', group: 'muted' },
  { id: 'callout-brand', use: 'Brand-colored icons and eyebrows in callout boxes', fg: 'color.brand', bg: calloutTint, state: 'rest', group: 'brand-text', fixable: false },
  { id: 'callout-focus', use: 'Keyboard focus outline in callout boxes', fg: 'color.focus', bg: calloutTint, state: 'rest', group: 'focus', fixable: false, min: 3 }
];
