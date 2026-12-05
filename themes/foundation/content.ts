/**
 * Foundation's content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, the collection layout a blog starts with, and the sample pictures they show.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { FOUNDATION_LAYOUTS } from './layouts';
import { FOUNDATION_PATTERNS } from './patterns';
import { FOUNDATION_KITS } from './kits';
import { FOUNDATION_VARIATIONS } from './variations';
import { FOUNDATION_COLLECTION_LAYOUTS } from './collections';
import { FOUNDATION_MEDIA } from './media';

export const FOUNDATION_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: FOUNDATION_LAYOUTS,
  patterns: FOUNDATION_PATTERNS,
  siteKits: FOUNDATION_KITS,
  styleVariations: FOUNDATION_VARIATIONS,
  collectionLayouts: FOUNDATION_COLLECTION_LAYOUTS,
  media: FOUNDATION_MEDIA,
  // Foundation was designed with its sections lifting in at the presets' own pace: a new site starts with that motion
  // style until its author chooses another or turns it off in Site styles.
  defaults: { siteKit: 'business', entryLayout: 'article', motion: { entrance: 'lift', speed: 'standard' } },
  // Foundation and its development fixture implement the same contracts: a project moves between them in place.
  switchFamily: 'foundation'
};
