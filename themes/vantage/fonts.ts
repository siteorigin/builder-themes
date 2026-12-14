/* Started from Foundation's fonts.ts: restyle it freely, within the theme contract (shared/core-contract.ts). */
/**
 * The web fonts Foundation ships (see ../builtin-fonts): Inter and Fraunces, its defaults, and the sans and serif
 * faces Site styles offers beside them. Fraunces comes with its optical-size axis, so a display heading takes the
 * sculptural high-contrast cut and a small title the sturdier one.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

const FRAUNCES: PackFontSource = { ...builtinFont('Fraunces'), css: '@fontsource-variable/fraunces/opsz.css', italicCss: '@fontsource-variable/fraunces/opsz-italic.css' };

export const VANTAGE_FONTS: PackFontSource[] = [builtinFont('Inter'), FRAUNCES, ...['Plus Jakarta Sans', 'DM Sans', 'Space Grotesk', 'Playfair Display', 'Lora'].map(builtinFont)];
