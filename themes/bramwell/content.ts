/**
 * Bramwell's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder. docs/CONTENT.md
 * says how each is written.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { BRAMWELL_LAYOUTS } from './layouts';
import { BRAMWELL_PATTERNS } from './patterns';
import { BRAMWELL_KITS } from './kits';
import { BRAMWELL_VARIATIONS } from './variations';
import { BRAMWELL_COLLECTION_LAYOUTS } from './collections';
import { BRAMWELL_MEDIA } from './media';

export const BRAMWELL_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: BRAMWELL_LAYOUTS,
  patterns: BRAMWELL_PATTERNS,
  siteKits: BRAMWELL_KITS,
  styleVariations: BRAMWELL_VARIATIONS,
  collectionLayouts: BRAMWELL_COLLECTION_LAYOUTS,
  media: BRAMWELL_MEDIA,
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first, the
  // entry layout a new blog starts with (the editorial one of the law kit), and Bramwell's quiet fade-in entrance.
  defaults: { siteKit: 'consultant', entryLayout: 'law-firm-insight-entry', motion: { entrance: 'fade', speed: 'standard' } }
};
