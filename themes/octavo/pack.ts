/** Octavo's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { OCTAVO_TOKENS } from './tokens';
import { OCTAVO_BASE_CSS } from './base.css';
import { OCTAVO_CONTRAST_PAIRS } from './contrast';
import { OCTAVO_FONTS } from './fonts';
import { OCTAVO_EXAMPLES } from './ai-examples';
import { OCTAVO_CONTENT } from './content';

export const OCTAVO = createPack({
  id: "octavo",
  name: "Octavo",
  version: '0.1.0',
  license: "MIT-0",
  description: "Octavo, a theme for SiteOrigin Builder.",
  tokens: OCTAVO_TOKENS,
  contrastPairs: OCTAVO_CONTRAST_PAIRS,
  baseCss: OCTAVO_BASE_CSS,
  fonts: OCTAVO_FONTS,
  ...OCTAVO_CONTENT,
  aiProfile: {
    examples: OCTAVO_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: []
  }
});
