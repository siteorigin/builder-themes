/** Mullion's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { MULLION_TOKENS } from './tokens';
import { MULLION_BASE_CSS } from './base.css';
import { MULLION_CONTRAST_PAIRS } from './contrast';
import { MULLION_FONTS } from './fonts';
import { MULLION_EXAMPLES } from './ai-examples';
import { MULLION_CONTENT } from './content';

export const MULLION = createPack({
  id: "mullion",
  name: "Mullion",
  version: '0.1.0',
  license: "MIT-0",
  description: "A quiet, image-led portfolio theme on warm off-white gallery paper: one humanist sans-serif (Plus Jakarta Sans), hairline rules, square corners and a small caption under every picture. For photographers, architects, interior designers, artists and illustrators who show projects, series and services and take enquiries.",
  tokens: MULLION_TOKENS,
  contrastPairs: MULLION_CONTRAST_PAIRS,
  baseCss: MULLION_BASE_CSS,
  fonts: MULLION_FONTS,
  ...MULLION_CONTENT,
  aiProfile: {
    examples: MULLION_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Mullion is a gallery wall: the work comes first and the words stay quiet. Open a page with a picture (a featured-project opener, or a gallery), never with a paragraph of explanation, and put the explanation on the project or service page.',
      'Every picture gets a short caption underneath: what, where, when, in that order, with no adjectives ("Kitchen, Millbrook, 2026"). Never leave a picture without a caption or put the only information in a hover or an overlay.',
      'Show projects in sequence. Keep the pictures in the order given, and keep a portrait and a landscape picture together as given: do not crop or reorder them to make a tidier grid. Use the gallery\'s sequence layout for a project told in order, staggered for a mixed set, and contain for paintings, prints and plans that must not be cropped.',
      'Projects belong in a collection (Work or Projects) so each has a page, a caption and facts of its own. A home page shows its latest few from that collection, hung the way the work wants: photographs at their own proportions (masonry), a few projects as rows with their one line each (alternating), rooms two across, artwork whole. To change how many show, change the count, not the entries.',
      'A project page opens with its title, one line and a ruled row of facts (status, place, year, role; medium and size for an artwork), then the pictures, the first across the width and the rest in captioned pairs, then the text.',
      'Use two grounds only: the page paper and the muted band, with a dark band at most once. Do not stack cards, put a testimonial band or a row of three feature boxes on a portfolio page. Rows of ruled text are Mullion\'s way of listing services, steps and questions.',
      'Navigation is conventional and short: Work or Projects, Services, About, Contact, with one text action in the header that names the enquiry ("Enquire about a session", "Discuss your project", "Arrange a consultation", "Ask about a commission"). End each page with one enquiry band.',
      'Enquiry forms ask for the kind of work, the place, the timing and, where it matters, a budget range, and say which project or service the person was looking at. Keep the project or service name so the context carries over.',
      'Write plainly and specifically. Headings are sentence case and under ten words, captions are a line, supporting text one or two sentences. No superlatives, no taglines like "crafting spaces".',
      'Never invent clients, testimonials, ratings, awards, press, exhibitions, prices or counts. When a fact is missing (a client name, a year, a medium, a size), ask for it or leave the field empty; label unbuilt work as a concept study.',
      'To move a site between trades (photography to architecture, say), keep the routes, captions and picture order intact, change the words and the pictures, and hang the home page’s work the way the new trade’s work wants (see above) rather than copying the old trade’s sections.'
    ]
  }
});
