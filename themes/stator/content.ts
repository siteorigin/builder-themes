/**
 * Stator's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder. All empty to
 * start with; docs/CONTENT.md says how each is written.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { STATOR_LAYOUTS } from './layouts';
import { STATOR_PATTERNS } from './patterns';
import { STATOR_KITS } from './kits';
import { STATOR_VARIATIONS } from './variations';
import { STATOR_COLLECTION_LAYOUTS } from './collections';
import { STATOR_MEDIA } from './media';

export const STATOR_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: STATOR_LAYOUTS,
  patterns: STATOR_PATTERNS,
  siteKits: STATOR_KITS,
  styleVariations: STATOR_VARIATIONS,
  collectionLayouts: STATOR_COLLECTION_LAYOUTS,
  media: STATOR_MEDIA,
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first and the
  // entry layout a new blog starts with, once the theme has them.
  defaults: { siteKit: 'saas-product', entryLayout: 'article' }
};
