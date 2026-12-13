/**
 * Mullion's style variations: the same hang in another room. The theme's own values are the Photographer's look, warm
 * grey paper; each variation below changes the ground first, then the faces, the space around the pictures, the mat and
 * the controls. Each sets only Mullion's own tokens, and every pair in contrast.ts still reads in each of them.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed below with Mullion's own value for
 * every token any of them sets.
 */
import type { TextStyleValue } from '@shared/types';
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { MANROPE } from '../fonts';
import { MULLION_TOKENS } from '../tokens';

/** Mullion's own text style of that name, with some of its values changed. */
const type = (id: string, change: Partial<TextStyleValue>): TextStyleValue => ({ ...(MULLION_TOKENS.find((t) => t.id === id)!.value as TextStyleValue), ...change });
const headings = (change: Partial<TextStyleValue>): Record<string, TextStyleValue> => ({
  'text.display': type('text.display', change),
  'text.h1': type('text.h1', change),
  'text.h2': type('text.h2', change),
  'text.h3': type('text.h3', change)
});

const VARIATIONS: StyleVariation[] = [
  // RESET below restores just the settings a look can change, leaving the owner's other choices alone.
  styleVariation({
    id: 'original',
    name: 'Warm grey',
    description: 'Mullion’s original light gallery, with charcoal-green ink on warm grey paper, Plus Jakarta Sans and photographs hung without a mount.',
    tags: ['original', 'warm grey', 'neutral', 'photography'],
    tokens: {}
  }),
  styleVariation({
    id: 'paper',
    name: 'Paper',
    description: 'Light: warm grey mounting board with brown-black ink and dark umber buttons, light Plus Jakarta Sans headings, and every picture set in a pale window mount with wide margins between works.',
    tags: ['warm', 'neutral', 'paper', 'gallery'],
    tokens: {
      'color.background': '#e1dbcd',
      'color.sheet': '#e1dbcd',
      'color.surface': '#eee9de',
      'color.surface-alt': '#d5cdbb',
      'color.text': '#2c2720',
      'color.muted': '#574f41',
      'color.brand': '#4d4536',
      'color.brand-strong': '#383124',
      'color.on-brand': '#f5f0e4',
      'color.accent': '#ab9770',
      'color.button-secondary-edge': '#6d665b',
      'color.error': '#942a2f',
      'color.mat': '#f2eee4',
      'color.mount': '#f4f0e6',
      'color.inverse': '#2c2720',
      'color.on-inverse': '#f0eadc',
      'color.border': '#bfb6a2',
      ...headings({ weight: 400, tracking: '-0.022em' }),
      'text.display': type('text.display', { weight: 400, size: 'clamp(1.875rem, 1.5rem + 1.5vw, 2.75rem)', tracking: '-0.025em' }),
      'radius.sm': '0px',
      'radius.button': '0px',
      'space.mount': '6%',
      'space.opening': 'clamp(0.75rem, 0.2rem + 1.8vw, 2.25rem)',
      'space.section': 'clamp(4.5rem, 2.4rem + 8vw, 8.5rem)',
      'space.mat': '64px',
      'container.gutter': 'clamp(1.25rem, 0.4rem + 4vw, 4rem)',
      'grid.gutter': 'clamp(1rem, 0.6rem + 1.8vw, 2rem)'
    }
  }),
  styleVariation({
    id: 'bright',
    name: 'Bright',
    description: 'Light: a pure white contemporary gallery with near-black ink and black square-cut buttons, Manrope sans-serif headings and text, and pictures hung close together.',
    tags: ['white', 'minimal', 'black and white', 'architecture'],
    tokens: {
      'color.background': '#ffffff',
      'color.sheet': '#ffffff',
      'color.surface': '#ffffff',
      'color.surface-alt': '#f1f2f2',
      'color.text': '#17191a',
      'color.muted': '#575b5d',
      'color.brand': '#202123',
      'color.brand-strong': '#000000',
      'color.on-brand': '#ffffff',
      'color.accent': '#8d9295',
      'color.mat': '#e9ebeb',
      'color.inverse': '#17191a',
      'color.on-inverse': '#f5f6f6',
      'color.border': '#dcdfe0',
      'font.body': MANROPE.stack,
      'font.display': MANROPE.stack,
      ...headings({ weight: 550, tracking: '-0.035em' }),
      'text.display': type('text.display', { weight: 550, size: 'clamp(2.125rem, 1.3rem + 2.8vw, 4rem)', lineHeight: '1.04', tracking: '-0.045em' }),
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px',
      'space.picture': '12px',
      'space.mat': '20px',
      'space.field-edge': '0px',
      'container.gutter': 'clamp(1rem, 0.75rem + 1vw, 1.5rem)',
      'grid.gutter': 'clamp(0.75rem, 0.6rem + 0.6vw, 1.25rem)',
      'container.content': '1440px'
    }
  }),
  styleVariation({
    id: 'clay',
    name: 'Clay',
    description: 'Dark: a deep umber exhibition wall with warm ivory Plus Jakarta Sans text, pale apricot buttons and links, and pictures that glow against it.',
    tags: ['dark', 'umber', 'warm', 'interiors'],
    tokens: {
      'color.background': '#492d26',
      'color.sheet': '#492d26',
      'color.surface': '#573930',
      'color.surface-alt': '#3c241e',
      'color.text': '#fbf0e6',
      'color.muted': '#dcc3b4',
      'color.brand': '#f6cab0',
      'color.brand-strong': '#ffdfcc',
      'color.on-brand': '#35201a',
      'color.accent': '#c98f6f',
      'color.mat': '#f3e5d8',
      'color.inverse': '#2a1712',
      'color.on-inverse': '#fbf0e6',
      'color.border': '#74544a',
      'color.focus': '#ffd9a8',
      'color.error': '#ffb4a6',
      'color.error-on-inverse': '#ffb4a6',
      ...headings({ weight: 450 }),
      'space.picture': '24px',
      'space.mat': '32px',
      'container.gutter': 'clamp(1.25rem, 0.7rem + 2.4vw, 3rem)'
    }
  }),
  styleVariation({
    id: 'ochre',
    name: 'Ochre',
    description: 'Saturated: a painted ochre gallery wall with midnight-blue ink and buttons, cream mats around the work and Plus Jakarta Sans text.',
    tags: ['yellow', 'ochre', 'colourful', 'artist', 'illustration'],
    tokens: {
      'color.background': '#dba63f',
      'color.sheet': '#f5e3b8',
      'color.surface': '#f8ecd0',
      'color.surface-alt': '#efcf8c',
      'color.text': '#1a2338',
      'color.muted': '#3a3320',
      'color.brand': '#1f2c4d',
      'color.brand-strong': '#131c34',
      'color.on-brand': '#fdf3dc',
      'color.accent': '#b98a2c',
      'color.mat': '#f8eeda',
      'color.inverse': '#1a2338',
      'color.on-inverse': '#fbf0d8',
      'color.border': '#ac7d22',
      'color.focus': '#14235a',
      'color.button-secondary-edge': '#57461f',
      'color.error': '#680b0b',
      ...headings({ weight: 600, tracking: '-0.03em' }),
      'space.mat': '40px',
      'space.sheet': 'clamp(3rem, 2rem + 3.5vw, 5rem)'
    }
  })
];

/** Every token any variation sets, at Mullion's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, MULLION_TOKENS.find((t) => t.id === id)!.value])
);

export const MULLION_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
