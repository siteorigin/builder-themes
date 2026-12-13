/* Octavo's contrast pairs (shared/core-contract.ts). */
import type { ContrastPair } from '@shared/contrast';

/**
 * Measure text, links, focus and controls on the page and both reading surfaces. An inked
 * band reverses its buttons and uses the surrounding type colour for links and focus.
 * Measure the actual tints used for outlines and quieter captions on those grounds.
 */
const grounds: Array<[token: string, label: string]> = [
  ['color.background', 'the page'],
  ['color.surface', 'cards and panels'],
  ['color.surface-alt', 'alternate sections']
];

/** The three cover inks: the text printed on each, and the button set on it, which reverses the two. */
const covers: Array<[token: string, label: string]> = [['cover', 'cover ink 1'], ['cover-2', 'cover ink 2'], ['cover-3', 'cover ink 3']];

export const OCTAVO_CONTRAST_PAIRS: ContrastPair[] = [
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
  { id: 'dark-accent', use: 'Accent labels in dark sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  // The quieter lines on dark paper are 74–76% ink. Test the lighter application.
  { id: 'dark-muted', use: 'Decks and credits in dark sections', fg: 'color.on-inverse', opacity: 0.74, bg: 'color.inverse', state: 'rest', group: 'dark-text', fixable: false },
  { id: 'dark-field', use: 'Field edges in dark sections', fg: 'color.on-inverse', opacity: 0.64, bg: 'color.inverse', state: 'rest', group: 'dark-field', fixable: false, min: 3 },
  { id: 'dark-secondary-edge', use: 'Outline buttons in dark sections', fg: 'color.on-inverse', opacity: 0.52, bg: 'color.inverse', state: 'rest', group: 'dark-edge', fixable: false, min: 3 },
  { id: 'brand-secondary-edge', use: 'Outline buttons on the brand colour', fg: 'color.on-brand', opacity: 0.64, bg: 'color.brand', state: 'rest', group: 'brand-edge', fixable: false, min: 3 },
  ...covers.map(([id, label]): ContrastPair => ({ id: `${id}-text`, use: `Text on ${label}`, fg: `color.on-${id}`, bg: `color.${id}`, state: 'rest', group: 'cover-text' })),
  // The resting button reverses the two cover inks. Outline buttons and signup fields use the same edge on a cover.
  ...covers.map(([id, label]): ContrastPair => ({ id: `${id}-button`, use: `Button text on ${label}`, fg: `color.${id}`, bg: `color.on-${id}`, state: 'rest', group: 'cover-button', fixable: false, varyingGround: true })),
  ...covers.map(([id, label]): ContrastPair => ({ id: `${id}-button-hover`, use: `Button text on ${label} on hover`, fg: `color.${id}`, bg: { mix: [`color.on-${id}`, 86, `color.${id}`] }, state: 'hover', group: 'cover-button', fixable: false, varyingGround: true })),
  ...covers.map(([id, label]): ContrastPair => ({ id: `${id}-edge`, use: `Outline buttons and signup fields on ${label}`, fg: `color.on-${id}`, opacity: 0.64, bg: `color.${id}`, state: 'rest', group: 'cover-edge', fixable: false, min: 3 })),
  // On the reading grounds muted ink also defines input edges. Filter and carousel controls use a tint of the text.
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `control-edge-${bg.slice(6)}`, use: `Filters and carousel controls on ${label}`, fg: 'color.text', opacity: 0.56, bg, state: 'rest', group: 'control-edge', fixable: false, min: 3 }))
];
