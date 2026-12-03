import type { AuthoredPack } from '@catalogue/pack';
import { FOUNDATION } from './pack';
import { loadComponents } from './components';

/** Foundation: every component a real Svelte component, read from `components/`. */
export const FOUNDATION_PACK: AuthoredPack = FOUNDATION.define(loadComponents());
