/**
 * Waypost's style variations: the three palettes the brief asks for, each the same design (square, ruled, Playfair
 * Display over Inter) in other values. Coastal is the theme's own look, written out so a site can come back to it;
 * Countryside warms the grounds towards olive and clay; City Residence is white and stone with charcoal ink, a restrained
 * blue and tighter section spacing for dense listings. Font roles never change.
 *
 * Applying a variation sets its tokens over the site's current values, so each is completed below with Waypost's own
 * value for every token any of them sets, and every pair in contrast.ts still reads in each of them.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { WAYPOST_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'coastal',
    name: 'Coastal',
    description: 'Light, cool stone and sea-glass grounds with deep teal ink and buttons and a sand accent; Playfair Display serif headings over Inter, as in every variation.',
    tags: ['coastal', 'teal', 'cool', 'sea', 'light'],
    tokens: {
      'color.background': '#f4f3ed',
      'color.surface-alt': '#eae7dc',
      'color.text': '#153a43',
      'color.muted': '#52656a',
      'color.brand': '#1e5a68',
      'color.brand-strong': '#143f4a',
      'color.accent': '#d6b682',
      'color.inverse': '#173039',
      'color.on-inverse': '#f1efe7',
      'color.border': '#ccd5d2',
      'color.sand': '#dccdb7'
    }
  }),
  styleVariation({
    id: 'countryside',
    name: 'Countryside',
    description: 'Light, warm oat and linen grounds with an olive brand colour and a clay accent, for rural and country places; the same Playfair Display serif headings over Inter.',
    tags: ['countryside', 'olive', 'warm', 'rural', 'earthy'],
    tokens: {
      'color.background': '#f5f1e6',
      'color.surface-alt': '#e9e3d0',
      'color.text': '#2a3122',
      'color.muted': '#5a5d49',
      'color.brand': '#4b5a28',
      'color.brand-strong': '#37431d',
      'color.accent': '#c4885a',
      'color.inverse': '#262d1e',
      'color.on-inverse': '#f3eee0',
      'color.border': '#d8d2bc',
      'color.sand': '#e0d6b4'
    }
  }),
  styleVariation({
    id: 'city',
    name: 'City Residence',
    description: 'Light, near-white and pale stone grounds with charcoal ink, a restrained navy blue and tighter section spacing for dense listings; the same Playfair Display serif headings over Inter.',
    tags: ['city', 'urban', 'charcoal', 'blue', 'stone', 'compact'],
    tokens: {
      'color.background': '#f7f7f5',
      'color.surface-alt': '#ecece8',
      'color.text': '#1d2024',
      'color.muted': '#575c62',
      'color.brand': '#2a4a85',
      'color.brand-strong': '#1d3664',
      'color.accent': '#b9aa8c',
      'color.inverse': '#1b1e22',
      'color.on-inverse': '#f2f2ee',
      'color.border': '#d3d4d0',
      'color.sand': '#ddd8cb',
      'space.section': 'clamp(3rem, 1.8rem + 4.2vw, 5.5rem)'
    }
  })
];

/** Every token any variation sets, at Waypost's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, WAYPOST_TOKENS.find((t) => t.id === id)!.value])
);

export const WAYPOST_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
