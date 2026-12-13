/**
 * Rondo's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder.
 * work.ts supplies the sample sections used by both layouts and patterns.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { RONDO_LAYOUTS } from './layouts';
import { RONDO_PATTERNS } from './patterns';
import { RONDO_KITS } from './kits';
import { RONDO_VARIATIONS } from './variations';
import { RONDO_COLLECTION_LAYOUTS } from './collections';
import { RONDO_MEDIA } from './media';

export const RONDO_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: RONDO_LAYOUTS,
  patterns: RONDO_PATTERNS,
  siteKits: RONDO_KITS,
  styleVariations: RONDO_VARIATIONS,
  collectionLayouts: RONDO_COLLECTION_LAYOUTS,
  media: RONDO_MEDIA,
  // A new project starts from the branding studio kit, a new collection's entries from the article layout, with
  // sections lifting in at the standard pace until the author changes it.
  defaults: { siteKit: 'branding-agency', entryLayout: 'article', motion: { entrance: 'lift', speed: 'standard' } }
};
