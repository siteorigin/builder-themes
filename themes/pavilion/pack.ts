/** Pavilion's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { PAVILION_TOKENS } from './tokens';
import { PAVILION_BASE_CSS } from './base.css';
import { PAVILION_CONTRAST_PAIRS } from './contrast';
import { PAVILION_FONTS } from './fonts';
import { PAVILION_EXAMPLES } from './ai-examples';
import { PAVILION_CONTENT } from './content';

export const PAVILION = createPack({
  id: "pavilion",
  name: "Pavilion",
  version: '0.3.0',
  license: "MIT-0",
  description: "A warm, bold theme for places people take part in. Pages open on a thing from the place itself (a stage, a cupboard, an exercise book), dates and details beside it. Nunito Sans headings over Source Sans 3, in five looks: misty blue-green, civic blue, brick and cream, golden yellow and quiet lavender. For charities, community and faith groups, preschools, tutors and small conferences.",
  tokens: PAVILION_TOKENS,
  contrastPairs: PAVILION_CONTRAST_PAIRS,
  baseCss: PAVILION_BASE_CSS,
  fonts: PAVILION_FONTS,
  ...PAVILION_CONTENT,
  aiProfile: {
    examples: PAVILION_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      "Pavilion is for organisations that explain what they do, route several kinds of visitor and ask them to take part. The house organisation is Open Hands Initiative, a small fictional community charity; its other kits are Cedar Community, Clear Path Learning, Little Oaks Early Learning and Common Ground Forum.",
      "Keep the modular hierarchy: a plain statement, then routes (routes.audience; its Week layout for groups and gatherings that meet on set days, each row led by its day and time), then programmes or dates (blog.posts as programme cards or date rows, content.schedule for an agenda, its days side by side for an event of two or three days), then practical information (info.panel, contact.details), then one participation call (cta.banner). Choose the pattern from the content, not a hero-and-three-cards page every time.",
      "Alternate the default and muted tones down a page and finish on the inverse tone once, in the closing call to action or the footer. The highlight colour marks a date, a correction or the one thing to notice; it can also be a ground (a band, a door, an opening), never two in a row. In hero.split, fill dateLabel, dateDay and dateTime only for a real next date and leave dateDay empty otherwise.",
      "Open a page on the thing it is about. Home: hero.bands (activities), hero.stage (event dates), hero.marked (lessons, courses), hero.split in layout band (welcome) or wide (illustration). Inner: hero.handover (mission), hero.shelves (giving), hero.mobile (care), hero.footprints (joining), hero.passes (booking), content.worked (method), routes.doors (gatherings), routes.growing (age groups); else hero.split at size page. Entries: hero.activities (programme), hero.clock (role), hero.circle (group), hero.notice (event), hero.slide (session), hero.credential (speaker), content.story (story).",
      "Write plain sentence case. Name the audience in a route label (For families, For volunteers) and say what happens in a button (View the programme, Arrange a visit, Volunteer, Register). Always keep where, when, who it is for and what it takes beside the action.",
      "Programmes, events, sessions, groups, people and stories belong in collections, and pages show them through the feed components; do not retype a programme into several sections. A date is always written out in full beside any date chip.",
      "Never invent impact numbers, beneficiaries, donations, accreditation, inspection ratings, staffing ratios, places left, ticket sales, prices, qualifications, results, testimonials, sponsors, religious affiliations or attendance. Leave a proof or stats section out, or empty, until the owner supplies it.",
      "A donation, registration, scheduler or tour link goes to the owner's real provider; if there is none yet, keep the information and the enquiry route and say the connection is not set up. A form that is not connected does not claim to send.",
      "Respect accessibility: one h1 per page, headings in order, descriptive link text, times with time zones for events that cross zones, and colour never the only signal of a date, category or status."
    ]
  }
});
