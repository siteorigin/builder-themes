import type { AuthoredPack } from '@catalogue/pack';
import { SOLWAY } from './pack';
import { loadComponents } from './components';

/** Solway: every component a real Svelte component, read from `components/`. */
export const SOLWAY_PACK: AuthoredPack = SOLWAY.define(loadComponents());
