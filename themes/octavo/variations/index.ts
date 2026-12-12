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
    tokens: {
      'color.background': '#fdf6ea',
      'color.surface': '#fffcf5',
      'color.surface-alt': '#f5dfca',
      'color.text': '#2b1812',
      'color.muted': '#664a3d',
      'color.brand': '#6d291a',
      'color.brand-strong': '#4c190e',
      'color.border': '#e2c9b2',
      'color.inverse': '#2b1812',
      'color.cover': '#f2b795',
      'color.on-cover': '#2b1812',
      'color.cover-2': '#6d291a',
      'color.on-cover-2': '#fdf0e2',
      'color.cover-3': '#f5dfca',
      'color.on-cover-3': '#2b1812'
    }
  }),
  styleVariation({
    id: 'modern',
    name: 'Modern',
    description: 'Light: a cool white ground, blue-black ink and a blue accent, keeping the Inter sans headings and Lora serif reading text.',
    tags: ['cool', 'blue', 'clean', 'news', 'modern'],
    tokens: {
      'color.background': '#f7faff',
      'color.surface': '#ffffff',
      'color.surface-alt': '#e4efff',
      'color.text': '#171b21',
      'color.muted': '#586270',
      'color.brand': '#1639a8',
      'color.brand-strong': '#0f2873',
      'color.on-brand': '#ffffff',
      'color.accent': '#9db8ff',
      'color.inverse': '#14181f',
      'color.on-inverse': '#f4f7fb',
      'color.border': '#d3d9e2',
      'color.focus': '#a24500',
      'color.cover': '#1639a8',
      'color.on-cover': '#f5f9ff',
      'color.cover-2': '#0f1c3f',
      'color.on-cover-2': '#f5f9ff',
      'color.cover-3': '#dcebff',
      'color.on-cover-3': '#0f1c3f'
    }
  }),
  styleVariation({
    id: 'evening',
    name: 'Evening',
    description: 'Dark: a warm brown-black ground for night reading, soft cream text and a soft clay accent, keeping the Inter sans headings and Lora serif text.',
    tags: ['dark', 'night', 'evening', 'reading'],
    tokens: {
      'color.background': '#261d29',
      'color.surface': '#33283a',
      'color.surface-alt': '#31273a',
      'color.text': '#efeadf',
      'color.muted': '#c3b4bd',
      'color.brand': '#ffb39a',
      'color.brand-strong': '#ffd0c0',
      'color.on-brand': '#2a1209',
      'color.accent': '#e9a27e',
      'color.inverse': '#171019',
      'color.on-inverse': '#f4efe4',
      'color.border': '#554658',
      'color.focus': '#8fb4ff',
      'color.error': '#ff8a80',
      'color.error-on-inverse': '#ff8a80',
      'color.cover': '#ffb39a',
      'color.on-cover': '#261d29',
      'color.cover-2': '#43314a',
      'color.on-cover-2': '#fbeee0',
      'color.cover-3': '#e9b45f',
      'color.on-cover-3': '#261d29'
    }
  })
];

/** Every token any variation sets, at Octavo's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, OCTAVO_TOKENS.find((t) => t.id === id)!.value])
);

export const OCTAVO_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
