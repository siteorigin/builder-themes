import type { AuthoredPack } from '@catalogue/pack';
import { BARROW } from './pack';
import { loadComponents } from './components';

/** Barrow: every component a real Svelte component, read from `components/`. */
export const BARROW_PACK: AuthoredPack = BARROW.define(loadComponents());
