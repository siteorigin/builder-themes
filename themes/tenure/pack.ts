/** Tenure's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { TENURE_TOKENS } from './tokens';
import { TENURE_BASE_CSS } from './base.css';
import { TENURE_CONTRAST_PAIRS } from './contrast';
import { TENURE_FONTS } from './fonts';
import { TENURE_EXAMPLES } from './ai-examples';
import { TENURE_CONTENT } from './content';

export const TENURE = createPack({
  id: 'tenure',
  name: 'Tenure',
  version: '0.1.0',
  license: 'MIT-0',
  description:
    'A warm, editorial serif theme for private-client firms: financial planners and advisers, wealth managers and family offices, insurance brokers, and wills, trusts and probate practices. Newsreader headings at regular weight over Inter, flat paper and sand grounds ruled by hairlines, a deep claret photo hero and footer, and the advisers themselves at the centre of every page.',
  tokens: TENURE_TOKENS,
  contrastPairs: TENURE_CONTRAST_PAIRS,
  baseCss: TENURE_BASE_CSS,
  fonts: TENURE_FONTS,
  ...TENURE_CONTENT,
  aiProfile: {
    examples: TENURE_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Tenure is for firms whose clients are individuals and families trusting them with money, protection or an estate over many years: financial planners, wealth managers, insurance and risk brokers, estate and trust practices. Its house business is Harrow & Lane Planning, a fictional independent financial planning practice. The mood is a well-kept private office: established, warm and unhurried. Not a bank, not fintech, not navy.',
      'Type carries the voice. Headings, figures and quotations are Newsreader at regular weight, in sentence case; reading text and the interface are Inter. Italic is a person speaking (a quotation, an adviser\'s motto, the focus line on a profile) and is never used for emphasis.',
      'Surfaces are paper and sand, never boxes. Alternate the tone axis between default (paper) and muted (sand) down a page; sections are separated by grounds and hairlines, not cards or shadows. Use the inverse tone (the deep claret ground) for the plaque hero, a contact band or the footer, at most once between content sections. Every page should end on sand (a muted section) before the deep footer.',
      'Begin the home page with the Plaque hero (Split hero), followed directly by the figures strip (Statistics row) on sand when the owner has supplied facts, each figure with its unit ("2 meetings") and linked, with link text, to the page that explains it; inner pages begin with a Page introduction on paper. End most pages with the Call to action, "Start with a conversation", beside the contact ledger.',
      'People are the proposition. Show the principals large in the Team section and the other advisers as a ruled roster; when adding a service, name the people who advise on it ("Advised by …"), and when adding a person, ask which areas they advise on, their role, and whether they are a principal.',
      'Never invent proof or regulated facts: no returns, targets, performance, client counts, assets under management, years of tenure, awards, rankings, qualifications, regulator or registration numbers, provider names or logos, and no testimonials. Ask the owner for each. A figure, quotation or registration field left empty hides itself. Sample regulatory text is a visible placeholder in square brackets ("[Registration number]") that the owner must replace.',
      'On setup ask for the regulatory basics: the firm\'s legal name, its regulator and registration or licence number, its licence categories and the documents it must publish (a disclosure guide, a conflicts policy, a complaints procedure, a privacy notice). Put them in the header\'s regulatory bar, the footer\'s disclosure line, the Registration block and the Documents list. Never say the site, the theme or the firm is "compliant".',
      'Keep a disclosure next to what it qualifies: a general-advice or risk notice directly under a fee table, a portfolio table or a testimonial set, using the Disclosure block, and never move it into a link-only footer. Keep a "do not send account numbers or documents here" line under every enquiry form, and for estate and legal practices a notice that sending the form does not create a client relationship.',
      'Write plainly, the way a good adviser speaks to a family: confident without arrogance, warm without being casual, clear without condescending. Replace jargon with what it means ("fiduciary duty" becomes "a legal obligation to put your interests first"; "discretionary mandate" becomes "we make investment decisions within limits you agree"). Say how the firm is paid. Headings under ten words; supporting copy one or two sentences.',
      'Primary actions name a first conversation, not a sale: "Arrange a first conversation", "Request an introduction", "Review my cover", "Book a consultation". One primary action per screen. Keep the main menu to four or five routes, with the enquiry as the header\'s outlined button and any client login as a quiet secondary link.',
      'Prefer site tokens (color.*, space.*, text.*) over literal values. Claret marks actions, links, eyebrows and figures only; it never washes a light section.'
    ]
  }
});
