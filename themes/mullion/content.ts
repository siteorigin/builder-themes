/**
 * Mullion's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder.
 * docs/CONTENT.md says how each is written.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { MULLION_LAYOUTS } from './layouts';
import { MULLION_PATTERNS } from './patterns';
import { MULLION_KITS } from './kits';
import { MULLION_VARIATIONS } from './variations';
import { MULLION_COLLECTION_LAYOUTS } from './collections';
import { MULLION_MEDIA } from './media';

export const MULLION_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: MULLION_LAYOUTS,
  patterns: MULLION_PATTERNS,
  siteKits: MULLION_KITS,
  styleVariations: MULLION_VARIATIONS,
  collectionLayouts: MULLION_COLLECTION_LAYOUTS,
  media: MULLION_MEDIA,
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first, the
  // entry layout a new blog starts with, and the quiet entrance the theme was designed with.
  defaults: { siteKit: 'mullion-photographer', entryLayout: 'article', motion: { entrance: 'fade', speed: 'standard' } }
};
