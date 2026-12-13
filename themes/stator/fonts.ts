/**
 * The web fonts Stator ships: Sora for headings, Inter for text and controls (and Clear's headings), IBM Plex Sans for the
 * Neutral style, JetBrains Mono for commands and the small technical labels, and DM Sans and Space Grotesk as the other
 * sans faces Site styles can offer. All are variable fonts from Fontsource
 * packages under the SIL Open Font License, bundled as local WOFF2 files, so a site makes no request to a font service.
 * Sora, IBM Plex Sans and JetBrains Mono are not in the Builder's built-in list, so their sources are declared here.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

const JETBRAINS_MONO: PackFontSource = {
  family: 'JetBrains Mono Variable',
  name: 'JetBrains Mono',
  category: 'monospace',
  stack: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
  css: '@fontsource-variable/jetbrains-mono/index.css',
  noticeFile: '@fontsource-variable/jetbrains-mono/LICENSE',
  license: 'OFL-1.1'
};

const SORA: PackFontSource = {
  family: 'Sora Variable',
  name: 'Sora',
  category: 'sans-serif',
  stack: "'Sora Variable', 'Sora', system-ui, -apple-system, 'Segoe UI', sans-serif",
  css: '@fontsource-variable/sora/index.css',
  noticeFile: '@fontsource-variable/sora/LICENSE',
  license: 'OFL-1.1'
};

const IBM_PLEX_SANS: PackFontSource = {
  family: 'IBM Plex Sans Variable',
  name: 'IBM Plex Sans',
  category: 'sans-serif',
  stack: "'IBM Plex Sans Variable', 'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
  css: '@fontsource-variable/ibm-plex-sans/index.css',
  italicCss: '@fontsource-variable/ibm-plex-sans/wght-italic.css',
  noticeFile: '@fontsource-variable/ibm-plex-sans/LICENSE',
  license: 'OFL-1.1'
};

export const STATOR_FONTS: PackFontSource[] = [SORA, ...['Inter', 'DM Sans', 'Space Grotesk'].map(builtinFont), IBM_PLEX_SANS, JETBRAINS_MONO];
