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

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'night',
    name: 'Night',
    description: 'Dark: light text on deep green-black grounds, a soft mint brand colour and an amber accent, keeping the Fraunces serif headings.',
    tags: ['dark', 'night', 'moody'],
    tokens: {
      'color.background': '#111614',
      'color.surface': '#1a201d',
      'color.surface-alt': '#161c19',
      'color.mat': '#1d2a26',
      'color.text': '#ecebe5',
      'color.muted': '#a8aea6',
      'color.brand': '#86c9b3',
      'color.brand-strong': '#a9dccb',
      'color.on-brand': '#0e1a16',
      'color.accent': '#e0a66b',
      'color.inverse': '#060908',
      'color.on-inverse': '#f1eee6',
      'color.border': '#2b3330',
      'color.focus': '#8fb4ff',
      'color.error': '#ff8a80',
      'color.error-on-inverse': '#ff8a80'
    }
  }),
  styleVariation({
    id: 'terracotta',
    name: 'Terracotta',
    description: 'Light: warm cream grounds, a burnt-orange brand colour and an ochre accent, keeping the Fraunces serif headings.',
    tags: ['warm', 'earthy', 'orange'],
    tokens: {
      'color.background': '#fbf6ef',
      'color.surface-alt': '#f3e7d8',
      'color.mat': '#f1d5c2',
      'color.brand': '#9a4521',
      'color.brand-strong': '#7a3518',
      'color.accent': '#c98a2e',
      'color.inverse': '#2a1a12',
      'color.on-inverse': '#f6ede2',
      'color.border': '#e8dccb'
    }
  }),
  styleVariation({
    id: 'mono',
    name: 'Monochrome',
    description: 'Light: monochrome white, black and greys, with Inter sans-serif headings in place of the serif, quiet enough for photography to lead.',
    tags: ['black and white', 'minimal', 'grey', 'sans-serif'],
    tokens: {
      'color.background': '#ffffff',
      'color.surface-alt': '#f2f2f0',
      'color.mat': '#e6e6e3',
      'color.text': '#161616',
      'color.muted': '#5d5d5b',
      'color.brand': '#1d1d1f',
      'color.brand-strong': '#000000',
      'color.accent': '#8a8a86',
      'color.inverse': '#111111',
      // A neutral light ink for its dark bands, not Foundation's warm cream.
      'color.on-inverse': '#f2f2f0',
      'color.border': '#e2e2df',
      'font.display': SANS
    }
  }),
  styleVariation({
    id: 'harbour',
    name: 'Harbour',
    description: 'Light: cool blue-grey grounds, a deep navy brand colour and a saffron accent, with Lora, a softer serif, for headings.',
    tags: ['blue', 'navy', 'cool', 'coastal'],
    tokens: {
      'color.background': '#f7f9fb',
      'color.surface-alt': '#e9eff5',
      'color.mat': '#c9dae8',
      'color.brand': '#1f4e79',
      'color.brand-strong': '#163a5c',
      'color.accent': '#e0a43a',
      'color.inverse': '#0f2235',
      'color.on-inverse': '#eef3f8',
      'color.border': '#dbe3ea',
      'font.display': SERIF
    }
  })
];

/** Every token any variation sets, at Foundation's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, FOUNDATION_TOKENS.find((t) => t.id === id)!.value])
);

export const FOUNDATION_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
