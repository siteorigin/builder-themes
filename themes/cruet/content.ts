/**
 * Cruet's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder. All empty to
 * start with; docs/CONTENT.md says how each is written.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { CRUET_LAYOUTS } from './layouts';
import { CRUET_PATTERNS } from './patterns';
import { CRUET_KITS } from './kits';
import { CRUET_VARIATIONS } from './variations';
import { CRUET_COLLECTION_LAYOUTS } from './collections';
import { CRUET_MEDIA } from './media';

export const CRUET_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: CRUET_LAYOUTS,
  patterns: CRUET_PATTERNS,
  siteKits: CRUET_KITS,
  styleVariations: CRUET_VARIATIONS,
  collectionLayouts: CRUET_COLLECTION_LAYOUTS,
  media: CRUET_MEDIA,
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first and the
  // entry layout a new blog starts with, once the theme has them.
  defaults: { siteKit: 'juniper-table', entryLayout: 'article' }
};
