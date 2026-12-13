import type { ContrastPair } from '@shared/contrast';

/**
 * The colours Solway's stylesheet and components set against each other, checked against base.css.ts:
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

/** A coloured band lends its ink to focus rings and the outlined button, including the phone menu. */
const bands: Array<[id: string, label: string]> = [
  ['inverse', 'dark sections'],
  ['brand', 'brand panels'],
  ['opening', 'the opening ground']
];

export const SOLWAY_CONTRAST_PAIRS: ContrastPair[] = [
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
  ...bands.flatMap(([id, label]): ContrastPair[] => [
    { id: `focus-${id}`, use: `Keyboard focus outline on ${label}`, fg: `color.on-${id}`, bg: `color.${id}`, state: 'rest', group: 'focus', fixable: false, min: 3 },
    { id: `secondary-button-edge-${id}`, use: `Secondary button edges on ${label}`, fg: `color.on-${id}`, bg: `color.${id}`, opacity: 0.6, state: 'rest', group: 'secondary-button-edge', fixable: false, min: 3 },
    { id: `secondary-button-hover-${id}`, use: `Secondary button text on hover on ${label}`, fg: `color.on-${id}`, bg: { mix: [`color.on-${id}`, 6, `color.${id}`] }, state: 'hover', group: `secondary-button-${id}`, fixable: false }
  ]),
  { id: 'dark-error', use: 'Error messages in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-error-edge', use: 'Edges of fields to put right in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-text', use: 'Text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text' },
  // Quieter text in dark sections (fee and timetable details): the dark-section text mixed 80% into the ground.
  { id: 'dark-quiet', use: 'Quiet text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text', opacity: 0.8 },
  { id: 'dark-button', use: 'Button text in dark sections', fg: 'color.inverse', bg: 'color.on-inverse', state: 'rest', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-button-hover', use: 'Button text in dark sections on hover', fg: 'color.inverse', bg: { mix: ['color.on-inverse', 88, 'color.inverse'] }, state: 'hover', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-invitation', use: 'Appointment link on a dark band', fg: 'color.inverse-highlight', bg: 'color.inverse', state: 'rest', group: 'dark-invitation', fixable: false },
  { id: 'dark-accent', use: 'Accent labels in dark sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  // The brightest rib under the words on the yoga mat combines an 8% wash and a 4% highlight.
  { id: 'mat-text', use: 'Steps on the yoga mat', fg: 'color.on-brand', bg: { mix: ['color.on-brand', 12, 'color.brand'] }, state: 'rest', group: 'text', fixable: false },
  // The warm detail (a peach surface) only ever carries the page's own dark text.
  { id: 'text-accent', use: 'Text on warm detail surfaces', fg: 'color.text', bg: 'color.accent', state: 'rest', group: 'text' },
  { id: 'callout-text', use: 'Text in callout boxes', fg: 'color.text', bg: calloutTint, state: 'rest', group: 'text' },
  { id: 'callout-muted', use: 'Muted text in callout boxes', fg: 'color.muted', bg: calloutTint, state: 'rest', group: 'muted' },
  { id: 'callout-brand', use: 'Brand-colored icons and eyebrows in callout boxes', fg: 'color.brand', bg: calloutTint, state: 'rest', group: 'brand-text', fixable: false },
  { id: 'callout-focus', use: 'Keyboard focus outline in callout boxes', fg: 'color.focus', bg: calloutTint, state: 'rest', group: 'focus', fixable: false, min: 3 },
  // The opening: the ground a page begins on and the closing appointment panel, with the ink set on it; focus rings,
  // links and the primary button there take its text colour. The visit card's paper carries the theme's light-ground inks.
  { id: 'opening-text', use: 'Headings on the opening ground', fg: 'color.on-opening', bg: 'color.opening', state: 'rest', group: 'opening-text' },
  { id: 'opening-muted', use: 'Supporting text on the opening ground', fg: 'color.on-opening-muted', bg: 'color.opening', state: 'rest', group: 'opening-muted' },
  { id: 'opening-label', use: 'Labels on the opening ground', fg: 'color.opening-label', bg: 'color.opening', state: 'rest', group: 'opening-label' },
  { id: 'opening-button', use: 'Button text on the opening ground', fg: 'color.opening', bg: 'color.on-opening', state: 'rest', group: 'opening-button', fixable: false, varyingGround: true },
  { id: 'opening-button-hover', use: 'Button text on the opening ground on hover', fg: 'color.opening', bg: { mix: ['color.on-opening', 88, 'color.opening'] }, state: 'hover', group: 'opening-button', fixable: false, varyingGround: true },
  // On a phone the drawn profiles continue below the faces. The primary button on that band reverses its ink.
  { id: 'opening-figure', use: 'Drawings against the opening ground', fg: 'color.opening-figure', bg: 'color.opening', state: 'rest', group: 'opening-figure', min: 3 },
  { id: 'opening-figure-text', use: 'Text on the opening drawings and first visit block', fg: 'color.on-opening-figure', bg: 'color.opening-figure', state: 'rest', group: 'opening-figure-text' },
  { id: 'opening-figure-button-hover', use: 'Button below the faces on hover', fg: 'color.opening-figure', bg: { mix: ['color.on-opening-figure', 88, 'color.opening-figure'] }, state: 'hover', group: 'opening-figure-button', fixable: false, varyingGround: true },
  { id: 'opening-notice', use: 'Notice on an opening header', fg: 'color.on-opening', bg: { mix: ['color.on-opening', 10, 'color.opening'] }, state: 'rest', group: 'opening-text' },
  { id: 'dark-notice', use: 'Notice on a dark header', fg: 'color.on-inverse', bg: { mix: ['color.on-inverse', 10, 'color.inverse'] }, state: 'rest', group: 'dark-text' },
  { id: 'light-notice', use: 'Notice on a light header', fg: 'color.text', bg: { mix: ['color.brand', 12, 'color.surface-alt'] }, state: 'rest', group: 'text' },
  { id: 'light-notice-link', use: 'Notice link on a light header', fg: 'color.brand-strong', bg: { mix: ['color.brand', 12, 'color.surface-alt'] }, state: 'rest', group: 'light-notice-link', fixable: false },
  { id: 'card-action', use: 'Appointment link on the header card', fg: 'color.brand-strong', bg: 'color.card', state: 'rest', group: 'card-action', fixable: false },
  { id: 'card-text', use: 'Facts on the visit card', fg: 'color.text', bg: 'color.card', state: 'rest', group: 'text' },
  { id: 'card-muted', use: 'Quiet text on the visit card', fg: 'color.muted', bg: 'color.card', state: 'rest', group: 'muted' },
  { id: 'card-brand', use: 'Links and icons on the visit card', fg: 'color.brand', bg: 'color.card', state: 'rest', group: 'brand-text', fixable: false },
  { id: 'card-focus', use: 'Keyboard focus outline on the visit card', fg: 'color.focus', bg: 'color.card', state: 'rest', group: 'focus', fixable: false, min: 3 },
  // A form field's edge: the text colour at 66% (contact, signup and search), against the field's white and the grounds
  // the form sits on. An edge needs 3:1.
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `field-edge-${bg.slice(6)}`, use: `Form field edges on ${label}`, fg: 'color.text', bg, state: 'rest', group: 'field-edge', fixable: false, min: 3, opacity: 0.66 }))
];
