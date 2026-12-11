/**
 * Purlin's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder. All empty to
 * start with; docs/CONTENT.md says how each is written.
 */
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
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first and the
  // entry layout a new blog starts with, once the theme has them.
  defaults: { siteKit: 'harbour-plumbing', entryLayout: 'note' }
};
