/** Sample pictures for the Common Ground Forum kit: original, fictional, public domain (NOTICE.md). */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({
  id,
  src: fileURLToPath(new URL(`./conference/${file}`, import.meta.url)),
  name,
  alt,
  license: LICENSE
});

export const CONFERENCE_MEDIA: PackMediaSource[] = [
  photo('conference-hall', 'hall.jpg', 'Conference hall', 'A bright conference hall with rows of empty blue chairs facing a stage, a lectern and a blank screen'),
  photo('conference-registration', 'registration.jpg', 'Registration desk', 'An unstaffed registration desk with stacks of blank cards and a tray of lanyards beside tall windows'),
  photo('conference-foyer', 'foyer.jpg', 'Venue foyer', 'A spacious foyer with tall windows, small round tables and a coffee station'),
  photo('conference-lecture-room', 'lecture-room.jpg', 'Lecture room', 'A small lecture room with curved rows of empty chairs and a wooden table at the front'),
  photo('conference-street', 'street.jpg', 'Street near the venue', 'A tree-lined pedestrian street with tram tracks and a bus shelter, a civic hall at the far end'),
  photo('conference-speaker-imani', 'speaker-imani.jpg', 'Portrait of Imani Adeyemi', 'Portrait of Imani Adeyemi'),
  photo('conference-speaker-tomas', 'speaker-tomas.jpg', 'Portrait of Tomas Brandt', 'Portrait of Tomas Brandt'),
  photo('conference-speaker-priya', 'speaker-priya.jpg', 'Portrait of Priya Raman', 'Portrait of Priya Raman'),
  photo('conference-speaker-elena', 'speaker-elena.jpg', 'Portrait of Elena Voss', 'Portrait of Elena Voss'),
  photo('conference-session', 'session.jpg', 'A session in the hall', 'A speaker at the front of a timber-lined hall, seen from the aisle between rows of seated people')
];
