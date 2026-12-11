/**
 * Mullion's style variations: other values for some of its tokens, the same design in another light, chosen in Site
 * styles. Paper is the theme's own look, listed so it can be chosen again after another. Each sets only Mullion's own
 * tokens, and every pair in contrast.ts still reads in each of them.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed below with Mullion's own value for
 * every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { MULLION_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'paper',
    name: 'Paper',
    description: 'Light: warm off-white gallery paper, near-black green ink and a deep olive brand colour, with Plus Jakarta Sans sans-serif headings and text: the theme as designed.',
    tags: ['warm', 'neutral', 'paper', 'gallery'],
    tokens: {}
  }),
  styleVariation({
    id: 'bright',
    name: 'Bright',
    description: 'Light: crisp white and pale grey with charcoal ink and controls, a near-monochrome palette that lets colour photographs carry the page; the same Plus Jakarta Sans sans-serif headings and text.',
    tags: ['white', 'minimal', 'charcoal', 'photography'],
    tokens: {
      'color.background': '#ffffff',
      'color.surface-alt': '#f4f4f2',
      'color.text': '#161616',
      'color.muted': '#5c5c5a',
      'color.brand': '#1b1b1b',
      'color.brand-strong': '#000000',
      'color.accent': '#8f8f8a',
      'color.inverse': '#121212',
      'color.on-inverse': '#f5f5f3',
      'color.border': '#e2e2de'
    }
  }),
  styleVariation({
    id: 'clay',
    name: 'Clay',
    description: 'Light: a warm sand and clay canvas with dark earth-brown ink and brand colour; the same Plus Jakarta Sans sans-serif headings and text.',
    tags: ['warm', 'earthy', 'clay', 'brown'],
    tokens: {
      'color.background': '#f6efe6',
      'color.surface': '#fffcf7',
      'color.surface-alt': '#ece0d1',
      'color.text': '#2b211b',
      'color.muted': '#6a594d',
      'color.brand': '#5a3a2a',
      'color.brand-strong': '#3f261a',
      'color.accent': '#b8905f',
      'color.inverse': '#231a15',
      'color.on-inverse': '#f6ede3',
      'color.border': '#dccdbb',
      'color.error-on-inverse': '#ff9a8f'
    }
  })
];

/** Every token any variation sets, at Mullion's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, MULLION_TOKENS.find((t) => t.id === id)!.value])
);

export const MULLION_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
