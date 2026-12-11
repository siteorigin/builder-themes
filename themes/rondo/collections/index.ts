/** Rondo's collection layouts: the article a new collection starts with, and how each kit's entries (projects, cases, celebrations) are laid out. */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT } from './article';
import { BRANDING_AGENCY_COLLECTION_LAYOUTS } from './branding-agency';
import { DIGITAL_MARKETING_COLLECTION_LAYOUTS } from './digital-marketing';
import { FREELANCE_DESIGNER_COLLECTION_LAYOUTS } from './freelance-designer';
import { VIDEO_PRODUCTION_COLLECTION_LAYOUTS } from './video-production';
import { WEDDING_PLANNER_COLLECTION_LAYOUTS } from './wedding-planner';

export const RONDO_COLLECTION_LAYOUTS: CollectionLayout[] = [
  ARTICLE_LAYOUT,
  ...BRANDING_AGENCY_COLLECTION_LAYOUTS,
  ...DIGITAL_MARKETING_COLLECTION_LAYOUTS,
  ...FREELANCE_DESIGNER_COLLECTION_LAYOUTS,
  ...VIDEO_PRODUCTION_COLLECTION_LAYOUTS,
  ...WEDDING_PLANNER_COLLECTION_LAYOUTS,
];
