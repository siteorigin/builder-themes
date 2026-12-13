import type { ContrastPair } from '@shared/contrast';

/**
 * The colours Bramwell's stylesheet and components set against each other, checked against base.css.ts:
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
// The visitor needs a stronger edge on a control than the hairline that separates two rows. The light field
// mixes the site's border with its ink. On dark sections, both the field and its border lift above the ground.
const fieldEdge: ContrastPair['bg'] = { mix: ['color.text', 52, 'color.border'] };
const darkField: ContrastPair['bg'] = { mix: ['color.on-inverse', 7, 'color.inverse'] };

const grounds: Array<[token: string, label: string]> = [
  ['color.background', 'the page'],
  ['color.surface', 'cards and panels'],
  ['color.surface-alt', 'alternate sections']
];

export const BRAMWELL_CONTRAST_PAIRS: ContrastPair[] = [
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
  // A mix can be the background of a pair. Compare the adjacent colour against that edge, with no automatic
  // fix to the page or card itself. The card colour also measures the inside of the control.
  ...grounds.map(([ground, label]): ContrastPair => ({ id: `field-edge-${ground.slice(6)}`, use: `Form and search field edges on ${label}`, fg: ground, bg: fieldEdge, state: 'rest', group: 'field-edge', fixable: false, min: 3 })),
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `control-edge-${bg.slice(6)}`, use: `Menu and filter edges on ${label}`, fg: 'color.text', opacity: 0.62, bg, state: 'rest', group: 'control-edge', fixable: false, min: 3 })),
  { id: 'dark-field-text', use: 'Text in dark fields', fg: 'color.on-inverse', bg: darkField, state: 'rest', group: 'dark-field', fixable: false },
  { id: 'dark-field-placeholder', use: 'Placeholder text in dark fields', fg: 'color.on-inverse', opacity: 0.86, bg: darkField, state: 'rest', group: 'dark-field', fixable: false },
  { id: 'dark-field-edge', use: 'Edges of dark fields', fg: 'color.on-inverse', opacity: 0.62, bg: darkField, state: 'rest', group: 'dark-field-edge', fixable: false, min: 3 },
  { id: 'dark-control-edge', use: 'Control edges in dark sections', fg: 'color.on-inverse', opacity: 0.62, bg: 'color.inverse', state: 'rest', group: 'dark-control-edge', fixable: false, min: 3 },
  { id: 'brand-control-edge', use: 'Control edges on the brand colour', fg: 'color.on-brand', opacity: 0.62, bg: 'color.brand', state: 'rest', group: 'brand-control-edge', fixable: false, min: 3 },
  { id: 'dark-error', use: 'Error messages in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-error-edge', use: 'Edges of fields to put right in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-text', use: 'Text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text' },
  { id: 'dark-muted', use: 'Supporting text in dark sections', fg: 'color.on-inverse', opacity: 0.82, bg: 'color.inverse', state: 'rest', group: 'dark-text', fixable: false },
  { id: 'dark-button', use: 'Button text in dark sections', fg: 'color.inverse', bg: 'color.on-inverse', state: 'rest', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-button-hover', use: 'Button text in dark sections on hover', fg: 'color.inverse', bg: { mix: ['color.on-inverse', 88, 'color.inverse'] }, state: 'hover', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-accent', use: 'Accent labels in dark sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  // The evidence field, the field on a dark opening, and the second of two doors: their text.
  { id: 'field-text', use: 'Text on the evidence field', fg: 'color.on-field', bg: 'color.field', state: 'rest', group: 'field' },
  { id: 'field-detail', use: 'Supporting text in the evidence field', fg: 'color.on-field', opacity: 0.80, bg: 'color.field', state: 'rest', group: 'field', fixable: false },
  { id: 'field-stage', use: 'Text on the lightest step before the final milestone', fg: 'color.on-field', bg: { mix: ['color.field', 76, 'color.plate'] }, state: 'rest', group: 'field', fixable: false },
  // The sixth, palest stage is the tightest pairing for its description and labels.
  { id: 'stage-quiet', use: 'Supporting text on the last stage', fg: 'color.on-field', opacity: 0.88, bg: { mix: ['color.on-field', 20, 'color.field'] }, state: 'rest', group: 'field', fixable: false },
  { id: 'field-mark', use: 'Numbers on the evidence field', fg: 'color.field-mark', bg: 'color.field', state: 'rest', group: 'field-mark', fixable: false },
  { id: 'plate-text', use: 'Text on the field of a dark opening', fg: 'color.on-plate', bg: 'color.plate', state: 'rest', group: 'plate' },
  { id: 'plate-detail', use: 'Numbers in the index on a dark opening', fg: 'color.on-plate', opacity: 0.72, bg: 'color.plate', state: 'rest', group: 'plate', fixable: false },
  { id: 'close-text', use: 'Text on the closing band', fg: 'color.on-close', bg: 'color.close', state: 'rest', group: 'close' },
  { id: 'close-detail', use: 'Notes on the closing band', fg: 'color.on-close', opacity: 0.82, bg: 'color.close', state: 'rest', group: 'close', fixable: false },
  { id: 'close-edge', use: 'Button edges on the closing band', fg: 'color.on-close', opacity: 0.62, bg: 'color.close', state: 'rest', group: 'close-edge', fixable: false, min: 3 },
  { id: 'close-hover', use: 'Button text on hover on the closing band', fg: 'color.close', bg: { mix: ['color.on-close', 88, 'color.close'] }, state: 'hover', group: 'close-button', fixable: false, varyingGround: true },
  { id: 'brand-muted', use: 'Notes on the brand colour', fg: 'color.on-brand', opacity: 0.82, bg: 'color.brand', state: 'rest', group: 'brand-text', fixable: false },
  { id: 'intro-text', use: 'Text in a page introduction', fg: 'color.on-intro', bg: 'color.intro', state: 'rest', group: 'intro' },
  { id: 'intro-muted', use: 'Supporting text in a page introduction', fg: 'color.on-intro', opacity: 0.82, bg: 'color.intro', state: 'rest', group: 'intro', fixable: false },
  { id: 'door-text', use: 'Text on the second route', fg: 'color.on-door', bg: 'color.door', state: 'rest', group: 'door' },
  { id: 'door-detail', use: 'Supporting text on the second route', fg: 'color.on-door', opacity: 0.88, bg: 'color.door', state: 'rest', group: 'door', fixable: false }
];
