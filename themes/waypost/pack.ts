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
  description: "One large picture, map, cutaway or plan of the place, its rooms, routes or prices labelled and the title on solid ground, for places people stay in, tour or buy. Grounds of limestone, linen, sea-glass, lichen, navy or dark slate, with Playfair Display serif headings over Inter. Fits boutique hotels, B&Bs, holiday cottages, tour operators, estate agents and new-build property developments.",
  tokens: WAYPOST_TOKENS,
  contrastPairs: WAYPOST_CONTRAST_PAIRS,
  baseCss: WAYPOST_BASE_CSS,
  fonts: WAYPOST_FONTS,
  ...WAYPOST_CONTENT,
  aiProfile: {
    examples: WAYPOST_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Waypost leads with the place: a wide panorama (hero.panorama), then a band of three to five labelled facts (facts.band) and the practical detail. Begin a home page with hero.panorama, its facts in the opening itself, and an inner page with intro.page, or with hero.panorama where the page is about the place. Keep one composition through a site: if Home opens on a panel beside the picture, open its inner pages that way too, and pick the contact.form layout that matches (panel, key, direct, sheet or desk).',
      'Choose the hero.panorama layout by what decides the visit: panel-flush for a house seen whole, its title under the picture, panel-below for a view the title can step over, panel-beside for one place and the group it fits, index for a short list of tours or routes to pick from, homes for an agent: one exceptional home large with its price, the others a short index beside it, sheet for a development described by its figures.',
      'Keep the start edge: titles, leads and actions are start-aligned, with the title in a solid panel beside the picture rather than on it. Nothing important is laid over a photograph.',
      'The page is a journey from overview to detail to enquiry. After the opening put the rooms, tours, properties or homes (listing.cards) with their decision facts, then the practical sections (place.arrival, area.guide, trip.itinerary, floorplan.sheet), and end with booking.panel. Do not hide a fact a visitor needs behind a tab or a hover.',
      'Quiet surfaces: hairlines and space, square corners, almost no shadow. Alternate tone default and muted for rhythm, leave intro.page on its own introduction colour, and use inverse only for the closing booking.panel and the footer.',
      'State only what the owner supplied. Never invent prices, availability, ratings, reviews, awards, capacities, distances, yields, returns, completion dates, permissions or scarcity. Leave a fact out rather than filling it; a card without a price shows none.',
      'An action says what it does: "Request availability", "Ask about this tour", "Request a viewing", "Enquire about this home". A form or link that only sends a request never says a stay, place or property is reserved. When a provider booking link exists, use it as the primary action; otherwise keep a truthful request and a phone or email.',
      'Label what a picture is: renderings of an unbuilt development carry "Illustrative rendering"; plans carry "not to scale" where they are not. Floorplans keep their natural ratio and are never cropped.',
      'Use the facts the business really has, in one order on every card: image, name, kind, three or four facts, price with its basis, status. Add a one-line status (Available, Under offer, Sold) as text, never colour alone.',
      'Titles are Playfair Display at one weight in sentence case; Inter carries facts, labels and reading text. Keep headings to a line or two, leads to one or two sentences, and labels to a few words. Use eyebrows only for a short location or section label.',
      'Style every secondary (outlined) button at once with color.button-secondary, color.button-secondary-edge and space.button-secondary-edge, not button by button. Prefer site tokens over literal values so the Coastal, Countryside, Headland, City Residence and Slate variations keep working.',
      'This theme stays distinct from Foundation (warm paper, soft serif, pill buttons, bento), Ledger, Gallery and Table: do not add pills, bento grids, centred paragraphs, gold script, floating badges or a menu-led or portfolio treatment.'
    ]
  }
});
