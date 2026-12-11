import type { AuthoredPack } from '@catalogue/pack';
import { OCTAVO } from './pack';
import { loadComponents } from './components';

/** Octavo: every component a real Svelte component, read from `components/`. */
export const OCTAVO_PACK: AuthoredPack = OCTAVO.define(loadComponents());
