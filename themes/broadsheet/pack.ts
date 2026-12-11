/** Broadsheet's identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { BROADSHEET_TOKENS } from './tokens';
import { BROADSHEET_BASE_CSS } from './base.css';
import { BROADSHEET_CONTRAST_PAIRS } from './contrast';
import { BROADSHEET_FONTS } from './fonts';
import { BROADSHEET_EXAMPLES } from './ai-examples';
import { BROADSHEET_CONTENT } from './content';

export const BROADSHEET = createPack({
  id: "broadsheet",
  name: "Broadsheet",
  version: '0.1.0',
  license: "MIT-0",
  description: "A newspaper-style editorial theme for magazines, email newsletters, essayists and research groups: confident Newsreader serif headlines, tracked Libre Franklin capital bylines, columns of type parted by thin rules, black ink on cool off-white paper with one red. Built for reading: issues, essay archives, reports and sign-ups rather than sales pages.",
  tokens: BROADSHEET_TOKENS,
  contrastPairs: BROADSHEET_CONTRAST_PAIRS,
  baseCss: BROADSHEET_BASE_CSS,
  fonts: BROADSHEET_FONTS,
  ...BROADSHEET_CONTENT,
  aiProfile: {
    examples: BROADSHEET_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: [
      'Broadsheet sets a page like a newspaper: a headline leads every section, with its standfirst, byline and dateline close under it, then generous space before the next.',
      'Pages are ink on paper: keep most sections on the default tone, use the soft tone for a quiet change of subject, and give a page at most one Dark section besides the footer. Use the brand tone rarely.',
      'Begin the home page with the lead story or the current issue, inner pages with a Page introduction, and end with a subscription or signup notice where the site has one.',
      'Write like an editor: plain, specific, a little dry. Headlines can run longer than on a business site; standfirsts are one or two full sentences. Name real sections (Essays, Reports, Letters), issue numbers and dates.',
      'Pictures are optional and always captioned: never invent photographs, quotes or reader counts to fill a section.',
      'Prefer site tokens (color.*, space.*, text.*) over literal values so that brand changes stay consistent.'
    ]
  }
});
