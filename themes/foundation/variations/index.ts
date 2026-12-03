/**
 * Foundation's style variations: other values for some of its tokens, the same design in another look, chosen in Site
 * styles. Each sets only Foundation's own tokens; what it leaves out keeps Foundation's value. Every pair in
 * contrast.ts still reads in each of them.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';

const SANS = "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif";
const SERIF = "'Lora Variable', 'Lora', Georgia, 'Times New Roman', serif";

export const FOUNDATION_VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'night',
    name: 'Night',
    description: 'Light text on deep green-black grounds, with a soft mint brand colour.',
    tags: ['dark', 'night', 'moody'],
    tokens: {
      'color.background': '#111614',
      'color.surface': '#1a201d',
      'color.surface-alt': '#161c19',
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
    description: 'Warm cream grounds, a burnt-orange brand colour and an ochre accent.',
    tags: ['warm', 'earthy', 'orange'],
    tokens: {
      'color.background': '#fbf6ef',
      'color.surface-alt': '#f3e7d8',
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
    description: 'Black, white and greys, with sans-serif headings: quiet enough for photography to lead.',
    tags: ['black and white', 'minimal', 'grey', 'sans-serif'],
    tokens: {
      'color.background': '#ffffff',
      'color.surface-alt': '#f2f2f0',
      'color.text': '#161616',
      'color.muted': '#5d5d5b',
      'color.brand': '#1d1d1f',
      'color.brand-strong': '#000000',
      'color.accent': '#8a8a86',
      'color.inverse': '#111111',
      'color.border': '#e2e2df',
      'font.display': SANS
    }
  }),
  styleVariation({
    id: 'harbour',
    name: 'Harbour',
    description: 'Cool blue-grey grounds, a deep navy brand colour, a saffron accent and a softer serif for headings.',
    tags: ['blue', 'navy', 'cool', 'coastal'],
    tokens: {
      'color.background': '#f7f9fb',
      'color.surface-alt': '#e9eff5',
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
