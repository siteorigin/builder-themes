/** Pavilion's site kits: one file each (docs/CONTENT.md). */
import type { SiteKit } from '@catalogue/content';
import { CHARITY_KIT } from './charity';
import { COMMUNITY_FAITH_KIT } from './community-faith';
import { TUTOR_COACH_KIT } from './tutor-coach';
import { PRESCHOOL_DAYCARE_KIT } from './preschool-daycare';
import { CONFERENCE_KIT } from './conference';

export const PAVILION_KITS: SiteKit[] = [CHARITY_KIT, COMMUNITY_FAITH_KIT, TUTOR_COACH_KIT, PRESCHOOL_DAYCARE_KIT, CONFERENCE_KIT];
