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
      'Rondo is graphic: very large headings beside one very large picture, solid colour running off the page, square corners, ruled lists, sentence-case labels. Keep to the page ground, its ink, the one solid field and its action; the accent is a small mark, never text on paper.',
      'Open the home page by the picture you have: hero.cutout for a cut-out subject; hero.fold for a print or cover; hero.turn for a subject seen from above; hero.marks for three to five square marks and the last in use (layout standing if that is a cut-out); hero.screenshot, frame full, for a film still; hero.split for other photographs; hero.centered without one.',
      'Begin inner pages with intro.page and end most with one cta.banner, just above the footer. Vary both layouts between pages; intro.page has block, side, cover, above, split and named (a name over a wide picture).',
      'Only where the content fits: pricing.tiers for packages that each include the one before; team.focus for one picture per person from the same spot; media.sequence for shots or hours in order; media.variants for a matching series; media.frames for one still in several shapes. Otherwise pricing.plans and team.grid.',
      'contact.form layouts: ticket for design jobs, brief for one question beside a picture, marks for required answers, invitation for weddings. shell.footer: credits for film, ribbon for weddings.',
      'Use one dark (inverse) band on a long page, never two in a row. Show services, steps and indexes as ruled lists (features.grid, content.steps, blog.posts layout text), not cards.',
      'Keep headings under eight words, supporting text to one or two plain sentences. Write in the trade\'s own words, never "solutions".',
      'Never invent proof: no made-up client logos, testimonials, ratings, awards or results. Leave statistics and testimonials out unless the owner supplied them, and keep sample content clearly labelled as sample.',
      'Prefer site tokens to literal values; style secondary buttons with color.button-secondary, color.button-secondary-edge and space.button-secondary-edge.',
      'Choose the look before changing colours: Warm for weddings and personal sites, Mono for film, Proof for white space, Volt and Signal to be noticed.'
    ]
  }
});
