import type { AuthoredPack } from '@catalogue/pack';
import { RONDO } from './pack';
import { loadComponents } from './components';

/** Rondo: every component a real Svelte component, read from `components/`. */
export const RONDO_PACK: AuthoredPack = RONDO.define(loadComponents());
