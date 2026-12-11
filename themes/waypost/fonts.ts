/**
 * The web fonts Waypost ships (see ../builtin-fonts): Playfair Display for titles and Inter for everything read, the
 * brief's Cormorant Garamond falling back to Playfair Display, plus the faces Site styles offers beside them.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const WAYPOST_FONTS: PackFontSource[] = ['Playfair Display', 'Inter', 'Lora', 'DM Sans', 'Plus Jakarta Sans', 'Space Grotesk'].map(builtinFont);
