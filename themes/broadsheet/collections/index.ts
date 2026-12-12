/**
 * Broadsheet's collection layouts: Article, the entry layout a new blog starts with (`defaults.entryLayout`); Essay, a
 * title page for long pieces; Letter with a print, a letter on its own sheet; Report, led by its key figure; Index, the archive
 * layout that lists a collection's entries; Index with pictures, an exhibition of them; Findings, each report by its key
 * figure; and Contents page, a magazine's own, by page number.
 */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT, CONTENTS_LAYOUT, ESSAY_LAYOUT, FINDINGS_LAYOUT, INDEX_LAYOUT, PRINT_LETTER_LAYOUT, PRINTS_LAYOUT, REPORT_LAYOUT } from './article';

export const BROADSHEET_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, ESSAY_LAYOUT, PRINT_LETTER_LAYOUT, REPORT_LAYOUT, INDEX_LAYOUT, PRINTS_LAYOUT, CONTENTS_LAYOUT, FINDINGS_LAYOUT];
