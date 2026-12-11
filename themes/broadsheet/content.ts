/**
 * Broadsheet's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations and collection layouts, each kind in its own folder (docs/CONTENT.md). It ships no sample pictures:
 * every picture field starts empty, and every section reads complete without one.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { BROADSHEET_LAYOUTS } from './layouts';
import { BROADSHEET_PATTERNS } from './patterns';
import { BROADSHEET_KITS } from './kits';
import { BROADSHEET_VARIATIONS } from './variations';
import { BROADSHEET_COLLECTION_LAYOUTS } from './collections';
import { BROADSHEET_MEDIA } from './media';

export const BROADSHEET_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: BROADSHEET_LAYOUTS,
  patterns: BROADSHEET_PATTERNS,
  siteKits: BROADSHEET_KITS,
  styleVariations: BROADSHEET_VARIATIONS,
  collectionLayouts: BROADSHEET_COLLECTION_LAYOUTS,
  media: BROADSHEET_MEDIA,
  // What a new project or collection starts with when nobody chooses: the Review kit, and the Article layout for a new
  // blog's entries. No motion: a printed page does not move, so a new site starts still until its author chooses an
  // entrance in Site styles.
  defaults: { siteKit: 'review', entryLayout: 'article', motion: { entrance: 'none', speed: 'standard' } },
  // Broadsheet's components are its own design: a project reaches it from another theme by a redesign, not in place.
  switchFamily: 'broadsheet'
};
