/**
 * Tenure's style variations: the same practice in four other buildings, chosen in Site styles, each the look one of the
 * kits ships in. A variation is more than a hue: it sets the grounds, the display face with its weight, scale and
 * tracking, how deep a plaque's words are set and whether a line is engraved inside it, the air between sections, and
 * the colour and corners of the buttons. The theme's own values (tokens.ts) are a look of their own, oxblood on ivory,
 * that none of these repeats. Every pair in contrast.ts reads in each. None is navy.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed below with Tenure's own value for
 * every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { EB_GARAMOND, NEWSREADER, SOURCE_SERIF } from '../fonts';
import { TENURE_TOKENS } from '../tokens';

const face = { token: 'font.display' };
/** The four display roles in one look's cut: its weight and tracking, and its own sizes where it speaks larger or smaller. */
const display = (weight: number, tracking: string, size: { display: string; h1: string; h2: string; h3: string }, leading: [string, string, string] = ['1.02', '1.04', '1.08']) => ({
  'text.display': { family: face, size: size.display, lineHeight: leading[0], weight, tracking },
  'text.h1': { family: face, size: size.h1, lineHeight: leading[1], weight, tracking },
  'text.h2': { family: face, size: size.h2, lineHeight: leading[2], weight, tracking },
  'text.h3': { family: face, size: size.h3, lineHeight: '1.2', weight, tracking: '-0.004em' }
});
/** The theme's own sizes, for the looks in its own face. */
const GARAMOND = {
  display: 'clamp(2.375rem, 1.6rem + 3.5vw, 4.5rem)',
  h1: 'clamp(2.375rem, 1.65rem + 3.1vw, 4.25rem)',
  h2: 'clamp(2.125rem, 1.6rem + 2.15vw, 3.5rem)',
  h3: 'clamp(1.5rem, 1.38rem + 0.5vw, 1.8125rem)'
};
/** Newsreader and Source Serif stand taller on the body than Garamond, so they are set smaller. */
const TALL = {
  display: 'clamp(2.125rem, 1.45rem + 2.85vw, 4rem)',
  h1: 'clamp(2.125rem, 1.5rem + 2.6vw, 3.75rem)',
  h2: 'clamp(1.875rem, 1.45rem + 1.75vw, 3rem)',
  h3: 'clamp(1.3125rem, 1.2rem + 0.45vw, 1.5625rem)'
};

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'claret',
    name: 'Claret',
    description: 'Saturated and warm: a rich garnet plaque, closing panel and footer on cream paper, with rose-tinted sections between; firm EB Garamond headings over Source Sans, and cream buttons on the garnet. Confident and welcoming.',
    tags: ['warm', 'claret', 'garnet', 'saturated'],
    tokens: {
      'color.background': '#fdf6ec',
      'color.surface': '#fffcf7',
      'color.surface-alt': '#f6e4da',
      'color.text': '#2d1519',
      'color.muted': '#70504f',
      'color.brand': '#7a182e',
      'color.brand-strong': '#5c0f20',
      'color.on-brand': '#fff6ea',
      'color.accent': '#f6c9b0',
      'color.inverse': '#7a182e',
      'color.on-inverse': '#fff6ea',
      'color.button-inverse-hover': '#efdbd3',
      'color.border': '#e7cfc3',
      'color.focus': '#2d1519',
      'color.error-on-inverse': '#ffd0c6',
      ...display(550, '-0.02em', GARAMOND),
      'space.plaque': 'clamp(1.375rem, 1rem + 1.6vw, 2.25rem)',
      'space.section': 'clamp(3.5rem, 2.6rem + 4vw, 6.25rem)'
    }
  }),
  styleVariation({
    id: 'spruce',
    name: 'Spruce',
    description: 'Cool and airy: pale grey-green paper and sage sections with a deep spruce green for the header, buttons and footer; light Newsreader headings over Source Sans, wide margins inside every panel and unhurried space between sections.',
    tags: ['green', 'spruce', 'calm', 'airy'],
    tokens: {
      'color.background': '#f3f6ee',
      'color.surface': '#fcfdf9',
      'color.surface-alt': '#dfe8d6',
      'color.text': '#14271f',
      'color.muted': '#4c6055',
      'color.brand': '#1d4a3d',
      'color.brand-strong': '#123128',
      'color.on-brand': '#eff5e6',
      'color.accent': '#c5d9ac',
      'color.inverse': '#173a31',
      'color.on-inverse': '#eef4e4',
      'color.button-inverse-hover': '#d4decf',
      'color.border': '#c6d2bf',
      'color.focus': '#14271f',
      'font.display': NEWSREADER.stack!,
      ...display(400, '-0.022em', TALL, ['1.08', '1.1', '1.12']),
      'space.plaque': 'clamp(1.5rem, 0.8rem + 3.1vw, 3.25rem)',
      'space.section': 'clamp(4rem, 2.7rem + 5.9vw, 8rem)'
    }
  }),
  styleVariation({
    id: 'graphite',
    name: 'Graphite',
    description: 'Dark: a graphite page with deeper plaques and footer, pearl text, fine pale rules and a brass for buttons, links and the line engraved inside each plaque; solid Source Serif headings over Source Sans. Private and composed.',
    tags: ['dark', 'graphite', 'brass', 'formal'],
    tokens: {
      'color.background': '#232325',
      'color.surface': '#2d2d30',
      'color.surface-alt': '#303034',
      'color.text': '#f2ede2',
      'color.muted': '#b9b2a5',
      'color.brand': '#f2d396',
      'color.brand-strong': '#f9e4b8',
      'color.on-brand': '#222224',
      'color.accent': '#f2d396',
      'color.inverse': '#171719',
      'color.on-inverse': '#f4efe4',
      'color.border': '#504f55',
      'color.focus': '#f2d396',
      'color.error': '#ffb4a6',
      'color.error-on-inverse': '#ffb4a6',
      'font.display': SOURCE_SERIF.stack!,
      ...display(500, '-0.026em', TALL, ['1.06', '1.08', '1.12']),
      'space.plaque': 'clamp(1.375rem, 1rem + 1.6vw, 2.25rem)',
      // The brass fills the buttons on the plaque and the footer too, where the other looks use the light text colour.
      'color.button-inverse': '#f2d396',
      'color.on-button-inverse': '#222224',
      'color.button-inverse-hover': '#f9e4b8',
      'border.plaque': '1px solid color-mix(in srgb, var(--so-color-accent) 60%, transparent)'
    }
  }),
  styleVariation({
    id: 'oxford-ink',
    name: 'Oxford ink',
    description: 'Light and expansive: lilac-grey paper and sections with an aubergine for plaques, headlines and the footer, and large, open EB Garamond headings at regular weight over Source Sans; outlined secondary buttons and generous panels.',
    tags: ['plum', 'aubergine', 'lilac', 'expansive'],
    tokens: {
      'color.background': '#f6f2f7',
      'color.surface': '#fdfbfe',
      'color.surface-alt': '#e6dcea',
      'color.text': '#241a2a',
      'color.muted': '#5f5266',
      'color.brand': '#43204f',
      'color.brand-strong': '#2c1636',
      'color.on-brand': '#f8ecfb',
      'color.accent': '#dfc0e8',
      'color.inverse': '#2c1636',
      'color.on-inverse': '#f7ebfa',
      'color.button-inverse-hover': '#dfd1e2',
      'color.border': '#d3c5d8',
      'color.focus': '#241a2a',
      'font.display': EB_GARAMOND.stack!,
      ...display(400, '-0.008em', { ...GARAMOND, display: 'clamp(2.5rem, 1.6rem + 4vw, 5rem)', h2: 'clamp(2.25rem, 1.6rem + 2.5vw, 3.75rem)' }),
      'space.plaque': 'clamp(1.5rem, 0.8rem + 2.6vw, 2.75rem)'
    }
  })
];

/** Every token any variation sets, at Tenure's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, TENURE_TOKENS.find((t) => t.id === id)!.value])
);

export const TENURE_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
