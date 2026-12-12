/**
 * The faces Octavo ships: Source Sans 3 for headlines, navigation and metadata and Source Serif 4 (with its optical-size
 * axis, so decks take the finer cut and body text the sturdier one) for reading, its defaults; Libre Franklin and Sora
 * for the style variations' headlines; then the built-in faces Site styles offers beside them.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

const SANS = "system-ui, -apple-system, 'Segoe UI', sans-serif";

export const SOURCE_SANS: PackFontSource = {
  family: 'Source Sans 3 Variable',
  name: 'Source Sans 3',
  category: 'sans-serif',
  stack: `'Source Sans 3 Variable', 'Source Sans 3', ${SANS}`,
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

export const LIBRE_FRANKLIN: PackFontSource = {
  family: 'Libre Franklin Variable',
  name: 'Libre Franklin',
  category: 'sans-serif',
  stack: `'Libre Franklin Variable', 'Libre Franklin', ${SANS}`,
  css: '@fontsource-variable/libre-franklin/index.css',
  italicCss: '@fontsource-variable/libre-franklin/wght-italic.css',
  noticeFile: '@fontsource-variable/libre-franklin/LICENSE',
  license: 'OFL-1.1'
};

export const SORA: PackFontSource = {
  family: 'Sora Variable',
  name: 'Sora',
  category: 'sans-serif',
  stack: `'Sora Variable', 'Sora', ${SANS}`,
  css: '@fontsource-variable/sora/index.css',
  noticeFile: '@fontsource-variable/sora/LICENSE',
  license: 'OFL-1.1'
};

export const OCTAVO_FONTS: PackFontSource[] = [SOURCE_SANS, SOURCE_SERIF, LIBRE_FRANKLIN, SORA, ...['Inter', 'Lora', 'Fraunces', 'DM Sans'].map(builtinFont)];
