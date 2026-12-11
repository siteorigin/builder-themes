/**
 * The web fonts Rondo ships (all SIL OFL 1.1, bundled as variable WOFF2 from Fontsource): Space Grotesk for display,
 * Inter for text and controls, and JetBrains Mono for the small markers (eyebrows, index numbers), with a few more
 * sans-serif faces Site styles can offer beside them.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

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

export const RONDO_FONTS: PackFontSource[] = [...['Space Grotesk', 'Inter', 'DM Sans', 'Plus Jakarta Sans'].map(builtinFont), JETBRAINS_MONO];
