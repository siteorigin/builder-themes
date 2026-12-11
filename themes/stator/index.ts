import type { AuthoredPack } from '@catalogue/pack';
import { STATOR } from './pack';
import { loadComponents } from './components';

/** Stator: every component a real Svelte component, read from `components/`. */
export const STATOR_PACK: AuthoredPack = STATOR.define(loadComponents());
