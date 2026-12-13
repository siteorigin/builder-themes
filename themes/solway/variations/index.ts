/**
 * Solway's style variations: other values for its tokens, the same structure as seven different sites, chosen in Site
 * styles. Each sets the opening ground and what sits on it, the headings' face or weight, the corners, and the visit
 * card's paper, inset, edge and lift, as well as the page's colours.
 *
 * - Sage Practice is the theme's own look (its tokens in tokens.ts), listed so a project on another look can go back.
 * - Clear Clinic: white and clear aqua, Source Serif headings, 8px corners, a finely edged card, for clinical practices.
 * - Warm Studio: a burnt sienna opening over warm sand, light Lora, 24px corners, for studios and salons.
 * - Morning Light: a full marigold opening, firm Source Serif, pine actions, for physiotherapy and movement.
 * - First Light: a lilac opening, large light Lora, 28px corners, plum actions, for yoga and quiet studios.
 * - Track Day: a flamingo opening with wine-dark type, heavy Source Sans, slanted pictures, for trainers and coaches.
 * - Charcoal Room: a charcoal opening, heavy Source Sans, square corners, coral actions, for strength rooms and workshops.
 *
 * Each site kit ships in a look of its own; Charcoal Room is a spare.
 *
 * Applying a variation sets its tokens over the site's current values, so each is completed below with Solway's own
 * value for every token any of them sets (a variation never keeps what another left behind). Focus, error, on-brand
 * and the button edges are left as they are: every pair in contrast.ts reads in each look.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import type { TextStyleValue } from '@shared/types';
import { SOURCE_SANS, SOURCE_SERIF } from '../fonts';
import { SOLWAY_TOKENS } from '../tokens';

/** The one resting shadow's colour follows each look's text colour, as the theme's own does. */
const shadows = (ink: string) => ({
  'shadow.sm': `0 1px 2px rgb(${ink} / 0.06), 0 1px 1px rgb(${ink} / 0.04)`,
  'shadow.md': `0 10px 30px -12px rgb(${ink} / 0.18), 0 2px 6px rgb(${ink} / 0.05)`,
  'shadow.lg': `0 30px 60px -20px rgb(${ink} / 0.28), 0 8px 20px -8px rgb(${ink} / 0.12)`
});

