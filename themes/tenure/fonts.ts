/**
 * The web fonts Tenure ships (all SIL OFL 1.1, bundled as variable WOFF2 from Fontsource): EB Garamond for headings,
 * names, figures and quotations (its italic is the theme's voice for a person speaking) and Source Sans 3 for reading,
 * labels and buttons; Newsreader and Source Serif 4, which the Spruce and Graphite looks set their headings in; and a
 * few built-in faces Site styles can offer beside them. None of these four is in the Builder's built-in list; they ship
 * the same way, from their own Fontsource packages. Fraunces, Lora and Playfair are left out: other themes own them.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

/** One Fontsource variable family: `name` as its package's CSS declares it, with " Variable" after it. */
const variable = (name: string, pkg: string, category: PackFontSource['category'], fallback: string, css = 'index', italicCss = 'wght-italic'): PackFontSource => ({
  family: `${name} Variable`,
  name,
  category,
  stack: `'${name} Variable', '${name}', ${fallback}`,
  css: `@fontsource-variable/${pkg}/${css}.css`,
  italicCss: `@fontsource-variable/${pkg}/${italicCss}.css`,
  noticeFile: `@fontsource-variable/${pkg}/LICENSE`,
  license: 'OFL-1.1'
});

export const EB_GARAMOND = variable('EB Garamond', 'eb-garamond', 'serif', "Garamond, 'Iowan Old Style', Georgia, serif");
export const SOURCE_SANS = variable('Source Sans 3', 'source-sans-3', 'sans-serif', "system-ui, -apple-system, 'Segoe UI', sans-serif");
/** Both with their optical-size axis, so a heading takes the finer display cut. */
export const NEWSREADER = variable('Newsreader', 'newsreader', 'serif', "'Iowan Old Style', Georgia, serif", 'opsz', 'opsz-italic');
export const SOURCE_SERIF = variable('Source Serif 4', 'source-serif-4', 'serif', "'Iowan Old Style', Georgia, serif", 'opsz', 'opsz-italic');

export const TENURE_FONTS: PackFontSource[] = [EB_GARAMOND, SOURCE_SANS, NEWSREADER, SOURCE_SERIF, ...['Inter', 'DM Sans'].map(builtinFont)];
