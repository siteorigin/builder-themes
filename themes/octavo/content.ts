/**
 * Octavo's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder. All empty to
 * start with; docs/CONTENT.md says how each is written.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { OCTAVO_LAYOUTS } from './layouts';
import { OCTAVO_PATTERNS } from './patterns';
import { OCTAVO_KITS } from './kits';
import { OCTAVO_VARIATIONS } from './variations';
import { OCTAVO_COLLECTION_LAYOUTS } from './collections';
import { OCTAVO_MEDIA } from './media';

export const OCTAVO_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: OCTAVO_LAYOUTS,
  patterns: OCTAVO_PATTERNS,
  siteKits: OCTAVO_KITS,
  styleVariations: OCTAVO_VARIATIONS,
  collectionLayouts: OCTAVO_COLLECTION_LAYOUTS,
  media: OCTAVO_MEDIA,
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first and the
  // entry layout a new blog starts with, once the theme has them.
  defaults: { siteKit: 'niche-publication', entryLayout: 'article', motion: { entrance: 'none', speed: 'standard' } }
};
