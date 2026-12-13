/**
 * Barrow's style variations: the same shop fitted out for another trade. Each sets its own ground and campaign panel,
 * its display weight, its corners and how closely products stand, through tokens alone; the kits pair each with an
 * opening of its own. Every pair in contrast.ts reads in each of them. Neutral is the theme's own look, restated so a
 * site can come back to it after choosing another: applying a variation sets its tokens over the site's current values,
 * so each is completed below with Barrow's own value for every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { builtinFontStack } from '@catalogue/builtin-fonts';
import { ARCHIVO } from '../fonts';
import { BARROW_TOKENS } from '../tokens';

const DM_SANS = builtinFontStack('DM Sans');

/** Barrow's own value of a text style with some of it changed: its weight, tracking or size. */
const text = (id: string, change: Record<string, string | number>) => ({
  [id]: { ...(BARROW_TOKENS.find((t) => t.id === id)!.value as object), ...change } as StyleVariation['tokens'][string]
});

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'neutral',
    name: 'Neutral',
    description: 'Light: a white shop floor, pale sage campaign panels, charcoal dark sections and a deep mineral green for actions, in Manrope with strong headings and square pictures. For clothing, gifts and general goods.',
    tags: ['neutral', 'white', 'charcoal', 'green', 'clean'],
    tokens: {}
  }),
  styleVariation({
    id: 'warm-goods',
    name: 'Warm goods',
    description: 'Light: sand campaigns on a cream canvas with dark walnut actions, in DM Sans at a softer weight, with rounded controls and wide spaces between products. For furniture, homeware and craft.',
    tags: ['warm', 'sand', 'brown', 'craft', 'home'],
    tokens: {
      'space.empty-rail': '0px',
      'space.lost-shirts': '0px',
      'space.empty-table': 'clamp(13rem, 25vw, 23rem)',
      'color.background': '#fcf7f0',
      'color.surface': '#fffdf9',
      'color.surface-alt': '#f4e8d9',
      'color.text': '#2d1c12',
      'color.muted': '#6b5546',
      'color.brand': '#55301d',
      'color.brand-strong': '#3c2012',
      'color.accent': '#e9d2b9',
      'color.inverse': '#33201a',
      'color.border': '#e6d6c4',
      'space.lost-furniture': 'clamp(13rem, 27vw, 24rem)',
      'color.campaign': '#e9d2b9',
      'color.picture-mat': '#f1e6d8',
      'font.display': DM_SANS,
      'font.body': DM_SANS,
      ...text('text.display', { weight: 550, size: 'clamp(2.5rem, 1.5rem + 3.6vw, 4.5rem)', lineHeight: '1', tracking: '-0.05em' }),
      ...text('text.h1', { weight: 550, tracking: '-0.045em' }),
      ...text('text.h2', { weight: 550, tracking: '-0.035em' }),
      ...text('text.shop-name', { weight: 550, tracking: '-0.035em' }),
      'radius.sm': '6px',
      'radius.md': '8px',
      'radius.lg': '12px',
      'radius.button': '8px',
      'radius.picture': '6px',
      'space.section': 'clamp(4rem, 2.75rem + 4.6vw, 7.5rem)',
      'space.shelf-gap': '12px',
      'space.bay-height': 'clamp(18rem, 36.75vw, 44rem)',
      'space.opening': '1.75rem',
      'space.product-gap': '36px'
    }
  }),
  styleVariation({
    id: 'fresh-goods',
    name: 'Fresh goods',
    description: 'Light: pale mineral blue campaigns on a white canvas with deep petrol actions, in Manrope with light, open headings, soft-cornered pictures and pill-shaped buttons. For skin care, wellbeing and beauty.',
    tags: ['fresh', 'blue', 'light', 'beauty', 'calm'],
    tokens: {
      'space.empty-rail': '0px',
      'space.lost-shirts': '0px',
      'space.empty-jar': 'clamp(13rem, 25vw, 23rem)',
      'color.background': '#ffffff',
      'color.surface-alt': '#e9f3f5',
      'color.text': '#0f2a33',
      'color.muted': '#4a626a',
      'color.brand': '#0f4252',
      'color.brand-strong': '#092f3b',
      'color.accent': '#bcdde4',
      'color.inverse': '#0f2f3a',
      'color.border': '#cfe0e5',
      'space.lost-drops': 'clamp(12rem, 24vw, 22rem)',
      'color.campaign': '#bcdbe4',
      'color.picture-mat': '#e3eff2',
      ...text('text.display', { weight: 400, size: 'clamp(2.375rem, 1.5rem + 3vw, 4rem)', lineHeight: '1.06', tracking: '-0.05em' }),
      ...text('text.h1', { weight: 400, tracking: '-0.045em' }),
      ...text('text.h2', { weight: 450, tracking: '-0.035em' }),
      ...text('text.shop-name', { weight: 400, tracking: '-0.035em' }),
      ...text('text.button', { weight: 600 }),
      'radius.button': '999px',
      'radius.picture': '14px',
      'space.shelf-gap': '0px',
      'space.bay-height': 'clamp(18rem, 35vw, 41rem)',
      'space.opening': '2.25rem',
      'space.product-gap': '24px'
    }
  }),
  styleVariation({
    id: 'bright-goods',
    name: 'Bright goods',
    description: 'Saturated: ember-orange campaigns and header over cream pages, with espresso type and actions, in Manrope at its heaviest with square corners and products set close. For coffee, food and drink.',
    tags: ['bright', 'orange', 'bold', 'coffee', 'food'],
    tokens: {
      'space.empty-rail': '0px',
      'space.lost-shirts': '0px',
      'space.lost-cups': 'clamp(12rem, 24vw, 22rem)',
      'space.empty-bag': 'clamp(13rem, 25vw, 23rem)',
      'color.background': '#fff7ec',
      'color.surface': '#fffdf8',
      'color.surface-alt': '#fbe6cf',
      'color.text': '#2a130b',
      'color.muted': '#6d4a3a',
      'color.brand': '#2f150c',
      'color.brand-strong': '#4a2415',
      'color.on-brand': '#fff7ec',
      'color.accent': '#ff8a4c',
      'color.inverse': '#2a130b',
      'color.on-inverse': '#fff3e2',
      'color.border': '#ecd3ba',
      'color.campaign': '#f4692b',
      'color.focus': '#2a130b',
      'color.picture-mat': '#f3e2cf',
      ...text('text.display', { weight: 800, size: 'clamp(2.5rem, 1.6rem + 3.3vw, 4.375rem)', lineHeight: '0.96', tracking: '-0.055em' }),
      ...text('text.h1', { weight: 800, lineHeight: '1', tracking: '-0.05em' }),
      ...text('text.h2', { weight: 800, lineHeight: '1.08', tracking: '-0.04em' }),
      ...text('text.shop-name', { weight: 800, tracking: '-0.04em' }),
      ...text('text.h3', { weight: 750 }),
      ...text('text.button', { weight: 750 }),
      ...text('text.price', { weight: 750 }),
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px',
      'radius.button': '0px',
      'border.default': '2px solid var(--so-color-text)',
      'space.section': 'clamp(3rem, 2.25rem + 2.8vw, 5rem)',
      'space.bay-height': 'clamp(18rem, 33vw, 39rem)',
      'space.opening': '1.25rem',
      'space.shelf-gap': '2px',
      'space.product-gap': '12px'
    }
  }),
  styleVariation({
    id: 'cool-goods',
    name: 'Cool goods',
    description: 'Dark: a midnight shop whose bright denim campaigns stand in from the edges and whose products are solid tiles with icy-blue prices, in Archivo with capital headings, square corners and heavy rules. For denim, audio, tools and equipment.',
    tags: ['cool', 'dark', 'navy', 'blue', 'technical'],
    tokens: {
      'space.empty-rail': '0px',
      'space.lost-shirts': '0px',
      'space.lost-tapes': 'clamp(10rem, 21vw, 20rem)',
      'space.empty-box': 'clamp(13rem, 25vw, 23rem)',
      'color.background': '#142944',
      'color.surface': '#1b3556',
      'color.surface-alt': '#1a3353',
      'color.text': '#f1f7fc',
      'color.muted': '#b3c6da',
      'color.brand': '#b2e5ff',
      'color.brand-strong': '#d7f2ff',
      'color.on-brand': '#0c1d33',
      'color.accent': '#b2e5ff',
      'color.inverse': '#0b1a2e',
      'color.border': '#375273',
      'color.campaign': '#1f4f94',
      'color.picture-mat': '#e6eef5',
      'color.focus': '#9ad7ff',
      'color.error': '#ffb0b4',
      'color.product-card': '#1f3d61',
      'color.price': '#b2e5ff',
      'font.display': ARCHIVO.stack,
      'font.body': ARCHIVO.stack,
      ...text('text.display', { weight: 800, size: 'clamp(2.125rem, 1.35rem + 3.2vw, 4rem)', lineHeight: '0.94', tracking: '-0.03em', transform: 'uppercase' }),
      ...text('text.h1', { weight: 800, lineHeight: '0.98', tracking: '-0.025em', transform: 'uppercase' }),
      ...text('text.h2', { weight: 800, lineHeight: '1', tracking: '-0.02em', transform: 'uppercase' }),
      ...text('text.shop-name', { weight: 800, tracking: '-0.02em' }),
      ...text('text.h3', { weight: 700 }),
      ...text('text.button', { weight: 700 }),
      ...text('text.price', { weight: 700 }),
      'space.section': 'clamp(2.75rem, 2rem + 2.6vw, 4.5rem)',
      'space.bay-height': 'clamp(17rem, 31vw, 37rem)',
      'space.opening': '1rem',
      'space.shelf-gap': '8px',
      'space.product-inset': '14px',
      'container.headline': '16ch',
      'space.campaign-inset': 'clamp(0px, 2vw - 0.85rem, 0.75rem)',
      'border.default': '2px solid var(--so-color-border)',
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px',
      'radius.button': '0px',
      'space.product-gap': '12px'
    }
  })
];

/** Every token any variation sets, at Barrow's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, BARROW_TOKENS.find((t) => t.id === id)!.value])
);

export const BARROW_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
