/** Solway's sample pictures: the salon: stylists at work, the interior and the gallery of finished work. Each is an original, fictional, AI-generated image declared CC0-1.0 (NOTICE.md). */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const SOLWAY_SALON_MEDIA: PackMediaSource[] = [
  photo('salon-hero', 'salon-hero.jpg', "Salon haircut", "A stylist cutting a client's hair in a daylit salon with plants and a wood-framed mirror"),
  photo('salon-interior', 'salon-interior.jpg', "The salon", "Two styling chairs in front of arched mirrors in a warm terracotta and sand salon with plants and a shelf of plain bottles"),
  photo('salon-colour', 'salon-colour.jpg', "Colour application", "A colourist brushing colour onto a client's long hair beside a basin"),
  photo('salon-detail', 'salon-detail.jpg', "Salon shelf detail", "Wooden combs, a ceramic bowl, brushes, a plant and plain bottles on a wooden shelf"),
  photo('salon-work-1', 'salon-work-1.jpg', "Soft-layered bob", "A shoulder-length bob with soft layers"),
  photo('salon-work-2', 'salon-work-2.jpg', "Long layers", "Long layered hair with soft caramel tones, seen from behind"),
  photo('salon-work-3', 'salon-work-3.jpg', "Short crop", "A short textured crop with a clean neckline"),
  photo('salon-work-4', 'salon-work-4.jpg', "Natural curls", "Defined natural curls and coils with plenty of volume"),
  photo('salon-work-5', 'salon-work-5.jpg', "Braided style", "A long French braid in auburn hair"),
  photo('salon-work-6', 'salon-work-6.jpg', "Wavy balayage", "Mid-length wavy hair with a soft balayage from brown roots to honey ends"),
  photo('salon-work-7', 'salon-work-7.jpg', "Silver-grey cut", "A polished silver-grey cut just below the chin"),
  photo('salon-work-8', 'salon-work-8.jpg', "Tidy short cut", "A tidy short men's cut with a soft taper at the sides"),
];
