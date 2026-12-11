/**
 * Solway's style variations: other values for some of its tokens, the same design in another look, chosen in Site
 * styles. They change colour (and the tint of the one resting shadow) only: panel geometry, heading proportions,
 * spacing and structure are the theme's in all three, so a page keeps its hierarchy when its look is changed.
 *
 * - Sage Practice is the theme's own look (its tokens in tokens.ts), listed so a project on another look can go back.
 * - Clear Clinic: near-white surfaces, cool grey-blue tints and a deep petrol-blue brand for clinical practices.
 * - Warm Studio: warm sand grounds and a clay brand with a restrained peach accent, for studios and salons.
 *
 * Applying a variation sets its tokens over the site's current values, so each is completed below with Solway's own
 * value for every token any of them sets (a variation never keeps what another left behind). Focus, error, on-brand
 * and the button edges are left as they are: every pair in contrast.ts reads in each look.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { SOLWAY_TOKENS } from '../tokens';

/** The one resting shadow's colour follows each look's text colour, as the theme's own does. */
const shadows = (ink: string) => ({
  'shadow.sm': `0 1px 2px rgb(${ink} / 0.06), 0 1px 1px rgb(${ink} / 0.04)`,
  'shadow.md': `0 10px 30px -12px rgb(${ink} / 0.18), 0 2px 6px rgb(${ink} / 0.05)`,
  'shadow.lg': `0 30px 60px -20px rgb(${ink} / 0.28), 0 8px 20px -8px rgb(${ink} / 0.12)`
});

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'sage-practice',
    name: 'Sage Practice',
    description: 'Light: the theme as designed, a quiet sage and ivory canvas with a deep green brand and soft peach detail, Lora serif headings over Inter.',
    tags: ['default', 'sage', 'green', 'calm', 'counselling', 'therapy'],
    tokens: {}
  }),
  styleVariation({
    id: 'clear-clinic',
    name: 'Clear Clinic',
    description: 'Light: crisp near-white grounds, cool grey-blue tints and a deep petrol-blue brand for a clean clinical feel, Lora serif headings over Inter; suits physiotherapy and dental practices.',
    tags: ['clinical', 'cool', 'blue', 'clean', 'physiotherapy', 'dental'],
    tokens: {
      'color.background': '#f7f9fb',
      'color.surface': '#ffffff',
      'color.surface-alt': '#e6edf3',
      'color.text': '#1c2d3a',
      'color.muted': '#4a5c6b',
      'color.brand': '#1b5675',
      'color.brand-strong': '#143f57',
      'color.inverse': '#132d3d',
      'color.on-inverse': '#eef3f8',
      'color.accent': '#b4cfe2',
      'color.border': '#ccd7e0',
      ...shadows('28 45 58')
    }
  }),
  styleVariation({
    id: 'warm-studio',
    name: 'Warm Studio',
    description: 'Light: warm sand and cream grounds, a terracotta clay brand and a restrained peach accent, Lora serif headings over Inter; suits yoga, Pilates, personal training and salons.',
    tags: ['warm', 'sand', 'clay', 'terracotta', 'studio', 'salon', 'fitness'],
    tokens: {
      'color.background': '#f8f3ec',
      'color.surface': '#ffffff',
      'color.surface-alt': '#efe3d6',
      'color.text': '#3a2e28',
      'color.muted': '#65564c',
      'color.brand': '#8a442e',
      'color.brand-strong': '#6e3523',
      'color.inverse': '#3a2a24',
      'color.on-inverse': '#f8f1e9',
      'color.accent': '#e2b7a8',
      'color.border': '#ddcfc0',
      ...shadows('58 46 40')
    }
  })
];

/** Every token any variation sets, at Solway's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, SOLWAY_TOKENS.find((t) => t.id === id)!.value])
);

export const SOLWAY_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
