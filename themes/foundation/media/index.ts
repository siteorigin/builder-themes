/**
 * Foundation's sample pictures: original, fictional, AI-generated photographs in the public domain (see NOTICE.md), shown by
 * its site kits, layouts and patterns through `sampleImage('<id>')`. The build makes each into `media/<id>.webp`.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence Studio accepts for a first-party theme's sample picture. */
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
  photo('cobalt-chair', 'cobalt-chair.jpg', 'Cobalt chair', 'A round cobalt blue armchair with an open book on its arm, in late sun'),
  photo('dining-evening', 'dining-evening.jpg', 'Dining room in the evening', 'The same dining table at night, with the lamp over it and the lamp on the sideboard lit'),
  photo('dining-dusk', 'dining-dusk.jpg', 'Dining room at dusk', 'A long dark oak table under one wide glowing lamp, in a deep green room at dusk'),
  photo('staircase', 'staircase.jpg', 'Staircase', 'A curved plaster staircase with pale oak treads beside an arched window'),
  photo('team-evening', 'team-evening.jpg', 'The studio in the evening', 'The three designers at the round table under its lamp, working on a floor plan with samples'),
  photo('stairs-night', 'stairs-night.jpg', 'Staircase at night', 'Oak stairs after dark, each step lit by a small lamp low in the plaster wall'),
  photo('lamp-on', 'lamp-on.jpg', 'Lamp left on', 'A small lamp left on beside an old green armchair, with a book face down on its arm and a mug on the floor'),
  photo('door', 'door.jpg', 'Open door', 'A dark green front door standing ajar at dusk, warm light on the steps'),
  photo('desk', 'desk.jpg', 'Writing desk', 'An open notebook and a blue pen on a white desk by a window'),
  photo('model', 'model.jpg', 'Card model', 'A hand setting a tiny stool into a card model of a kitchen, on the worktop of the same kitchen at full size'),
  photo('midday', 'midday.jpg', 'Garden room at noon', 'A low plaster bench under an arched window, with a sharp patch of sun on the floor'),
  photo('team', 'team.jpg', 'Three at the table', 'Three designers at a messy oak table, working on a card model of a kitchen'),
  photo('hours', 'hours.jpg', 'One room, four hours', 'One green dining room in four strips: at dawn, at noon, in late sun and after dark under a lamp'),
  photo('green-door', 'green-door.jpg', 'Green door in the rain', 'A dark green shopfront on a wet morning, its door half open and its windows lit'),
  photo('bring', 'bring.jpg', 'Things to bring', 'A floor plan drawn on a napkin, four instant photographs and an old brass lamp on an oak table'),
  photo('drawn-chair', 'drawn-chair.jpg', 'Drawing of a chair', 'Pencil sketch of a round armchair painted deep blue, the gap to the wall marked with an arrow'),
  photo('drawn-kitchen', 'drawn-kitchen.jpg', 'Drawing of a kitchen', 'Pencil sketch of a small kitchen with a dog asleep by the counter and daylight on the worktop in blue'),
  photo('drawn-white', 'drawn-white.jpg', 'Drawing of two walls', 'Pencil sketch of a corner with a test square of paint on each wall, outlined in blue'),
  photo('drawn-corner', 'drawn-corner.jpg', 'Drawing of a reading corner', 'Pencil sketch from above of a chair, a table and a lamp inside a square drawn in blue'),
  photo('test-patches', 'test-patches.jpg', 'Test patches', 'Brushed squares of off-white paint on two bare walls, over a dust sheet and an open tin'),
  photo('school-morning', 'school-morning.jpg', 'Kitchen on a school morning', 'A man at the stove, a girl doing homework among the cereal bowls and a brown dog lying in the way'),
  photo('landing-chair', 'landing-chair.jpg', 'Chair on a landing', 'A worn green armchair and a black reading lamp under a sloping ceiling, with rain on the window'),
  photo('drawn-wall', 'drawn-wall.jpg', 'Drawing of a kitchen wall', 'Pencil drawing of a kitchen wall: a drawer pulled out over a sleeping dog, a blue square of paint by the window and a stool'),
  photo('on-the-table', 'on-the-table.jpg', 'On the table', 'Blue wool, a sketch of a chair, paint tests and a tape measure left lying on a scratched table'),
  photo('round-table', 'round-table.jpg', 'Round table', 'A round walnut table from above, laid with a floor plan, green cloth and brass, and a black diary with house keys'),
  photo('four-lights', 'four-lights.jpg', 'Window seat, four hours', 'One green window seat in four strips: at dawn, at midday, in late sun and after dark under a lamp'),
  photo('corner-morning', 'corner-morning.jpg', 'Corner at breakfast', 'A round table and a green chair by a window in early sun, with half a slice of toast left on a plate'),
  photo('corner-night', 'corner-night.jpg', 'Corner after dark', 'The same table and chair at night, under one lit globe lamp, with a glass of wine'),
  photo('corner-square', 'corner-square.jpg', 'Corner, before', 'A card model of a kitchen island with a square end, a curve pencilled on its corner and a tiny stool jammed against it'),
  photo('corner-round', 'corner-round.jpg', 'Corner, cut round', 'The same card island with its end cut round, the stool standing clear and scissors beside the offcuts'),
  photo('plan-floor', 'plan-floor.jpg', 'Plan on the floor', 'A large drawing of a room unrolled on bare floorboards in the sun, a sofa circled in blue and moved nearer the window'),
  photo('table-long', 'table-long.jpg', 'Table along the wall', 'A card model of a kitchen from above, its table lengthways and in the way of the door'),
  photo('table-turned', 'table-turned.jpg', 'Table turned', 'The same card model from above, its table turned and the way in clear'),
  photo('ferry-bedroom', 'ferry-bedroom.jpg', 'Bedroom for the daytime', 'A plum bedroom with its shutters closed and one line of sun across rust-colored linen'),
  photo('ferry-hall', 'ferry-hall.jpg', 'Hall with a curtain', 'A thick plum curtain drawn halfway across a hall, with sun on the floor on this side of it'),
  photo('ferry-kitchen', 'ferry-kitchen.jpg', 'Kitchen at six in the evening', 'A dark plum kitchen with one brass lamp lit over a coffee pot and a bowl, and a blue evening in the window'),
  photo('quarry-hearth', 'quarry-hearth.jpg', 'Hearth in a stone barn', 'A brown sofa facing a low fire in a wide stone hearth, under old roof timbers'),
  photo('quarry-bath', 'quarry-bath.jpg', 'Bath under the roof', 'A dark stone bath under a square roof window, against a bare stone wall'),
  photo('quarry-window', 'quarry-window.jpg', 'Window seat in the snow', 'A cushioned seat in a deep stone window, with a book, wool socks and a snowy field outside'),
  photo('alder-porch', 'alder-porch.jpg', 'Sleeping porch', 'Two iron beds under a wall of old windows, with mist on a lake outside'),
  photo('alder-door', 'alder-door.jpg', 'Pegs by the lake door', 'A hat, two canvas jackets and a rope on pegs over a bench, with rubber boots beside an open door'),
  photo('alder-table', 'alder-table.jpg', 'Table by the lake', 'A long pine table with benches, and doors standing open to a deck and bright water'),
  photo('harbor-desk', 'harbor-desk.jpg', 'One long desk', 'A long birch desk with a line of stools under a row of roof windows, and a cobalt blue curtain at the far end'),
  photo('harbor-lunch', 'harbor-lunch.jpg', 'Lunch counter', 'A birch counter with a loaf on a board, six mugs on pegs and sun from the open yard door'),
  photo('harbor-meeting', 'harbor-meeting.jpg', 'Table behind a curtain', 'A round birch table with four unmatched chairs and a low lamp, beside a cobalt blue curtain'),
  photo('mill-kitchen', 'mill-kitchen.jpg', 'Yellow kitchen', 'A long narrow kitchen in butter yellow with a deep white sink, and a round table at the far end'),
  photo('mill-pantry', 'mill-pantry.jpg', 'Pantry with its own light', 'An open pantry lit by one bulb, its yellow shelves filled with jars and enamel pans'),
  photo('mill-table', 'mill-table.jpg', 'Breakfast at the window', 'A round walnut table with toast, a striped jug and a newspaper, between two cane chairs'),
  photo('person-1', 'person-1.jpg', 'Portrait 1', 'Portrait of Hannah Wells'),
  photo('person-2', 'person-2.jpg', 'Portrait 2', 'Portrait of Marcus Lee'),
  photo('person-3', 'person-3.jpg', 'Portrait 3', 'Portrait of Sofia Alvarez')
];
