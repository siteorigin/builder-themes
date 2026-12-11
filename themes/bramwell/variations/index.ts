/**
 * Bramwell's style variations: other values for some of its tokens, the same design in another look, chosen in Site
 * styles. Each sets only Bramwell's own tokens, keeps the same sans family, and every pair in contrast.ts still reads
 * in each of them. All three are light-canvas looks: this is a professional-services theme, not a dark mode.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed below with Bramwell's own value for
 * every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { BRAMWELL_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'paper',
    name: 'Paper',
    description: 'Warm paper canvas, navy ink and a deep green action colour with a muted gold mark: the theme as designed.',
    tags: ['warm', 'green', 'navy', 'default'],
    tokens: {
      'color.background': '#F7F4EE',
      'color.surface': '#FFFFFF',
      'color.surface-alt': '#ECEEE9',
      'color.text': '#172A3A',
      'color.muted': '#526271',
      'color.brand': '#174E46',
      'color.brand-strong': '#113C35',
      'color.accent': '#CDA968',
      'color.inverse': '#172A3A',
      'color.border': '#CDD2CF'
    }
  }),
  styleVariation({
    id: 'slate',
    name: 'Slate',
    description: 'A cool near-white canvas, deep navy ink and a clear blue action colour: crisp, technical and calm.',
    tags: ['cool', 'blue', 'navy', 'technical'],
    tokens: {
      'color.background': '#F5F8FB',
      'color.surface-alt': '#E8EEF4',
      'color.text': '#14263A',
      'color.muted': '#4F6074',
      'color.brand': '#1F4FA3',
      'color.brand-strong': '#173B7A',
      'color.accent': '#C9A25E',
      'color.inverse': '#13263B',
      'color.border': '#CBD5DF'
    }
  }),
  styleVariation({
    id: 'charcoal',
    name: 'Charcoal',
    description: 'A white canvas, charcoal ink and a restrained dark-neutral action colour: formal and quiet, with the gold kept for small marks.',
    tags: ['neutral', 'charcoal', 'formal', 'monochrome'],
    tokens: {
      'color.background': '#FFFFFF',
      'color.surface-alt': '#F1F1EF',
      'color.text': '#1E2226',
      'color.muted': '#565D64',
      'color.brand': '#2B3138',
      'color.brand-strong': '#14181C',
      'color.accent': '#B8944F',
      'color.inverse': '#1E2226',
      'color.border': '#D6D8DA'
    }
  })
];

/** Every token any variation sets, at Bramwell's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, BRAMWELL_TOKENS.find((t) => t.id === id)!.value])
);

export const BRAMWELL_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
