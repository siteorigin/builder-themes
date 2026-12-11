/** Pavilion's sample media: one file each per kit, plus the shared ones. NOTICE.md covers them all. */
import type { PackMediaSource } from '@catalogue/pack';
import { CHARITY_MEDIA } from './charity';
import { COMMUNITY_FAITH_MEDIA } from './community-faith';
import { TUTOR_COACH_MEDIA } from './tutor-coach';
import { PRESCHOOL_DAYCARE_MEDIA } from './preschool-daycare';
import { CONFERENCE_MEDIA } from './conference';

export const PAVILION_MEDIA: PackMediaSource[] = [
  ...CHARITY_MEDIA,
  ...COMMUNITY_FAITH_MEDIA,
  ...TUTOR_COACH_MEDIA,
  ...PRESCHOOL_DAYCARE_MEDIA,
  ...CONFERENCE_MEDIA,
];
