/**
 * Foundation's sample pictures: original, fictional, AI-generated photographs in the public domain (see NOTICE.md), shown by
 * its site kits, layouts and patterns through `sampleImage('<id>')`. The build makes each into `media/<id>.webp`.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const FOUNDATION_MEDIA: PackMediaSource[] = [
  photo('hero', 'hero.jpg', 'Hero interior', 'A bright living room with oak furniture and linen curtains'),
  photo('studio', 'studio.jpg', 'Studio table', 'Material samples and drawings spread across a studio table'),
  photo('kitchen', 'kitchen.jpg', 'Kitchen', 'A calm kitchen with timber cabinets and a stone worktop'),
  photo('bedroom', 'bedroom.jpg', 'Bedroom', 'A quiet bedroom with soft morning light'),
  photo('reading', 'reading.jpg', 'Reading nook', 'A reading corner with an armchair and shelves of books'),
  photo('dining', 'dining.jpg', 'Dining room', 'A dining table set beside a tall window'),
  photo('green-kitchen', 'green-kitchen.jpg', 'Green kitchen', 'A deep green fluted kitchen island with a rounded end, three oak stools and low sun across the wall'),
  photo('samples', 'samples.jpg', 'Samples', 'Hands laying green wool beside timber blocks and a floor plan on a walnut table'),
  photo('cobalt-chair', 'cobalt-chair.jpg', 'Cobalt chair', 'A round cobalt blue armchair with an open book on its arm, in late sun'),
  photo('dining-dusk', 'dining-dusk.jpg', 'Dining room at dusk', 'A long dark oak table under one wide glowing lamp, in a deep green room at dusk'),
  photo('staircase', 'staircase.jpg', 'Staircase', 'A curved plaster staircase with pale oak treads beside an arched window'),
  photo('workroom', 'workroom.jpg', 'Workroom', 'A pale oak table and a green chair in a studio workroom, with folded cloth on the shelves behind'),
  photo('shopfront', 'shopfront.jpg', 'Shopfront', 'A dark green painted shopfront with an olive tree by its step, in low morning sun'),
  photo('practice', 'practice.jpg', 'Practice', 'Two designers leaning over a floor plan and green cloth under a low lamp'),
  photo('door', 'door.jpg', 'Open door', 'A dark green front door standing ajar at dusk, warm light on the steps'),
  photo('desk', 'desk.jpg', 'Writing desk', 'An open notebook and a blue pen on a white desk by a window'),
  photo('letters', 'letters.jpg', 'Letters', 'Opened envelopes and a navy pencil on pale blue linen'),
  photo('model', 'model.jpg', 'Card model', 'A hand setting a tiny stool into a card model of a kitchen with a green island'),
  photo('midday', 'midday.jpg', 'Garden room at noon', 'A low plaster bench under an arched window, with a sharp patch of sun on the floor'),
  photo('team', 'team.jpg', 'Three at the table', 'Three designers at a messy oak table, working on a card model of a kitchen'),
  photo('hours', 'hours.jpg', 'One room, four hours', 'One green dining room in four strips: at dawn, at noon, in late sun and after dark under a lamp'),
  photo('green-door', 'green-door.jpg', 'Green door in the rain', 'A dark green shopfront on a wet morning, its door half open and its windows lit'),
  photo('bring', 'bring.jpg', 'Things to bring', 'A floor plan drawn on a napkin, four instant photographs and an old brass lamp on an oak table'),
  photo('person-1', 'person-1.jpg', 'Portrait 1', 'Portrait of Hannah Wells'),
  photo('person-2', 'person-2.jpg', 'Portrait 2', 'Portrait of Marcus Lee'),
  photo('person-3', 'person-3.jpg', 'Portrait 3', 'Portrait of Sofia Alvarez')
];
