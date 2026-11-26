/**
 * The web fonts Meadow ships (see ../builtin-fonts): its own two first, Lora for headings and section labels and Plus
 * Jakarta Sans for text, then every other built-in font, so a site that chose one of them in another shipped theme
 * keeps it when it switches to Meadow (and back). Only the fonts a site uses are built into it.
 */
import type { PackFontSource } from '@catalogue/pack';
import { BUILTIN_FONTS } from '@catalogue/builtin-fonts';

const FIRST = ['Lora', 'Plus Jakarta Sans'];

export const MEADOW_FONTS: PackFontSource[] = [
  ...FIRST.map((name) => BUILTIN_FONTS.find((f) => f.name === name)!),
  ...BUILTIN_FONTS.filter((f) => !FIRST.includes(f.name))
];
