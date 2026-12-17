/** Foundation's collection layouts: what a collection's entries and its index start with. */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT } from './article';
import { INDEX_LAYOUT } from './index-layout';
import { NOTEBOOK_LAYOUT, SPREAD_LAYOUT } from './notebook';
import { ROOMS_LAYOUT } from './rooms';

export const FOUNDATION_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, INDEX_LAYOUT, NOTEBOOK_LAYOUT, SPREAD_LAYOUT, ROOMS_LAYOUT];
