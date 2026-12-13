/**
 * The web fonts Solway ships: Lora for headings and Source Sans 3 for everything read or acted on, its defaults; Source
 * Serif 4 (with its optical sizes), Clear Clinic's headings; then the built-in faces Site styles offers beside them.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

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

export const SOLWAY_FONTS: PackFontSource[] = [builtinFont('Lora'), SOURCE_SANS, SOURCE_SERIF, ...['Inter', 'DM Sans', 'Plus Jakarta Sans'].map(builtinFont)];
