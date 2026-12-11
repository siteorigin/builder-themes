/**
 * Pavilion's style variations: other values for some of its tokens, the same civic design in another look, chosen in
 * Site styles. Each sets only Pavilion's own tokens, and every pair in contrast.ts still reads in each of them.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out (Quiet's slate action under Learning's cream ground). Each variation is
 * therefore completed below with Pavilion's own value for every token any of them sets: Civic, the look the theme
 * ships with, is exactly that, so applying it over another variation puts every token back.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import type { TextStyleValue } from '@shared/types';
import { PAVILION_TOKENS } from '../tokens';

/** Plus Jakarta Sans' stack, as the Builder's bundled font list names it (builtin-fonts.ts). */
const JAKARTA = "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif";

/**
 * Plus Jakarta Sans is wider and rounder than DM Sans, so DM Sans' display weight and tight tracking close its word
 * spaces up at headline sizes. Learning sets its headings a step lighter and looser; sizes and leading stay Pavilion's.
 */
const style = (id: string) => PAVILION_TOKENS.find((t) => t.id === id)!.value as TextStyleValue;
const jakarta = (id: string, weight: number, tracking: string) => ({ ...style(id), weight, tracking });

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'civic',
    name: 'Civic',
    description: 'Light: soft grey-green neutral grounds, white panels, a deep blue action and a lime highlight, with DM Sans headings, the look Pavilion starts with.',
    tags: ['civic', 'blue', 'neutral', 'community', 'default'],
    tokens: {}
  }),
  styleVariation({
    id: 'learning',
    name: 'Learning',
    description: 'Light: a warm cream ground, a teal action and a warm yellow highlight, with headings changed to the rounder sans-serif Plus Jakarta Sans.',
    tags: ['warm', 'cream', 'teal', 'friendly', 'school', 'nursery', 'learning'],
    tokens: {
      'color.background': '#fbf6ec',
      'color.surface': '#ffffff',
      'color.surface-alt': '#f3ebda',
      'color.text': '#1f3a40',
      'color.muted': '#49595c',
      'color.brand': '#1f6f78',
      'color.brand-strong': '#165760',
      'color.on-brand': '#ffffff',
      'color.accent': '#f2c14e',
      'color.inverse': '#1b3a40',
      'color.on-inverse': '#fbf6ec',
      'color.border': '#e3d9c4',
      'color.focus': '#a8470a',
      'font.display': JAKARTA,
      'text.display': jakarta('text.display', 650, '-0.014em'),
      'text.h1': jakarta('text.h1', 650, '-0.012em'),
      'text.h2': jakarta('text.h2', 650, '-0.01em'),
      'text.h3': jakarta('text.h3', 630, '-0.004em'),
      'text.stat': jakarta('text.stat', 650, '-0.014em')
    }
  }),
  styleVariation({
    id: 'quiet',
    name: 'Quiet',
    description: 'Light: nearly white grounds with one cool grey band, white panels, ink text, a slate-blue action and a pale steel-blue highlight, with DM Sans headings unchanged.',
    tags: ['quiet', 'minimal', 'slate', 'grey', 'plain', 'conference'],
    tokens: {
      'color.background': '#fbfbfb',
      'color.surface': '#ffffff',
      'color.surface-alt': '#edf0f2',
      'color.text': '#1f2933',
      'color.muted': '#4d5b67',
      'color.brand': '#2d5876',
      'color.brand-strong': '#1f4058',
      'color.on-brand': '#ffffff',
      'color.accent': '#b3cbdc',
      'color.inverse': '#1f2933',
      'color.on-inverse': '#f6f7f7',
      'color.border': '#dcdfe2'
    }
  })
];

/** Every token any variation sets, at Pavilion's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, PAVILION_TOKENS.find((t) => t.id === id)!.value])
);

export const PAVILION_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
