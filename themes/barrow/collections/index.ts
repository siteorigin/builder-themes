/** Barrow's collection layouts: what a collection's entries start with, and how its index lists them. */
import type { CollectionLayout } from '@catalogue/content';
import { COLUMN_LAYOUT, STORIES_LAYOUT, TITLES_LAYOUT, WINDOWS_LAYOUT } from './archive';
import { ARTICLE_LAYOUT } from './article';
import { GUIDE_LAYOUTS } from './guide';

export const BARROW_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, ...GUIDE_LAYOUTS, STORIES_LAYOUT, TITLES_LAYOUT, WINDOWS_LAYOUT, COLUMN_LAYOUT];
