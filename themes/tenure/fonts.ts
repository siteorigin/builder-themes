/**
 * The web fonts Tenure ships (all SIL OFL 1.1, bundled as variable WOFF2 from Fontsource): Newsreader for headings,
 * figures and quotations (its italic is the theme's voice for a person speaking), Inter for reading, labels and
 * buttons, and a few faces Site styles can offer beside them. Newsreader is not in the Builder's built-in list; it
 * ships the same way, from its own Fontsource package. Fraunces, Lora and Playfair are left out: other themes own them.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

const NEWSREADER: PackFontSource = {
  family: 'Newsreader Variable',
  name: 'Newsreader',
  category: 'serif',
  stack: "'Newsreader Variable', 'Newsreader', 'Iowan Old Style', Georgia, serif",
  css: '@fontsource-variable/newsreader/index.css',
  italicCss: '@fontsource-variable/newsreader/wght-italic.css',
  noticeFile: '@fontsource-variable/newsreader/LICENSE',
  license: 'OFL-1.1'
};

export const TENURE_FONTS: PackFontSource[] = [NEWSREADER, ...['Inter', 'DM Sans', 'Plus Jakarta Sans'].map(builtinFont)];
