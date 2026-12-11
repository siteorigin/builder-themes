/**
 * Barrow's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder (docs/CONTENT.md).
 * Barrow is an independent theme: it declares no switch family, so a project reaches it by Redesign.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { BARROW_LAYOUTS } from './layouts';
import { BARROW_PATTERNS } from './patterns';
import { BARROW_KITS } from './kits';
import { BARROW_VARIATIONS } from './variations';
import { BARROW_COLLECTION_LAYOUTS } from './collections';
import { BARROW_MEDIA } from './media';

export const BARROW_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: BARROW_LAYOUTS,
  patterns: BARROW_PATTERNS,
  siteKits: BARROW_KITS,
  styleVariations: BARROW_VARIATIONS,
  collectionLayouts: BARROW_COLLECTION_LAYOUTS,
  media: BARROW_MEDIA,
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first and the
  // entry layout a new blog starts with, once the theme has them.
  defaults: { siteKit: 'alder-thread', motion: { entrance: 'none', speed: 'standard' } }
};
