/**
 * Solway's collection layouts: what a collection's entries and index pages start with. The entry layouts read the
 * entry through `{ $entry: field }` and hide what an entry leaves empty; README.md lists the field names a kit's
 * collections declare for them. `article` is the default entry layout of a new blog.
 */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT } from './article';
import { SERVICE_ENTRY_LAYOUT } from './service-entry';
import { PERSON_ENTRY_LAYOUT } from './person-entry';
import { SERVICE_ARCHIVE_LAYOUT } from './service-archive';
import { PERSON_ARCHIVE_LAYOUT } from './person-archive';

export const SOLWAY_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, SERVICE_ENTRY_LAYOUT, PERSON_ENTRY_LAYOUT, SERVICE_ARCHIVE_LAYOUT, PERSON_ARCHIVE_LAYOUT];
