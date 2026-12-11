/**
 * The web fonts Cruet ships (see ../builtin-fonts): Fraunces for the masthead and menu type and DM Sans for reading
 * text, with the other bundled sans and serif faces Site styles offers beside them. DM Sans stands in for Source Sans 3,
 * which the Builder does not bundle.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const CRUET_FONTS: PackFontSource[] = ['DM Sans', 'Fraunces', 'Inter', 'Plus Jakarta Sans', 'Space Grotesk', 'Playfair Display', 'Lora'].map(builtinFont);
