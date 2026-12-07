/* Started from Foundation's fonts.ts: restyle it freely, within the theme contract (shared/core-contract.ts). */
/**
 * The web fonts Foundation ships (see ../builtin-fonts): Inter and Fraunces, its defaults, and the sans and serif
 * faces Site styles offers beside them.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const BROADSHEET_FONTS: PackFontSource[] = ['Inter', 'Fraunces', 'Plus Jakarta Sans', 'DM Sans', 'Space Grotesk', 'Playfair Display', 'Lora'].map(builtinFont);
