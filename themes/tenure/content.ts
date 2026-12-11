/**
 * Tenure's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder. All empty to
 * start with; docs/CONTENT.md says how each is written.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { TENURE_LAYOUTS } from './layouts';
import { TENURE_PATTERNS } from './patterns';
import { TENURE_KITS } from './kits';
import { TENURE_VARIATIONS } from './variations';
import { TENURE_COLLECTION_LAYOUTS } from './collections';
import { TENURE_MEDIA } from './media';

export const TENURE_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: TENURE_LAYOUTS,
  patterns: TENURE_PATTERNS,
  siteKits: TENURE_KITS,
  styleVariations: TENURE_VARIATIONS,
  collectionLayouts: TENURE_COLLECTION_LAYOUTS,
  media: TENURE_MEDIA,
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first and the
  // entry layout a new blog starts with, once the theme has them.
  defaults: {}
};
