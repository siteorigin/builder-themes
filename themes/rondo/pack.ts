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
  description: "Bold and graphic: huge headlines beside one very large picture of the work, solid colour that runs off the page, square corners and ruled lists. Six looks, from bone and violet to lime, black, white and rose. For creative businesses that sell judgement and craft: branding and marketing agencies, freelance designers, film studios and wedding planners.",
  tokens: RONDO_TOKENS,
  contrastPairs: RONDO_CONTRAST_PAIRS,
  baseCss: RONDO_BASE_CSS,
  fonts: RONDO_FONTS,
  ...RONDO_CONTENT,
  aiProfile: {
    examples: RONDO_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Rondo is expressive and graphic: very large headings, a stair of solid colour under them, wide asymmetric spacing, square corners and ruled lists, with small sentence-case labels. Keep to the page ground, its ink, the one solid field and its action; the accent is a small mark, never a text colour on paper.',
      'Begin the home page with a hero (hero.split for a picture, with its Image above the heading and Image down the side layouts for other openings; hero.centered for a type-only statement; hero.screenshot with its Edge to edge frame for one photograph or film still).',
      'Begin inner pages with a Page introduction in one of its layouts (Description on a block, Image down the side, Image across the top, Image above the title, Title beside description), a different one on neighbouring pages. End most pages with one Call to action, whose layouts (Field at the side, Plain line, Picture beside the field) also vary from page to page.',
      'Use one dark (inverse) band in the middle of a long page and never two dark sections in a row; alternate default and muted tones between the others. The Call to action goes last, straight above the footer.',
      'Show services, steps and indexes as the ruled lists the theme provides (features.grid, content.steps, blog.posts in its text layout) rather than stacks of cards.',
      'Keep headings short (under eight words) because they are set very large; supporting text is one or two plain sentences. Write for the trade in specific words, never for "solutions".',
      'Never invent proof: no made-up client logos, testimonials, ratings, awards or results. Leave statistics and testimonials out unless the owner supplied them, and keep sample content clearly labelled as sample.',
      'Prefer site tokens (color.*, space.*, text.*) over literal values so that brand changes stay consistent; style every secondary button at once with color.button-secondary, color.button-secondary-edge and space.button-secondary-edge.',
      'Choose the look before changing colours by hand: Warm for weddings, events and personal sites, Mono where pictures or film should bring the only colour, Proof for portfolios that want white space, Volt and Signal for agencies that want to be noticed.'
    ]
  }
});
