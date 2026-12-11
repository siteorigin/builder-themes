/**
 * Bramwell's style variations: other values for some of its tokens, the same design in another look, chosen in Site
 * styles. Each sets only Bramwell's own tokens, keeps the same sans family, and every pair in contrast.ts still reads
 * in each of them. All three are light-canvas looks: this is a professional-services theme, not a dark mode.
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed below with Bramwell's own value for
 * every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { BRAMWELL_TOKENS } from '../tokens';

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'paper',
    name: 'Paper',
    description: 'Light and warm: a cream paper canvas, navy ink, a deep green action colour and a muted gold mark, with DM Sans sans-serif headings; the theme as designed.',
    tags: ['warm', 'green', 'navy', 'default'],
    tokens: {
      'color.background': '#F7F4EE',
      'color.surface': '#FFFFFF',
      'color.surface-alt': '#ECEEE9',
      'color.text': '#172A3A',
      'color.muted': '#526271',
      'color.brand': '#174E46',
      'color.brand-strong': '#113C35',
      'color.accent': '#CDA968',
      'color.inverse': '#172A3A',
      'color.border': '#C4CAC6'
    }
  }),
  styleVariation({
    id: 'slate',
    name: 'Slate',
    description: 'Light and cool: a blue-grey near-white canvas, deep navy ink and a steel-blue action colour, with the same DM Sans sans-serif headings; crisp and technical.',
    tags: ['cool', 'blue', 'navy', 'technical'],
    tokens: {
      'color.background': '#F5F8FB',
      'color.surface-alt': '#E8EEF4',
      'color.text': '#14263A',
      'color.muted': '#4F6074',
      // A deep steel blue, lower in chroma than a software blue, so Slate stays a sibling of Paper's green. It sits a
      // clear step lighter than the navy band, so a closing brand band never reads as a tint of the footer under it.
      'color.brand': '#234E86',
      'color.brand-strong': '#193A66',
      'color.accent': '#C9A25E',
      'color.inverse': '#0F1F30',
      'color.border': '#C3CDD8'
    }
  }),
  styleVariation({
    id: 'charcoal',
    name: 'Charcoal',
    description: 'Light and neutral: a pale stone-grey canvas with white cards, charcoal ink and a near-monochrome dark grey action colour, with the same DM Sans sans-serif headings; formal and quiet.',
    tags: ['neutral', 'charcoal', 'formal', 'monochrome'],
    tokens: {
      // A neutral stone canvas under white cards and panels (a card reads as a card, not white on white), warmer than
      // Slate's cool grey so the two variations stay apart.
      'color.background': '#F4F3F0',
      'color.surface-alt': '#E8E7E3',
      'color.text': '#1E2226',
      'color.muted': '#565D64',
      // A mid charcoal for actions and the closing band, a step lighter than the near-black footer under it.
      'color.brand': '#3A434D',
      'color.brand-strong': '#1C2228',
      'color.accent': '#B8944F',
      'color.inverse': '#16191D',
      // Firm enough to rule rows on the alternate ground as well as the canvas.
      'color.border': '#C4C5C2'
    }
  })
];

/** Every token any variation sets, at Bramwell's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, BRAMWELL_TOKENS.find((t) => t.id === id)!.value])
);

export const BRAMWELL_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
