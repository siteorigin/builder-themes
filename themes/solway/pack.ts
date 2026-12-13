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
  version: '0.1.0',
  license: "MIT-0",
  description: "A welcoming theme for appointment-led care and wellbeing: each site opens on a large sentence with its own drawing or picture on a ground of colour, Lora headings over Source Sans 3, and seven looks from pale sage to marigold, aqua, lilac, flamingo, sienna and charcoal. Fits counsellors and therapists, physiotherapy and dental practices, yoga and Pilates studios, personal trainers and hair salons.",
  tokens: SOLWAY_TOKENS,
  contrastPairs: SOLWAY_CONTRAST_PAIRS,
  baseCss: SOLWAY_BASE_CSS,
  fonts: SOLWAY_FONTS,
  ...SOLWAY_CONTENT,
  aiProfile: {
    examples: SOLWAY_EXAMPLES,
    // How the site assistant should use the theme: what leads a page, how facts and actions sit, the phone rules and the five
    // changes people ask for most (a practitioner, a solo practice, a variation, a class, removing a price or credential).
    guidance: [
      "Solway is a calm, human theme for care and appointment sites: therapists, physiotherapy and dental practices, yoga and Pilates studios, personal trainers and salons. It is its own design language, not Foundation, Ledger, Gallery or Studio: a large opening colour, the practical facts of a visit beside the picture, Lora headings and real portraits. Do not restyle it into any of those.",
      "A service page or home page leads with the proposition (what is offered, for whom, in a sentence) and the practical facts (where, how long, in person or online) beside one clear action. Facts sit with the action they support, never in a separate block further down.",
      "hero.split layouts: default (picture last), media-start, upright (full-height picture), panorama, headline, plate (words on a card), curve (arc-edged picture), offset (one figure, off centre) and scene (a picture with no edge, for one with a plain side the ground's own colour). Its facts axis puts the facts on the visit card or straight on the ground: strip, rows, plain, heavy or caption. Give two sites different pairs. shell.header's arrangement sets where its links sit. team.grid shows people as cards, a compact roster, open portraits or a profile.",
      "The usual page rhythm: a hero.split (home) or intro.page (inner page), a services or first-visit section, the people, fees or a timetable, questions, and an appointment panel (cta.banner) to close. Alternate the tone axis between default and muted; use inverse or brand rarely, never two heavy sections in a row.",
      "The practical facts of hero.split and cta.banner are short labels with an icon (place, length, format, access). They are a few facts, not a paragraph: three is plenty, and each must be true of the site, so replace the sample ones and delete any the site cannot honour.",
      "Phone layout: one column, the headline, then the picture, the facts and the action. Keep headings short, labels to a line, and fee and timetable rows readable at 360 px. Never rely on hover; every action is a visible button or link of at least 44 px.",
      "Booking labels are honest. A button says what it does: Request an appointment for a form or enquiry, Book this class only for a link that really books one, Call us for a phone link. Never label a link Book now if it opens a contact page, and never show a slot, a place count or a time the site does not publish.",
      "There is no fabricated proof. Do not invent testimonials, star ratings, awards, qualifications, memberships, registration numbers, client logos, patient counts, years in practice or 'only 2 places left'. If the owner has not given it, leave the field empty or leave the section out.",
      "Credentials: team.grid people have a credentials field. Fill it only with what the person has stated, exactly as they wrote it; leave it empty otherwise. To remove a credential, clear that one field. Do not put a placeholder or dash in it.",
      "Prices: in pricing.menu, pricing.plans and fee lines, write the price as the visitor should read it ($85, $55–$70). To remove a price, set its price field to an empty string; the row then shows no price and no currency sign. Clear the qualifier ('from') and the unit ('per session') with it. Never write 'TBC', 'POA' or a lone dollar sign unless the owner asks for those words.",
      "Add a practitioner: add one entry to the people list of team.grid with a name, a role, a sentence on how they work, and focus and days only as the owner states them; leave the portrait empty until the owner supplies one. If the site has a People collection, add an entry there instead, then open each service that person provides and add them to its Practitioner reference (the practitioner field of the service entry); the service page lists the people who provide it, as links to their profiles.",
      "Convert a clinic to a solo practice: replace the team.grid list with one person and set its layout variant to profile, so one practitioner shows as a single profile rather than a one-card grid. Then change 'our team' to 'I' only where the owner wants the voice changed, remove the Team page and its menu link, and delete any 'our practitioners' wording from fees, the first visit and the footer. Do not delete people the owner has not asked to remove.",
      "Switch a clinical site to a salon or studio look with the style variation, not by editing colours: apply Warm Studio (burnt sienna over warm sand) for a salon, Clear Clinic (white and clear blue) for dental, Morning Light (marigold) for physiotherapy, First Light (lilac) for yoga and Pilates, Track Day (flamingo pink, slanted pictures) for personal training, and Sage Practice for counselling and therapy. A variation changes tokens only; wording, pictures and sections stay, so check the copy still suits the new kind of business.",
      "Add a class: add one item to content.schedule (day, time, title, a line of detail, place, level, format). If it is booked on another system, set its link to that address and its link label to Book this class; with no real booking link, leave both empty and let the section's own action ask about booking. Keep each day's items in time order.",
      "Optional treatments are removable. A service, a fee row, a class, a pass, a practitioner or a whole page can be deleted without leaving a gap: remove its entry and every link that pointed at it (the menu, the footer, the cards that linked to it, the appointment panel's secondary link). Never leave a label with no destination.",
      "Services (features.grid, features.alternating) say what it involves, who it suits, how long it lasts and the format. Fill all four for each; when a service has no fixed length or format, say so in the words the owner uses rather than inventing one. showIcons turns the icons on; with them off, they are not shown.",
      "In features.grid, person names the one practitioner a visitor would usually see for that service, with their portrait in personImage: use only someone the site already introduces (its team or practitioner pages), never an invented name, and leave it empty when anyone can see them or the practice is one person.",
      "First-visit content is a core part of this theme: when someone asks for a new-patient, first-class or first-session page, use intro.page, content.visit (one telling per site) or content.steps for a plain sequence, and a short faq.list, with each step's when saying when it happens (‘Before you come’, ‘On the day’) and its note holding one practical tip (what to bring, how long to allow, what the visitor can ask for), and close with the appointment panel.",
      "Forms: contact.form takes a name, an email, an optional phone and a message, and asks for no medical history or other sensitive details, which belong in the conversation. Leave its endpoint empty until the owner connects one; say so, rather than implying messages are being delivered.",
      "Copy: plain, warm, second person, in sentences a nervous first-time visitor can read. No jargon, no clinical claims, no promises of outcomes, no 'transform' or 'revolutionise'. Say what happens, how long it takes and what it costs. Headings under ten words; supporting text one or two sentences.",
      "Pictures are real people and real rooms: portraits of the actual practitioners, the actual space. Do not caption a stock picture as a named person. Every picture needs alt text that says what it shows; leave decorative pictures with an empty alt.",
      "Collections: services and people can be collections; each has index and entry layouts in several arrangements (rows, cards, centred). A service entry reads its summary from the excerpt, and its fee, duration, format and booking link from its own fields. Set the booking link and the booking label together; with neither, the entry offers Request an appointment to the contact page.",
      "Prefer tokens (color.*, space.*, text.*) over literal values. Colours come from the style variation. Keep the shadows soft, corners at the theme's radius and the brand colour for the primary action; there is one primary action in view at a time."
    ]
  }
});
