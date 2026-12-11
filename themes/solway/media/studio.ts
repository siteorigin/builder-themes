/** Solway's sample pictures: the yoga and Pilates studio: classes, equipment and the space. Each is an original, fictional, AI-generated image declared CC0-1.0 (NOTICE.md). */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const SOLWAY_STUDIO_MEDIA: PackMediaSource[] = [
  photo('studio-hero', 'studio-hero.jpg', "Studio class", "A small group of people of different ages in a low lunge on mats in a bright, wood-floored studio"),
  photo('studio-reformer', 'studio-reformer.jpg', "Reformer studio", "Three people working on wooden Pilates reformers in a row beside a window with plants"),
  photo('studio-mat', 'studio-mat.jpg', "Beginners mat class", "A teacher kneeling beside a student to adjust a seated twist in a mixed-age beginners mat class"),
  photo('studio-space', 'studio-space.jpg', "The studio", "An empty, sunlit studio with a wooden floor, rolled mats, cork blocks, bolsters and a large plant"),
  photo('studio-detail', 'studio-detail.jpg', "Blocks, strap and blanket", "Cork blocks, a cotton strap and a folded wool blanket on a pale wooden floor in window light"),
];
