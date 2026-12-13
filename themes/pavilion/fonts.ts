/**
 * The web fonts Pavilion ships: Nunito Sans for headings and dates and Source Sans 3 for reading, its defaults, and
 * Plus Jakarta Sans, the rounder heading face of its Learning variation (see ../builtin-fonts).
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const NUNITO_SANS: PackFontSource = {
  family: 'Nunito Sans Variable',
  name: 'Nunito Sans',
  category: 'sans-serif',
  stack: "'Nunito Sans Variable', 'Nunito Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
  css: '@fontsource-variable/nunito-sans/index.css',
  italicCss: '@fontsource-variable/nunito-sans/wght-italic.css',
  noticeFile: '@fontsource-variable/nunito-sans/LICENSE',
  license: 'OFL-1.1'
};

export const SOURCE_SANS_3: PackFontSource = {
  family: 'Source Sans 3 Variable',
  name: 'Source Sans 3',
  category: 'sans-serif',
  stack: "'Source Sans 3 Variable', 'Source Sans 3', system-ui, -apple-system, 'Segoe UI', sans-serif",
  css: '@fontsource-variable/source-sans-3/index.css',
  italicCss: '@fontsource-variable/source-sans-3/wght-italic.css',
  noticeFile: '@fontsource-variable/source-sans-3/LICENSE',
  license: 'OFL-1.1'
};

export const PAVILION_FONTS: PackFontSource[] = [NUNITO_SANS, SOURCE_SANS_3, builtinFont('Plus Jakarta Sans')];