/** A text style of the theme's own with some of its values changed. */
const text = (id: string, change: Partial<TextStyleValue>): TextStyleValue => ({ ...(SOLWAY_TOKENS.find((t) => t.id === id)!.value as TextStyleValue), ...change });

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'sage-practice',
    name: 'Sage Practice',
    description: 'Light: the theme as designed. Pages open on a clear sage ground with a white visit card, then settle on warm ivory, with deep green actions and Lora headings over Source Sans.',
    tags: ['default', 'sage', 'green', 'calm', 'counselling', 'therapy'],
    tokens: {}
  }),
  styleVariation({
    id: 'clear-clinic',
    name: 'Clear Clinic',
    description: 'Light: white pages opening on clear aqua, crisp 8px corners, a finely edged visit card that barely lifts, petrol actions and firm Source Serif headings; suits physiotherapy and dental practices.',
    tags: ['clinical', 'cool', 'blue', 'clean', 'physiotherapy', 'dental'],
    tokens: {
      'color.background': '#ffffff',
      'color.surface': '#ffffff',
      'color.surface-alt': '#f0f7fa',
      'color.text': '#14303d',
      'color.muted': '#465e6a',
      'color.brand': '#14546c',
      'color.brand-strong': '#0d3f53',
      'color.inverse': '#0f3442',
      'color.on-inverse': '#eef6f9',
      'color.accent': '#b5d9e6',
      'color.border': '#cbdde4',
      'color.opening': '#86d0de',
      'color.on-opening': '#08303f',
      'color.on-opening-muted': '#123f4e',
      'color.opening-label': '#0b4355',
      'font.display': SOURCE_SERIF.stack,
      'text.display': text('text.display', { weight: 560, tracking: '-0.02em', lineHeight: '1.08' }),
      'text.h1': text('text.h1', { weight: 560, tracking: '-0.018em', lineHeight: '1.1' }),
      'text.h2': text('text.h2', { weight: 560, tracking: '-0.015em', lineHeight: '1.14' }),
      'text.h3': text('text.h3', { weight: 560, tracking: '-0.008em' }),
      'radius.sm': '4px',
      'radius.md': '8px',
      'radius.lg': '8px',
      'radius.button': '6px',
      'space.card-inset': 'clamp(1.125rem, 0.8rem + 1vw, 1.5rem)',
      'border.card': '1px solid rgb(20 84 108 / 0.34)',
      'shadow.card': '0 1px 2px rgb(20 48 61 / 0.05), 0 6px 14px -8px rgb(20 48 61 / 0.14)',
      ...shadows('20 48 61')
    }
  }),
  styleVariation({
    id: 'warm-studio',
    name: 'Warm Studio',
    description: 'Saturated: pages open on burnt sienna with warm ivory type and an apricot-white visit card, then settle on warm sand, with generous 24px corners and light Lora headings; suits studios, trainers and salons.',
    tags: ['warm', 'sienna', 'clay', 'terracotta', 'studio', 'salon', 'fitness'],
    tokens: {
      'color.background': '#faf3e8',
      'color.surface': '#fffaf3',
      'color.surface-alt': '#f2e4d1',
      'color.text': '#3c2720',
      'color.muted': '#6a5044',
      'color.brand': '#803a2b',
      'color.brand-strong': '#63291d',
      'color.inverse': '#43231b',
      'color.on-inverse': '#fbefe1',
      'color.accent': '#f5c9a3',
      'color.border': '#e2cfb9',
      'color.opening': '#803a2b',
      'color.on-opening': '#fff3e4',
      'color.on-opening-muted': '#f7dcc6',
      'color.opening-label': '#ffe3c7',
      'color.inverse-highlight': { token: 'color.accent' },
      'color.opening-figure': { token: 'color.opening-label' },
      'color.on-opening-figure': { token: 'color.opening' },
      'color.card': '#fff6eb',
      'text.display': text('text.display', { weight: 450 }),
      'text.h1': text('text.h1', { weight: 450 }),
      'text.h2': text('text.h2', { weight: 450 }),
      'radius.md': '18px',
      'radius.lg': '24px',
      'radius.button': '12px',
      'space.card-inset': 'clamp(1.375rem, 0.75rem + 2vw, 2.25rem)',
      'border.card': '1px solid rgb(128 58 43 / 0.16)',
      'shadow.card': '0 1px 2px rgb(67 35 27 / 0.08), 0 12px 24px -14px rgb(67 35 27 / 0.18), 0 26px 48px -28px rgb(67 35 27 / 0.26)',
      ...shadows('67 35 27')
    }
  }),
  styleVariation({
    id: 'morning-light',
    name: 'Morning Light',
    description: 'Saturated: pages open on a full marigold ground with dark pine type and a cream visit card, then settle on warm white, with firm Source Serif headings and pine actions; suits physiotherapy, movement and recovery.',
    tags: ['marigold', 'yellow', 'energetic', 'physiotherapy', 'movement', 'recovery'],
    tokens: {
      'color.background': '#fffcf5',
      'color.surface': '#ffffff',
      'color.surface-alt': '#f8efdb',
      'color.text': '#22312c',
      'color.muted': '#57605a',
      'color.brand': '#1f5245',
      'color.brand-strong': '#153b32',
      'color.inverse': '#1b3a32',
      'color.on-inverse': '#fdf4e0',
      'color.accent': '#f0c16a',
      'color.border': '#e4d9c1',
      'color.opening': '#e9ae45',
      'color.on-opening': '#1d2f29',
      'color.on-opening-muted': '#33392a',
      'color.opening-label': '#1d3f35',
      'color.card': '#fffdf7',
      'font.display': SOURCE_SERIF.stack,
      'text.display': text('text.display', { weight: 620, tracking: '-0.022em', lineHeight: '1.06', size: 'clamp(2.3rem, 1.6rem + 3vw, 4rem)' }),
      'text.h1': text('text.h1', { weight: 620, tracking: '-0.02em', lineHeight: '1.1' }),
      'text.h2': text('text.h2', { weight: 620, tracking: '-0.016em', lineHeight: '1.14' }),
      'text.h3': text('text.h3', { weight: 620, tracking: '-0.008em' }),
      'radius.sm': '6px',
      'radius.md': '12px',
      'radius.lg': '14px',
      'radius.button': '8px',
      'border.card': '1px solid rgb(90 64 12 / 0.16)',
      'shadow.card': '0 1px 2px rgb(60 44 10 / 0.08), 0 14px 28px -14px rgb(60 44 10 / 0.26), 0 32px 56px -28px rgb(60 44 10 / 0.34)',
      ...shadows('50 44 24')
    }
  }),
  styleVariation({
    id: 'first-light',
    name: 'First Light',
    description: 'Light: pages open on a soft lilac ground with plum type, then settle on near-white, with large, light Lora headings, round 28px corners and plum actions; suits yoga, Pilates and quiet studios.',
    tags: ['lilac', 'plum', 'soft', 'airy', 'yoga', 'pilates', 'studio'],
    tokens: {
      'color.background': '#fdfbfd',
      'color.surface': '#ffffff',
      'color.surface-alt': '#f4edf5',
      'color.text': '#38263c',
      'color.muted': '#665469',
      'color.brand': '#6b3a6b',
      'color.brand-strong': '#522a52',
      'color.inverse': '#3b2440',
      'color.on-inverse': '#f8eff9',
      'color.accent': '#e2bfdf',
      'color.border': '#e1d4e3',
      'color.opening': '#e1cfe5',
      'color.on-opening': '#38203c',
      'color.on-opening-muted': '#583f5c',
      'color.opening-label': '#6b3a6b',
      'text.display': text('text.display', { weight: 400, tracking: '-0.022em', lineHeight: '1.08', size: 'clamp(2.35rem, 1.5rem + 3.4vw, 4.25rem)' }),
      'text.h1': text('text.h1', { weight: 400, tracking: '-0.018em' }),
      'text.h2': text('text.h2', { weight: 400, tracking: '-0.015em' }),
      'text.h3': text('text.h3', { weight: 450 }),
      'radius.sm': '12px',
      'radius.md': '22px',
      'radius.lg': '28px',
      'radius.button': '16px',
      'border.card': '1px solid rgb(107 58 107 / 0.1)',
      'shadow.card': '0 1px 2px rgb(56 32 60 / 0.05), 0 12px 26px -16px rgb(56 32 60 / 0.14), 0 28px 52px -30px rgb(56 32 60 / 0.2)',
      ...shadows('56 32 60')
    }
  }),
  styleVariation({
    id: 'track-day',
    name: 'Track Day',
    description: 'Saturated: pages open on flamingo pink with wine-dark type, heavy Source Sans headlines and pictures cut on a slant, then settle on clean white with raspberry actions; suits personal trainers, run coaches and sports clubs.',
    tags: ['pink', 'raspberry', 'energetic', 'athletic', 'running', 'fitness', 'coaching'],
    tokens: {
      'color.background': '#ffffff',
      'color.surface': '#ffffff',
      'color.surface-alt': '#fdecee',
      'color.text': '#2c1226',
      'color.muted': '#654a5c',
      'color.brand': '#a81f4b',
      'color.brand-strong': '#831538',
      'color.inverse': '#2c1226',
      'color.on-inverse': '#fff1f2',
      'color.accent': '#ff9fab',
      'color.border': '#ecd0d6',
      'color.opening': '#ff8593',
      'color.on-opening': '#2c0f24',
      'color.on-opening-muted': '#451a35',
      'color.opening-label': '#4b0f31',
      'font.display': SOURCE_SANS.stack,
      'text.display': text('text.display', { weight: 840, tracking: '-0.035em', lineHeight: '0.98', size: 'clamp(2.6rem, 1.4rem + 4.6vw, 5rem)' }),
      'text.h1': text('text.h1', { weight: 840, tracking: '-0.03em', lineHeight: '1.02' }),
      'text.h2': text('text.h2', { weight: 800, tracking: '-0.026em', lineHeight: '1.06' }),
      'text.h3': text('text.h3', { weight: 740, tracking: '-0.012em' }),
      'text.stat': text('text.stat', { weight: 840 }),
      'radius.sm': '4px',
      'radius.md': '6px',
      'radius.lg': '6px',
      'radius.button': '6px',
      'space.picture-slant': 'clamp(3rem, 8vw, 8rem)',
      'space.card-inset': 'clamp(1.25rem, 0.8rem + 1.4vw, 1.75rem)',
      'border.card': '1px solid rgb(44 15 36 / 0.12)',
      'shadow.card': '0 1px 2px rgb(44 15 36 / 0.08), 0 14px 28px -16px rgb(44 15 36 / 0.32)',
      ...shadows('44 18 38')
    }
  }),
  styleVariation({
    id: 'charcoal-room',
    name: 'Charcoal Room',
    description: 'Dark: pages open on charcoal with heavy Source Sans headlines and coral labels over a square-cornered visit card, then settle on pale stone with burnt coral actions; suits personal trainers and strength coaches.',
    tags: ['dark', 'charcoal', 'coral', 'strong', 'fitness', 'training', 'coaching'],
    tokens: {
      'color.background': '#f7f5f2',
      'color.surface': '#ffffff',
      'color.surface-alt': '#e9e5df',
      'color.text': '#232628',
      'color.muted': '#565a5c',
      'color.brand': '#a83c20',
      'color.brand-strong': '#842c15',
      'color.inverse': '#151719',
      'color.on-inverse': '#f6f2ed',
      'color.accent': '#ff9e7d',
      'color.border': '#d4cfc7',
      'color.opening': '#232628',
      'color.on-opening': '#fbf7f2',
      'color.on-opening-muted': '#cfcac3',
      'color.opening-label': '#ff9e7d',
      'color.inverse-highlight': { token: 'color.accent' },
      'color.opening-figure': { token: 'color.opening-label' },
      'color.on-opening-figure': { token: 'color.opening' },
      'font.display': SOURCE_SANS.stack,
      'text.display': text('text.display', { weight: 760, tracking: '-0.03em', lineHeight: '1', size: 'clamp(2.5rem, 1.5rem + 4vw, 4.65rem)' }),
      'text.h1': text('text.h1', { weight: 760, tracking: '-0.026em', lineHeight: '1.05' }),
      'text.h2': text('text.h2', { weight: 740, tracking: '-0.022em', lineHeight: '1.1' }),
      'text.h3': text('text.h3', { weight: 700, tracking: '-0.01em' }),
      'text.stat': text('text.stat', { weight: 760 }),
      'radius.sm': '2px',
      'radius.md': '4px',
      'radius.lg': '4px',
      'radius.button': '4px',
      'space.card-inset': 'clamp(1.25rem, 0.8rem + 1.4vw, 1.75rem)',
      'border.card': '1px solid rgb(35 38 40 / 0.12)',
      'shadow.card': '0 1px 2px rgb(0 0 0 / 0.12), 0 16px 32px -16px rgb(0 0 0 / 0.4)',
      ...shadows('35 38 40')
    }
  })
];

/** Every token any variation sets, at Solway's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, SOLWAY_TOKENS.find((t) => t.id === id)!.value])
);

export const SOLWAY_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
