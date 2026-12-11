/** Rondo's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { RONDO_TOKENS } from './tokens';
import { RONDO_BASE_CSS } from './base.css';
import { RONDO_CONTRAST_PAIRS } from './contrast';
import { RONDO_FONTS } from './fonts';
import { RONDO_EXAMPLES } from './ai-examples';
import { RONDO_CONTENT } from './content';

export const RONDO = createPack({
  id: "rondo",
  name: "Rondo",
  version: '0.1.0',
  license: "MIT-0",
  description: "Bold and graphic: huge Space Grotesk sans-serif headlines, stepped asymmetric columns, square corners, solid violet or ink colour fields on warm paper and mono-numbered ruled lists. For creative businesses that sell judgement and craft: branding and digital marketing agencies, freelance designers, film and video studios and wedding planners.",
  tokens: RONDO_TOKENS,
  contrastPairs: RONDO_CONTRAST_PAIRS,
  baseCss: RONDO_BASE_CSS,
  fonts: RONDO_FONTS,
  ...RONDO_CONTENT,
  aiProfile: {
    examples: RONDO_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Rondo is expressive and graphic: very large Space Grotesk headings, wide asymmetric spacing, square corners, ruled lists and solid colour fields on warm paper, with small mono labels. Keep to paper, ink and the one violet action; the lime accent is a small mark, never a text colour on paper.',
      'Begin the home page with a hero (hero.split for a picture, hero.centered for a type-only statement, hero.screenshot for one wide selected project), inner pages with a Page introduction, and end most pages with one Call to action.',
      'Use at most one violet Call to action and one dark (inverse) band per page, and never two dark sections in a row; alternate default and muted tones between the others.',
      'Show services, steps and indexes as the ruled lists the theme provides (features.grid, content.steps, blog.posts in its text layout) rather than stacks of cards.',
      'Keep headings short (under eight words) because they are set very large; supporting text is one or two plain sentences. Write for the trade in specific words, never for "solutions".',
      'Never invent proof: no made-up client logos, testimonials, ratings, awards or results. Leave statistics and testimonials out unless the owner supplied them, and keep sample content clearly labelled as sample.',
      'Prefer site tokens (color.*, space.*, text.*) over literal values so that brand changes stay consistent; style every secondary button at once with color.button-secondary, color.button-secondary-edge and space.button-secondary-edge.',
      'Use the Warm variation for personal and celebratory sites and Mono for sharper, near-monochrome studios; do not recolour sections by hand to imitate them.'
    ]
  }
});
