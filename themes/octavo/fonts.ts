/**
 * The faces Octavo ships (see ../builtin-fonts): Inter for headings, navigation and metadata, Lora for reading, and
 * the other sans and serif faces Site styles offers beside them. Source Sans 3 and Source Serif 4 were the preferred
 * pair; Inter and Lora are the bundled equivalents and are the complete design, not a stopgap.
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const OCTAVO_FONTS: PackFontSource[] = ['Inter', 'Lora', 'DM Sans', 'Fraunces', 'Playfair Display'].map(builtinFont);
