/** Broadsheet's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { BROADSHEET_TOKENS } from './tokens';
import { BROADSHEET_BASE_CSS } from './base.css';
import { BROADSHEET_CONTRAST_PAIRS } from './contrast';
import { BROADSHEET_FONTS } from './fonts';
import { BROADSHEET_EXAMPLES } from './ai-examples';
import { BROADSHEET_CONTENT } from './content';

export const BROADSHEET = createPack({
  id: "broadsheet",
  name: "Broadsheet",
  version: '0.1.0',
  license: "MIT-0",
  description: "Broadsheet, a theme for SiteOrigin Builder.",
  tokens: BROADSHEET_TOKENS,
  contrastPairs: BROADSHEET_CONTRAST_PAIRS,
  baseCss: BROADSHEET_BASE_CSS,
  fonts: BROADSHEET_FONTS,
  ...BROADSHEET_CONTENT,
  aiProfile: {
    examples: BROADSHEET_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: []
  }
});
