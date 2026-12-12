/**
 * Broadsheet's collection layouts: Article, the entry layout a new blog starts with (`defaults.entryLayout`); Essay, the
 * same with a pull quote, for long pieces; Letter with a print, the title beside the entry's picture; Index, the archive
 * layout that lists a collection's entries; and Index with pictures, the same with each entry's picture under its date.
 */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT, ESSAY_LAYOUT, INDEX_LAYOUT, PRINT_LETTER_LAYOUT, PRINTS_LAYOUT } from './article';

export const BROADSHEET_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, ESSAY_LAYOUT, PRINT_LETTER_LAYOUT, INDEX_LAYOUT, PRINTS_LAYOUT];
