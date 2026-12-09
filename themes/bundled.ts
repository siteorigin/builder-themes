/**
 * The two releases committed to SiteOrigin Builder's repository for its development and tests: Foundation and its
 * development fixture, foundation-alt. They are not what reaches people: every theme, Foundation included, is installed
 * from the catalogue (PUBLISHED_THEMES in themes/index.ts), and siteorigin/builder#5017 takes them out of the Builder's
 * installer. The Builder's `npm run build:packs` imports this file, and only this file, by its path and the name
 * `BUNDLED_THEMES`, to build the releases it commits; so nothing reachable from here may import a theme not listed here
 * (themes/index.ts lists those), or anything through `@themes/*` (the Builder resolves only its own aliases and
 * relative paths).
 */
import type { AuthoredPack } from '@catalogue/pack';
import { FOUNDATION_PACK } from './foundation';
import { FOUNDATION_ALT_PACK } from './foundation-alt';

/** Foundation, then the development fixture that exercises theme switching against it. */
export const BUNDLED_THEMES: AuthoredPack[] = [FOUNDATION_PACK, FOUNDATION_ALT_PACK];
