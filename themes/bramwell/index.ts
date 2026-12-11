import type { AuthoredPack } from '@catalogue/pack';
import { BRAMWELL } from './pack';
import { loadComponents } from './components';

/** Bramwell: every component a real Svelte component, read from `components/`. */
export const BRAMWELL_PACK: AuthoredPack = BRAMWELL.define(loadComponents());
