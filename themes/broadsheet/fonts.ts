/**
 * The web fonts Broadsheet ships: Newsreader (with its optical-size axis, so headlines take the high-contrast display
 * cut and body text the sturdier text cut) and Libre Franklin for every label, its defaults; Source Serif 4, the headlines of the Newsprint style; then the built-in faces
 * Site styles offers beside them (../../builder/src/catalogue/builtin-fonts.ts).
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const NEWSREADER: PackFontSource = {
  family: 'Newsreader Variable',
  name: 'Newsreader',
  category: 'serif',
  stack: "'Newsreader Variable', 'Newsreader', Georgia, 'Times New Roman', serif",
  css: '@fontsource-variable/newsreader/opsz.css',
  italicCss: '@fontsource-variable/newsreader/opsz-italic.css',
  noticeFile: '@fontsource-variable/newsreader/LICENSE',
  license: 'OFL-1.1'
};

export const LIBRE_FRANKLIN: PackFontSource = {
  family: 'Libre Franklin Variable',
  name: 'Libre Franklin',
  category: 'sans-serif',
  stack: "'Libre Franklin Variable', 'Libre Franklin', system-ui, -apple-system, 'Segoe UI', sans-serif",
  css: '@fontsource-variable/libre-franklin/index.css',
  italicCss: '@fontsource-variable/libre-franklin/wght-italic.css',
  noticeFile: '@fontsource-variable/libre-franklin/LICENSE',
  license: 'OFL-1.1'
};

/** The sturdier, squarer headline face of the Newsprint style, with its optical-size axis. */
export const SOURCE_SERIF: PackFontSource = {
  family: 'Source Serif 4 Variable',
  name: 'Source Serif 4',
  category: 'serif',
  stack: "'Source Serif 4 Variable', 'Source Serif 4', Georgia, 'Times New Roman', serif",
  css: '@fontsource-variable/source-serif-4/opsz.css',
  italicCss: '@fontsource-variable/source-serif-4/opsz-italic.css',
  noticeFile: '@fontsource-variable/source-serif-4/LICENSE',
  license: 'OFL-1.1'
};

export const BROADSHEET_FONTS: PackFontSource[] = [
  NEWSREADER,
  LIBRE_FRANKLIN,
  SOURCE_SERIF,
  ...['Inter', 'Fraunces', 'Plus Jakarta Sans', 'DM Sans', 'Space Grotesk', 'Playfair Display', 'Lora'].map(builtinFont)
];
