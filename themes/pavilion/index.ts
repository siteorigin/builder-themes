import type { AuthoredPack } from '@catalogue/pack';
import { PAVILION } from './pack';
import { loadComponents } from './components';

/** Pavilion: every component a real Svelte component, read from `components/`. */
export const PAVILION_PACK: AuthoredPack = PAVILION.define(loadComponents());
