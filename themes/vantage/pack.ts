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
  description: "Vantage, a theme for SiteOrigin Studio.",
  tokens: VANTAGE_TOKENS,
  contrastPairs: VANTAGE_CONTRAST_PAIRS,
  baseCss: VANTAGE_BASE_CSS,
  fonts: VANTAGE_FONTS,
  ...VANTAGE_CONTENT,
  aiProfile: {
    examples: VANTAGE_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: []
  }
});
