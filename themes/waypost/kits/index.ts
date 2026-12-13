/**
 * Waypost's site kits: six complete demo sites for places people stay in, tour or buy, each with an opening of its own
 * and a look no other kit uses (Alder House: Countryside; Seaward Cottage: Coastal; Open Trail: Headland;
 * Harbour & Hill: City Residence; Stonewater: Slate,
 * Tern Quay: the limestone base palette). New project selects Alder House first.
 */
import type { SiteKit } from '@catalogue/content';
import { ALDER_HOUSE_KIT } from './alder-house';
import { SEAWARD_COTTAGE_KIT } from './seaward-cottage';
import { OPEN_TRAIL_KIT } from './open-trail';
import { HARBOUR_HILL_KIT } from './harbour-hill';
import { STONEWATER_KIT } from './stonewater';
import { TERN_QUAY_KIT } from './tern-quay';

export const WAYPOST_KITS: SiteKit[] = [ALDER_HOUSE_KIT, SEAWARD_COTTAGE_KIT, OPEN_TRAIL_KIT, HARBOUR_HILL_KIT, STONEWATER_KIT, TERN_QUAY_KIT];
