/**
 * The web fonts Bramwell ships: IBM Plex Sans carries every role (display, headings, body, labels, buttons and the
 * numerals its index is built on); then the built-in faces Site styles offers beside it
 * (../../builder/src/catalogue/builtin-fonts.ts).
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const IBM_PLEX_SANS: PackFontSource = {
  family: 'IBM Plex Sans Variable',
  name: 'IBM Plex Sans',
  category: 'sans-serif',
  stack: "'IBM Plex Sans Variable', 'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
  css: '@fontsource-variable/ibm-plex-sans/standard.css',
  italicCss: '@fontsource-variable/ibm-plex-sans/standard-italic.css',
  noticeFile: '@fontsource-variable/ibm-plex-sans/LICENSE',
  license: 'OFL-1.1'
};

export const BRAMWELL_FONTS: PackFontSource[] = [IBM_PLEX_SANS, ...['DM Sans', 'Inter', 'Plus Jakarta Sans', 'Space Grotesk', 'Lora', 'Playfair Display'].map(builtinFont)];
