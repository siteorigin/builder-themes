/** The colours Tenure actually paints, including its light sheets on a dark page and the buttons on a plaque. */
import type { ContrastPair } from '@shared/contrast';

const grounds: Array<[token: string, label: string]> = [
  ['color.background', 'the page'],
  ['color.surface', 'fields and menus'],
  ['color.surface-alt', 'alternate sections']
];

export const TENURE_CONTRAST_PAIRS: ContrastPair[] = [
  { id: 'button', use: 'Button text', fg: 'color.on-brand', bg: 'color.brand', state: 'rest', group: 'button' },
  { id: 'button-hover', use: 'Button text on hover', fg: 'color.on-brand', bg: 'color.brand-strong', state: 'hover', group: 'button' },
  { id: 'light-button', use: 'Light button text', fg: 'color.brand-strong', bg: 'color.on-brand', state: 'rest', group: 'light-button', fixable: false, varyingGround: true },
  { id: 'light-button-hover', use: 'Light button text on hover', fg: 'color.brand-strong', bg: { mix: ['color.on-brand', 88, 'color.brand'] }, state: 'hover', group: 'light-button', fixable: false, varyingGround: true },
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `brand-text-${bg.slice(6)}`, use: `Links on ${label}`, fg: 'color.brand', bg, state: 'rest', group: 'brand-text', fixable: false })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `brand-hover-${bg.slice(6)}`, use: `Arrow links on hover on ${label}`, fg: 'color.brand-strong', bg, state: 'hover', group: 'brand-hover', fixable: false })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `control-edge-${bg.slice(6)}`, use: `Control outlines on ${label}`, fg: 'color.text', opacity: 0.58, bg, state: 'rest', group: 'control-edge', min: 3, fixable: false })),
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
  // On a brand-coloured band the accent may be the same colour as the band. Use its contrasting ink throughout.
  { id: 'brand-section', use: 'Text and labels on a brand ground', fg: 'color.on-brand', bg: 'color.brand', state: 'rest', group: 'brand-section', fixable: false },
  { id: 'brand-section-hover', use: 'Arrow links on a brand ground on hover', fg: 'color.on-brand', opacity: 0.88, bg: 'color.brand', state: 'hover', group: 'brand-section', fixable: false },
  { id: 'brand-edge', use: 'Outlined buttons on a brand ground', fg: 'color.on-brand', opacity: 0.58, bg: 'color.brand', state: 'rest', group: 'brand-edge', fixable: false, min: 3 },
  { id: 'dark-error', use: 'Error messages in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-error-edge', use: 'Edges of fields to put right in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-text', use: 'Text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text' },
  { id: 'dark-accent', use: 'Accent labels in deep sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  { id: 'dark-quiet', use: 'Supporting text on deep grounds', fg: 'color.on-inverse', opacity: 0.76, bg: 'color.inverse', state: 'rest', group: 'dark-text', fixable: false },
  { id: 'dark-edge', use: 'Outlined buttons on deep grounds', fg: 'color.on-inverse', opacity: 0.58, bg: 'color.inverse', state: 'rest', group: 'dark-edge', fixable: false, min: 3 },
  // Primary buttons use their own fill and label. Text links and filter choices still use the ground's ink.
  { id: 'dark-button', use: 'Button text on deep grounds', fg: 'color.on-button-inverse', bg: 'color.button-inverse', state: 'rest', group: 'dark-button', varyingGround: true },
  { id: 'dark-button-hover', use: 'Button text on deep grounds on hover', fg: 'color.on-button-inverse', bg: 'color.button-inverse-hover', state: 'hover', group: 'dark-button', varyingGround: true },
  { id: 'dark-fill', use: 'Button against the plaque', fg: 'color.button-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-fill', fixable: false, min: 3 },
  { id: 'dark-fill-hover', use: 'Button against the plaque on hover', fg: 'color.button-inverse-hover', bg: 'color.inverse', state: 'hover', group: 'dark-fill-hover', fixable: false, min: 3 },
  { id: 'dark-link-hover', use: 'Arrow links on deep grounds on hover', fg: 'color.on-inverse', opacity: 0.88, bg: 'color.inverse', state: 'hover', group: 'dark-text', fixable: false },
  // The light sheet reverses the plaque's two inks even on a dark site.
  { id: 'sheet-text', use: 'Text on a light sheet', fg: 'color.inverse', bg: 'color.on-inverse', state: 'rest', group: 'sheet-text', fixable: false },
  { id: 'sheet-muted', use: 'Supporting text on a light sheet', fg: 'color.inverse', opacity: 0.8, bg: 'color.on-inverse', state: 'rest', group: 'sheet-text', fixable: false },
  { id: 'sheet-hover', use: 'Button text on a light sheet on hover', fg: 'color.on-inverse', bg: { mix: ['color.inverse', 86, 'color.on-inverse'] }, state: 'hover', group: 'sheet-button', fixable: false },
  { id: 'holdings-quiet', use: 'Other holdings on paper', fg: 'color.brand', opacity: 0.76, bg: 'color.background', state: 'rest', group: 'brand-text', fixable: false },
  { id: 'holdings-deep', use: 'Other holdings on a deep ground', fg: 'color.accent', opacity: 0.76, bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false }
];
