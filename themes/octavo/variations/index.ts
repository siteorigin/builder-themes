/**
 * Octavo's style variations: other values for some of its tokens, chosen in Site styles. Paper is the theme's own
 * look written out, so a site can return to it; Modern keeps the masthead and the serif reading text and changes the
 * colour: a cooler white, blue-black ink and a blue action. Evening is the same publication read after dark. Every
 * pair in contrast.ts reads in each of them (npm run foundations -- --theme octavo says so).
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed with Octavo's own value for every
 * token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { OCTAVO_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'paper',
    name: 'Paper',
    description: 'Light: warm cream paper, charcoal ink and one rust-red accent, with Inter sans headings over Lora serif reading text.',
    tags: ['warm', 'cream', 'serif', 'editorial', 'rust'],
    tokens: {}
  }),
  styleVariation({
    id: 'modern',
    name: 'Modern',
    description: 'Light: a cool white ground, blue-black ink and a blue accent, keeping the Inter sans headings and Lora serif reading text.',
    tags: ['cool', 'blue', 'clean', 'news', 'modern'],
    tokens: {
      'color.background': '#fbfcfe',
      'color.surface': '#ffffff',
      'color.surface-alt': '#eef2f7',
      'color.text': '#171b21',
      'color.muted': '#586270',
      'color.brand': '#1f4fbf',
      'color.brand-strong': '#173a8f',
      'color.on-brand': '#ffffff',
      'color.accent': '#9db8ff',
      'color.inverse': '#14181f',
      'color.on-inverse': '#f4f7fb',
      'color.border': '#d3d9e2',
      'color.focus': '#a24500'
    }
  }),
  styleVariation({
    id: 'evening',
    name: 'Evening',
    description: 'Dark: a warm brown-black ground for night reading, soft cream text and a soft clay accent, keeping the Inter sans headings and Lora serif text.',
    tags: ['dark', 'night', 'evening', 'reading'],
    tokens: {
      'color.background': '#1d1b19',
      'color.surface': '#2e2a27',
      'color.surface-alt': '#282522',
      'color.text': '#efeadf',
      'color.muted': '#b0a99d',
      'color.brand': '#f0a690',
      'color.brand-strong': '#f8c3b2',
      'color.on-brand': '#2a1209',
      'color.accent': '#e9a27e',
      'color.inverse': '#0f0e0d',
      'color.on-inverse': '#f4efe4',
      'color.border': '#4a4540',
      'color.focus': '#8fb4ff',
      'color.error': '#ff8a80',
      'color.error-on-inverse': '#ff8a80'
    }
  })
];

/** Every token any variation sets, at Octavo's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, OCTAVO_TOKENS.find((t) => t.id === id)!.value])
);

export const OCTAVO_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
