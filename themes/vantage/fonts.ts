/**
 * The web fonts Vantage ships: Libre Franklin, a revival of Franklin Gothic, for headings, light with a bold turn;
 * DM Sans for everything read and pressed; and the faces Site styles offers beside them.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const LIBRE_FRANKLIN: PackFontSource = {
  family: 'Libre Franklin Variable',
  name: 'Libre Franklin',
  category: 'sans-serif',
  stack: "'Libre Franklin Variable', 'Libre Franklin', 'Helvetica Neue', Arial, sans-serif",
  css: '@fontsource-variable/libre-franklin/index.css',
  italicCss: '@fontsource-variable/libre-franklin/wght-italic.css',
  noticeFile: '@fontsource-variable/libre-franklin/LICENSE',
  license: 'OFL-1.1'
};

export const VANTAGE_FONTS: PackFontSource[] = [
  builtinFont('DM Sans'),
  LIBRE_FRANKLIN,
  ...['Inter', 'Plus Jakarta Sans', 'Space Grotesk', 'Lora', 'Fraunces'].map(builtinFont)
];
