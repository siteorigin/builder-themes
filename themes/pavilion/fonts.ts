/**
 * The web fonts Pavilion ships (see ../builtin-fonts): DM Sans for headings and Inter for reading, its defaults, and
 * Plus Jakarta Sans, the rounder heading face of its Learning variation. Nunito Sans and Source Sans 3, the faces the
 * brief preferred, are not bundled: DM Sans over Inter is the brief's own stated fallback.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const PAVILION_FONTS: PackFontSource[] = ['DM Sans', 'Inter', 'Plus Jakarta Sans'].map(builtinFont);
