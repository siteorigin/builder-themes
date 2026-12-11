/**
 * Tenure's style variations: other values for its colour tokens, the same design in another look, chosen in Site
 * styles. Each is one warm or neutral family with a single deep brand hue, keeps Newsreader and Inter, and every pair
 * in contrast.ts still reads in each of them. All are light-canvas looks: the plaque and the footer already carry the
 * deep ground, so there is no dark mode at launch. None is navy.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed below with Tenure's own value for
 * every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { TENURE_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'claret',
    name: 'Claret',
    description: 'Light and warm: off-white paper and warm cream-sand sections, brown-black ink and a deep claret (oxblood red) for buttons, links, the photo hero panel and a dark footer, with Newsreader serif headings over Inter; the theme as designed.',
    tags: ['warm', 'claret', 'oxblood', 'default'],
    tokens: {
      'color.background': '#fafaf9',
      'color.surface': '#ffffff',
      'color.surface-alt': '#f3eee8',
      'color.text': '#2b2322',
      'color.muted': '#6d5b5a',
      'color.brand': '#5f2426',
      'color.brand-strong': '#4a1b1d',
      'color.on-brand': '#faf8f5',
      'color.accent': '#dcc9c3',
      'color.inverse': '#4a1b1d',
      'color.on-inverse': '#faf8f5',
      'color.border': '#ddd5ce',
      'color.focus': '#2b2322'
    }
  }),
  styleVariation({
    id: 'spruce',
    name: 'Spruce',
    description: 'Light and calm: soft grey-green paper and sage sections with a deep spruce green, nearly black, for buttons, links, the hero panel and a dark green footer; the same Newsreader serif headings over Inter.',
    tags: ['green', 'spruce', 'calm', 'natural'],
    tokens: {
      'color.background': '#f8f9f7',
      'color.surface': '#ffffff',
      'color.surface-alt': '#ebeee9',
      'color.text': '#1e2a26',
      'color.muted': '#56635d',
      'color.brand': '#1f3a32',
      'color.brand-strong': '#152a24',
      'color.on-brand': '#f6f8f5',
      'color.accent': '#c7d3c9',
      'color.inverse': '#1a2f29',
      'color.on-inverse': '#f6f8f5',
      'color.border': '#d3d9d3',
      'color.focus': '#1e2a26'
    }
  }),
  styleVariation({
    id: 'graphite',
    name: 'Graphite',
    description: 'Light and monochrome: white paper and warm stone-grey sections with a charcoal for buttons, links, the hero panel and a dark charcoal footer, and a brass gold for small marks; the same Newsreader serif headings over Inter, formal and quiet.',
    tags: ['neutral', 'charcoal', 'formal', 'brass'],
    tokens: {
      'color.background': '#ffffff',
      'color.surface': '#ffffff',
      'color.surface-alt': '#f1f0ed',
      'color.text': '#262321',
      'color.muted': '#5f5a55',
      'color.brand': '#2e2b29',
      'color.brand-strong': '#191716',
      'color.on-brand': '#ffffff',
      'color.accent': '#c4a66a',
      'color.inverse': '#2e2b29',
      'color.on-inverse': '#ffffff',
      'color.border': '#dad7d2',
      'color.focus': '#262321'
    }
  }),
  styleVariation({
    id: 'oxford-ink',
    name: 'Oxford ink',
    description: 'Light and cool: pale lilac-grey paper and sections with a deep plum, almost aubergine, for buttons, links, the hero panel and a dark plum footer; the same Newsreader serif headings over Inter, traditional without navy.',
    tags: ['plum', 'ink', 'cool', 'traditional'],
    tokens: {
      'color.background': '#fafaf8',
      'color.surface': '#ffffff',
      'color.surface-alt': '#efedf0',
      'color.text': '#26212a',
      'color.muted': '#625a68',
      'color.brand': '#3b2a3f',
      'color.brand-strong': '#2b1e2e',
      'color.on-brand': '#faf8fb',
      'color.accent': '#d2c6d6',
      'color.inverse': '#2f2133',
      'color.on-inverse': '#faf8fb',
      'color.border': '#dcd6de',
      'color.focus': '#26212a'
    }
  })
];

/** Every token any variation sets, at Tenure's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, TENURE_TOKENS.find((t) => t.id === id)!.value])
);

export const TENURE_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
