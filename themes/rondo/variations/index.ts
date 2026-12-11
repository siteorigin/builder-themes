/**
 * Rondo's style variations: three coherent treatments of the same graphic system, chosen in Site styles. Each sets
 * only Rondo's own tokens, and every pair in contrast.ts still reads in each of them. Signal is Rondo as it ships;
 * Mono keeps the stepped layouts and scale but sets its solid fields in charcoal, leaving cobalt for the one action; Warm trades paper and
 * violet for plum and apricot, for weddings and personal creatives, keeping the sans type and graphic structure.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each is therefore completed below with Rondo's own value for every token
 * any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { RONDO_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'signal',
    name: 'Signal',
    description: 'Light and warm: cream paper, black ink, violet fields and action and a small lime mark, with Space Grotesk sans-serif headings; Rondo as it ships, for branding and digital agencies.',
    tags: ['violet', 'lime', 'paper', 'agency', 'expressive'],
    tokens: {}
  }),
  styleVariation({
    id: 'mono',
    name: 'Mono',
    description: 'Light and monochrome: white paper, black ink, charcoal fields and one cobalt blue action with a pale blue mark, keeping the Space Grotesk sans-serif headings.',
    tags: ['monochrome', 'cobalt', 'white', 'minimal', 'sharp'],
    tokens: {
      'color.background': '#fbfbf9',
      'color.surface': '#ffffff',
      'color.surface-alt': '#eeeeea',
      'color.text': '#111111',
      'color.muted': '#555550',
      'color.brand': '#1f3fe0',
      'color.brand-strong': '#142ca8',
      // A charcoal a step off the ink, so a closing field and the ink footer under it read as two blocks.
      'color.field': '#2e2e2b',
      'color.on-brand': '#ffffff',
      'color.accent': '#c7d2ff',
      'color.inverse': '#111111',
      'color.on-inverse': '#fbfbf9',
      'color.border': '#d6d6d0',
      'color.focus': '#111111',
      'color.error': '#b3261e',
      'color.error-on-inverse': '#ff8a80'
    }
  }),
  styleVariation({
    id: 'warm',
    name: 'Warm',
    description: 'Light and warm: cream paper, deep plum ink and fields and a muted apricot mark, personal and celebratory, keeping the Space Grotesk sans-serif headings.',
    tags: ['warm', 'plum', 'apricot', 'wedding', 'personal'],
    tokens: {
      'color.background': '#f8f0e6',
      'color.surface': '#fffaf3',
      'color.surface-alt': '#efdfce',
      'color.text': '#2b1424',
      'color.muted': '#5f4a55',
      // The action plum sits a clear step lighter than the ink, so links and buttons read apart from text; the field
      // keeps the deeper plum.
      'color.brand': '#842c6c',
      'color.brand-strong': '#5c1f4c',
      'color.field': '#5c1f4c',
      'color.on-brand': '#fff8ef',
      'color.accent': '#f0b98a',
      'color.inverse': '#2b1424',
      'color.on-inverse': '#f8f0e6',
      'color.border': '#dcc7b4',
      'color.focus': '#2b1424',
      'color.error': '#a3201a',
      'color.error-on-inverse': '#ff9a90'
    }
  })
];

/** Every token any variation sets, at Rondo's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, RONDO_TOKENS.find((t) => t.id === id)!.value])
);

export const RONDO_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
