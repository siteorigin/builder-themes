/**
 * Barrow's style variations: other values for its own colour tokens, the same storefront on another canvas, chosen in
 * Site styles. They are token-only (no component or kit changes), all light-canvas, and every pair in contrast.ts
 * still reads in each of them. Neutral is the theme's own look, restated so a site can come back to it after choosing
 * another: applying a variation sets its tokens over the site's current values, so each is completed below with
 * Barrow's own value for every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { BARROW_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'neutral',
    name: 'Neutral',
    description: 'Light: a white canvas with soft grey-green panels and a deep green brand colour, sans-serif Inter headings and text, so the product photographs carry the colour.',
    tags: ['neutral', 'white', 'green', 'clean'],
    tokens: {}
  }),
  styleVariation({
    id: 'warm-goods',
    name: 'Warm goods',
    description: 'Light: a warm cream canvas with sand panels and a dark earthy brown brand colour, sans-serif Inter headings and text, for homeware, food, coffee and craft.',
    tags: ['warm', 'earthy', 'brown', 'craft', 'home'],
    tokens: {
      'color.background': '#fcfaf6',
      'color.surface': '#ffffff',
      'color.surface-alt': '#f3eee5',
      'color.text': '#2a2622',
      'color.muted': '#645c54',
      'color.brand': '#5a3a24',
      'color.brand-strong': '#432a19',
      'color.accent': '#d8c3a0',
      'color.inverse': '#2b2520',
      'color.border': '#e4ddd0'
    }
  }),
  styleVariation({
    id: 'cool-goods',
    name: 'Cool goods',
    description: 'Light: a cool near-white canvas with pale slate blue-grey panels and a dark navy brand colour, sans-serif Inter headings and text, for beauty, tech and tools.',
    tags: ['cool', 'blue', 'clean', 'beauty'],
    tokens: {
      'color.background': '#fafbfc',
      'color.surface': '#ffffff',
      'color.surface-alt': '#f0f2f5',
      'color.text': '#1f2430',
      'color.muted': '#556070',
      'color.brand': '#1f3b66',
      'color.brand-strong': '#152c4f',
      'color.accent': '#bfd0e6',
      'color.inverse': '#17233a',
      'color.border': '#dce2eb'
    }
  })
];

/** Every token any variation sets, at Barrow's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, BARROW_TOKENS.find((t) => t.id === id)!.value])
);

export const BARROW_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
