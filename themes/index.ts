/**
 * Every theme authored in this repository, in one of three states:
 *
 * - **bundled** (bundled.ts): Foundation and its development fixture, built into SiteOrigin Builder by its
 *   `npm run build:packs`;
 * - **published**: finished themes, each built and signed as a `.sopack` by `npm run sopack` and listed in the
 *   catalogue the Builder installs themes from;
 * - **in progress**: themes still being made, built and tested here and never published.
 *
 * `npm run build` builds them all; the tests and scripts here read them from these lists. `npm run new-theme` adds a
 * theme to IN_PROGRESS_THEMES, and a finished one is moved, line and all, into PUBLISHED_THEMES.
 */
import type { AuthoredPack } from '@catalogue/pack';
import { BUNDLED_THEMES } from './bundled';
import { BROADSHEET_PACK } from './broadsheet';

export { BUNDLED_THEMES };
export { FOUNDATION_PACK } from './foundation';
export { FOUNDATION_ALT_PACK } from './foundation-alt';

/**
 * The published themes: `npm test` holds each, as it holds every bundled one, to everything SiteOrigin Builder requires
 * of a theme it offers (shared/builder-requirements.ts), and `npm run sopack` builds, signs and checks each one's
 * release for the catalogue. One theme a line.
 */
export const PUBLISHED_THEMES: AuthoredPack[] = [
];

/** The themes in progress, never published. `npm run new-theme` adds each new one on a line of its own. */
export const IN_PROGRESS_THEMES: AuthoredPack[] = [
  BROADSHEET_PACK,
];

/** Themes whose components are another theme's, adopted unchanged: their sources and fixtures are that theme's. */
export const ADOPTED_COMPONENTS: Record<string, string> = { 'foundation-alt': 'foundation' };

/** Every theme: bundled, then published, then in progress. */
export const THEMES: AuthoredPack[] = [...BUNDLED_THEMES, ...PUBLISHED_THEMES, ...IN_PROGRESS_THEMES];

/** The themes that reach the Builder, held to everything it requires: every bundled theme, then every published one. */
export const READY_THEMES: AuthoredPack[] = [...BUNDLED_THEMES, ...PUBLISHED_THEMES];
