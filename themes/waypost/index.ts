import type { AuthoredPack } from '@catalogue/pack';
import { WAYPOST } from './pack';
import { loadComponents } from './components';

/** Waypost: every component a real Svelte component, read from `components/`. */
export const WAYPOST_PACK: AuthoredPack = WAYPOST.define(loadComponents());
