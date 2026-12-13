import type { ContrastPair } from '@shared/contrast';

/**
 * Waypost’s grounds can change independently. Check the actual ink on each, including a header action
 * on hover, a focus ring round a breadcrumb and the quietest caption on a dark section. A mix of ink
 * and its own ground is equivalent to the same fraction of opaque ink over that ground.
 */
/** The Callout box's tinted ground: a few percent of the brand colour in the card surface (components/block.callout). */
const calloutTint = { mix: ['color.brand', 6, 'color.surface'] as [string, number, string] };

const grounds: Array<[token: string, label: string]> = [
  ['color.background', 'the page'],
  ['color.surface', 'cards and panels'],
  ['color.surface-alt', 'alternate sections']
];

export const WAYPOST_CONTRAST_PAIRS: ContrastPair[] = [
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
  // The match in a search result is underlined over a light tint of the brand colour or dark-section ink.
  ...grounds.filter(([bg]) => bg !== 'color.surface').map(([bg, label]): ContrastPair => ({ id: `match-${bg.slice(6)}`, use: `Search matches on ${label}`, fg: 'color.text', bg: { mix: ['color.brand', 14, bg] }, state: 'rest', group: 'text', fixable: false })),
  { id: 'dark-match', use: 'Search matches in a dark section', fg: 'color.on-inverse', bg: { mix: ['color.on-inverse', 14, 'color.inverse'] }, state: 'rest', group: 'dark-text', fixable: false },
  // While the form connects, the submit button has a tint of the surrounding ink.
  ...grounds.map(([bg, label]): ContrastPair => ({ id: `waiting-${bg.slice(6)}`, use: `Waiting submit label on ${label}`, fg: 'color.text', opacity: 0.84, bg: { mix: ['color.text', 7, bg] }, state: 'rest', group: 'text', fixable: false })),
  { id: 'dark-waiting', use: 'Waiting submit label in dark sections', fg: 'color.on-inverse', opacity: 0.84, bg: { mix: ['color.on-inverse', 7, 'color.inverse'] }, state: 'rest', group: 'dark-text', fixable: false },
  // Form fields have their own fill. The translucent border lies over that fill, even on a tinted section.
  { id: 'field-edge', use: 'Form field edges', fg: 'color.text', opacity: 0.55, bg: 'color.surface', state: 'rest', group: 'field-edge', fixable: false, min: 3 },
  { id: 'dark-field-edge', use: 'Form field edges in dark sections', fg: 'color.on-inverse', opacity: 0.45, bg: { mix: ['color.on-inverse', 7, 'color.inverse'] }, state: 'rest', group: 'dark-field-edge', fixable: false, min: 3 },
  // Placeholder ink is 78% over the dark ground. Its field already contains 7% of the same ink.
  { id: 'dark-field-hint', use: 'Placeholder text in dark fields', fg: 'color.on-inverse', opacity: (78 - 7) / (100 - 7), bg: { mix: ['color.on-inverse', 7, 'color.inverse'] }, state: 'rest', group: 'dark-field-hint', fixable: false },
  { id: 'dark-muted', use: 'Quiet text in dark sections', fg: 'color.on-inverse', opacity: 0.76, bg: 'color.inverse', state: 'rest', group: 'dark-text', fixable: false },
  { id: 'brand-muted', use: 'Supporting text on the call to action', fg: 'color.on-brand', opacity: 0.88, bg: 'color.brand', state: 'rest', group: 'brand-muted', fixable: false },
  { id: 'dark-error', use: 'Error messages in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error', fixable: false },
  { id: 'dark-error-edge', use: 'Edges of fields to put right in dark sections', fg: 'color.error-on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-error-edge', fixable: false, min: 3 },
  { id: 'dark-text', use: 'Text in dark sections', fg: 'color.on-inverse', bg: 'color.inverse', state: 'rest', group: 'dark-text' },
  { id: 'dark-button', use: 'Button text in dark sections', fg: 'color.inverse', bg: 'color.on-inverse', state: 'rest', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-button-hover', use: 'Button text in dark sections on hover', fg: 'color.inverse', bg: { mix: ['color.on-inverse', 88, 'color.inverse'] }, state: 'hover', group: 'dark-button', fixable: false, varyingGround: true },
  { id: 'dark-accent', use: 'Accent labels in dark sections', fg: 'color.accent', bg: 'color.inverse', state: 'rest', group: 'dark-accent', fixable: false },
  // The quieter copy on sand uses 84% ink. In Daylight the first dark panel has the most light mixed in.
  { id: 'sand-quiet', use: 'Supporting text on sand', fg: 'color.text', opacity: 0.84, bg: 'color.sand', state: 'rest', group: 'text', fixable: false },
  { id: 'daylight-quiet', use: 'Supporting text on the first dark Daylight panel', fg: 'color.on-inverse', opacity: 0.84, bg: { mix: ['color.on-inverse', 14, 'color.inverse'] }, state: 'rest', group: 'dark-text', fixable: false },
  { id: 'sand-text', use: 'Text on sand surfaces', fg: 'color.text', bg: 'color.sand', state: 'rest', group: 'text' },
  { id: 'sand-brand', use: 'Brand-colored links on sand surfaces', fg: 'color.brand', bg: 'color.sand', state: 'rest', group: 'brand-text', fixable: false },
  { id: 'sand-focus', use: 'Keyboard focus outline on sand surfaces', fg: 'color.focus', bg: 'color.sand', state: 'rest', group: 'focus', fixable: false, min: 3 },
  // The header, the title panel and the key column: each a ground of its own, so what is drawn on it is checked on it. The
  // focus ring on the panel takes the button's fill, and on the key column its text.
  { id: 'header-text', use: 'Text in the header', fg: 'color.header-text', bg: 'color.header', state: 'rest', group: 'text', fixable: false },
  { id: 'header-focus', use: 'Keyboard focus and current page in the header', fg: 'color.header-action', bg: 'color.header', state: 'rest', group: 'focus', fixable: false, min: 3 },
  { id: 'header-button', use: 'Header button text', fg: 'color.header-action-text', bg: 'color.header-action', state: 'rest', group: 'button', fixable: false },
  { id: 'header-button-hover', use: 'Header button text on hover', fg: 'color.header-action-text', bg: { mix: ['color.header-action', 86, 'color.header'] }, state: 'hover', group: 'button', fixable: false },
  { id: 'panel-text', use: 'Text on the title panel', fg: 'color.panel-text', bg: 'color.panel', state: 'rest', group: 'text', fixable: false },
  { id: 'panel-muted', use: 'Quiet text on the title panel', fg: 'color.panel-muted', bg: 'color.panel', state: 'rest', group: 'muted', fixable: false },
  { id: 'panel-accent', use: 'Labels on the title panel', fg: 'color.panel-accent', bg: 'color.panel', state: 'rest', group: 'brand-text', fixable: false },
  { id: 'panel-button', use: 'Title panel button text', fg: 'color.panel-action-text', bg: 'color.panel-action', state: 'rest', group: 'button', fixable: false },
  { id: 'panel-button-hover', use: 'Title panel button text on hover', fg: 'color.panel-action-text', bg: { mix: ['color.panel-action', 86, 'color.panel-text'] }, state: 'hover', group: 'button', fixable: false },
  { id: 'panel-focus', use: 'Keyboard focus outline on the title panel', fg: 'color.panel-action', bg: 'color.panel', state: 'rest', group: 'focus', fixable: false, min: 3 },
  // The town drawing keeps light paper on dark sites. The action colour doubles as the focus ring.
  ...['sky', 'sky-light'].flatMap((paper): ContrastPair[] => [
    { id: `${paper}-text`, use: `Text on ${paper === 'sky' ? 'soft' : 'light'} illustration paper`, fg: 'color.sky-text', bg: `color.${paper}`, state: 'rest', group: 'text', fixable: false },
    { id: `${paper}-links`, use: `Links and focus on ${paper === 'sky' ? 'soft' : 'light'} illustration paper`, fg: 'color.sky-action', bg: `color.${paper}`, state: 'rest', group: 'brand-text', fixable: false }
  ]),
  { id: 'sky-button', use: 'Town buttons and price plates', fg: 'color.sky-action-text', bg: 'color.sky-action', state: 'rest', group: 'button', fixable: false },
  { id: 'sky-button-hover', use: 'Town buttons on hover', fg: 'color.sky-action-text', bg: { mix: ['color.sky-action', 86, 'color.sky-text'] }, state: 'hover', group: 'button', fixable: false },
  // On these two grounds the lead, supporting text and links all use the ground's own ink.
  { id: 'intro-text', use: 'Titles, summaries and links on the page introduction', fg: 'color.intro-text', bg: 'color.intro', state: 'rest', group: 'text', fixable: false },
  { id: 'intro-focus', use: 'Keyboard focus on the page introduction', fg: 'color.intro-text', bg: 'color.intro', state: 'rest', group: 'focus', fixable: false, min: 3 },
  { id: 'key-text', use: 'Text, labels and links on the key column', fg: 'color.key-text', bg: 'color.key', state: 'rest', group: 'text', fixable: false },
  { id: 'key-focus', use: 'Keyboard focus on the key column', fg: 'color.key-text', bg: 'color.key', state: 'rest', group: 'focus', fixable: false, min: 3 },
  { id: 'callout-text', use: 'Text in callout boxes', fg: 'color.text', bg: calloutTint, state: 'rest', group: 'text' },
  { id: 'callout-muted', use: 'Muted text in callout boxes', fg: 'color.muted', bg: calloutTint, state: 'rest', group: 'muted' },
  { id: 'callout-brand', use: 'Brand-colored icons and eyebrows in callout boxes', fg: 'color.brand', bg: calloutTint, state: 'rest', group: 'brand-text', fixable: false },
  { id: 'callout-focus', use: 'Keyboard focus outline in callout boxes', fg: 'color.focus', bg: calloutTint, state: 'rest', group: 'focus', fixable: false, min: 3 }
];
