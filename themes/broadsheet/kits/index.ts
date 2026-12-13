/**
 * Broadsheet's site kits: complete starting websites for a publication. Review, a quarterly of long essays, is the one
 * New project selects first; Newsletter is a weekly email letter by one writer; Institute a small research group; Weekly a
 * local paper, in the quiet look Broadsheet was first published in.
 */
import type { SiteKit } from '@catalogue/content';
import { REVIEW_KIT } from './review';
import { NEWSLETTER_KIT } from './newsletter';
import { INSTITUTE_KIT } from './institute';
import { WEEKLY_KIT } from './weekly';

export const BROADSHEET_KITS: SiteKit[] = [REVIEW_KIT, NEWSLETTER_KIT, INSTITUTE_KIT, WEEKLY_KIT];
