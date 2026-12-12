/** Barrow's collection layouts: what a collection's entries start with, and how its index lists them. */
import type { CollectionLayout } from '@catalogue/content';
import { STORIES_LAYOUT, TITLES_LAYOUT } from './archive';
import { ARTICLE_LAYOUT } from './article';

export const BARROW_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, STORIES_LAYOUT, TITLES_LAYOUT];
