/**
 * Solway's sample pictures: original, fictional, AI-generated photographs in the public domain (see NOTICE.md), shown
 * by its site kits, layouts and patterns through `sampleImage('<id>')`. The build makes each into `media/<id>.webp`.
 * Four groups, one file each, so they can be written side by side.
 */
import type { PackMediaSource } from '@catalogue/pack';
import { SOLWAY_PEOPLE_MEDIA } from './people';
import { SOLWAY_PLACES_MEDIA } from './places';
import { SOLWAY_SALON_MEDIA } from './salon';
import { SOLWAY_STUDIO_MEDIA } from './studio';

export const SOLWAY_MEDIA: PackMediaSource[] = [...SOLWAY_PLACES_MEDIA, ...SOLWAY_PEOPLE_MEDIA, ...SOLWAY_SALON_MEDIA, ...SOLWAY_STUDIO_MEDIA];
