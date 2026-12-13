/** Cruet's collection layouts: what a collection's entries start with, and how its index lists them. */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT } from './article';
import { EVENT_TYPES_LAYOUT, EVENT_TYPE_LAYOUT } from './event-type';
import { NOTICES_LAYOUT, NOTICE_LAYOUT } from './notice';
import { SPECIAL_LAYOUT, SPECIALS_LAYOUT } from './special';

export const CRUET_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, EVENT_TYPE_LAYOUT, EVENT_TYPES_LAYOUT, NOTICE_LAYOUT, NOTICES_LAYOUT, SPECIAL_LAYOUT, SPECIALS_LAYOUT];
