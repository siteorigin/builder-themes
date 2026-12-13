/**
 * The web fonts Barrow ships: Manrope for everything it sets, DM Sans for Warm goods, Archivo for Cool goods, and the built-in faces Site styles
 * offers a merchant beside them (../../builder/src/catalogue/builtin-fonts.ts).
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const MANROPE: PackFontSource = {
  family: 'Manrope Variable',
  name: 'Manrope',
  category: 'sans-serif',
  stack: "'Manrope Variable', 'Manrope', system-ui, -apple-system, 'Segoe UI', sans-serif",
  css: '@fontsource-variable/manrope/index.css',
  noticeFile: '@fontsource-variable/manrope/LICENSE',
  license: 'OFL-1.1'
};

export const ARCHIVO: PackFontSource = {
  family: 'Archivo Variable',
  name: 'Archivo',
  category: 'sans-serif',
  stack: "'Archivo Variable', 'Archivo', 'Arial Narrow', Arial, sans-serif",
  css: '@fontsource-variable/archivo/index.css',
  noticeFile: '@fontsource-variable/archivo/LICENSE',
  license: 'OFL-1.1'
};

export const BARROW_FONTS: PackFontSource[] = [MANROPE, ARCHIVO, ...['DM Sans', 'Inter', 'Plus Jakarta Sans', 'Space Grotesk', 'Fraunces', 'Lora'].map(builtinFont)];
