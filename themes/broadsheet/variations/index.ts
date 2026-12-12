/**
 * Broadsheet's style variations: the same design as another publication, chosen in Site styles. Each has a ground, a
 * headline weight (Newsprint a headline face too), tracking and column rule of its own, and every pair in contrast.ts
 * still reads in each of them. The masthead's geometry, the spacing, the measures and the display size stay the theme's.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what the
 * first set and the second leaves out (Late edition's light text on Newsprint's buff paper). Each variation is
 * therefore completed below with Broadsheet's own value for every token any of them sets. The keyboard focus color
 * follows the brand color in all of them, as it does in the theme.
 */
import type { StyleVariation } from '@catalogue/content';
import type { TextStyleValue } from '@shared/types';
import { styleVariation } from '@catalogue/content-dsl';
import { LIBRE_FRANKLIN, SOURCE_SERIF } from '../fonts';
import { BROADSHEET_TOKENS } from '../tokens';

const base = (id: string) => BROADSHEET_TOKENS.find((t) => t.id === id)!.value;

/** Every headline size in another weight, its tracking opened or closed by the same amount. */
const headlines = (weight: number, tracking: number, lineHeight = 0) =>
  Object.fromEntries(
    ['text.display', 'text.headline', 'text.h1', 'text.h2', 'text.story', 'text.h3', 'text.stat'].map((id) => {
      const style = base(id) as TextStyleValue;
      return [id, { ...style, weight, tracking: `${(parseFloat(String(style.tracking)) + tracking).toFixed(3)}em`, lineHeight: String(Number((Number(style.lineHeight) + lineHeight).toFixed(2))) }];
    })
  );

const rule = (strength: number) => `1px solid color-mix(in srgb, currentColor ${strength}%, transparent)`;

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'late-edition',
    name: 'Late edition',
    description: 'Dark: warm white type on a near-black page, with lighter and more open headlines, fine pale column rules and a coral red for labels and links, for reading after dark.',
    tags: ['dark', 'night', 'black', 'coral', 'red'],
    tokens: {
      'color.background': '#16171a',
      'color.surface': '#1e2024',
      'color.surface-alt': '#23252a',
      'color.text': '#f3efe6',
      'color.muted': '#b1aea6',
      'color.brand': '#ff9487',
      'color.brand-strong': '#ffbdb4',
      'color.on-brand': '#16171a',
      'color.accent': '#ff9487',
      'color.inverse': '#0a0b0c',
      'color.on-inverse': '#f3efe6',
      'color.border': '#3f4147',
      'color.error': '#ff8f85',
      'color.error-on-inverse': '#ff8f85',
      'border.column': rule(34),
      ...headlines(550, 0.008)
    }
  }),
  styleVariation({
    id: 'newsprint',
    name: 'Newsprint',
    description: 'Light: buff newsprint printed in one navy ink, text and all, with heavy Source Serif 4 headlines over Newsreader text and deeper paper bands between sections.',
    tags: ['warm', 'buff', 'cream', 'navy', 'blue', 'paper'],
    tokens: {
      'color.background': '#eeddbb',
      'color.surface': '#f6ead0',
      'color.surface-alt': '#e2cb9d',
      'color.text': '#14284b',
      'color.muted': '#424d62',
      'color.brand': '#163f74',
      'color.brand-strong': '#0d2a50',
      'color.on-brand': '#f9f1de',
      'color.accent': '#f0cf8e',
      'color.inverse': '#14284b',
      'color.on-inverse': '#f3e6c8',
      'color.border': '#c4ad80',
      'color.error': '#8f1710',
      'color.error-on-inverse': '#ffb0a6',
      'border.column': rule(38),
      'font.display': SOURCE_SERIF.stack,
      ...headlines(680, -0.004)
    }
  }),
  styleVariation({
    id: 'ink',
    name: 'Ink only',
    description: 'Light and monochrome: black on white, set like a poster. Heavy, tight Libre Franklin headlines over Newsreader text, thick black rules between columns and across the page between sections, no second ground, and no color in the type. Pictures and covers keep their own.',
    tags: ['black and white', 'monochrome', 'sans-serif', 'grid', 'minimal', 'bold'],
    tokens: {
      'color.background': '#ffffff',
      'color.surface': '#ffffff',
      'color.surface-alt': '#ffffff',
      'color.text': '#111111',
      'color.muted': '#555555',
      'color.brand': '#111111',
      'color.brand-strong': '#000000',
      'color.link-hover': '#6b6b6b',
      'color.on-brand': '#ffffff',
      'color.accent': '#c9c9c6',
      'color.inverse': '#111111',
      'color.on-inverse': '#ffffff',
      'color.border': '#111111',
      'border.column': '3px solid currentColor',
      'border.section': '3px solid var(--so-color-text)',
      'space.join': 'var(--so-space-2xl)',
      'font.display': LIBRE_FRANKLIN.stack,
      ...headlines(800, -0.022, -0.02)
    }
  })
];

/** Every token any variation sets, at Broadsheet's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries([...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, base(id)]));

export const BROADSHEET_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
