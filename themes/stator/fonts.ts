/**
 * The web fonts Stator ships: Inter for headings and body, JetBrains Mono for code and the small technical labels, and
 * DM Sans and Space Grotesk as the other sans faces Site styles can offer. All are variable fonts from Fontsource
 * packages under the SIL Open Font License, bundled as local WOFF2 files, so a site makes no request to a font service.
 * JetBrains Mono is not in the Builder's built-in list, so its source is declared here.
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

export const STATOR_FONTS: PackFontSource[] = [...['Inter', 'DM Sans', 'Space Grotesk'].map(builtinFont), JETBRAINS_MONO];
