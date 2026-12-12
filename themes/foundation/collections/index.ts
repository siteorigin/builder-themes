/** Foundation's collection layouts: what a collection's entries and its index start with. */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT } from './article';
import { INDEX_LAYOUT } from './index-layout';

export const FOUNDATION_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, INDEX_LAYOUT];
