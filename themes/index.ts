/**
 * Every theme authored in this repository: the bundled ones (bundled.ts), then the private, paid ones, which stay in
 * this repository and are built separately. `npm run build` builds them all into the release files SiteOrigin Builder
 * loads; the tests and scripts here read them from this list. `npm run new-theme` adds a theme to PRIVATE_THEMES.
 */
import type { AuthoredPack } from '@catalogue/pack';
import { BUNDLED_THEMES } from './bundled';
import { BROADSHEET_PACK } from './broadsheet';

export { BUNDLED_THEMES };
export { FOUNDATION_PACK } from './foundation';
export { FOUNDATION_ALT_PACK } from './foundation-alt';

/** The private themes, sold rather than bundled. `npm run new-theme` adds each new one on a line of its own. */
export const PRIVATE_THEMES: AuthoredPack[] = [
  BROADSHEET_PACK,
];

/** Themes whose components are another theme's, adopted unchanged: their sources and fixtures are that theme's. */
export const ADOPTED_COMPONENTS: Record<string, string> = { 'foundation-alt': 'foundation' };

/**
 * The private themes finished and ready to ship, by ID. `npm test` holds a ready theme, as it holds every bundled one, to
 * everything SiteOrigin Builder requires of a theme it ships (shared/builder-requirements.ts): the Builder's own release
 * checks, and the components and page layouts it asks a site's theme for by name. Mark a theme ready here once it has
 * them all; one in progress needn't.
 */
export const READY_PRIVATE_THEME_IDS: string[] = [];

/** Every theme: bundled, then private. */
export const THEMES: AuthoredPack[] = [...BUNDLED_THEMES, ...PRIVATE_THEMES];

/** The themes ready to ship: every bundled theme, then the private ones marked ready, in the order they are listed. */
export function readyThemes<T extends { id: string }>(bundled: readonly T[], privateThemes: readonly T[], readyIds: readonly string[]): T[] {
  return [...bundled, ...privateThemes.filter((t) => readyIds.includes(t.id))];
}

/** The themes held to everything the Builder requires. */
export const READY_THEMES: AuthoredPack[] = readyThemes(BUNDLED_THEMES, PRIVATE_THEMES, READY_PRIVATE_THEME_IDS);
