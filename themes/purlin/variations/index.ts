/**
 * Purlin's style variations: other values for some of its tokens, the same design in another look, chosen in Site
 * styles. Workshop is the theme's own palette; Blue Service and Neighbourhood change the colours and nothing else
 * (type, shape and rhythm stay Purlin's). Each sets only Purlin's own tokens, and every pair in contrast.ts still
 * reads in each of them.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed below with Purlin's own value for
 * every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { PURLIN_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'workshop',
    name: 'Workshop',
    description: 'Light chalk-grey grounds with dark ink text, a deep evergreen green brand colour and small amber highlights, with sans-serif Space Grotesk headings: the theme as designed.',
    tags: ['green', 'chalk', 'practical', 'default'],
    tokens: {}
  }),
  styleVariation({
    id: 'blue-service',
    name: 'Blue Service',
    description: 'Light, cool pale-blue grounds with a deep service-blue brand colour and amber highlights, same sans-serif headings: a clean, crisp look for cleaners, HVAC and other service trades.',
    tags: ['blue', 'cool', 'clean', 'plumbing'],
    tokens: {
      'color.background': '#f3f6f9',
      'color.surface-alt': '#e5ebf2',
      'color.text': '#14212e',
      'color.muted': '#47596a',
      'color.brand': '#1d4f8c',
      'color.brand-strong': '#153b6a',
      'color.accent': '#f0b845',
      'color.inverse': '#0f1b2a',
      'color.on-inverse': '#f3f6fa',
      'color.border': '#c8d3df',
      'color.focus': '#0a58c8'
    }
  }),
  styleVariation({
    id: 'neighbourhood',
    name: 'Neighbourhood',
    description: 'Light, warm ivory cream grounds with a muted terracotta brand colour and warm ochre highlights, same sans-serif headings: a friendlier look for groomers, builders and services at the front door.',
    tags: ['warm', 'terracotta', 'friendly', 'ivory'],
    tokens: {
      'color.background': '#f9f5ee',
      'color.surface': '#fffdf9',
      'color.surface-alt': '#efe6d8',
      'color.text': '#2a1f1a',
      'color.muted': '#5a4b42',
      'color.brand': '#9c4128',
      'color.brand-strong': '#7a301c',
      'color.accent': '#e0a332',
      'color.inverse': '#2b1d17',
      'color.on-inverse': '#f8f1e6',
      'color.border': '#dccfbb'
    }
  })
];

/** Every token any variation sets, at Purlin's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, PURLIN_TOKENS.find((t) => t.id === id)!.value])
);

export const PURLIN_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
