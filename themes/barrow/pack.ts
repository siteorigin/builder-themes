/** Barrow's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { BARROW_TOKENS } from './tokens';
import { BARROW_BASE_CSS } from './base.css';
import { BARROW_CONTRAST_PAIRS } from './contrast';
import { BARROW_FONTS } from './fonts';
import { BARROW_EXAMPLES } from './ai-examples';
import { BARROW_CONTENT } from './content';

export const BARROW = createPack({
  id: "barrow",
  name: "Barrow",
  version: '0.1.0',
  license: "MIT-0",
  description: "A calm, flat storefront theme for a connected Shopify store: sans-serif Inter type on a light neutral canvas, 4:5 product grids, and product pages with the options, facts and delivery beside the buy button. Fits small online shops selling clothing, homeware, skin care, coffee and packaged goods.",
  tokens: BARROW_TOKENS,
  contrastPairs: BARROW_CONTRAST_PAIRS,
  baseCss: BARROW_BASE_CSS,
  fonts: BARROW_FONTS,
  ...BARROW_CONTENT,
  aiProfile: {
    examples: BARROW_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Barrow is a Shopify storefront theme. The store owns every product, price, option, stock level and policy: never type a price, a discount, a stock count or a delivery promise into a section, and never write one as if the store had said it. Product and collection data reach a page only through the Shop sections (Product grid, Collection grid, Product card, Product details, Search), bound to the store in Site settings > Shopify.',
      'Never invent proof or urgency: no reviews, ratings, "bestseller" or "only 3 left" labels, countdowns, awards, certifications or customer logos. Say what the product is, what it is made of and how to choose, and leave delivery and returns wording to the store owner\'s own policy pages.',
      'A shop page goes category first, then products: a short merchandising line, the collection routes, a product grid, then the story and the practical information (size and care, materials, ingredients, preparation). The story supports the route into shopping; it never delays it.',
      'Keep the light tone as the default and use the muted tone to separate bands; use the inverse tone once per page at most, for the brand story or the footer. Product photography sits on quiet neutral grounds, so keep sections flat: no heavy shadows, no pills and badges for decoration.',
      'Sold-out, sale, selected and error states are always words as well as colour. Keep copy plain and specific: "Choose a size", "Add to cart", "Currently unavailable", "View materials".',
      'Prefer site tokens (color.*, space.*, text.*) over literal values so that a brand change stays consistent; change the whole look with a style variation (Neutral, Warm goods, Cool goods) rather than recolouring sections one by one.',
      'Headings stay short (under ten words) and supporting text one or two sentences. A merchant\'s request to change a price or run a sale is a store change: say so, and do not fake it in the page.',
      'Style every secondary (outlined) button at once with color.button-secondary, color.button-secondary-edge and space.button-secondary-edge, not button by button.'
    ]
  }
});
