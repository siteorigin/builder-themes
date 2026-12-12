/**
 * Rondo's sample pictures: original, fictional, AI-generated stills in the public domain (see NOTICE.md), shown by its
 * site kits, layouts and patterns through `sampleImage('<id>')`. The build makes each into `media/<id>.webp`. The ids
 * are grouped by the kit that uses them: `fs-` Form & Signal, `gm-` Good Measure, `ar-` Alex Rowan, `fc-` Frame Current,
 * `gd-` Gathered Days.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${id}.jpg`, import.meta.url)), name, alt, license: LICENSE });

export const RONDO_MEDIA: PackMediaSource[] = [
  photo('fs-wall', 'Name: Studio wall', 'Posters and abstract type specimens in violet, lime and black pinned to a studio wall'),
  photo('fs-kettle-cover', 'Kettle & Fold cover', 'Bakery carrier bag, paper bag and cake box carrying one brown mark, an upright and two leaves forming a K, beside an almond croissant'),
  photo('fs-kettle-detail', 'Kettle & Fold detail', 'Kraft paper bakery bag closed with a double fold and printed with the same brown K mark and a violet quarter circle'),
  photo('fs-marrow-cover', 'Marrow Health Co-op cover', 'Folded leaflet, appointment card and entrance sign with a three-circle mark and flat illustrated landscape on a sage-green wall'),
  photo('fs-marrow-detail', 'Marrow Health Co-op detail', 'Pictogram wayfinding signs along a corridor wall'),
  photo('fs-lowtide-cover', 'Lowtide Cycles cover', 'Denim apron, repair tag and enamel sign carrying one orange mark, half a wheel over two waves, among bicycle tools'),
  photo('fs-lowtide-detail', 'Lowtide Cycles detail', 'The same orange half-wheel mark painted large on a navy workshop shutter beside a violet bicycle'),
  photo('fs-orchard-cover', 'Orchard Row cover', 'Annual report, newsletter and door plate with a green mark of three houses in a row on a pale timber table'),
  photo('fs-orchard-detail', 'Orchard Row detail', 'Three enamel door-number plates with the same three-house mark on a painted green door'),
  photo('fs-process', 'Process boards', 'Sketches, colour chips and tracing paper layered on a desk'),
  photo('fs-person-1', 'Portrait: Maya Lindqvist', 'Portrait of Maya Lindqvist, creative director'),
  photo('fs-person-2', 'Portrait: Tomas Adeyemi', 'Portrait of Tomas Adeyemi, strategy lead'),
  photo('gm-campaign', 'Street campaign', 'A poster of huge cobalt and lime shapes on a concrete wall, with a hand holding the matching leaflet'),
  photo('gm-placements', 'Campaign in the street', 'A lime pear on cobalt blue, on a bus shelter poster, the side of a passing bus and a phone held up beside them'),
  photo('gm-workshop', 'Discovery workshop', 'Three people’s hands moving cobalt and lime cards into a row beside printed bar charts'),
  photo('gm-case-fieldstone', 'Fieldstone Garden Centre cover', 'A cobalt poster of one huge lime leaf on the side of a white delivery van, three potted seedlings in front'),
  photo('gm-case-ledgerlamp', 'Ledger & Lamp cover', 'Four oxblood booklets, each with one large cream shape, in a row in a shop window'),
  photo('gm-case-parcelunion', 'Parcel Union cover', 'White parcels with wide orange tape stacked against a green shutter, one more handed in by a gloved hand'),
  photo('gm-board', 'Planning wall', 'Printed timeline and cards on a planning wall'),
  photo('gm-letters', 'Posting the letters', 'A hand drops a lime envelope into a metal letterbox, the other holding a tied bundle of cobalt and white envelopes'),
  photo('gm-person-1', 'Portrait: Priya Raman', 'Portrait of Priya Raman, channel lead'),
  photo('gm-person-2', 'Portrait: Daniel Okafor', 'Portrait of Daniel Okafor, founder and strategist'),
  photo('gm-person-3', 'Portrait: Sasha Brenner', 'Portrait of Sasha Brenner, analyst'),
  photo('ar-editorial', 'Book and jacket', 'A large book open at a cobalt spread over a jacket of bold vermilion and cobalt shapes'),
  photo('ar-portrait', 'Portrait: Alex Rowan', 'Portrait of Alex Rowan, a designer with short wavy dark hair, holding up a large print of one vermilion circle'),
  photo('ar-letter', 'Letter paper', 'A blank letter with a vermilion half circle at its head, an envelope lined in cobalt, a sealed vermilion one and a fountain pen'),
  photo('ar-desk', 'Desk', 'A book with a vermilion cover on a cutting mat with a steel ruler, a scalpel and cobalt and vermilion prints'),
  photo('ar-saltmarsh-cover', 'Saltmarsh Press cover', 'Three type-led paperback covers in marsh green, bone and rust fanned on a pale surface'),
  photo('ar-saltmarsh-spread', 'Saltmarsh Press spread', 'An open book spread with a pull quote shape and generous margins'),
  photo('ar-saltmarsh-detail', 'Saltmarsh Press detail', 'Close view of an embossed green paperback spine and foil letterform'),
  photo('ar-tern-cover', 'Tern & Co. cover', 'Three tea tins and a paper pouch, each with the same black tern cut from straight lines above a slanted block of colour'),
  photo('ar-tern-detail', 'Tern & Co. detail', 'The same tern mark debossed into a pale blue tea tin lid among scattered tea leaves'),
  photo('ar-tern-flatlay', 'Tern & Co. flat lay', 'Three brewing cards and two tissue-wrapped parcels, each carrying the same black tern mark'),
  photo('ar-commonground-cover', 'Common Ground cover', 'Printed phone screens for a community garden app beside a trowel'),
  photo('ar-commonground-detail', 'Common Ground detail', 'A hand sketching an interface wireframe on grid paper'),
  photo('ar-commonground-flow', 'Common Ground flow', 'A user-flow diagram made from paper cards and string on a wall'),
  photo('fc-cabin', 'Ferry cabin still', 'A ferry worker alone in a lit wheelhouse at dusk, the sea dark around it'),
  photo('fc-reel', 'Reel poster', 'Film crew in silhouette setting up a camera on a shingle beach at blue hour, a ship far off'),
  photo('fc-ferry', 'The Last Ferry poster', 'A small ferry crossing misty water at dawn with a deckhand in a yellow coat coiling rope'),
  photo('fc-ferry-still', 'The Last Ferry still', 'Wet passenger deck benches and a thermos in early light'),
  photo('fc-kiln', 'Kiln Season poster', 'A potter’s hands lifting a glowing bowl from a kiln'),
  photo('fc-kiln-still', 'Kiln Season still', 'Rows of unglazed bowls on workshop shelves'),
  photo('fc-tidewater', 'Tidewater Co-op poster', 'Crates of fish on ice at a harbour market stall at sunrise, a vendor weighing a fish'),
  photo('fc-tidewater-still', 'Tidewater Co-op still', 'Stacked blue crates on a harbour wall'),
  photo('fc-nightshift', 'Night Shift poster', 'A glowing bakery window at 3am with a baker in silhouette'),
  photo('fc-nightshift-still', 'Night Shift still', 'Flour dust in light over a steel bakery bench'),
  photo('fc-set', 'On set', 'A cinema camera, monitor and reflector set up on a quiet street'),
  photo('fc-crew', 'Crew on the quay', 'A sound recordist with a boom, a camera assistant and a gaffer at a warm lamp on a wet harbour quay at dusk'),
  photo('fc-person-1', 'Portrait: Ines Duarte', 'Portrait of Ines Duarte, director'),
  photo('fc-person-2', 'Portrait: Kofi Mensah', 'Portrait of Kofi Mensah, producer'),
  photo('fc-person-3', 'Portrait: Lena Voss', 'Portrait of Lena Voss, director of photography'),
  photo('gd-celebration', 'Confetti', 'A couple laughing as they walk down stone steps through confetti, guests clapping on both sides'),
  photo('gd-courtyard', 'Courtyard dinner', 'A long burgundy dinner table laid in a stone courtyard, candles lit before the guests arrive'),
  photo('gd-orchard', 'Orchard supper', 'A long supper table set in an orchard at golden hour'),
  photo('gd-orchard-portrait', 'Orchard supper (portrait)', 'A stoneware plate with a blank paper card, olive napkin and apricot blossom on a timber table'),
  photo('gd-orchard-detail', 'Orchard supper detail', 'Apricots and cream roses in a stoneware bowl on an olive linen runner'),
  photo('gd-townhall', 'Town hall wedding', 'A civic hall set for a ceremony with plum aisle runner and chairs'),
  photo('gd-townhall-portrait', 'Town hall wedding (portrait)', 'A paper suite of invitation, envelope and menu card in plum and cream on a marble ledge'),
  photo('gd-townhall-detail', 'Town hall wedding detail', 'A wooden chair tied with plum ribbon'),
  photo('gd-coast', 'Coastal elopement', 'Two chairs and a driftwood arch on a coastal headland'),
  photo('gd-coast-portrait', 'Coastal elopement (portrait)', 'A hand-tied bouquet resting on a weathered bench by the sea'),
  photo('gd-coast-detail', 'Coastal elopement detail', 'Two glasses of rose wine and a bottle on a flat stone at the shore, with apricots'),
  photo('gd-planner', 'Portrait: Elodie Marsh', 'Portrait of Elodie Marsh, planner, smiling in an apricot linen shirt'),
  photo('gd-planning', 'Planning table', 'A planner’s table with a timeline, fabric swatches and a floor plan sketch')
];
