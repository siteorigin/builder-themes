import type { ContrastPair } from '@shared/contrast';

// Keep these in step with the ink and ground combinations in base.css.ts. The plain headline link
// has its own hover ink. In prose the link already starts in the brand colour and deepens on hover.
// The three paper tones can be dark too, as they are in Late edition.
const grounds: Array<[token: string, label: string]> = [
  ['color.background', 'the page'],
  ['color.surface', 'cards and panels'],
  ['color.surface-alt', 'alternate sections']
];

export const BROADSHEET_CONTRAST_PAIRS: ContrastPair[] = [
  { id: 'button', use: 'Button text', fg: 'color.background', bg: 'color.text', state: 'rest', group: 'button' },
  { id: 'button-hover', use: 'Button text on hover', fg: 'color.background', bg: { mix: ['color.text', 82, 'color.background'] }, state: 'hover', group: 'button' },
  { id: 'brand-band', use: 'Text in brand sections', fg: 'color.on-brand', bg: 'color.brand', state: 'rest', group: 'brand-band' },
  { id: 'brand-link-hover', use: 'Plain links on hover in brand sections', fg: 'color.on-brand', bg: 'color.brand', opacity: 0.88, state: 'hover', group: 'brand-band' },
  { id: 'brand-secondary-edge', use: 'Secondary button edges in brand sections', fg: 'color.on-brand', bg: 'color.brand', opacity: 0.64, state: 'rest', group: 'brand-edge', fixable: false, min: 3 },
  { id: 'brand-link-underline', use: 'Link underlines in brand sections', fg: 'color.on-brand', bg: 'color.brand', opacity: 0.72, state: 'rest', group: 'brand-edge', fixable: false, min: 3 },
  { id: 'brand-focus', use: 'Keyboard focus outline in brand sections', fg: 'color.on-brand', bg: 'color.brand', state: 'rest', group: 'focus', fixable: false, min: 3 },
  { id: 'dark-focus', use: 'Keyboard focus outline in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'focus', fixable: false, min: 3 },
  ...grounds.map(([bg, label]): ContrastPair => ({ id: bg === 'color.background' ? 'secondary-edge' : `secondary-edge-${bg.slice(6)}`, use: `Button and field edges on ${label}`, fg: 'color.text', bg, opacity: 0.64, state: 'rest', group: 'edge', fixable: false, min: 3 })),
  { id: 'light-button', use: 'Light button text', fg: 'color.brand-strong', bg: 'color.on-brand', state: 'rest', group: 'light-button', fixable: false, varyingGround: true },
  { id: 'light-button-hover', use: 'Light button text on hover', fg: 'color.brand-strong', bg: { mix: ['color.on-brand', 88, 'color.brand'] }, state: 'hover', group: 'light-button', fixable: false, varyingGround: true },
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `brand-text-${bg.slice(6)}`, use: `Brand-colored links on ${label}`, fg: 'color.brand', bg, state: 'rest', group: 'brand-text', fixable: false })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `brand-hover-${bg.slice(6)}`, use: `Text links and text buttons on hover on ${label}`, fg: 'color.brand-strong', bg, state: 'hover', group: 'brand-text', fixable: false })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `link-hover-${bg.slice(6)}`, use: `Headlines and plain links on hover on ${label}`, fg: 'color.link-hover', bg, state: 'hover', group: 'link-hover', fixable: false })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `quiet-${bg.slice(6)}`, use: `Captions and fine print on ${label}`, fg: 'color.text', bg, state: 'rest', opacity: 0.76, group: 'text' })),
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
  { id: 'dark-edge', use: 'Button and field edges in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', opacity: 0.64, state: 'rest', group: 'edge', fixable: false, min: 3 },
  { id: 'dark-muted', use: 'Muted text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', opacity: 0.8, state: 'rest', group: 'dark-text' },
  { id: 'dark-quiet', use: 'Fine print in a dark footer', fg: 'color.on-inverse', bg: 'color.inverse', opacity: 0.76, state: 'rest', group: 'dark-text' }
];
