/** Solway's sample pictures: portraits of the practitioners, instructors, stylists and trainer. Each is an original, fictional, AI-generated image declared CC0-1.0 (NOTICE.md). */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const SOLWAY_PEOPLE_MEDIA: PackMediaSource[] = [
  photo('therapist-practitioner', 'therapist-practitioner.jpg', 'Counsellor in a daylit consulting room', 'Portrait of a counsellor in a daylit consulting room with a plant and bookshelf behind her'),
  photo('therapist-listening', 'therapist-listening.jpg', 'Counsellor listening', 'A counsellor in a dark green jumper, close to us, her chin resting on her hand as she listens, in soft window light.'),
  photo('physio-1', 'physio-1.jpg', 'Physiotherapist in a treatment room', 'Portrait of a physiotherapist in a bright treatment room'),
  photo('physio-2', 'physio-2.jpg', 'Physiotherapist by a clinic window', 'Portrait of a physiotherapist with her hair tied back, beside a clinic window'),
  photo('physio-3', 'physio-3.jpg', 'Senior physiotherapist in a clinic corridor', 'Portrait of a senior physiotherapist in a cardigan and glasses in a bright clinic corridor'),
  photo('dental-1', 'dental-1.jpg', 'Dentist in a bright practice', 'Portrait of a dentist in soft blue-grey scrubs in a bright dental practice'),
  photo('dental-2', 'dental-2.jpg', 'Dentist in a bright practice', 'Portrait of a smiling dentist with a short grey beard in a bright practice room'),
  photo('dental-3', 'dental-3.jpg', 'Dental hygienist at reception', 'Portrait of a dental hygienist in front of a daylit reception area'),
  photo('studio-1', 'studio-1.jpg', 'Yoga teacher in her studio', 'Portrait of a yoga teacher in sage activewear in a plant-filled studio'),
  photo('studio-2', 'studio-2.jpg', 'Pilates instructor in a wooden-floored studio', 'Portrait of a Pilates instructor in a bright wooden-floored studio'),
  photo('studio-3', 'studio-3.jpg', 'Yoga and mobility teacher', 'Portrait of a yoga and mobility teacher in a linen top in a softly lit studio'),
  photo('trainer-portrait', 'trainer-portrait.jpg', 'Personal trainer in a gym studio', 'Portrait of a personal trainer in a daylit gym studio'),
  photo('salon-1', 'salon-1.jpg', 'Hair stylist in a salon', 'Portrait of a hair stylist with a short bob in a black apron, salon mirror and plants behind'),
  photo('salon-2', 'salon-2.jpg', 'Colourist in a salon', 'Portrait of a bearded colourist with rolled sleeves and an apron in a daylit salon'),
  photo('salon-3', 'salon-3.jpg', 'Senior stylist in a salon', 'Portrait of a smiling senior stylist with natural curly hair in a clay-coloured apron in a salon'),
];
