import type { AuthoredPack } from '@catalogue/pack';
import { MULLION } from './pack';
import { loadComponents } from './components';

/** Mullion: every component a real Svelte component, read from `components/`. */
export const MULLION_PACK: AuthoredPack = MULLION.define(loadComponents());
