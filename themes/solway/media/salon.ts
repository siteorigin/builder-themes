/** Solway's sample pictures: the salon: stylists at work, the interior and the gallery of finished work. Each is an original, fictional, AI-generated image declared CC0-1.0 (NOTICE.md). */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const SOLWAY_SALON_MEDIA: PackMediaSource[] = [
  // photo('example-id', 'example-id.jpg', 'Name', 'What the picture shows, as alternative text'),
];
