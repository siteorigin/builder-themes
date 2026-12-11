/**
 * The web fonts Purlin ships: Space Grotesk for headings, labels and buttons, Inter for body text, and the other faces
 * Site styles offers beside them. Barlow Semi Condensed and Source Sans 3 are the design's first choice; neither is bundled yet, so
 * Space Grotesk (set tight and heavy) and Inter stand in (BRIEF.md).
 */
import type { PackFontSource } from '@catalogue/pack';
import { builtinFont } from '@catalogue/builtin-fonts';

export const PURLIN_FONTS: PackFontSource[] = ['Space Grotesk', 'Inter', 'DM Sans', 'Plus Jakarta Sans', 'Fraunces', 'Playfair Display', 'Lora'].map(builtinFont);
