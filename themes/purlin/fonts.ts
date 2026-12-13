/**
 * The web fonts Purlin ships: Archivo (with its width axis, so headings can be set a little condensed, as a sign is) for
 * headings, labels and buttons, Source Sans 3 for body text, Libre Franklin for the Neighbourhood look, and the other
 * faces Site styles offers beside them.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const ARCHIVO: PackFontSource = {
  family: 'Archivo Variable',
  name: 'Archivo',
  category: 'sans-serif',
  stack: "'Archivo Variable', 'Archivo', 'Arial Narrow', system-ui, -apple-system, 'Segoe UI', sans-serif",
  css: '@fontsource-variable/archivo/wdth.css',
  italicCss: '@fontsource-variable/archivo/wdth-italic.css',
  noticeFile: '@fontsource-variable/archivo/LICENSE',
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

export const PURLIN_FONTS: PackFontSource[] = [
  ARCHIVO,
  SOURCE_SANS,
  LIBRE_FRANKLIN,
  ...['Inter', 'Space Grotesk', 'DM Sans', 'Plus Jakarta Sans', 'Fraunces', 'Playfair Display', 'Lora'].map(builtinFont)
];
