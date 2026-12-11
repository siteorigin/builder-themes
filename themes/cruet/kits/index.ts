/** Cruet's site kits: complete demo websites for a restaurant, a café, a caterer and a food truck (docs/CONTENT.md). */
import type { SiteKit } from '@catalogue/content';
import { RESTAURANT_KIT } from './restaurant';
import { CAFE_KIT } from './cafe';
import { CATERER_KIT } from './caterer';
import { FOODTRUCK_KIT } from './foodtruck';

export const CRUET_KITS: SiteKit[] = [RESTAURANT_KIT, CAFE_KIT, CATERER_KIT, FOODTRUCK_KIT];
