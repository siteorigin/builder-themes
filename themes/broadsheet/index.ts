import type { AuthoredPack } from '@catalogue/pack';
import { BROADSHEET } from './pack';
import { loadComponents } from './components';

/** Broadsheet: every component a real Svelte component, read from `components/`. */
export const BROADSHEET_PACK: AuthoredPack = BROADSHEET.define(loadComponents());
