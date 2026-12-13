/**
 * Cruet's sample pictures: original, fictional, AI-generated photographs in the public domain (see NOTICE.md), shown by
 * its site kits, layouts and patterns through `sampleImage('<id>')`. The build makes each into `media/<id>.webp`.
 * Every kit also works without them.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

/** Cut out, with its own shadow: it stands on whatever colour is behind it. */
const cutout = (id: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${id}.webp`, import.meta.url)), name, alt, license: LICENSE });
const photo = (id: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${id}.jpg`, import.meta.url)), name, alt, license: LICENSE });

export const CRUET_MEDIA: PackMediaSource[] = [
  // Restaurant
  photo('dining-room', 'Dining room', 'Wooden tables set with linen napkins and olive branches beside a tall window in warm afternoon light'),
  photo('table-evening', 'Evening table', 'A table for two laid with linen, wine glasses, bread and a candle beside a dark window'),
  photo('dish-squash', 'Roasted squash', 'Roasted honeynut squash with browned butter, seeds and sage on a stoneware plate'),
  photo('dish-pasta', 'Hand-rolled pasta', 'Ribbons of hand-rolled pasta with a slow tomato and fennel sauce in a shallow bowl'),
  photo('dish-fish', 'Pan-roasted fish', 'A crisp-skinned white fish fillet on braised greens with a lemon wedge'),
  photo('dish-tart', 'Plum and almond tart', 'A plum and almond tart with one slice cut, on a stoneware plate with cream'),
  photo('kitchen-pass', 'Kitchen pass', 'Plated dishes on a kitchen pass under a warm lamp as hands add a herb garnish'),
  photo('private-room', 'Private room', 'A long wooden table laid for ten in a small private dining room'),
  photo('table-bread', 'Bread and oil', 'Torn bread, olive oil, olives and a glass of red wine on a worn wooden table'),
  photo('pasta-finish', 'Finishing the pasta', 'Wide ribbons of pappardelle in tomato sauce in a cream bowl as a hand scatters torn basil over them'),
  // Café and bakery
  photo('bakery-counter', 'Bakery counter', 'A glass counter of croissants, buns and sourdough loaves in morning light'),
  photo('sourdough', 'Sourdough', 'A sourdough loaf cut open to show its crumb, on a floured cloth'),
  photo('buns', 'Cardamom buns', 'A tray of glazed cardamom buns fresh from the oven'),
  photo('coffee-croissant', 'Coffee and croissant', 'A flat white and a croissant on a marble table by a window'),
  photo('dough-hands', 'Shaping dough', 'Hands shaping dough on a floured wooden bench'),
  photo('cafe-interior', 'Café interior', 'A small café with window seating, round tables and a long counter'),
  photo('pastry-case', 'Pastry case', 'Fruit tarts, almond croissants and cookies on a wooden shelf'),
  photo('pickup-shelf', 'Pick-up shelf', 'A celebration cake in a kraft box and paper-bagged loaves on a pick-up shelf'),
  photo('crumb-counter', 'Torn bun and sourdough', 'A laminated bun torn open to its layers between thick slices of sourdough and two glazed buns, in low morning light'),
  photo('oven-loaves', 'Loaves at the oven', 'Dark-crusted sourdough loaves and golden buns in front of a lit oven'),
  photo('croissant-tray', 'Croissants on a tray', 'Butter croissants on a dark baking tray, one broken open to show its layers'),
  photo('low-counter', 'A counter with a low end', 'A bakery counter seen straight on: loaves and croissants on the high part, then a step down to a low end with a cup of coffee and a bun'),
  photo('laid-linen', 'A place being laid', 'A hand setting down a fork on an ivory linen runner with two red stripes down each side, the cloth hanging over the near edge of the table'),
  photo('street-corner', 'The corner of the lane', 'The corner of a worn red building on a wet street: an open door level with the pavement on its narrow side, two windows with set tables and two bicycle hoops on its long side'),
  photo('wing-mirror', 'A party in the wing mirror', 'Guests at long tables outside a village hall, seen behind the red side of the truck as in its wing mirror'),
  // Caterer
  photo('one-plate', 'One plate, two places', 'One plate seen in two places: its left half being finished with herbs in the kitchen, its right half laid with a napkin on a garden table'),
  photo('pass-and-linen', 'One plate, kitchen and garden', 'A plate of sliced roast lamb, green beans and purée seen from above, its top half on a steel kitchen counter and its lower half on white table linen'),
  photo('buffet', 'Buffet table', 'A long buffet of roasted vegetables, grain salads and flatbreads on wooden platters'),
  photo('canapes', 'Passed canapés', 'A slate tray of small tartlets and skewers being passed at an event'),
  photo('garden-table', 'Garden table', 'A long banquet table laid under trees with bread, vegetables and wildflowers'),
  photo('lunch-boxes', 'Boxed lunches', 'Kraft boxes of grain salad, chicken and fruit on a meeting-room table'),
  photo('prep-kitchen', 'Prep kitchen', 'Starters being plated on a stainless steel counter in a prep kitchen'),
  photo('dessert-table', 'Dessert table', 'A tiered stand of small cakes, tarts and macarons with fresh flowers'),
  photo('garden-platters', 'Shared platters', 'Hands passing a platter of roasted vegetables across a garden table with torn bread, salad and a plum tart'),
  photo('evening-table', 'Garden table at dusk', 'A long table with candles and plum-coloured leaves laid under garden trees at dusk'),
  photo('garden-linen', 'Laying the cloth', 'Two people let a white linen cloth fall along a bare wooden table in a walled garden'),
  photo('garden-platter', 'Passing the platter', 'A platter of sliced roast lamb and green beans held between two guests over a used lunch table'),
  photo('garden-tartlets', 'The last tartlets', 'A cut raspberry tart, a hand taking a tartlet from a plate, and a guest in a green dress holding another'),
  photo('tray-service', 'Canapés on a tray', 'A server in a green apron carrying a round tray of canapés at a garden party'),
  photo('feast-table', 'A feast round bare cloth', 'A dark green tablecloth seen from above, ringed with roast vegetables, sliced lamb, peas, tomatoes and a plum tart, two guests’ hands reaching in'),
  photo('upright-table', 'A shared lunch, upright', 'A dark green table seen from above with a plum tart, peas, sliced lamb and tomatoes round its edges, two guests helping themselves'),
  photo('linen-table', 'Lunch on linen', 'Hands passing a platter of roasted vegetables across a linen-covered table, seen from above, with salad, bread and white flowers'),
  photo('wedding-service', 'Serving a wedding table', 'A server setting down a platter of sliced roast meat among white flowers and green leaves on a garden table'),
  cutout('forkful', 'A forkful of pappardelle', 'A fork wound with broad ribbons of pappardelle in tomato and fennel ragù, two of them hanging loose'),
  cutout('flower-stall', 'Past the flower stall', 'Buckets of dahlias and snapdragons on the pavement, and just past them the green front of a bakery: loaves in the window, a bench under it and the door open'),
  cutout('truck-side', 'The truck from the side', 'A dark red food truck seen from the side, its hatch open under a cream awning'),
  cutout('pulled-out-chair', 'One chair pulled out', 'Friends talking along the far side of a long table in a small room, and one empty chair pulled out on the near side'),
  cutout('shelf-platter', 'Platter on a shelf', 'A long white platter of sliced roast lamb and green beans with a serving spoon, standing on a dark green shelf'),
  cutout('shelf-boxes', 'Lunch boxes on a shelf', 'An open cardboard lunch box of chicken, grains, leaves and melon beside a closed one with a napkin on top'),
  cutout('shelf-tray', 'Tray on a shelf', 'A steel tray of mushroom tartlets and smoked fish on rye with one gap where a piece has been taken'),
  cutout('shelf-plates', 'Two plates on a shelf', 'A plate of sliced beef, pale purée and dark greens beside an empty plate with a folded plum napkin'),
  photo('private-dinner', 'Plated at home', 'A plate of sliced roast lamb, charred greens and bean purée on a dark wooden table, seen from above'),
  photo('table-setting', 'Laying the table', 'Hands setting a plate and a folded napkin at the head of a long linen-covered table in a garden'),
  // Food truck
  photo('truck-street', 'Truck on the street', 'A rust-red food truck with a cream awning parked beside two picnic tables at dusk'),
  photo('truck-cook', 'At the flat-top', 'A cook turning charred flatbreads with tongs on a smoking flat-top inside a food truck'),
  photo('truck-window', 'Service window', 'A wrapped flatbread sandwich being passed through a food truck window'),
  photo('truck-grill', 'Flat-top grill', 'Charred vegetables and flatbreads cooking on a flat-top grill'),
  photo('street-dish', 'Flatbread wrap', 'A charred flatbread wrap with pickled onions, crisp potatoes and a lime wedge in a paper tray'),
  photo('truck-market', 'Evening market', 'A food truck lit by string lights at an evening market'),
  photo('hatch-flatbread', 'Flatbread at the hatch', 'A charred flatbread filled with chicken, herbs and pickled onion held out from the hatch of a burgundy food truck')
];
