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
import { CRUET_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'terracotta-kitchen',
    name: 'Terracotta Kitchen',
    description: 'Light: warm cream paper, espresso-brown text and rust-red buttons, with Fraunces serif headings over DM Sans text; the look Cruet is designed in.',
    tags: ['warm', 'terracotta', 'cream', 'restaurant'],
    tokens: {
      'color.background': '#FBF3E6',
      'color.surface': '#FFFCF5',
      'color.surface-alt': '#EFE1CE',
      'color.text': '#3E2B23',
      'color.muted': '#74584A',
      'color.brand': '#9E3D24',
      'color.brand-strong': '#7F2E19',
      'color.on-brand': '#FFFFFF',
      'color.accent': '#B8C48E',
      'color.inverse': '#2B1C16',
      'color.on-inverse': '#F6EBDB',
      'color.border': '#D5BEA3',
      'color.olive': '#62744B'
    }
  }),
  styleVariation({
    id: 'evening-service',
    name: 'Evening Service',
    description: 'Dark: ivory text on deep espresso brown with warm terracotta buttons, keeping the Fraunces serif headings and DM Sans text; a dining room after dark.',
    tags: ['dark', 'evening', 'dinner', 'moody', 'warm'],
    tokens: {
      'color.background': '#241813',
      'color.surface': '#3A2A21',
      // The alternate band is a step lighter than the page, never darker: dark bands are the inverse's (CTA, footer).
      'color.surface-alt': '#30221B',
      'color.text': '#F3E6D3',
      'color.muted': '#C9B29B',
      'color.brand': '#E08A5F',
      'color.brand-strong': '#F0A27B',
      'color.on-brand': '#1F120C',
      'color.accent': '#B8C48E',
      // On a dark page the "dark" bands (closing call to action, footer) are a lit warm brown, a step above the page,
      // so the page's last action sits in a panel rather than a hole.
      'color.inverse': '#452F24',
      'color.on-inverse': '#F3E6D3',
      'color.border': '#5A4437',
      'color.focus': '#8FB4FF',
      'color.error': '#FF9C8F',
      'color.olive': '#B8C48E',
      // The light shadows' warm brown is paler than this page, so on it a shadow would lighten; these are black.
      'shadow.sm': '0 1px 2px rgb(0 0 0 / 0.35), 0 1px 1px rgb(0 0 0 / 0.2)',
      'shadow.md': '0 8px 22px -10px rgb(0 0 0 / 0.65), 0 2px 6px rgb(0 0 0 / 0.35)',
      'shadow.lg': '0 24px 48px -18px rgb(0 0 0 / 0.7), 0 6px 14px -6px rgb(0 0 0 / 0.4)'
    }
  }),
  styleVariation({
    id: 'neighbourhood-bakery',
    name: 'Neighbourhood Bakery',
    description: 'Light: paler cream paper with muted olive-green buttons and sandy accents, keeping the Fraunces serif headings and DM Sans text; a morning bakery counter.',
    tags: ['light', 'bakery', 'cafe', 'olive', 'morning'],
    tokens: {
      'color.background': '#FFF9EE',
      'color.surface': '#FFFDF8',
      'color.surface-alt': '#F4EAD6',
      'color.text': '#35291F',
      'color.muted': '#6B5B4B',
      'color.brand': '#556B3B',
      'color.brand-strong': '#43552E',
      'color.on-brand': '#FFFFFF',
      'color.accent': '#E3C48F',
      'color.inverse': '#2B2A1E',
      'color.on-inverse': '#F6F0DF',
      'color.border': '#DCCDB0',
      'color.olive': '#5C6E45'
    }
  })
];

/** Every token any variation sets, at Cruet's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, CRUET_TOKENS.find((t) => t.id === id)!.value])
);

export const CRUET_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
