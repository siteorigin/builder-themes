/**
 * Octavo's style variations: other values for some of its tokens, chosen in Site styles. Each is the
 * look of one kind of publication, and the kit for it ships in it: the theme's own ivory and vermilion is the magazine's,
 * Paper the author's, Modern the newsletter's and Evening the podcast's. They differ in ground, headline face and cut,
 * rules and spacing, and share the serif reading text, the square corners and the cover inks. Every
 * pair in contrast.ts reads in each of them (npm run foundations -- --theme octavo says so).
 *
 * Applying a variation sets its tokens over the site's current values, so one chosen after another would keep what
 * the first set and the second leaves out. Each variation is therefore completed with Octavo's own value for every
 * token any of them sets.
 */
import type { StyleVariation } from '@catalogue/content';
import { styleVariation } from '@catalogue/content-dsl';
import { LIBRE_FRANKLIN, SORA } from '../fonts';
import { OCTAVO_TOKENS } from '../tokens';

const display = { token: 'font.display' };

/** A headline's size, line and cut, in the variation's own heading face. */
const headline = (size: string, lineHeight: string, weight: number, tracking: string) => ({ family: display, size, lineHeight, weight, tracking });

/** The same, set in the reading serif: a publication whose titles read as a book's. */
const bookish = (size: string, lineHeight: string, weight: number, tracking: string) => ({ family: { token: 'font.body' }, size, lineHeight, weight, tracking });

