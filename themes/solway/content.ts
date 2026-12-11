/**
 * Solway's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder. All empty to
 * start with; docs/CONTENT.md says how each is written.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { SOLWAY_LAYOUTS } from './layouts';
import { SOLWAY_PATTERNS } from './patterns';
import { SOLWAY_KITS } from './kits';
import { SOLWAY_VARIATIONS } from './variations';
import { SOLWAY_COLLECTION_LAYOUTS } from './collections';
import { SOLWAY_MEDIA } from './media';

export const SOLWAY_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: SOLWAY_LAYOUTS,
  patterns: SOLWAY_PATTERNS,
  siteKits: SOLWAY_KITS,
  styleVariations: SOLWAY_VARIATIONS,
  collectionLayouts: SOLWAY_COLLECTION_LAYOUTS,
  media: SOLWAY_MEDIA,
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first and the
  // entry layout a new blog starts with, once the theme has them.
  defaults: {}
};
