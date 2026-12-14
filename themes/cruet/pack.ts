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
  version: '0.3.0',
  license: "MIT-0",
  description: "A printed menu made into a website: pages open on a full ground of colour with large display headings, each kind of kitchen prints a menu of its own, and the hours, the address and the next step stay close. Five looks, from cream and tomato to bakery gold, garden green and truck red. For restaurants, bakeries, caterers and food trucks, with text menus, hours and booking, order or quote enquiries.",
  tokens: CRUET_TOKENS,
  contrastPairs: CRUET_CONTRAST_PAIRS,
  baseCss: CRUET_BASE_CSS,
  fonts: CRUET_FONTS,
  ...CRUET_CONTENT,
  aiProfile: {
    examples: CRUET_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Cruet is a printed menu made usable: a page opens on the look’s own ground of colour with a large display heading, its picture and a strip of service facts; below it come paper grounds, double rules, dotted leaders from dish to price and modest, nearly square shapes. Headings take the look’s display face and reading text is Source Sans 3.',
      'Lead every page with what a visitor needs to act: the menu, the hours and address, and one clear next step. Never bury the menu or the hours behind atmosphere.',
      'Begin the home page with a hero whose Service facts give two or three things a visitor acts on (hours, address, phone), and leave its note and links empty then. Put the Visit strip further down, where the full hours belong, and end pages with one Call to action. Alternate default, muted and inverse tones; avoid two Dark sections in a row.',
      'Choose the look that suits the business: the theme's own look (Cruet default) for a restaurant, Neighbourhood Bakery for a café or bakery, Garden Party for a caterer, Street Corner for a food truck, Evening Service for a place that opens at night.',
      'Write menus as text with Menu: a category, a name, the price as visitors read it, a short description and dietary words in Badges. Use only the dietary, allergen, sourcing and availability words the owner gives you; never infer them.',
      'Say hours in words, write closed days out, and give the timezone or a holiday note. Never add an Open now badge, a live location or a stock count the site cannot truly know.',
      'A reservation, order or quote form is an enquiry that the business answers. Label it that way, and never imply a booking is confirmed or a price is final when it is not.',
      'Give each kind of visit its own route: dining in, private events, advance orders, catering, hiring a truck. Use plain names such as Menus, Private dining, Request a quote and Find us.',
      'Do not invent awards, reviews, ratings, certifications, press mentions, customer names, founder histories or sourcing claims. Ask for the owner’s own details first; if there are none, describe the food plainly.',
      'Use Cruet’s dotted and double rules, and small diamond marks for detail; avoid script fonts, chalkboard or wood textures, carousels and pill-shaped buttons.',
      'Keep headings short and specific to the food, such as Seasonal plates from an open kitchen, and supporting text to one or two sentences.'
    ]
  }
});
