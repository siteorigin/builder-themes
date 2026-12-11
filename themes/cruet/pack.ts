/** Cruet's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { CRUET_TOKENS } from './tokens';
import { CRUET_BASE_CSS } from './base.css';
import { CRUET_CONTRAST_PAIRS } from './contrast';
import { CRUET_FONTS } from './fonts';
import { CRUET_EXAMPLES } from './ai-examples';
import { CRUET_CONTENT } from './content';

export const CRUET = createPack({
  id: "cruet",
  name: "Cruet",
  version: '0.1.0',
  license: "MIT-0",
  description: "Warm menu paper, rust actions and a Fraunces masthead for restaurants, cafés and bakeries, caterers and food trucks: readable text menus, visiting information and one clear next step.",
  tokens: CRUET_TOKENS,
  contrastPairs: CRUET_CONTRAST_PAIRS,
  baseCss: CRUET_BASE_CSS,
  fonts: CRUET_FONTS,
  ...CRUET_CONTENT,
  aiProfile: {
    examples: CRUET_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: []
  }
});
