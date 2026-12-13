/**
 * Solway's collection layouts: what a collection's entries and index pages start with. The entry layouts read the
 * entry through `{ $entry: field }` and hide what an entry leaves empty; README.md lists the field names a kit's
 * collections declare for them. `article` is the default entry layout of a new blog.
 */
import type { CollectionLayout } from '@catalogue/content';
import { JOURNAL_LAYOUT } from './journal';
import { ARTICLE_LAYOUT } from './article';
import { SERVICE_ENTRY_LAYOUT, SERVICE_ENTRY_SPLIT_LAYOUT, SERVICE_ENTRY_CENTERED_LAYOUT, SERVICE_ENTRY_HEADLINE_LAYOUT, SERVICE_ENTRY_MEDIA_LAYOUT } from './service-entry';
import { PERSON_ENTRY_LAYOUT, PERSON_ENTRY_CENTERED_LAYOUT, PERSON_ENTRY_MEDIA_LAYOUT, PERSON_ENTRY_SPLIT_LAYOUT } from './person-entry';
import { SERVICE_ARCHIVE_LAYOUT, SERVICE_LIST_LAYOUT } from './service-archive';
import { PERSON_ARCHIVE_LAYOUT } from './person-archive';
import { SERVICE_CARDS_LAYOUT, SERVICE_CENTERED_LAYOUT, SERVICE_ROWS_LAYOUT } from './service-indexes';
import { PERSON_CENTERED_LAYOUT, PERSON_PORTRAITS_LAYOUT, PERSON_ROSTER_EVERYDAY_LAYOUT, PERSON_ROSTER_LAYOUT } from './person-indexes';

export const SOLWAY_COLLECTION_LAYOUTS: CollectionLayout[] = [
  ARTICLE_LAYOUT,
  JOURNAL_LAYOUT,
  SERVICE_ENTRY_LAYOUT,
  SERVICE_ENTRY_SPLIT_LAYOUT,
  SERVICE_ENTRY_MEDIA_LAYOUT,
  SERVICE_ENTRY_CENTERED_LAYOUT,
  SERVICE_ENTRY_HEADLINE_LAYOUT,
  PERSON_ENTRY_LAYOUT,
  PERSON_ENTRY_MEDIA_LAYOUT,
  PERSON_ENTRY_SPLIT_LAYOUT,
  PERSON_ENTRY_CENTERED_LAYOUT,
  SERVICE_ARCHIVE_LAYOUT,
  SERVICE_LIST_LAYOUT,
  SERVICE_CARDS_LAYOUT,
  SERVICE_CENTERED_LAYOUT,
  SERVICE_ROWS_LAYOUT,
  PERSON_ARCHIVE_LAYOUT,
  PERSON_ROSTER_LAYOUT,
  PERSON_ROSTER_EVERYDAY_LAYOUT,
  PERSON_CENTERED_LAYOUT,
  PERSON_PORTRAITS_LAYOUT
];
