/** Foundation's identity, tokens, base CSS and fonts. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { FOUNDATION_TOKENS } from './tokens';
import { FOUNDATION_BASE_CSS } from './base.css';
import { FOUNDATION_CONTRAST_PAIRS } from './contrast';
import { FOUNDATION_FONTS } from './fonts';
import { FOUNDATION_EXAMPLES } from './ai-examples';
import { FOUNDATION_CONTENT } from './content';

export const FOUNDATION = createPack({
  id: 'foundation',
  name: 'Foundation',
  version: '0.3.0',
  license: 'MIT-0',
  description:
    'Calm, warm design on ivory paper and near-black ink: Fraunces serif headings over Inter body text, hairline rules, pictures out to the window’s edge, a deep green brand colour, and sand and amber grounds. Suits interior designers, architects and other small service businesses, design studio portfolios and blogs.',
  tokens: FOUNDATION_TOKENS,
  contrastPairs: FOUNDATION_CONTRAST_PAIRS,
  baseCss: FOUNDATION_BASE_CSS,
  fonts: FOUNDATION_FONTS,
  ...FOUNDATION_CONTENT,
  aiProfile: {
    examples: FOUNDATION_EXAMPLES,
    guidance: [
      'Foundation is calm and restrained: generous whitespace, a serif display face for headings and a sans-serif body.',
      'Alternate the tone axis (default, muted, inverse) to create rhythm; avoid two Dark sections in a row.',
      'Begin the home page with a hero, inner pages with a Page introduction, and end most pages with a Call to action.',
      'Prefer site tokens (color.*, space.*, text.*) over literal values so that brand changes stay consistent.',
      'Style every secondary (outlined) button at once with color.button-secondary (its text), color.button-secondary-edge and space.button-secondary-edge (its edge and the edge width), not button by button; on dark and brand sections it follows the text there.',
      'Keep headings short (under ten words) and supporting text to one or two sentences.'
    ]
  }
});
