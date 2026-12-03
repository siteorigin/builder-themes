/**
 * Every theme authored in this repository: the bundled ones (bundled.ts), then the private, paid ones, which stay in
 * this repository and are built separately. `npm run build` builds them all into the release files SiteOrigin Builder
 * loads; the tests and scripts here read them from this list. `npm run new-theme` adds a theme to PRIVATE_THEMES.
 */
import type { AuthoredPack } from '@catalogue/pack';
import { BUNDLED_THEMES } from './bundled';

export { BUNDLED_THEMES };
export { FOUNDATION_PACK } from './foundation';
export { FOUNDATION_ALT_PACK } from './foundation-alt';

/** The private themes, sold rather than bundled. `npm run new-theme` adds each new one on a line of its own. */
export const PRIVATE_THEMES: AuthoredPack[] = [
];

/** Themes whose components are another theme's, adopted unchanged: their sources and fixtures are that theme's. */
export const ADOPTED_COMPONENTS: Record<string, string> = { 'foundation-alt': 'foundation' };

/** Every theme: bundled, then private. */
export const THEMES: AuthoredPack[] = [...BUNDLED_THEMES, ...PRIVATE_THEMES];
