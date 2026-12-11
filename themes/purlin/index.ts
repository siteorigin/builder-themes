import type { AuthoredPack } from '@catalogue/pack';
import { PURLIN } from './pack';
import { loadComponents } from './components';

/** Purlin: every component a real Svelte component, read from `components/`. */
export const PURLIN_PACK: AuthoredPack = PURLIN.define(loadComponents());
