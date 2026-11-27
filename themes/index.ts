/**
 * The themes authored in this repository. `npm run build` builds them into the release files SiteOrigin Builder
 * loads; tests register them directly.
 */
import type { AuthoredPack } from '@catalogue/pack';
import { FOUNDATION } from './foundation/pack';
import { loadComponents } from './foundation/components';
import { makeAltPack } from './foundation-alt';

/** Foundation: every component a real Svelte component, read from `foundation/components/`. */
export const FOUNDATION_PACK: AuthoredPack = FOUNDATION.define(loadComponents());

/** Development-only: the same components with other tokens, for exercising theme switches. */
export const FOUNDATION_ALT_PACK: AuthoredPack = makeAltPack(FOUNDATION_PACK);

/** The shipped theme, then the development fixture that exercises theme switching against it. */
export const THEMES: AuthoredPack[] = [FOUNDATION_PACK, FOUNDATION_ALT_PACK];
