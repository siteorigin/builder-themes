/** Purlin's collection layouts: what a collection's entries start with (a service, a finished job, a short note) and how a collection of finished jobs or of notes is listed. */
import type { CollectionLayout } from '@catalogue/content';
import { NOTE_LAYOUT, NOTES_ARCHIVE_LAYOUT, NOTES_LABELS_LAYOUT, PROJECT_LAYOUT, PROJECT_LIT_LAYOUT, SERVICE_BOOKING_LAYOUT, SERVICE_CALLOUT_LAYOUT, SERVICE_SYSTEM_LAYOUT, SERVICE_LAYOUT, WORK_ARCHIVE_LAYOUT } from './detail';

export const PURLIN_COLLECTION_LAYOUTS: CollectionLayout[] = [SERVICE_LAYOUT, SERVICE_CALLOUT_LAYOUT, SERVICE_SYSTEM_LAYOUT, SERVICE_BOOKING_LAYOUT, PROJECT_LAYOUT, PROJECT_LIT_LAYOUT, NOTE_LAYOUT, WORK_ARCHIVE_LAYOUT, NOTES_ARCHIVE_LAYOUT, NOTES_LABELS_LAYOUT];
