/**
 * The web fonts Cruet ships: Fraunces with its optical-size axis (so the masthead takes the sharp, high-contrast display
 * cut and a menu line the sturdier text cut), Source Sans 3 for reading and labels, EB Garamond for the Evening
 * Service and Garden Party looks and Bricolage Grotesque for Street Corner; then the built-in faces Site styles offers beside them (see ../builtin-fonts).
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const FRAUNCES: PackFontSource = {
  family: 'Fraunces Variable',
  name: 'Fraunces',
  category: 'serif',
  stack: "'Fraunces Variable', 'Fraunces', Georgia, 'Times New Roman', serif",
  css: '@fontsource-variable/fraunces/opsz.css',
  italicCss: '@fontsource-variable/fraunces/opsz-italic.css',
  noticeFile: '@fontsource-variable/fraunces/LICENSE',
  license: 'OFL-1.1'
};

export const SOURCE_SANS: PackFontSource = {
  family: 'Source Sans 3 Variable',
  name: 'Source Sans 3',
  category: 'sans-serif',
  stack: "'Source Sans 3 Variable', 'Source Sans 3', system-ui, -apple-system, 'Segoe UI', sans-serif",
  css: '@fontsource-variable/source-sans-3/index.css',
  italicCss: '@fontsource-variable/source-sans-3/wght-italic.css',
  noticeFile: '@fontsource-variable/source-sans-3/LICENSE',
  license: 'OFL-1.1'
};

export const EB_GARAMOND: PackFontSource = {
  family: 'EB Garamond Variable',
  name: 'EB Garamond',
  category: 'serif',
  stack: "'EB Garamond Variable', 'EB Garamond', Garamond, Georgia, serif",
  css: '@fontsource-variable/eb-garamond/index.css',
  italicCss: '@fontsource-variable/eb-garamond/wght-italic.css',
  noticeFile: '@fontsource-variable/eb-garamond/LICENSE',
  license: 'OFL-1.1'
};

export const BRICOLAGE: PackFontSource = {
  family: 'Bricolage Grotesque Variable',
  name: 'Bricolage Grotesque',
  category: 'sans-serif',
  stack: "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, -apple-system, 'Segoe UI', sans-serif",
  css: '@fontsource-variable/bricolage-grotesque/opsz.css',
  noticeFile: '@fontsource-variable/bricolage-grotesque/LICENSE',
  license: 'OFL-1.1'
};

export const CRUET_FONTS: PackFontSource[] = [
  FRAUNCES,
  SOURCE_SANS,
  EB_GARAMOND,
  BRICOLAGE,
  ...['DM Sans', 'Inter', 'Plus Jakarta Sans', 'Space Grotesk', 'Playfair Display', 'Lora'].map(builtinFont)
];
