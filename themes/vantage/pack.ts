/** Vantage's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { VANTAGE_TOKENS } from './tokens';
import { VANTAGE_BASE_CSS } from './base.css';
import { VANTAGE_CONTRAST_PAIRS } from './contrast';
import { VANTAGE_FONTS } from './fonts';
import { VANTAGE_EXAMPLES } from './ai-examples';
import { VANTAGE_CONTENT } from './content';

export const VANTAGE = createPack({
  id: "vantage",
  name: "Vantage",
  version: '0.1.0',
  license: "MIT-0",
  description: "A broad business theme for companies that do several things at once: services, a small shop, courses, hire and news on one site. A wide photograph opens each page with one detail brought close in a circle on its edge. Light Libre Franklin headings that turn bold, a charcoal menu band and directories of offers. Five looks. The spiritual successor to our Vantage WordPress theme.",
  tokens: VANTAGE_TOKENS,
  contrastPairs: VANTAGE_CONTRAST_PAIRS,
  baseCss: VANTAGE_BASE_CSS,
  fonts: VANTAGE_FONTS,
  ...VANTAGE_CONTENT,
  aiProfile: {
    examples: VANTAGE_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Show the whole business and one detail of it. Open Home with hero.split: a wide photograph of the work across the page and a close-up of one thing visible in it in the detail circle on its lower edge. Write the headline in two parts, a light first line and a bold turn, such as “Your PDF.” and “A real book.”.',
      'Use the site’s real business details, page links and photos. The starter kits are fictional. Replace their names, services, prices, dates and contact details, or leave a field empty to omit it. Never invent reviews, ratings, client logos, counts or years in business.',
      'List what the business offers as a directory (features.grid): each offer a name, one fact a visitor compares by (a size, a time, a price from) and a link to its page. Keep names short. Give a row a close-up picture only when the owner has one; otherwise its fact sits in the disc, or the disc is left out.',
      'Keep one action colour a section and one primary action a page, named for where it goes, such as “Get a quote” or “Check dates”. Alternate the white page and mist bands; use charcoal for at most one closing section before the charcoal footer, never two dark bands together.',
      'Give every page one h1. Open inner pages with intro.page: the title over a mist band, one sentence and, where it helps, the first useful fact. Keep prose to the reading width and headings at the start edge.'
    ]
  }
});
