/**
 * The bundled themes: free, open source (MIT-0), shipped inside SiteOrigin Builder. The Builder's `npm run build:packs`
 * imports this file, and only this file, to build the releases it commits; so nothing reachable from here may import
 * a theme that is not bundled (themes/index.ts lists those), or anything through `@themes/*` (the Builder resolves
 * only its own aliases and relative paths).
 */
import type { AuthoredPack } from '@catalogue/pack';
import { FOUNDATION_PACK } from './foundation';
import { FOUNDATION_ALT_PACK } from './foundation-alt';

/** Foundation, then the development fixture that exercises theme switching against it. */
export const BUNDLED_THEMES: AuthoredPack[] = [FOUNDATION_PACK, FOUNDATION_ALT_PACK];
