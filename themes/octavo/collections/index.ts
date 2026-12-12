/** Octavo's collection layouts: how an entry's page is laid out (docs/CONTENT.md). */
import type { CollectionLayout } from '@catalogue/content';
import { ARTICLE_LAYOUT, BOOK_LAYOUT, CONTRIBUTED_ARTICLE_LAYOUT, EDITION_LAYOUT, EPISODE_LAYOUT, EVENT_LAYOUT, GUEST_LAYOUT, PERSON_LAYOUT } from './entries';

export const OCTAVO_COLLECTION_LAYOUTS: CollectionLayout[] = [ARTICLE_LAYOUT, CONTRIBUTED_ARTICLE_LAYOUT, EPISODE_LAYOUT, EDITION_LAYOUT, BOOK_LAYOUT, EVENT_LAYOUT, PERSON_LAYOUT, GUEST_LAYOUT];
