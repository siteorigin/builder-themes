/** Solway's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { SOLWAY_TOKENS } from './tokens';
import { SOLWAY_BASE_CSS } from './base.css';
import { SOLWAY_CONTRAST_PAIRS } from './contrast';
import { SOLWAY_FONTS } from './fonts';
import { SOLWAY_EXAMPLES } from './ai-examples';
import { SOLWAY_CONTENT } from './content';

export const SOLWAY = createPack({
  id: "solway",
  name: "Solway",
  version: '0.1.0',
  license: "MIT-0",
  description: "A calm, human theme for care, wellbeing and appointment-led businesses: therapists, physiotherapy and dental practices, yoga and Pilates studios, personal trainers and hair salons. Modest Lora headings, approachable portraits, first-visit guidance and practical appointment information.",
  tokens: SOLWAY_TOKENS,
  contrastPairs: SOLWAY_CONTRAST_PAIRS,
  baseCss: SOLWAY_BASE_CSS,
  fonts: SOLWAY_FONTS,
  ...SOLWAY_CONTENT,
  aiProfile: {
    examples: SOLWAY_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: []
  }
});
