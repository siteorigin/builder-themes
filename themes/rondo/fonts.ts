/**
 * The web fonts Rondo ships (all SIL OFL 1.1, bundled as variable WOFF2 from Fontsource): Space Grotesk for display,
 * DM Sans for text and controls, JetBrains Mono for the small markers (eyebrows, index numbers) and Bricolage Grotesque
 * for the Warm variation's headings, with a few more sans-serif faces Site styles can offer beside them.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

/** The Warm variation's display face: an expressive grotesque, its weight axis from 200 to 800. */
const BRICOLAGE_GROTESQUE: PackFontSource = {
  family: 'Bricolage Grotesque Variable',
  name: 'Bricolage Grotesque',
  category: 'sans-serif',
  stack: "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, -apple-system, 'Segoe UI', sans-serif",
  css: '@fontsource-variable/bricolage-grotesque/index.css',
  noticeFile: '@fontsource-variable/bricolage-grotesque/LICENSE',
  license: 'OFL-1.1'
};

/** JetBrains Mono is not in the Builder's built-in list; it ships the same way, from the Fontsource package already installed. */
const JETBRAINS_MONO: PackFontSource = {
  family: 'JetBrains Mono Variable',
  name: 'JetBrains Mono',
  category: 'monospace',
  stack: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
  css: '@fontsource-variable/jetbrains-mono/index.css',
  italicCss: '@fontsource-variable/jetbrains-mono/wght-italic.css',
  noticeFile: '@fontsource-variable/jetbrains-mono/LICENSE',
  license: 'OFL-1.1'
};

export const RONDO_FONTS: PackFontSource[] = [...['Space Grotesk', 'DM Sans', 'Inter', 'Plus Jakarta Sans'].map(builtinFont), BRICOLAGE_GROTESQUE, JETBRAINS_MONO];
