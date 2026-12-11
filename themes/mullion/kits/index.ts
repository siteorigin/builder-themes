/** Mullion's site kits: complete demo websites, each a fictional business with its own work (docs/CONTENT.md). */
import type { SiteKit } from '@catalogue/content';
import { PHOTOGRAPHER_KIT } from './photographer';
import { ARCHITECT_KIT } from './architect';
import { INTERIORS_KIT } from './interiors';
import { ARTIST_KIT } from './artist';

export const MULLION_KITS: SiteKit[] = [PHOTOGRAPHER_KIT, ARCHITECT_KIT, INTERIORS_KIT, ARTIST_KIT];
