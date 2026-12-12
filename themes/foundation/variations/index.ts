/**
 * Foundation's style variations: other values for some of its tokens, the same design in another look, chosen in Site
 * styles. Each sets only Foundation's own tokens, and every pair in contrast.ts still reads in each of them.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out (Night's light text on Terracotta's light ground). Each variation is
 * therefore completed below with Foundation's own value for every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { FOUNDATION_TOKENS } from '../tokens';

const SANS = "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif";
const SERIF = "'Lora Variable', 'Lora', Georgia, 'Times New Roman', serif";

/** Foundation's text style `id` with some of its values changed, so a look says only what it sets differently. */
const text = (id: string, change: Record<string, unknown>) => {
  const value = FOUNDATION_TOKENS.find((t) => t.id === id)!.value as Record<string, unknown>;
  return { ...value, ...change } as never;
};

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'night',
    name: 'Night',
    description: 'Dark: a deep botanical green-black ground, pale mint actions and fine mint edges round wide pictures, with large, light Fraunces serif headings.',
    tags: ['dark', 'night', 'moody', 'green'],
    tokens: {
      'color.background': '#10231f',
      'color.surface': '#18312b',
      'color.surface-alt': '#17302a',
      'color.mat': '#23453c',
      'color.mat-soft': '#23453c',
      'color.mat-strong': '#b4e8ce',
      'color.text': '#eef2e8',
      'color.muted': '#adbdb3',
      'color.brand': '#b4e8ce',
      'color.brand-strong': '#d2f5e3',
      'color.on-brand': '#0d211c',
      'color.accent': '#e6b672',
      'color.inverse': '#081613',
      'color.on-inverse': '#eef2e8',
      'color.border': '#2f4d44',
      'color.focus': '#9fc0ff',
      'color.error': '#ff9d94',
      'color.error-on-inverse': '#ff9d94',
      'text.display': text('text.display', { size: 'clamp(2.75rem, 1.7rem + 4.6vw, 5.875rem)', lineHeight: '1.045', weight: 460, tracking: '-0.022em' }),
      'text.h1': text('text.h1', { size: 'clamp(2.5rem, 1.8rem + 3vw, 4.5rem)', weight: 460 }),
      'text.h2': text('text.h2', { size: 'clamp(2.125rem, 1.65rem + 2vw, 3.5rem)', weight: 460 }),
      'text.h3': text('text.h3', { weight: 500 }),
      'space.section': 'clamp(4.25rem, 3rem + 5vw, 7.5rem)',
      'space.mat': '12px',
      'radius.frame': '12px',
      'radius.picture': '4px',
      'border.mat': '1px solid rgb(180 232 206 / 0.42)',
      'shadow.frame': 'none'
    }
  }),
  styleVariation({
    id: 'dusk',
    name: 'Dusk',
    description: 'Dark: the blue of a window at the end of the day, with lamplight yellow for actions and large, light Fraunces serif headings.',
    tags: ['dark', 'blue', 'dusk', 'evening', 'lamplight'],
    tokens: {
      'color.background': '#1f2b47',
      'color.surface': '#293757',
      'color.surface-alt': '#263351',
      'color.mat': '#344468',
      'color.mat-soft': '#344468',
      'color.mat-strong': '#f6d58c',
      'color.text': '#f4efe4',
      'color.muted': '#bcc5d8',
      'color.brand': '#f6d58c',
      'color.brand-strong': '#ffe6ae',
      'color.on-brand': '#1a2338',
      'color.accent': '#eaa765',
      'color.inverse': '#121a2d',
      'color.on-inverse': '#f4efe4',
      'color.border': '#465679',
      'color.focus': '#b9d0ff',
      'color.error': '#ffada4',
      'color.error-on-inverse': '#ffada4',
      'text.display': text('text.display', { size: 'clamp(2.75rem, 1.7rem + 4.6vw, 5.875rem)', lineHeight: '1.045', weight: 460, tracking: '-0.022em' }),
      'text.h1': text('text.h1', { size: 'clamp(2.5rem, 1.8rem + 3vw, 4.5rem)', weight: 460 }),
      'text.h2': text('text.h2', { size: 'clamp(2.125rem, 1.65rem + 2vw, 3.5rem)', weight: 460 }),
      'text.h3': text('text.h3', { weight: 500 }),
      'space.section': 'clamp(4.25rem, 3rem + 5vw, 7.5rem)',
      'space.mat': '12px',
      'radius.frame': '12px',
      'radius.picture': '4px',
      'border.mat': '1px solid rgb(246 213 140 / 0.4)',
      'shadow.frame': 'none'
    }
  }),
  styleVariation({
    id: 'terracotta',
    name: 'Terracotta',
    description: 'Warm: a plaster-pink ground with warm white sections between, a deep fired-clay brown for actions, sturdier Fraunces serif headings, tight picture corners and squared buttons.',
    tags: ['warm', 'earthy', 'pink', 'clay'],
    tokens: {
      'color.background': '#edbda5',
      'color.surface': '#fffaf5',
      'color.surface-alt': '#fff6ee',
      'color.mat': '#fff6ee',
      'color.mat-soft': '#f0c9b4',
      'color.text': '#2c1710',
      'color.muted': '#5a392d',
      'color.brand': '#752f20',
      'color.brand-strong': '#571f14',
      'color.on-brand': '#fff4ea',
      'color.accent': '#e2a35a',
      'color.inverse': '#3a1811',
      'color.on-inverse': '#fbe6d8',
      'color.border': '#d7a188',
      'color.error': '#98160f',
      'text.display': text('text.display', { lineHeight: '1.02', weight: 620, tracking: '-0.024em' }),
      'text.h1': text('text.h1', { lineHeight: '1.04', weight: 620 }),
      'text.h2': text('text.h2', { weight: 620 }),
      'text.h3': text('text.h3', { weight: 640 }),
      'space.mat': 'clamp(0.75rem, 0.5rem + 0.7vw, 1rem)',
      'radius.frame': '14px',
      'radius.picture': '6px',
      'radius.md': '6px',
      'radius.lg': '10px',
      'radius.button': '6px',
      'shadow.frame': 'none'
    }
  }),
  styleVariation({
    id: 'mono',
    name: 'Monochrome',
    description: 'Light: white and ink, with large, tight Inter sans-serif headings in place of the serif, square pictures on concrete gray inside fine black lines and no shadows; architectural, so photography leads.',
    tags: ['black and white', 'minimal', 'sans-serif', 'square'],
    tokens: {
      'color.background': '#ffffff',
      'color.surface': '#ffffff',
      'color.surface-alt': '#f1f1ef',
      // Concrete: the surround is a ground of its own, with the ink line round it.
      'color.mat': '#e9e9e5',
      'color.mat-soft': '#e9e9e5',
      'color.text': '#171717',
      'color.muted': '#585856',
      'color.brand': '#171717',
      'color.brand-strong': '#000000',
      'color.on-brand': '#ffffff',
      'color.accent': '#c9c9c4',
      'color.inverse': '#171717',
      // A neutral light ink for its dark bands, not Foundation's warm cream.
      'color.on-inverse': '#f5f5f3',
      'color.border': '#d9d9d5',
      'font.display': SANS,
      'text.display': text('text.display', { size: 'clamp(2.5rem, 1.7rem + 3.5vw, 4.5rem)', lineHeight: '1.02', weight: 650, tracking: '-0.045em' }),
      'text.h1': text('text.h1', { size: 'clamp(2.25rem, 1.7rem + 2.4vw, 3.625rem)', weight: 650, tracking: '-0.04em' }),
      'text.h2': text('text.h2', { size: 'clamp(1.875rem, 1.5rem + 1.5vw, 2.75rem)', weight: 650, tracking: '-0.035em' }),
      'text.h3': text('text.h3', { size: '1.25rem', weight: 650, tracking: '-0.02em' }),
      'space.section': 'clamp(3.5rem, 2.8rem + 2.9vw, 5rem)',
      'space.mat': 'clamp(0.5rem, 0.4rem + 0.5vw, 0.75rem)',
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px',
      'radius.frame': '0px',
      'radius.picture': '0px',
      'radius.button': '0px',
      'border.mat': '1px solid #171717',
      'shadow.frame': 'none',
      'shadow.sm': 'none',
      'shadow.md': 'none'
    }
  }),
  styleVariation({
    id: 'harbour',
    name: 'Harbour',
    description: 'Cool: a full pale blue ground with pictures and lead stories on white, navy rectangular buttons and dark bands, and Lora, a softer serif, for headings.',
    tags: ['blue', 'navy', 'cool', 'coastal'],
    tokens: {
      'color.background': '#d1e3ef',
      'color.surface': '#ffffff',
      'color.surface-alt': '#e7f1f7',
      'color.mat': '#ffffff',
      'color.mat-soft': '#ffffff',
      'color.text': '#12263a',
      'color.muted': '#445a6c',
      'color.brand': '#173f68',
      'color.brand-strong': '#0f2f50',
      'color.on-brand': '#f5fafd',
      'color.accent': '#f2bd55',
      'color.inverse': '#102d4b',
      'color.on-inverse': '#eaf3f9',
      'color.border': '#a9c4d6',
      'font.display': SERIF,
      'text.display': text('text.display', { size: 'clamp(2.5rem, 1.72rem + 3.4vw, 4.25rem)', lineHeight: '1.08', weight: 500, tracking: '-0.025em' }),
      'text.h1': text('text.h1', { size: 'clamp(2.125rem, 1.6rem + 2.2vw, 3.375rem)', lineHeight: '1.12', weight: 500, tracking: '-0.022em' }),
      'text.h2': text('text.h2', { size: 'clamp(1.875rem, 1.5rem + 1.5vw, 2.75rem)', lineHeight: '1.15', weight: 500, tracking: '-0.018em' }),
      'text.h3': text('text.h3', { size: '1.375rem', lineHeight: '1.3', weight: 550, tracking: '-0.01em' }),
      'space.section': 'clamp(3.75rem, 2.75rem + 4.2vw, 6.5rem)',
      'space.mat': 'clamp(0.75rem, 0.3rem + 2.4vw, 2.25rem)',
      'color.sheet-rule': '#9dbdd4',
      'space.sheet-margin': 'clamp(1.5rem, 0.6rem + 3.4vw, 3.75rem)',
      'radius.md': '8px',
      'radius.lg': '12px',
      'radius.frame': '16px',
      'radius.picture': '6px',
      'radius.button': '4px',
      'shadow.frame': 'none'
    }
  })
];

/** Every token any variation sets, at Foundation's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, FOUNDATION_TOKENS.find((t) => t.id === id)!.value])
);

export const FOUNDATION_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
