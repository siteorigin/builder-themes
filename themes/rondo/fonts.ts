/**
 * The web fonts Rondo ships (all SIL OFL 1.1, bundled as variable WOFF2 from Fontsource): Space Grotesk for display,
 * DM Sans for text and controls, JetBrains Mono for code and Fraunces Italic for the Warm variation's
 * headings, with a few more sans-serif faces Site styles can offer beside them.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

/**
 * The Warm variation's display face: Fraunces in its italic alone, its weight axis from 100 to 900. With no upright face
 * shipped, every heading set in it is drawn in the italic, whatever style the text asks for.
 */
const FRAUNCES_ITALIC: PackFontSource = {
  family: 'Fraunces Variable',
  name: 'Fraunces Italic',
  category: 'serif',
  stack: "'Fraunces Variable', 'Fraunces', Georgia, 'Times New Roman', serif",
  css: '@fontsource-variable/fraunces/wght-italic.css',
  noticeFile: '@fontsource-variable/fraunces/LICENSE',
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

export const RONDO_FONTS: PackFontSource[] = [...['Space Grotesk', 'DM Sans', 'Inter', 'Plus Jakarta Sans'].map(builtinFont), FRAUNCES_ITALIC, JETBRAINS_MONO];
