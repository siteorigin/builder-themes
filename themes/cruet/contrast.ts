import type { ContrastPair } from '@shared/contrast';

/**
 * The colours Cruet's stylesheet and components set against each other, checked against base.css.ts:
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

/** Fields and picture mats on espresso paper use an eight percent wash of the light ink. */
const darkField = { mix: ['color.on-inverse', 8, 'color.inverse'] as [string, number, string] };

const grounds: Array<[token: string, label: string]> = [
  ['color.background', 'the page'],
  ['color.surface', 'cards and panels'],
  ['color.surface-alt', 'alternate sections']
];

export const CRUET_CONTRAST_PAIRS: ContrastPair[] = [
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
  // Outlined fields and filters use the surrounding ink at 62%, even with a custom secondary button edge.
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `control-edge-${bg.slice(6)}`, use: `Control edges on ${label}`, fg: 'color.text', opacity: 0.62, bg, state: 'rest', group: 'control-edge', fixable: false, min: 3 })),
  { id: 'brand-control-edge', use: 'Control edges on brand panels', fg: 'color.on-brand', opacity: 0.62, bg: 'color.brand', state: 'rest', group: 'control-edge', fixable: false, min: 3 },
  { id: 'dark-control-edge', use: 'Search and shop field edges in dark sections', fg: 'color.on-inverse', opacity: 0.6, bg: 'color.inverse', state: 'rest', group: 'control-edge', fixable: false, min: 3 },
  { id: 'dark-quiet', use: 'Small print and form hints in dark sections', fg: 'color.on-inverse', opacity: 0.78, bg: 'color.inverse', state: 'rest', group: 'dark-text', fixable: false },
  { id: 'dark-visit', use: 'Visit details in dark sections', fg: 'color.on-inverse', opacity: 0.72, bg: 'color.inverse', state: 'rest', group: 'dark-text', fixable: false },
  { id: 'team-initials', use: 'Initials on a portrait mat', fg: 'color.muted', bg: { mix: ['color.text', 6, 'color.surface'] }, state: 'rest', group: 'muted', fixable: false },
  { id: 'dark-initials', use: 'Initials on a dark portrait mat', fg: 'color.accent', bg: darkField, state: 'rest', group: 'dark-accent', fixable: false },
  { id: 'dark-field', use: 'Text in form fields and on picture mats on dark paper', fg: 'color.on-inverse', bg: darkField, state: 'rest', group: 'dark-text', fixable: false },
  { id: 'dark-field-edge', use: 'Form field edges on dark paper', fg: 'color.on-inverse', opacity: 0.62, bg: darkField, state: 'rest', group: 'control-edge', fixable: false, min: 3 },
  { id: 'dark-error', use: 'Error messages in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-error-edge', use: 'Edges of fields to put right in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-text', use: 'Text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text' },
  { id: 'dark-button', use: 'Button text in dark sections', fg: 'color.inverse', bg: 'color.on-inverse', state: 'rest', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-button-hover', use: 'Button text in dark sections on hover', fg: 'color.inverse', bg: { mix: ['color.on-inverse', 88, 'color.inverse'] }, state: 'hover', group: 'dark-button', fixable: false, varyingGround: true },
  // The service strip and the opening ground.
  { id: 'service-text', use: 'Text on the service strip', fg: 'color.on-service', bg: 'color.service', state: 'rest', group: 'service' },
  { id: 'service-action', use: 'Button text on the service strip', fg: 'color.on-service-action', bg: 'color.service-action', state: 'rest', group: 'service-action', varyingGround: true },
  { id: 'service-action-hover', use: 'Button text on the service strip on hover', fg: 'color.on-service-action', bg: { mix: ['color.service-action', 88, 'color.service'] }, state: 'hover', group: 'service-action', fixable: false, varyingGround: true },
  { id: 'service-control-edge', use: 'Control edges on the service strip', fg: 'color.on-service', opacity: 0.62, bg: 'color.service', state: 'rest', group: 'control-edge', fixable: false, min: 3 },
  { id: 'service-focus', use: 'Keyboard focus outline on the service strip', fg: 'color.service-action', bg: 'color.service', state: 'rest', group: 'focus', fixable: false, min: 3 },
  { id: 'opening-text', use: 'Text on the opening ground', fg: 'color.on-opening', bg: 'color.opening', state: 'rest', group: 'opening' },
  { id: 'opening-control-edge', use: 'Control edges on the opening ground', fg: 'color.on-opening', opacity: 0.62, bg: 'color.opening', state: 'rest', group: 'control-edge', fixable: false, min: 3 },
  { id: 'opening-muted', use: 'Muted text on the opening ground', fg: 'color.opening-muted', bg: 'color.opening', state: 'rest', group: 'opening-muted' },
  { id: 'opening-accent', use: 'Labels and links on the opening ground', fg: 'color.opening-accent', bg: 'color.opening', state: 'rest', group: 'opening-accent', fixable: false },
  { id: 'opening-button', use: 'Button text on the opening ground', fg: 'color.on-opening-accent', bg: 'color.opening-accent', state: 'rest', group: 'opening-button', varyingGround: true },
  { id: 'opening-button-hover', use: 'Button text on the opening ground on hover', fg: 'color.on-opening-accent', bg: { mix: ['color.opening-accent', 88, 'color.opening'] }, state: 'hover', group: 'opening-button', fixable: false, varyingGround: true },
  { id: 'olive-text', use: 'Olive ornaments and labels on the page', fg: 'color.olive', bg: 'color.background', state: 'rest', group: 'olive', fixable: false },
  { id: 'olive-text-surface', use: 'Olive ornaments and labels on cards', fg: 'color.olive', bg: 'color.surface', state: 'rest', group: 'olive', fixable: false },
  { id: 'olive-text-alt', use: 'Olive ornaments and labels on alternate sections', fg: 'color.olive', bg: 'color.surface-alt', state: 'rest', group: 'olive', fixable: false },
  { id: 'dark-accent', use: 'Accent labels in dark sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  { id: 'callout-text', use: 'Text in callout boxes', fg: 'color.text', bg: calloutTint, state: 'rest', group: 'text' },
  { id: 'callout-muted', use: 'Muted text in callout boxes', fg: 'color.muted', bg: calloutTint, state: 'rest', group: 'muted' },
  { id: 'callout-brand', use: 'Brand-colored icons and eyebrows in callout boxes', fg: 'color.brand', bg: calloutTint, state: 'rest', group: 'brand-text', fixable: false },
  { id: 'callout-focus', use: 'Keyboard focus outline in callout boxes', fg: 'color.focus', bg: calloutTint, state: 'rest', group: 'focus', fixable: false, min: 3 }
];