const VARIATIONS: StyleVariation[] = [
  styleVariation({
    id: 'paper',
    name: 'Paper',
    description: 'Light: salmon paper, cream reading panels and one deep burgundy, with titles and large headings in Source Serif 4, Libre Franklin for labels and facts, and wide, open columns. Made for an author and their books.',
    tags: ['warm', 'salmon', 'burgundy', 'literary', 'books'],
    tokens: {
      'font.display': LIBRE_FRANKLIN.stack,
      'color.background': '#f5dfca',
      'color.surface': '#fff7ed',
      'color.surface-alt': '#fcefe1',
      'color.text': '#2b1812',
      'color.muted': '#664a3d',
      'color.brand': '#6d291a',
      'color.brand-strong': '#4c190e',
      'color.on-brand': '#fdf0e2',
      'color.accent': '#f2b795',
      'color.inverse': '#4a1a11',
      'color.on-inverse': '#fdf0e2',
      'color.border': '#d9b99d',
      'color.cover': '#f2b795',
      'color.on-cover': '#2b1812',
      'color.cover-2': '#6d291a',
      'color.on-cover-2': '#fdf0e2',
      'color.cover-3': '#fcefe1',
      'color.on-cover-3': '#6d291a',
      'border.masthead': '1px solid var(--so-color-text)',
      'grid.gutter': '2rem',
      'text.display': bookish('clamp(2.375rem, 1.8rem + 2.5vw, 4rem)', '1.02', 500, '-0.035em'),
      'text.h1': bookish('clamp(2.375rem, 1.85rem + 2.2vw, 3.875rem)', '1.02', 500, '-0.032em'),
      'text.h2': bookish('clamp(1.75rem, 1.5rem + 1vw, 2.5rem)', '1.08', 500, '-0.022em'),
      'text.h3': headline('clamp(1.2rem, 1.15rem + 0.22vw, 1.35rem)', '1.2', 650, '-0.015em')
    }
  }),
  styleVariation({
    id: 'modern',
    name: 'Modern',
    description: 'Light: cream letter paper printed in one cobalt ink, with very large, tight Sora headlines, compact columns and cobalt fields for what stands apart. Made for a newsletter.',
    tags: ['cobalt', 'blue', 'paper', 'bold', 'newsletter', 'modern'],
    tokens: {
      'font.display': SORA.stack,
      'color.background': '#f7e9cb',
      'color.surface': '#fffdf7',
      'color.surface-alt': '#fdf6e6',
      'color.text': '#0f1c3f',
      'color.muted': '#4d5170',
      'color.brand': '#1639a8',
      'color.brand-strong': '#0f2873',
      'color.on-brand': '#ffffff',
      'color.accent': '#a9c6ff',
      'color.inverse': '#0f1c3f',
      'color.on-inverse': '#f5f9ff',
      'color.border': '#d9c79c',
      'color.focus': '#a24500',
      'color.cover': '#1639a8',
      'color.on-cover': '#fffaf0',
      'color.cover-2': '#0f1c3f',
      'color.on-cover-2': '#f5f9ff',
      'color.cover-3': '#f7e9cb',
      'color.on-cover-3': '#1639a8',
      'border.strong': '2px solid var(--so-color-text)',
      'border.masthead': '2px solid var(--so-color-text)',
      'grid.gutter': '1rem',
      'text.display': headline('clamp(2.25rem, 1.5rem + 3vw, 4.125rem)', '1.02', 700, '-0.04em'),
      'text.h1': headline('clamp(2.125rem, 1.5rem + 2.5vw, 3.5rem)', '1.04', 700, '-0.038em'),
      'text.h2': headline('clamp(1.5rem, 1.32rem + 0.8vw, 2rem)', '1.14', 700, '-0.04em'),
      'text.h3': headline('clamp(1.125rem, 1.08rem + 0.2vw, 1.25rem)', '1.25', 700, '-0.025em')
    }
  }),
  styleVariation({
    id: 'evening',
    name: 'Evening',
    description: 'Dark: aubergine-black pages, cream reading text and apricot links under fine grey rules, with lighter, larger headlines and more room between stories. Made for a podcast.',
    tags: ['dark', 'aubergine', 'apricot', 'evening', 'podcast'],
    tokens: {
      'color.background': '#261d29',
      'color.surface': '#33283a',
      'color.surface-alt': '#31273a',
      'color.text': '#fbeee0',
      'color.muted': '#c3b4bd',
      'color.brand': '#ffb39a',
      'color.brand-strong': '#ffd0c0',
      'color.on-brand': '#2a1209',
      'color.accent': '#ffb39a',
      'color.inverse': '#171019',
      'color.on-inverse': '#fbeee0',
      'color.border': '#554658',
      'color.focus': '#8fb4ff',
      'color.error': '#ff8a80',
      'color.error-on-inverse': '#ff8a80',
      'color.cover': '#ffb39a',
      'color.on-cover': '#261d29',
      'color.cover-2': '#4a3552',
      'color.on-cover-2': '#fbeee0',
      'color.cover-3': '#e9b45f',
      'color.on-cover-3': '#261d29',
      'border.strong': '1px solid color-mix(in srgb, var(--so-color-text) 46%, var(--so-color-background))',
      'border.masthead': '1px solid var(--so-color-border)',
      'space.section': 'clamp(3rem, 2.4rem + 2.6vw, 4.75rem)',
      'text.display': headline('clamp(2.5rem, 1.7rem + 3.3vw, 4.625rem)', '0.98', 650, '-0.032em'),
      'text.h1': headline('clamp(2.375rem, 1.75rem + 2.6vw, 4rem)', '1.02', 650, '-0.028em'),
      'text.h2': headline('clamp(1.75rem, 1.5rem + 1.1vw, 2.5rem)', '1.08', 650, '-0.022em'),
      'text.h3': headline('clamp(1.3rem, 1.24rem + 0.28vw, 1.5rem)', '1.18', 600, '-0.01em')
    }
  })
];

/** Every token any variation sets, at Octavo's own value: what a variation that leaves one out goes back to. */
const RESET = Object.fromEntries(
  [...new Set(VARIATIONS.flatMap((v) => Object.keys(v.tokens)))].map((id) => [id, OCTAVO_TOKENS.find((t) => t.id === id)!.value])
);

export const OCTAVO_VARIATIONS: StyleVariation[] = VARIATIONS.map((v) => ({ ...v, tokens: { ...RESET, ...v.tokens } }));
