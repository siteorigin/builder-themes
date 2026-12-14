/**
 * Vantage's style variations: the same design in another look, chosen in Site styles. Each keeps the theme's shape (two
 * grounds and the edge between them, a band for the menu, one action colour, light headings that turn bold) and changes
 * its materials: paper and ink, the faces and the action colour. Every pair in contrast.ts still reads in each.
 *
 * Applying a variation sets its tokens over the site's current values, so each is completed below with Vantage's own
 * value for every token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { VANTAGE_TOKENS } from '../tokens';

const FRAUNCES = "'Fraunces Variable', 'Fraunces', Georgia, 'Times New Roman', serif";
const SPACE_GROTESK = "'Space Grotesk Variable', 'Space Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif";
const JAKARTA = "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif";
const LORA = "'Lora Variable', 'Lora', Georgia, 'Times New Roman', serif";

/** A text style of Vantage's with other values: a look's own weight or tracking. */
const type = (id: string, changes: Record<string, unknown>) => ({ ...(VANTAGE_TOKENS.find((t) => t.id === id)!.value as Record<string, unknown>), ...changes }) as StyleVariation['tokens'][string];

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'copybook',
    name: 'Copybook',
    description: 'Light: warm exercise-book paper, graphite ink and a graphite menu band, deep teal actions and Fraunces headings that turn bold; made for a site with few or no photographs.',
    tags: ['paper', 'teal', 'serif', 'school', 'no photos', 'calm'],
    tokens: {
      'font.display': FRAUNCES,
      'color.background': '#FBF9F4',
      'color.surface': '#FFFFFF',
      'color.surface-alt': '#EEEADF',
      'color.text': '#24282C',
      'color.muted': '#575D62',
      'color.brand': '#0E6466',
      'color.brand-strong': '#0A4D4F',
      'color.on-brand': '#FFFFFF',
      'color.accent': '#8FE0D6',
      'color.inverse': '#2D3236',
      'color.on-inverse': '#F5F2EA',
      'color.border': '#D9D3C4',
      'color.focus': '#0E6466',
      'text.display': type('text.display', { weight: 380, tracking: '-0.02em' }),
      'text.h1': type('text.h1', { weight: 400, tracking: '-0.018em' }),
      'text.h2': type('text.h2', { weight: 420, tracking: '-0.012em' }),
      'text.turn': type('text.turn', { weight: 680 })
    }
  }),
  styleVariation({
    id: 'after-hours',
    name: 'After Hours',
    description: 'Dark: near-black blue grounds with a lighter slate for bands, pale text, light blue actions and Space Grotesk headings; a hire company or a venue after the lights go down.',
    tags: ['dark', 'night', 'events', 'blue', 'technical'],
    tokens: {
      'font.display': SPACE_GROTESK,
      'color.background': '#14181C',
      'color.surface': '#1C2228',
      'color.surface-alt': '#20272E',
      'color.text': '#EDF1F4',
      'color.muted': '#A8B3BC',
      'color.brand': '#7FCBFF',
      'color.brand-strong': '#A9DCFF',
      'color.on-brand': '#0E1418',
      'color.accent': '#7FCBFF',
      'color.inverse': '#0B0E11',
      'color.on-inverse': '#EDF1F4',
      // The navigation band a step lighter than the page, so the name's row, the band and the current page's tab
      // (the page's own ground) read as three grounds, as charcoal under white does in the light looks.
      'color.menubar': '#2A343E',
      'color.border': '#3A444D',
      'color.focus': '#7FCBFF',
      'color.error': '#FF9B8F',
      // On a dark page an ink disc would vanish: the circle's facts are pale on the dark.
      'color.disc': '#EDF1F4',
      'color.on-disc': '#14181C',
      'text.display': type('text.display', { weight: 380, tracking: '-0.03em' }),
      'text.h1': type('text.h1', { weight: 400 }),
      'text.turn': type('text.turn', { weight: 700 })
    }
  }),
  styleVariation({
    id: 'spoke',
    name: 'Spoke',
    description: 'Light: warm white, charcoal ink and a charcoal band, racing green actions and Plus Jakarta Sans headings; a shop with a workshop and a calendar.',
    tags: ['green', 'shop', 'workshop', 'sport', 'warm'],
    tokens: {
      'font.display': JAKARTA,
      'color.background': '#FBFAF7',
      'color.surface': '#FFFFFF',
      'color.surface-alt': '#E6ECE6',
      'color.text': '#1F2427',
      'color.muted': '#535C5F',
      'color.brand': '#1C5A3E',
      'color.brand-strong': '#13432D',
      'color.on-brand': '#FFFFFF',
      'color.accent': '#B8E6A8',
      'color.inverse': '#23282B',
      'color.on-inverse': '#F3F4EF',
      'color.border': '#D2D9D2',
      'color.focus': '#1C5A3E',
      'text.display': type('text.display', { weight: 360, tracking: '-0.035em' }),
      'text.turn': type('text.turn', { weight: 780 })
    }
  }),
  styleVariation({
    id: 'orchard',
    name: 'Orchard',
    description: 'Light: cream paper, a warm brown band, rust actions, a soft apricot for bands and Lora headings that turn bold; a school, a class or a community programme.',
    tags: ['warm', 'cream', 'rust', 'serif', 'community', 'school'],
    tokens: {
      'font.display': LORA,
      'color.background': '#FFFDF7',
      'color.surface': '#FFFFFF',
      'color.surface-alt': '#F6EBDA',
      'color.text': '#2A221D',
      'color.muted': '#5E5149',
      'color.brand': '#9A3A16',
      'color.brand-strong': '#7A2C0F',
      'color.on-brand': '#FFFFFF',
      'color.accent': '#F7C07A',
      'color.inverse': '#3B2E26',
      'color.on-inverse': '#FBF3E6',
      'color.border': '#E2D3BE',
      'color.focus': '#9A3A16',
      'text.display': type('text.display', { weight: 420, tracking: '-0.02em' }),
      'text.h1': type('text.h1', { weight: 440, tracking: '-0.016em' }),
      'text.h2': type('text.h2', { weight: 460, tracking: '-0.01em' }),
      'text.turn': type('text.turn', { weight: 680 })
    }
  })
];

/** Every token any variation sets, at Vantage's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, VANTAGE_TOKENS.find((t) => t.id === id)!.value])
);

export const VANTAGE_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
