/**
 * Cruet's style variations: other values for some of its tokens, the same design in another look, chosen in Site
 * styles. Each sets only Cruet's own tokens, and every pair in contrast.ts still reads in each of them.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed below with Cruet's own value for
 * every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { CRUET_TOKENS, menuCategorySize, menuItemSize } from '../tokens';

/** Each look's display face, as the text styles take it. */
const BRICOLAGE = "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, -apple-system, 'Segoe UI', sans-serif";
const GARAMOND = "'EB Garamond Variable', 'EB Garamond', Garamond, Georgia, serif";

/** A heading text style of Cruet's with other values: a look's own size, weight, leading or tracking. */
const type = (id: string, changes: Record<string, unknown>) => ({ ...(CRUET_TOKENS.find((t) => t.id === id)!.value as Record<string, unknown>), ...changes }) as StyleVariation['tokens'][string];

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'terracotta-kitchen',
    name: 'Terracotta Kitchen',
    description: 'Light: buttercream paper, dark espresso ink and baked tomato red, with a large Fraunces masthead over Source Sans 3 and a solid red service strip.',
    tags: ['warm', 'terracotta', 'cream', 'restaurant'],
    tokens: {
      'color.background': '#FBECCD',
      'color.brand': '#8F301B'
    }
  }),
  styleVariation({
    id: 'evening-service',
    name: 'Evening Service',
    description: 'Dark: ivory text and copper actions on deep espresso brown with oxblood service bands, a tall EB Garamond masthead, square frames and fine rules; a dining room after dark.',
    tags: ['dark', 'evening', 'dinner', 'moody', 'warm'],
    tokens: {
      'font.display': GARAMOND,
      'color.background': '#281610',
      'color.surface': '#472E24',
      // The alternate band is a step lighter than the page, never darker.
      'color.surface-alt': '#3A231A',
      'color.text': '#FBECD6',
      'color.muted': '#D9BFA6',
      'color.brand': '#FFAD79',
      'color.brand-strong': '#FFC39B',
      'color.on-brand': '#281610',
      'color.accent': '#FFAD79',
      'color.inverse': '#1A0D09',
      'color.on-inverse': '#FBECD6',
      'color.border': '#84604D',
      'color.focus': '#9DBDFF',
      'color.error': '#FF9C8F',
      'color.olive': '#C3CB93',
      'color.service': '#5C2013',
      'color.on-service': '#FBECD6',
      'color.service-action': '#FFAD79',
      'color.on-service-action': '#281610',
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px',
      'radius.button': '0px',
      'text.display': type('text.display', { size: 'clamp(2.9rem, 1.7rem + 5.3vw, 6rem)', weight: 500, lineHeight: '1.02', tracking: '-0.02em' }),
      'text.h1': type('text.h1', { size: 'clamp(2.6rem, 1.6rem + 4vw, 4.9rem)', weight: 500, tracking: '-0.015em' }),
      'text.h2': type('text.h2', { size: 'clamp(2.2rem, 1.6rem + 2.3vw, 3.5rem)', weight: 500, tracking: '-0.012em' }),
      'text.h3': type('text.h3', { size: 'clamp(1.55rem, 1.4rem + 0.55vw, 1.85rem)', weight: 550 }),
      'text.menu-category': type('text.menu-category', { size: menuCategorySize('clamp(1.85rem, 1.6rem + 0.95vw, 2.4rem)'), weight: 500 }),
      'text.menu-item': type('text.menu-item', { size: menuItemSize('clamp(1.4rem, 1.3rem + 0.4vw, 1.65rem)'), weight: 550 }),
      'text.wordmark': type('text.wordmark', { size: 'clamp(1.8rem, 1.6rem + 0.9vw, 2.45rem)', weight: 550, tracking: '-0.01em' }),
      // The light shadows' warm brown is paler than this page, so on it a shadow would lighten; these are black.
      'shadow.sm': '0 1px 2px rgb(0 0 0 / 0.35), 0 1px 1px rgb(0 0 0 / 0.2)',
      'shadow.md': '0 8px 22px -10px rgb(0 0 0 / 0.65), 0 2px 6px rgb(0 0 0 / 0.35)',
      'shadow.lg': '0 24px 48px -18px rgb(0 0 0 / 0.7), 0 6px 14px -6px rgb(0 0 0 / 0.4)'
    }
  }),
  styleVariation({
    id: 'neighbourhood-bakery',
    name: 'Neighbourhood Bakery',
    description: 'Light: a golden bakery-paper opening over ivory, deep olive actions and a fuller, more compact Fraunces masthead with Source Sans 3; a morning counter.',
    tags: ['light', 'bakery', 'cafe', 'olive', 'morning'],
    tokens: {
      'color.background': '#FFF9E9',
      'color.opening': '#F6D871',
      'color.on-opening': '#29240F',
      'color.opening-muted': '#4F4620',
      'color.opening-accent': '#354522',
      'color.on-opening-accent': '#FFF9E9',
      'color.surface': '#FFFDF6',
      'color.surface-alt': '#FAEBBB',
      'color.text': '#29240F',
      'color.muted': '#5C5229',
      'color.brand': '#354522',
      'color.brand-strong': '#263317',
      'color.on-brand': '#FFF9E9',
      'color.accent': '#F7DF8C',
      'color.inverse': '#232D15',
      'color.on-inverse': '#FFF6DA',
      'color.border': '#D9BF6C',
      'color.olive': '#4F6230',
      'color.service': '#354522',
      'color.on-service': '#FFF9E9',
      'color.service-action': '#F7DF8C',
      'color.on-service-action': '#263317',
      // A fuller, tighter masthead than the restaurant's.
      'text.display': type('text.display', { size: 'clamp(2.75rem, 1.7rem + 4.7vw, 5.5rem)', weight: 760, lineHeight: '0.98', tracking: '-0.03em' }),
      'text.h1': type('text.h1', { weight: 740, lineHeight: '1', tracking: '-0.03em' }),
      'text.h2': type('text.h2', { weight: 720, lineHeight: '1.04', tracking: '-0.025em' }),
      'text.wordmark': type('text.wordmark', { size: 'clamp(1.7rem, 1.5rem + 0.9vw, 2.4rem)', weight: 780, tracking: '-0.035em' }),
      'space.mat': '0px',
      'radius.sm': '4px',
      'radius.md': '6px',
      'radius.lg': '6px',
      'radius.button': '6px'
    }
  }),
  styleVariation({
    id: 'garden-party',
    name: 'Garden Party',
    description: 'Deep garden green over a linen page, plum actions and square edges, with a light, tall EB Garamond masthead over Source Sans 3; a long table outdoors.',
    tags: ['green', 'plum', 'linen', 'elegant', 'events', 'wedding'],
    tokens: {
      'font.display': GARAMOND,
      'color.background': '#FAF8EF',
      'color.surface': '#FFFFFF',
      'color.surface-alt': '#E6EADB',
      'color.text': '#1C2A20',
      'color.muted': '#4F5C4F',
      'color.brand': '#6B2545',
      'color.brand-strong': '#531933',
      'color.on-brand': '#FFF8F0',
      'color.accent': '#E3C9A0',
      'color.inverse': '#18291E',
      'color.on-inverse': '#F7F1E0',
      'color.border': '#C2CBB5',
      'color.olive': '#5A6B3F',
      'color.opening': '#1E3527',
      'color.on-opening': '#F9F3E2',
      'color.opening-muted': '#CBD3BE',
      'color.opening-accent': '#F0D9A8',
      'color.on-opening-accent': '#1E3527',
      'color.service': '#6B2545',
      'color.on-service': '#FFF8F0',
      'color.service-action': '#FFF8F0',
      'color.on-service-action': '#531933',
      'text.display': type('text.display', { size: 'clamp(2.9rem, 1.7rem + 5.2vw, 5.9rem)', weight: 480, lineHeight: '0.96', tracking: '-0.022em' }),
      'text.h1': type('text.h1', { size: 'clamp(2.6rem, 1.6rem + 4vw, 4.9rem)', weight: 480, tracking: '-0.018em' }),
      'text.h2': type('text.h2', { size: 'clamp(2.2rem, 1.6rem + 2.4vw, 3.6rem)', weight: 480, tracking: '-0.015em' }),
      'text.h3': type('text.h3', { size: 'clamp(1.55rem, 1.4rem + 0.55vw, 1.85rem)', weight: 520 }),
      'text.menu-category': type('text.menu-category', { size: menuCategorySize('clamp(1.85rem, 1.6rem + 0.95vw, 2.4rem)'), weight: 480 }),
      'text.menu-item': type('text.menu-item', { size: menuItemSize('clamp(1.4rem, 1.3rem + 0.4vw, 1.65rem)'), weight: 520 }),
      'text.wordmark': type('text.wordmark', { size: 'clamp(1.8rem, 1.6rem + 0.9vw, 2.45rem)', weight: 500, tracking: '-0.01em' }),
      'space.section': 'clamp(3.5rem, 2rem + 5.4vw, 6.75rem)',
      'space.mat': '0px',
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px',
      'radius.button': '0px'
    }
  }),
  styleVariation({
    id: 'street-corner',
    name: 'Street Corner',
    description: 'A dark, painted truck red over white paper with near-black text, mustard buttons and a heavy Bricolage Grotesque masthead over Source Sans 3; loud, tight and made to be read from across the road.',
    tags: ['red', 'bold', 'street food', 'truck', 'loud'],
    tokens: {
      'font.display': BRICOLAGE,
      'color.background': '#FFFDF8',
      'color.surface': '#FFFFFF',
      'color.surface-alt': '#FBE9CB',
      'color.text': '#221310',
      'color.muted': '#5F4A43',
      'color.brand': '#9A2024',
      'color.brand-strong': '#701820',
      'color.on-brand': '#FFFFFF',
      'color.accent': '#FFC93C',
      'color.inverse': '#221310',
      'color.on-inverse': '#FFF3DF',
      'color.border': '#DCC6AE',
      'color.olive': '#9A2024',
      'color.opening': '#791D24',
      'color.on-opening': '#FFF7E8',
      'color.opening-muted': '#FFE9D2',
      'color.opening-accent': '#FFDE70',
      'color.on-opening-accent': '#3A0F07',
      'color.service': '#FFC93C',
      'color.on-service': '#2B0F08',
      'color.service-action': '#2B0F08',
      'color.on-service-action': '#FFF7E8',
      'text.display': type('text.display', { size: 'clamp(3.1rem, 1.8rem + 5.8vw, 6.4rem)', weight: 800, lineHeight: '0.94', tracking: '-0.018em' }),
      'text.h1': type('text.h1', { weight: 800, lineHeight: '0.98', tracking: '-0.02em' }),
      'text.h2': type('text.h2', { weight: 780, lineHeight: '1', tracking: '-0.028em' }),
      'text.h3': type('text.h3', { weight: 720, tracking: '-0.025em' }),
      'text.menu-category': type('text.menu-category', { weight: 780, tracking: '-0.035em' }),
      'text.menu-item': type('text.menu-item', { size: menuItemSize('clamp(1.2rem, 1.14rem + 0.3vw, 1.4rem)'), weight: 680, tracking: '-0.02em' }),
      'text.wordmark': type('text.wordmark', { weight: 800, tracking: '-0.05em' }),
      'space.section': 'clamp(3rem, 2rem + 3.4vw, 5rem)',
      'space.mat': '0px',
      'radius.sm': '0px',
      'radius.md': '0px',
      'radius.lg': '0px',
      'radius.button': '2px'
    }
  })
];

/** Every token any variation sets, at Cruet's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, CRUET_TOKENS.find((t) => t.id === id)!.value])
);

export const CRUET_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
