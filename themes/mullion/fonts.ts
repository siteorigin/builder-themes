/**
 * The web fonts Mullion ships (the Builder's bundled families): Plus Jakarta Sans for every role, one quiet sans so the
 * pictures lead. DM Sans and Inter are offered in Site styles as sans alternatives, Lora as the one serif.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const MULLION_FONTS: PackFontSource[] = ['Plus Jakarta Sans', 'DM Sans', 'Inter', 'Lora'].map(builtinFont);
