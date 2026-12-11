/** Purlin's collection layouts: what a collection's entries start with (a service, a finished job, a short note). */
import type { CollectionLayout } from '@catalogue/content';
import { NOTE_LAYOUT, PROJECT_LAYOUT, SERVICE_LAYOUT } from './detail';

export const PURLIN_COLLECTION_LAYOUTS: CollectionLayout[] = [SERVICE_LAYOUT, PROJECT_LAYOUT, NOTE_LAYOUT];
