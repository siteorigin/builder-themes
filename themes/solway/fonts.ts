/**
 * The web fonts Solway ships (see ../builtin-fonts): Lora for headings and Inter for text, with two humanist sans
 * faces Site styles can offer beside them. Source Sans 3 was the brief's body face; it is not bundled, so Inter stands in.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const SOLWAY_FONTS: PackFontSource[] = ['Lora', 'Inter', 'DM Sans', 'Plus Jakarta Sans'].map(builtinFont);
