/** Bramwell's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { BRAMWELL_TOKENS } from './tokens';
import { BRAMWELL_BASE_CSS } from './base.css';
import { BRAMWELL_CONTRAST_PAIRS } from './contrast';
import { BRAMWELL_FONTS } from './fonts';
import { BRAMWELL_EXAMPLES } from './ai-examples';
import { BRAMWELL_CONTENT } from './content';

export const BRAMWELL = createPack({
  id: "bramwell",
  name: "Bramwell",
  version: '0.1.0',
  license: "MIT-0",
  description: "A calm, ruled editorial theme for professional services: warm paper and navy ink, one sans-serif family (DM Sans), hairline-ruled numbered rows instead of cards, square controls and one green action colour. It fits consultants, accountants, law firms, financial advisers, recruiters, IT providers and engineering firms.",
  tokens: BRAMWELL_TOKENS,
  contrastPairs: BRAMWELL_CONTRAST_PAIRS,
  baseCss: BRAMWELL_BASE_CSS,
  fonts: BRAMWELL_FONTS,
  ...BRAMWELL_CONTENT,
  aiProfile: {
    examples: BRAMWELL_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Bramwell is a theme for established professional-services firms: precise, calm and ruled. One sans-serif family (DM Sans) carries everything; hierarchy comes from scale and weight, controls are square, and structure comes from hairlines and numbered rows rather than cards, shadows or icons.',
      'Begin the home page with the Split hero (its facts panel states who the firm helps and how), inner pages with a Page introduction, and end most pages with a Call to action offering one clear first step. Use one primary action per screen, worded for what happens next ("Discuss your needs", "Request a quotation").',
      'Lead with the services: present them as the Feature grid in its index layout (numbered rows linking to a page each) rather than cards, and keep the main menu to five or six routes with the enquiry as a single button.',
      'Alternate the tone axis (default, muted, inverse) so the page has rhythm; use at most one Dark section between content sections and never two in a row. Do not repeat the same component twice in a row.',
      'Proof is sparse and true. Only write testimonials, figures, client names, accreditations, results or prices the owner has supplied; when there are none, leave the section out or leave the fields empty and the component hides them. Describe the approach and the scope instead of promising outcomes.',
      'Write the way a good practitioner writes to a prospective client: the client situation first, plain nouns, short sentences, no superlatives or jargon. Headings say what the firm does and for whom, under ten words; supporting copy is one or two sentences.',
      'Prefer site tokens (color.*, space.*, text.*) over literal values so that brand changes stay consistent. The gold accent is for small marks only, never for text on light grounds.',
      'Style every secondary (outlined) button at once with color.button-secondary (its text), color.button-secondary-edge and space.button-secondary-edge (its edge and the edge width), not button by button; on dark and brand sections it follows the text there.'
    ]
  }
});
