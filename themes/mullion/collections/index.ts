/** Mullion's collection layouts: what a collection's entries start with (docs/CONTENT.md). */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT } from './article';
import { ARTICLE_INDEX_LAYOUT, ARTWORK_INDEX_LAYOUT, PROJECT_INDEX_LAYOUT, ROOM_INDEX_LAYOUT, WORK_INDEX_LAYOUT } from './index-layouts';
import { ARTWORK_LAYOUT, PALETTE_LAYOUT, PROJECT_LAYOUT, ROOM_LAYOUT, SERVICE_LAYOUT, SESSION_LAYOUT } from './project';
import { STUDY_LAYOUT } from './study';

export const MULLION_COLLECTION_LAYOUTS: CollectionLayout[] = [
  PROJECT_LAYOUT,
  STUDY_LAYOUT,
  SESSION_LAYOUT,
  ARTWORK_LAYOUT,
  ROOM_LAYOUT,
  PALETTE_LAYOUT,
  SERVICE_LAYOUT,
  ARTICLE_LAYOUT,
  PROJECT_INDEX_LAYOUT,
  ROOM_INDEX_LAYOUT,
  WORK_INDEX_LAYOUT,
  ARTWORK_INDEX_LAYOUT,
  ARTICLE_INDEX_LAYOUT
];
