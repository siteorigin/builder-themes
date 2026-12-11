/**
 * Pavilion's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder. All empty to
 * start with; docs/CONTENT.md says how each is written.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { PAVILION_LAYOUTS } from './layouts';
import { PAVILION_PATTERNS } from './patterns';
import { PAVILION_KITS } from './kits';
import { PAVILION_VARIATIONS } from './variations';
import { PAVILION_COLLECTION_LAYOUTS } from './collections';
import { PAVILION_MEDIA } from './media';

export const PAVILION_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: PAVILION_LAYOUTS,
  patterns: PAVILION_PATTERNS,
  siteKits: PAVILION_KITS,
  styleVariations: PAVILION_VARIATIONS,
  collectionLayouts: PAVILION_COLLECTION_LAYOUTS,
  media: PAVILION_MEDIA,
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first and the
  // entry layout a new blog starts with, once the theme has them.
  defaults: { siteKit: 'charity', entryLayout: 'detail', motion: { entrance: 'lift', speed: 'standard' } }
};
