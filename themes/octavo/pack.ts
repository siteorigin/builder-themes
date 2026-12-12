/** Octavo's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { OCTAVO_TOKENS } from './tokens';
import { OCTAVO_BASE_CSS } from './base.css';
import { OCTAVO_CONTRAST_PAIRS } from './contrast';
import { OCTAVO_FONTS } from './fonts';
import { OCTAVO_EXAMPLES } from './ai-examples';
import { OCTAVO_CONTENT } from './content';

export const OCTAVO = createPack({
  id: "octavo",
  name: "Octavo",
  version: '0.1.0',
  license: "MIT-0",
  description: "An editorial publishing theme made like a magazine: an illustrated lead story printed straight onto a flat panel of ink, a live rail of more to read beside it, heavy Source Sans headlines, generous Source Serif reading text and one strong masthead rule. Fits independent magazines and blogs, email newsletters, author sites with books and events, and interview podcasts with show notes.",
  tokens: OCTAVO_TOKENS,
  contrastPairs: OCTAVO_CONTRAST_PAIRS,
  baseCss: OCTAVO_BASE_CSS,
  fonts: OCTAVO_FONTS,
  ...OCTAVO_CONTENT,
  aiProfile: {
    examples: OCTAVO_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Octavo is a publishing theme: a nameplate closed by one heavy rule, heavy sans headlines (Source Sans 3) and serif reading text (Source Serif 4) on ivory paper, ruled and square, with one vermilion for links and actions and three cover inks for openings. It is not a service brochure or an image portfolio.',
      'Keep the roles of type: headlines, navigation, kickers and metadata are sans; decks and all text meant to be read are serif. Never set long reading text in the sans.',
      'A home page opens with the masthead, a Topics strip and a Latest stories section in its Lead layout with no heading of its own (a cover: the picture off the page’s edge, its headline on a panel of ink, supporting stories and a rail), not with a hero. A topic’s section under it uses the Feature layout, and the next one puts the large story at the end. Inner pages begin with a Page introduction, on a cover ink when the page is an opening of its own (About, Subscribe).',
      'The first screen has one thing that dominates it, chosen for the kind of publication: a magazine its lead story as a cover, an author the book in its Jacket layout, a newsletter its promise and a whole sample edition in the Opening layout of Edition preview, a podcast the latest episode’s square artwork in the Feature layout at the end side. Each kind has a style variation made for it: the theme’s own for a magazine, Paper for an author, Modern for a newsletter, Evening for a podcast.',
      'Cover ink 1, 2 and 3 are grounds for openings and for one closing call to action. Use one or two on a page and never set reading text on them.',
      'Show stories through Latest stories (Blog posts) fed from a collection. Use its Rows layout when entries have no pictures and its Ledger layout for archives, and set Row pictures to Square for square cover art such as episodes; every layout is complete with no image.',
      'Keep taxonomy and relationships real: topics are a collection grouping, and a contributor, guest or author page links to the real archive of their work. Never invent an expert, a credential, an award, a review quote, an audience figure or a news fact.',
      'A newsletter shows a real sample edition and states its cadence before it asks for an address. Use one field and an honest button label. A signup with no provider configured must say so, never claim success.',
      'Add listening or buying links only when the owner supplies the destination; hide a button whose link is missing rather than leaving a dead one.',
      'Alternate the tone axis (default, muted, inverse) sparingly: reading sections stay on the paper ground; use Soft background for a sidebar-like band and Dark once, for a closing subscribe panel.',
      'Prefer site tokens (color.*, space.*, text.*) over literal values. Corners stay square and separation comes from rules and space, not shadows.'
    ]
  }
});
