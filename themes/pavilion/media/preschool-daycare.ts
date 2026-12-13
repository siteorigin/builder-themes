/**
 * Sample pictures for the Little Oaks Early Learning kit: original, fictional, public domain (NOTICE.md). They are
 * gouache and paper-cut style illustrations of rooms and activities in soft earth tones (sage, ochre, terracotta,
 * cream), with no people in them, used instead of photographs of children.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const picture = (id: string, file: string, name: string, alt: string): PackMediaSource => ({
  id,
  src: fileURLToPath(new URL(`./preschool-daycare/${file}`, import.meta.url)),
  name,
  alt,
  license: LICENSE
});

export const PRESCHOOL_DAYCARE_MEDIA: PackMediaSource[] = [
  picture('preschool-playroom', 'playroom.jpg', 'Sunny playroom', 'Illustration of a sunny playroom with low shelves of wooden blocks, a round rug and a small wooden play house'),
  picture('preschool-garden', 'garden.jpg', 'Garden with a young oak', 'Illustration of a fenced nursery garden with a young oak tree, stepping stones, a bench and a sandpit'),
  picture('preschool-reading', 'reading.jpg', 'Reading corner', 'Illustration of a reading corner with a cushioned bench, a low bookcase and a warm lamp'),
  picture('preschool-mud-kitchen', 'mud-kitchen.jpg', 'Mud kitchen', 'Illustration of an outdoor mud kitchen with a wooden counter, pots, pans and wooden spoons'),
  picture('preschool-art-table', 'art-table.jpg', 'Art table', 'Illustration of a low art table with paint pots, brushes, an easel and paintings pegged on a line'),
  picture('preschool-nap-room', 'nap-room.jpg', 'Nap room', 'Illustration of a quiet nap room with a row of low wooden beds, soft curtains and a paper-leaf mobile'),
  picture('preschool-entrance', 'entrance.jpg', 'Entrance hall', 'Illustration of coats on low pegs and three pairs of boots in green, yellow and red by a green door'),
  picture('preschool-lunch', 'lunch.jpg', 'Lunch table', 'Illustration of a low round table laid for lunch, with a bowl of tomato soup, bread, a water jug, small bowls and four small stools'),
  picture('preschool-home-time', 'home-time.jpg', 'Home time', 'Illustration of the entrance hall at dusk, with one red coat on a peg, a painting of the sun on the bench and yellow boots by the door'),
  picture('preschool-helen', 'helen.jpg', 'Portrait: setting manager', 'Painted portrait of a smiling woman with a short grey bob, round glasses and a mustard cardigan'),
  picture('preschool-amina', 'amina.jpg', 'Portrait: room leader', 'Painted portrait of a smiling woman in a teal headscarf and a cream jumper'),
  picture('preschool-tom', 'tom.jpg', 'Portrait: early years practitioner', 'Painted portrait of a smiling man with curly brown hair and a short beard in a rust overshirt'),
  picture('preschool-play', 'play.jpg', 'Play in progress', 'Illustration of a tower and arch of painted blocks, a wooden train on its track and a knitted elephant sitting on a tiny chair')
];
