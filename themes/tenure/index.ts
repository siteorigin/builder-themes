import type { AuthoredPack } from '@catalogue/pack';
import { TENURE } from './pack';
import { loadComponents } from './components';

/** Tenure: every component a real Svelte component, read from `components/`. */
export const TENURE_PACK: AuthoredPack = TENURE.define(loadComponents());
