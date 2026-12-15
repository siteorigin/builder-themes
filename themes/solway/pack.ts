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
  version: '0.3.0',
  license: "MIT-0",
  description: "A welcoming theme for appointment-led care and wellbeing: each site opens on a large sentence with its own drawing or picture on a ground of colour, Lora headings over Source Sans 3, and seven looks from pale sage to marigold, aqua, lilac, flamingo, sienna and charcoal. Fits counsellors and therapists, physiotherapy and dental practices, yoga and Pilates studios, personal trainers and hair salons.",
  tokens: SOLWAY_TOKENS,
  contrastPairs: SOLWAY_CONTRAST_PAIRS,
  baseCss: SOLWAY_BASE_CSS,
  fonts: SOLWAY_FONTS,
  ...SOLWAY_CONTENT,
  aiProfile: {
    examples: SOLWAY_EXAMPLES,
    // How the site assistant should use the theme: what opens a page, how facts and actions sit, the phone rules and the five
    // changes people ask for most (a practitioner, a solo practice, a variation, a class, removing a price or credential).
    guidance: [
      "Solway is a calm, human theme for care and appointment sites: therapists, physiotherapy and dental practices, yoga and Pilates studios, personal trainers and salons. Its own language is one large sentence with its drawing or picture on a coloured ground, Lora headings and real portraits. Do not restyle it into Foundation, Ledger, Gallery or Studio.",
      "A home page opens on one sentence only that practice would say, in under ten words, with the drawing or picture it speaks of. Under it stand who the practice is (title), what is offered and for whom (lead) and one clear action. The sentence must be true of the practice: write a promise such as 'Raise a hand, and we stop.' only if the owner keeps it. If it would suit another business, write another.",
      "Home openings: hero.between for a counsellor or coach; hero.movement for physiotherapy or osteopathy; hero.hand for a dentist or anywhere people are nervous; hero.sentence for yoga and Pilates (lying) or a trainer (object), with a cut-out picture; hero.looks for a salon, smallest piece of work first. Inner pages: hero.quiet for a counsellor's About or Fees; hero.watching for a physiotherapist's first appointment; hero.harder above its team; hero.hands for a dentist's new patients. Where none fits, use hero.split, its facts on the card or set plainly.",
      "The usual page rhythm: one of those openings (home) or intro.page (inner page), a services or first-visit section, the people, fees or a timetable, questions, and cta.banner to close. Alternate the tone axis between default and muted; use inverse or brand rarely, never two heavy sections in a row.",
      "The practical facts of hero.split, intro.page and cta.banner are short labels with an icon (place, length, format, access): three is plenty, and each must be true of the site, so replace the sample ones and delete any the site cannot honour.",
      "Phone layout: one column, with the opening sentence and its action on the first screen. On a booking page, set actionOn to phone in contact.details or intro.page for a button that leads to the form. Keep headings short, labels to a line, and fee and timetable rows readable at 360 px. Never rely on hover; every action is a visible button or link of at least 44 px.",
      "Booking labels are honest. A button says what it does: Request an appointment for a form or enquiry, Book this class only for a link that really books one, Call us for a phone link. Never label a link Book now if it opens a contact page, and never show a slot, a place count or a time the site does not publish.",
      "There is no fabricated proof. Do not invent testimonials, star ratings, awards, qualifications, memberships, registration numbers, client logos, patient counts, years in practice or 'only 2 places left'. If the owner has not given it, leave the field empty or leave the section out.",
      "Credentials: team.grid people have a credentials field. Fill it only with what the person has stated, exactly as they wrote it; leave it empty otherwise. To remove a credential, clear that one field. Do not put a placeholder or dash in it.",
      "Prices: in pricing.menu, pricing.plans and fee lines, write the price as the visitor should read it ($85, $55–$70). To remove a price, set its price field to an empty string; the row then shows no price and no currency sign. Clear the qualifier ('from') and the unit ('per session') with it. Never write 'TBC', 'POA' or a lone dollar sign unless the owner asks for those words.",
      "Add a practitioner: add one entry to the people list of team.grid with a name, a role, a sentence on how they work, and focus and days only as the owner states them; leave the portrait empty until the owner supplies one. If the site has a People collection, add an entry there instead, then open each service that person provides and add them to its Practitioner reference (the practitioner field of the service entry); the service page then links to their profiles.",
      "Convert a clinic to a solo practice: replace the team.grid list with one person and set its layout variant to profile. Then change 'our team' to 'I' only where the owner wants the voice changed, remove the Team page and its menu link, and delete any 'our practitioners' wording from fees, the first visit and the footer. Do not delete people the owner has not asked to remove.",
      "Change the look with the style variation, not by editing colours: Warm Studio (burnt sienna) for a salon, Clear Clinic (white and aqua) for dental, Morning Light (marigold) for physiotherapy, First Light (lilac) for yoga and Pilates, Track Day (flamingo pink) for personal training, Charcoal Room (charcoal and coral) for a strength room; for counselling and therapy keep the theme's own sage look, which is no variation: going back to it clears the variation (Solway default). Wording, pictures and sections stay, so for a new kind of business change the opening and check the copy.",
      "Add a class: add one item to content.schedule (day, time, title, a line of detail, place, level, format). If it is booked on another system, set its link to that address and its link label to Book this class; with no real booking link, leave both empty and let the section's own action ask about booking. Keep each day's items in time order.",
      "To remove a service, a fee row, a class, a pass, a practitioner or a page, remove its entry and every link that pointed at it (the menu, the footer, the cards that linked to it, the appointment panel's secondary link). Never leave a label with no destination.",
      "Services (features.grid, features.alternating) say what it involves, who it suits, how long it lasts and the format. Fill all four for each; when a service has no fixed length or format, say so in the words the owner uses rather than inventing one. Icons show only with showIcons on.",
      "In features.grid, person names the one practitioner a visitor would usually see for that service, with their portrait in personImage: use only someone the site already introduces (its team or practitioner pages), never an invented name, and leave it empty when anyone can see them or the practice is one person.",
      "A new-patient, first-class or first-session page: an opening, content.visit (one telling per site) or content.steps for a plain sequence, a short faq.list, then cta.banner. Each step's when says when it happens (‘Before you come’, ‘On the day’) and its note holds one practical tip (what to bring, how long to allow, what the visitor can ask for).",
      "Forms: contact.form takes a name, an email, an optional phone and a message, and asks for no medical history or other sensitive details, which belong in the conversation. Leave its endpoint empty until the owner connects one; say so, rather than implying messages are being delivered.",
      "Copy: plain, warm, second person, in sentences a nervous first-time visitor can read. No jargon, no clinical claims, no promises of outcomes, no 'transform' or 'revolutionise'. Say what happens, how long it takes and what it costs. Headings under ten words; supporting text one or two sentences.",
      "Pictures are real people and real rooms: portraits of the actual practitioners, the actual space. Do not caption a stock picture as a named person. Every picture needs alt text that says what it shows; leave decorative pictures with an empty alt.",
      "Collections: services and people can be collections; each has index and entry layouts for every kind of practice. A service entry reads its summary from the excerpt, and its fee, duration, format and booking link from its own fields. Set the booking link and the booking label together; with neither, the entry offers Request an appointment to the contact page.",
      "Prefer tokens (color.*, space.*, text.*) over literal values. Keep the shadows soft, corners at the theme's radius and the brand colour for the primary action; there is one primary action in view at a time."
    ]
  }
});
