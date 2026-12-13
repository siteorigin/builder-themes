/** Stator's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { STATOR_TOKENS } from './tokens';
import { STATOR_BASE_CSS } from './base.css';
import { STATOR_CONTRAST_PAIRS } from './contrast';
import { STATOR_FONTS } from './fonts';
import { STATOR_EXAMPLES } from './ai-examples';
import { STATOR_CONTENT } from './content';

export const STATOR = createPack({
  id: 'stator',
  name: 'Stator',
  version: '0.1.0',
  license: 'MIT-0',
  description: 'The product on a stage: Sora headings, a saturated field of colour across the opening, and large, readable interface pictures raised on it, with looks from highlighter yellow to a near-black terminal. For software product sites (SaaS apps, AI tools, mobile apps and developer tools) with pricing comparisons, changelogs and docs.',
  tokens: STATOR_TOKENS,
  contrastPairs: STATOR_CONTRAST_PAIRS,
  baseCss: STATOR_BASE_CSS,
  fonts: STATOR_FONTS,
  ...STATOR_CONTENT,
  aiProfile: {
    examples: STATOR_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Stator is for software products. Lead with the product: a hero that shows a readable interface (hero.screenshot), a device (hero.device) or an install command (hero.install), never decoration.',
      'Explain concretely what the product does, who it is for and what happens when the visitor clicks. Say what is available now and what is planned, and never claim performance, security, customers, ratings or prices the owner has not supplied.',
      'Headings use the display style, large and tight in sentence case; small technical labels and commands use the code face. Keep headings under ten words and body copy to one or two sentences.',
      'Group features as a walkthrough: features.alternating and tabs.showcase beside a product screenshot, with a short text for every picture. Use comparisons (pricing.compare, data.table) for plans, and pricing amounts exactly as the owner gave them.',
      'The product stage (the stage tone, or the stage layout of hero.install) is the theme’s colour. Open every page on it: the hero on Home, intro.page elsewhere, and close on it with cta.banner. Between them alternate default and muted, and never put two stages in a row.',
      'Match every action to what really exists: a trial, a demo, a waitlist, an app store listing or a download. If it does not exist yet, say Join the waitlist everywhere and link every such button to the same form or page.',
      'An example of input and output (demo.example) is a static, labelled example, not a live demonstration. Keep prompts, outputs and commands as editable text, never inside a picture.',
      'Keep animation to the sections the theme already moves; do not add parallax, glow, glass or gradient backgrounds. The interface frame, the type and the comparison structure carry the design.',
      'Style every secondary (outlined) button at once with color.button-secondary, color.button-secondary-edge and space.button-secondary-edge, not button by button.'
    ]
  }
});
