/**
 * The web fonts Mullion ships: Plus Jakarta Sans for every role, one quiet sans so the pictures lead, and Manrope, the
 * plainer, more geometric sans of the Bright look. DM Sans and Inter are offered in Site styles as sans alternatives,
 * Lora as the one serif.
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

export const MULLION_FONTS: PackFontSource[] = [builtinFont('Plus Jakarta Sans'), MANROPE, ...['DM Sans', 'Inter', 'Lora'].map(builtinFont)];
