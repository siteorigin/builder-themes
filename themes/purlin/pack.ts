/** Purlin's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { PURLIN_TOKENS } from './tokens';
import { PURLIN_BASE_CSS } from './base.css';
import { PURLIN_CONTRAST_PAIRS } from './contrast';
import { PURLIN_FONTS } from './fonts';
import { PURLIN_EXAMPLES } from './ai-examples';
import { PURLIN_CONTENT } from './content';

export const PURLIN = createPack({
  id: "purlin",
  name: "Purlin",
  version: '0.1.0',
  license: "MIT-0",
  description: "Purlin, a theme for SiteOrigin Builder.",
  tokens: PURLIN_TOKENS,
  contrastPairs: PURLIN_CONTRAST_PAIRS,
  baseCss: PURLIN_BASE_CSS,
  fonts: PURLIN_FONTS,
  ...PURLIN_CONTENT,
  aiProfile: {
    examples: PURLIN_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: []
  }
});
