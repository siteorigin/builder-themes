/** Pavilion's collection layouts: the generic ones, then each kit's own. */
import type { CollectionLayout } from '@catalogue/content';
import { CHARITY_COLLECTION_LAYOUTS } from './charity';
import { COMMUNITY_FAITH_COLLECTION_LAYOUTS } from './community-faith';
import { TUTOR_COACH_COLLECTION_LAYOUTS } from './tutor-coach';
import { PRESCHOOL_DAYCARE_COLLECTION_LAYOUTS } from './preschool-daycare';
import { CONFERENCE_COLLECTION_LAYOUTS } from './conference';
import { PAVILION_GENERIC_COLLECTION_LAYOUTS } from './generic';

export const PAVILION_COLLECTION_LAYOUTS: CollectionLayout[] = [
  ...PAVILION_GENERIC_COLLECTION_LAYOUTS,
  ...CHARITY_COLLECTION_LAYOUTS,
  ...COMMUNITY_FAITH_COLLECTION_LAYOUTS,
  ...TUTOR_COACH_COLLECTION_LAYOUTS,
  ...PRESCHOOL_DAYCARE_COLLECTION_LAYOUTS,
  ...CONFERENCE_COLLECTION_LAYOUTS,
];
