/**
 * The web fonts Barrow ships (see ../builtin-fonts): Inter for everything, and the sans and serif faces Site styles
 * offers a merchant beside it.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const BARROW_FONTS: PackFontSource[] = ['Inter', 'DM Sans', 'Plus Jakarta Sans', 'Space Grotesk', 'Fraunces', 'Lora'].map(builtinFont);
