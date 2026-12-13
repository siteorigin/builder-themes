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
    'A warm, stately serif theme for private-client firms: financial planners, wealth managers and family offices, insurance brokers, and wills and estate practices. Each kit opens on one plain sentence set large, with the thing it is about: a violin, shoes on a path, a year of pay. Solid plaques name the advisers and close most pages. Large serif headings, linen grounds, fine rules.',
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
      'Type carries the voice. Headings, figures and quotations are EB Garamond at a little over regular weight, large and in sentence case; reading text and the interface are Source Sans 3. Italic is a person speaking (a quotation, an adviser\'s motto, the focus line on a profile) and is never used for emphasis.',
      'The plaque is the theme: one solid, square-cornered panel in the deep ground (the inverse tone) on the foot of a photograph. It opens the home page, names the principals on their portraits, and closes a page as the Call to action in its Deep plaque tone, where it meets the footer of the same colour. Between those, alternate the tone axis between default (paper) and muted (linen); sections are separated by grounds and hairlines, never cards or shadows.',
      'Begin the home page with the Plaque hero (Split hero). Choose its stance: Standing for a welcome, Column for a private, formal firm, Statement to say one sentence across the page; fill its routes when visitors arrive with different needs ("Someone has died", "Making a claim"). Follow it with the figures strip (Statistics row) when the owner has supplied facts, each linked to the page that explains it. Inner pages begin with a Page introduction; most end with the Call to action beside the contact ledger.',
      'People are the proposition. Show the principals large in the Team section and the other advisers as a ruled roster; when adding a service, name the people who advise on it ("Advised by …"), and when adding a person, ask which areas they advise on, their role, and whether they are a principal.',
      'Never invent proof or regulated facts: no returns, targets, performance, client counts, assets under management, years of tenure, awards, rankings, qualifications, regulator or registration numbers, provider names or logos, and no testimonials. Ask the owner for each. A figure, quotation or registration field left empty hides itself. Sample regulatory text says that it is an example and what belongs in its place, and an amount the owner has not given is a placeholder in square brackets; the owner must replace both.',
      'On setup ask for the regulatory basics: the firm\'s legal name, its regulator and registration or licence number, its licence categories and the documents it must publish (a disclosure guide, a conflicts policy, a complaints procedure, a privacy notice). Put them in the footer\'s disclosure line (and the header\'s information line, where the regulator asks for them on every page), the Registration block and the Documents list. Never say the site, the theme or the firm is "compliant".',
      'Keep a disclosure next to what it qualifies: a general-advice or risk notice directly under a fee table, a portfolio table or a testimonial set, using the Disclosure block, and never move it into a link-only footer. Keep a "do not send account numbers or documents here" line under every enquiry form, and for estate and legal practices a notice that sending the form does not create a client relationship.',
      'Write plainly, the way a good adviser speaks to a family: confident without arrogance, warm without being casual, clear without condescending. Replace jargon with what it means ("fiduciary duty" becomes "a legal obligation to put your interests first"; "discretionary mandate" becomes "we make investment decisions within limits you agree"). Say how the firm is paid. Headings under ten words; supporting copy one or two sentences.',
      'Primary actions name a first conversation, not a sale: "Arrange a first conversation", "Request an introduction", "Review my cover", "Book a consultation". One primary action per screen. Keep the main menu to four or five routes, with the enquiry as the header\'s outlined button and any client login as a quiet secondary link.',
      'Prefer site tokens (color.*, space.*, text.*) over literal values. The brand colour marks actions, links, eyebrows and figures; as a ground it belongs to the plaque, the nameplates, the closing panel and the footer.'
    ]
  }
});
