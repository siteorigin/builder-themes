import type { AuthoredPack } from '@catalogue/pack';
import { CRUET } from './pack';
import { loadComponents } from './components';

/** Cruet: every component a real Svelte component, read from `components/`. */
export const CRUET_PACK: AuthoredPack = CRUET.define(loadComponents());
