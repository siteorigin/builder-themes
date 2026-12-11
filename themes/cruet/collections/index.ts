/** Cruet's collection layouts: what a collection's entries start with. */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT } from './article';
import { EVENT_TYPE_LAYOUT } from './event-type';

export const CRUET_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, EVENT_TYPE_LAYOUT];
