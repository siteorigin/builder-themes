/**
 * The web fonts Bramwell ships (see ../builtin-fonts). DM Sans carries every role: display, headings, body, labels
 * and buttons. The rest of the bundled sans families are offered in Site styles beside it.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const BRAMWELL_FONTS: PackFontSource[] = ['DM Sans', 'Inter', 'Plus Jakarta Sans', 'Space Grotesk', 'Lora', 'Playfair Display'].map(builtinFont);
