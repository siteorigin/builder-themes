/**
 * Broadsheet's style variations: other values for some of its tokens, the same design in another look, chosen in Site
 * styles. Each sets only Broadsheet's own colours, and every pair in contrast.ts still reads in each of them.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what the
 * first set and the second leaves out (Late edition's light text on Newsprint's light paper). Each variation is
 * therefore completed below with Broadsheet's own value for every token any of them sets. The keyboard focus color
 * follows the brand color in all of them, as it does in the theme.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { BROADSHEET_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'late-edition',
    name: 'Late edition',
    description: 'Dark: paper-white type on a near-black page with a lighter coral red for kickers and links, in the same Newsreader serif and Libre Franklin labels, for reading after dark.',
    tags: ['dark', 'night', 'black', 'red'],
    tokens: {
      'color.background': '#16171a',
      'color.surface': '#1d1f23',
      'color.surface-alt': '#222428',
      'color.text': '#ecebe6',
      'color.muted': '#a8a9a5',
      'color.brand': '#ef7d72',
      'color.brand-strong': '#f6aaa2',
      'color.on-brand': '#16171a',
      'color.accent': '#ef8a80',
      'color.inverse': '#0b0c0e',
      'color.on-inverse': '#e9e8e3',
      'color.border': '#3a3c41',
      'color.error': '#ff8f85',
      'color.error-on-inverse': '#ff8f85'
    }
  }),
  styleVariation({
    id: 'newsprint',
    name: 'Newsprint',
    description: 'Light: warm cream paper and brown-black ink, with a deep navy blue in place of the red; the same serif headings and sans-serif labels.',
    tags: ['warm', 'cream', 'blue', 'paper'],
    tokens: {
      'color.background': '#f3efe6',
      'color.surface': '#faf8f3',
      'color.surface-alt': '#e9e3d6',
      'color.text': '#1c1a17',
      'color.muted': '#59544b',
      'color.brand': '#1f4f86',
      'color.brand-strong': '#163a63',
      'color.on-brand': '#fbfaf7',
      'color.accent': '#9dbde6',
      'color.inverse': '#1b1d22',
      'color.on-inverse': '#eeece6',
      'color.border': '#cfc8b8'
    }
  }),
  styleVariation({
    id: 'ink',
    name: 'Ink only',
    description: 'Light and monochrome black and white: no red at all, so kickers, links and the active section take the black of the text, on the same cool off-white paper and fonts.',
    tags: ['black and white', 'monochrome', 'gray', 'grey', 'minimal'],
    tokens: {
      'color.brand': '#17181a',
      'color.brand-strong': '#000000',
      'color.on-brand': '#f4f4f1',
      'color.accent': '#b8b9b5'
    }
  })
];

/** Every token any variation sets, at Broadsheet's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, BROADSHEET_TOKENS.find((t) => t.id === id)!.value])
);

export const BROADSHEET_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
