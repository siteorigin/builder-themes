/**
 * Broadsheet's collection layouts: Article, the entry layout a new blog starts with (`defaults.entryLayout`); Essay, the
 * same with a pull quote, for long pieces; and Index, the archive layout that lists a collection's entries.
 */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT, ESSAY_LAYOUT, INDEX_LAYOUT } from './article';

export const BROADSHEET_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, ESSAY_LAYOUT, INDEX_LAYOUT];
