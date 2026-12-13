/** Pages, sections, kits and sample pictures offered alongside the components. */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { PURLIN_LAYOUTS } from './layouts';
import { PURLIN_PATTERNS } from './patterns';
import { PURLIN_KITS } from './kits';
import { PURLIN_VARIATIONS } from './variations';
import { PURLIN_COLLECTION_LAYOUTS } from './collections';
import { PURLIN_MEDIA } from './media';

export const PURLIN_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: PURLIN_LAYOUTS,
  patterns: PURLIN_PATTERNS,
  siteKits: PURLIN_KITS,
  styleVariations: PURLIN_VARIATIONS,
  collectionLayouts: PURLIN_COLLECTION_LAYOUTS,
  media: PURLIN_MEDIA,
  defaults: { siteKit: 'harbour-plumbing', entryLayout: 'note' }
};
