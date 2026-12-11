/**
 * Stator's style variations: other values for some of its tokens, the same precise interface-led design in another
 * look, chosen in Site styles. Each sets only Stator's own tokens, and every pair in contrast.ts still reads in each.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed with Stator's own value for every
 * token any of them sets; Clear is the theme's own values, there to go back to.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { STATOR_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'clear',
    name: 'Clear',
    description: 'Light: a cool blue-grey canvas, white interface frames and one saturated blue for actions, with Inter sans-serif headings.',
    tags: ['light', 'blue', 'default', 'saas'],
    tokens: {}
  }),
  styleVariation({
    id: 'midnight',
    name: 'Midnight',
    description: 'Dark: deep navy grounds, raised navy frames and a soft blue for actions, with the same Inter sans-serif headings.',
    tags: ['dark', 'night', 'blue', 'developer'],
    tokens: {
      // Three grounds a step apart that the eye can see: page, banded section, raised frame. The inverse band sits
      // below the page, so the closing band still reads as the one dark band on an already dark site.
      'color.background': '#0c1424',
      'color.surface': '#23324e',
      'color.surface-alt': '#18243b',
      'color.text': '#e8eef8',
      'color.muted': '#9dafc7',
      'color.brand': '#7aa2ff',
      'color.brand-strong': '#a5c0ff',
      'color.on-brand': '#0c1424',
      'color.accent': '#4fd1a5',
      'color.inverse': '#04070d',
      'color.on-inverse': '#f4f7fc',
      'color.border': '#33425e',
      'color.focus': '#9bbcff',
      'color.error': '#ff8a80',
      'color.error-on-inverse': '#ff8a80',
      'shadow.sm': '0 0 0 1px rgb(255 255 255 / 0.06), 0 1px 2px rgb(0 0 0 / 0.4)',
      'shadow.md': '0 0 0 1px rgb(255 255 255 / 0.07), inset 0 1px 0 rgb(255 255 255 / 0.05), 0 12px 28px -12px rgb(0 0 0 / 0.6)',
      'shadow.lg': '0 0 0 1px rgb(255 255 255 / 0.08), inset 0 1px 0 rgb(255 255 255 / 0.06), 0 32px 60px -20px rgb(0 0 0 / 0.7)'
    }
  }),
  styleVariation({
    id: 'neutral',
    name: 'Neutral',
    description: 'Light and monochrome: grey surfaces and near-black ink with a single deep teal for actions, and the same Inter sans-serif headings.',
    tags: ['monochrome', 'grey', 'minimal', 'developer', 'technical'],
    tokens: {
      'color.background': '#f7f7f8',
      'color.surface': '#ffffff',
      'color.surface-alt': '#eeeff1',
      'color.text': '#16181d',
      'color.muted': '#575b66',
      'color.brand': '#0f766e',
      'color.brand-strong': '#0b5a54',
      'color.on-brand': '#ffffff',
      'color.accent': '#5eead4',
      'color.inverse': '#0e1013',
      'color.on-inverse': '#f3f4f6',
      'color.border': '#dcdde2',
      'color.focus': '#0b6bcb',
      'color.error': '#b42318',
      'color.error-on-inverse': '#fda29b',
      'shadow.sm': '0 1px 2px rgb(22 24 29 / 0.07), 0 1px 1px rgb(22 24 29 / 0.04)',
      'shadow.md': '0 1px 1px rgb(22 24 29 / 0.04), 0 10px 24px -12px rgb(22 24 29 / 0.2), 0 2px 6px rgb(22 24 29 / 0.05)',
      'shadow.lg': '0 2px 4px rgb(22 24 29 / 0.05), 0 28px 56px -20px rgb(22 24 29 / 0.28), 0 10px 20px -10px rgb(22 24 29 / 0.12)'
    }
  })
];

/** Every token any variation sets, at Stator's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, STATOR_TOKENS.find((t) => t.id === id)!.value])
);

export const STATOR_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
