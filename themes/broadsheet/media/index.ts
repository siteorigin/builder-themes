/**
 * Broadsheet's sample pictures: drawn covers of a made-up quarterly, a gift card and a tote, set in the theme's own
 * faces, in the public domain (see NOTICE.md). The review kit's sample shop names them as `@media:<id>`, each on the
 * light table a shop shows a product on, and its Home opens on that cover's bridge drawn out and names the current issue's cover alone (REVIEW.md D60); the
 * three covers alone fill the gallery's first review case, which the showcase shows (D62). The Newsletter kit has five
 * sun prints of its own, on its Home, its About page and the letters they were made for. The Institute kit has one
 * drawing, the night bus over the report its figure is from. The build makes
 * each into `media/<id>.webp`. No other picture ships (BRIEF.md, Imagery).
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const picture = (id: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${id}.jpg`, import.meta.url)), name, alt, license: LICENSE });

export const BROADSHEET_MEDIA: PackMediaSource[] = [
  picture('issue-14', 'Issue 14 cover', 'The cover of Issue 14, Crossings: a white bridge drawn on red'),
  picture('issue-14-cover', 'Issue 14 cover, alone', 'The cover of Issue 14, Crossings: a white bridge drawn on red'),
  picture('issue-13-cover', 'Issue 13 cover, alone', 'The cover of Issue 13, Departures: railway sleepers drawn on dark green'),
  picture('issue-12-cover', 'Issue 12 cover, alone', 'The cover of Issue 12, Common ground: a grid of garden plots on ochre'),
  picture('issue-13', 'Issue 13 cover', 'The cover of Issue 13, Departures: railway sleepers drawn on dark green'),
  picture('issue-12', 'Issue 12 cover', 'The cover of Issue 12, Common ground: a grid of garden plots on ochre'),
  // The Crossings cover's bridge drawn out at five great spans, its lines alone on nothing, for the Review's Home to stand on the
  // cover's red.
  { ...picture('crossings-bridge', 'The Crossings bridge', 'A line drawing of a bridge of five spans'), src: fileURLToPath(new URL('./crossings-bridge.png', import.meta.url)) },
  picture('year-in-print', 'A year in print', 'Four issues fanned out, the newest, Thresholds, on top'),
  picture('gift', 'A year as a gift', 'The Crossings issue with a gift card tucked against it'),
  picture('tote', 'The tote', 'A natural canvas tote printed with the words The Review'),
  // The Newsletter kit's sun prints: what stood in the writer's garden that week, laid on blue paper. Each one's ground is
  // Newsprint's navy and its lights that look's ivory, so on the navy a print has no edge.
  picture('print-fennel', 'Sun print: fennel', 'A sun print of a tall fennel stem gone to seed, ivory on navy'),
  picture('print-leaves', 'Sun print: fallen leaves', 'A sun print of oak, maple and other fallen leaves with their veins showing, ivory on navy'),
  picture('print-garlic', 'Sun print: garlic', 'A sun print of a garlic plant with its roots and three loose cloves, ivory on navy'),
  picture('print-sea-holly', 'Sun print: sea holly', 'A sun print of a forked stem of sea holly, two spiny heads and jagged leaves, ivory on navy'),
  picture('print-tools', 'Sun print: the pocket', 'A sun print of a worn trowel, string, a snapped plant label and a sprig of rosemary, ivory on navy'),
  // The Institute's night bus: 69 percent of the glass is lit, the share of the N9's riders going to or from work. Its
  // ground is Late edition's, so on that look it has no edge.
  { ...picture('night-bus', 'The N9 night bus', 'A line drawing of the N9 night bus from the side, with 69 percent of its long window lit'), src: fileURLToPath(new URL('./night-bus.png', import.meta.url)) },
  // The Institute's ferry: both ways across the harbor at one dot a minute, eleven by ferry and forty by bus, as the ferry
  // lands. The same ground.
  { ...picture('ferry-minutes', 'The ferry and the bus', 'A drawing of a harbor with two routes marked at one dot a minute: eleven dots straight across by ferry, forty round the shore by bus. The ferry has landed and the bus has passed eleven of its dots'), src: fileURLToPath(new URL('./ferry-minutes.png', import.meta.url)) }
];
