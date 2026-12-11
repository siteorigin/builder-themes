/** Mullion's collection layouts: what a collection's entries start with (docs/CONTENT.md). */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT } from './article';
import { ARTWORK_LAYOUT, PROJECT_LAYOUT } from './project';

export const MULLION_COLLECTION_LAYOUTS: CollectionLayout[] = [PROJECT_LAYOUT, ARTWORK_LAYOUT, ARTICLE_LAYOUT];
