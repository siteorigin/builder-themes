/** Sample pictures for the Clear Path Learning kit: original, fictional, public domain (NOTICE.md). */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({
  id,
  src: fileURLToPath(new URL(`./tutor-coach/${file}`, import.meta.url)),
  name,
  alt,
  license: LICENSE
});

export const TUTOR_COACH_MEDIA: PackMediaSource[] = [
  photo('tutor-coach-desk', 'desk.jpg', 'Study desk', 'A tidy wooden desk with notebooks, a pencil, a mug and a desk lamp in soft window light'),
  photo('tutor-coach-tablet', 'tablet.jpg', 'Tablet sketch', 'A tablet on a wooden table showing a hand-drawn diagram of shapes joined by arrows, beside a notebook and stylus'),
  photo('tutor-coach-table', 'table.jpg', 'Small study table', 'A small round study table with two chairs by a bright window, a few books and a notepad on it'),
  photo('tutor-coach-shelf', 'shelf.jpg', 'Bookshelf corner', 'A corner of a bookshelf with cloth-bound books in blues and greens, a plant and a reading lamp by a window'),
  photo('tutor-coach-tutor', 'tutor.jpg', 'Tutor portrait', 'Portrait of Nadia Brennan, a fictional tutor, smiling in a blue cardigan in front of a bookshelf'),
  photo('tutor-coach-lesson', 'lesson.jpg', 'A lesson at the desk', 'Nadia Brennan, a fictional tutor, going through a pencil sketch with an adult learner at a desk by a window'),
  photo('tutor-coach-lead', 'lead.jpg', 'When it makes sense', 'Nadia Brennan, a fictional tutor, and an adult learner laughing together over a page of drawn shapes'),
  photo('tutor-coach-maths', 'maths.jpg', 'Paper fractions', 'A student fitting coloured paper sectors into a circle on squared paper while the tutor watches')
];
