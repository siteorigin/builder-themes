import type { ContrastPair } from '@shared/contrast';
import { FOUNDATION_CONTRAST_PAIRS } from '../foundation/contrast';

/**
 * The colours Meadow sets against each other. Its primary, light and dark-section buttons, links, check marks, focus
 * outline and dark and brand grounds are drawn by the same rules as Foundation's, on the same three light grounds, so
 * it has Foundation's pairs. Its own: the secondary button, whose fill is a tint of its text colour over the ground it
 * sits on (8% at rest, about 16% under the pointer; see ./base.css), on the page, on soft sections and in dark ones.
 */
const tint = (fg: string, percent: number, ground: string) => ({ mix: [fg, percent, ground] as [string, number, string] });

export const MEADOW_CONTRAST_PAIRS: ContrastPair[] = [
  ...FOUNDATION_CONTRAST_PAIRS.map((p) => ({ ...p })),
  { id: 'secondary-button-background', use: 'Secondary button text on the page', fg: 'color.text', bg: tint('color.text', 8, 'color.background'), state: 'rest', group: 'secondary-button' },
  { id: 'secondary-button-background-hover', use: 'Secondary button text on the page, on hover', fg: 'color.text', bg: tint('color.text', 16, 'color.background'), state: 'hover', group: 'secondary-button' },
  { id: 'secondary-button-surface-alt', use: 'Secondary button text on alternate sections', fg: 'color.text', bg: tint('color.text', 8, 'color.surface-alt'), state: 'rest', group: 'secondary-button' },
  { id: 'secondary-button-surface-alt-hover', use: 'Secondary button text on alternate sections, on hover', fg: 'color.text', bg: tint('color.text', 16, 'color.surface-alt'), state: 'hover', group: 'secondary-button' },
  { id: 'secondary-button-dark', use: 'Secondary button text in dark sections', fg: 'color.on-inverse', bg: tint('color.on-inverse', 8, 'color.inverse'), state: 'rest', group: 'dark-secondary-button' },
  { id: 'secondary-button-dark-hover', use: 'Secondary button text in dark sections, on hover', fg: 'color.on-inverse', bg: tint('color.on-inverse', 16, 'color.inverse'), state: 'hover', group: 'dark-secondary-button' }
];
