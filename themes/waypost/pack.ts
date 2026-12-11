/** Waypost's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { WAYPOST_TOKENS } from './tokens';
import { WAYPOST_BASE_CSS } from './base.css';
import { WAYPOST_CONTRAST_PAIRS } from './contrast';
import { WAYPOST_FONTS } from './fonts';
import { WAYPOST_EXAMPLES } from './ai-examples';
import { WAYPOST_CONTENT } from './content';

export const WAYPOST = createPack({
  id: "waypost",
  name: "Waypost",
  version: '0.1.0',
  license: "MIT-0",
  description: "Waypost, a theme for SiteOrigin Builder.",
  tokens: WAYPOST_TOKENS,
  contrastPairs: WAYPOST_CONTRAST_PAIRS,
  baseCss: WAYPOST_BASE_CSS,
  fonts: WAYPOST_FONTS,
  ...WAYPOST_CONTENT,
  aiProfile: {
    examples: WAYPOST_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: []
  }
});
