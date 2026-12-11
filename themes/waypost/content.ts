/**
 * Waypost's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder. All empty to
 * start with; docs/CONTENT.md says how each is written.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { WAYPOST_LAYOUTS } from './layouts';
import { WAYPOST_PATTERNS } from './patterns';
import { WAYPOST_KITS } from './kits';
import { WAYPOST_VARIATIONS } from './variations';
import { WAYPOST_COLLECTION_LAYOUTS } from './collections';
import { WAYPOST_MEDIA } from './media';

export const WAYPOST_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: WAYPOST_LAYOUTS,
  patterns: WAYPOST_PATTERNS,
  siteKits: WAYPOST_KITS,
  styleVariations: WAYPOST_VARIATIONS,
  collectionLayouts: WAYPOST_COLLECTION_LAYOUTS,
  media: WAYPOST_MEDIA,
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first and the
  // entry layout a new blog starts with, once the theme has them.
  defaults: { siteKit: 'alder-house', entryLayout: 'article', motion: { entrance: 'fade', speed: 'standard' } }
};
