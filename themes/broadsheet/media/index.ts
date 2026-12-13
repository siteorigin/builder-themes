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
  // The Crossings cover's bridge at five spans, the middle one wide enough for a sculler, over its own reflection, cut out of nothing, for the Review's Home to stand on the
  // cover's red.
  { ...picture('crossings-bridge', 'The Crossings bridge', 'A drawing of a stone bridge of five arches, a sculler rowing under the wide middle one, all of it reflected in stripes in the river'), src: fileURLToPath(new URL('./crossings-bridge.png', import.meta.url)) },
  // Every issue of the quarterly by its spine, in the covers' colors: four a year from the autumn of 2023, and room for the next.
  { ...picture('review-shelf', 'Fourteen issues on a shelf', 'The spines of fourteen issues of a quarterly on a shelf, numbered 1 to 14; the red one, 14, Crossings, leans on the rest beside an empty space'), src: fileURLToPath(new URL('./review-shelf.png', import.meta.url)) },
  // The Review's essays, a plate each in the issue's one red on the page's own paper, counted from the text: nine bridges,
  // four libraries at a quarter to ten, eleven nights of a month, the seven positions of an opening.
  { ...picture('essay-river', 'The willow bank', 'A drawing of a riverbank woven in willow between stakes, the weave torn away toward one end by the flood'), src: fileURLToPath(new URL('./essay-river.png', import.meta.url)) },
  { ...picture('essay-nine', 'Nine bridges', 'Drawings of nine different bridges, three by three, among them a rail truss, a stone bridge and a swing bridge standing open'), src: fileURLToPath(new URL('./essay-nine.png', import.meta.url)) },
  { ...picture('essay-reading', 'Four reading rooms', 'A drawing of four library buildings side by side, readers in their lit windows and every clock at a quarter to ten'), src: fileURLToPath(new URL('./essay-reading.png', import.meta.url)) },
  { ...picture('essay-eleven', 'Eleven nights', 'Eleven upright strips of night sky: across them the moon fills and empties while the gap in a bridge closes'), src: fileURLToPath(new URL('./essay-eleven.png', import.meta.url)) },
  { ...picture('essay-swing', 'The swing bridge turning', 'A drawing from above of a swing bridge at seven positions of one opening, a boat waiting beside it'), src: fileURLToPath(new URL('./essay-swing.png', import.meta.url)) },
  { ...picture('essay-walk', 'The walk', 'A street plan on which the blocks around one walk are solid and all the rest are outlines'), src: fileURLToPath(new URL('./essay-walk.png', import.meta.url)) },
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
  { ...picture('ferry-minutes', 'The ferry and the bus', 'A drawing of a harbor with two routes marked at one dot a minute: eleven dots straight across by ferry, forty round the shore by bus. The ferry has landed and the bus has passed eleven of its dots'), src: fileURLToPath(new URL('./ferry-minutes.png', import.meta.url)) },
  // The Institute's rents: 186 windows at ten dollars each, 105 of them the rent in 2016 and 81 what ten years added. And
  // the terminal's notice: 96 containers in four stacks, an hour each, and the twelve of the shift they come before.
  { ...picture('rent-windows', 'The rent in windows', 'A drawing of a long apartment block with one window for every ten dollars of rent: 105 pale windows for 2016 and 81 pink ones added by 2026'), src: fileURLToPath(new URL('./rent-windows.png', import.meta.url)) },
  { ...picture('shift-notice', 'Four days in containers', 'A drawing of a container terminal with one container for every hour: four stacks of 24 pale ones, then a crane setting down the last of 12 pink ones'), src: fileURLToPath(new URL('./shift-notice.png', import.meta.url)) },
  // The Institute's staff, each by what hangs on their hook. The rail runs from one picture into the next.
  { ...picture('hook-keys', 'On the hook: keys', 'Three door keys on a ring, hanging from a hook'), src: fileURLToPath(new URL('./hook-keys.png', import.meta.url)) },
  { ...picture('hook-calculator', 'On the hook: a calculator', 'A calculator showing 1,860, hanging from a hook'), src: fileURLToPath(new URL('./hook-calculator.png', import.meta.url)) },
  { ...picture('hook-flask', 'On the hook: a flask', 'A flask marked N9 hanging from a hook by its strap'), src: fileURLToPath(new URL('./hook-flask.png', import.meta.url)) },
  { ...picture('hook-hard-hat', 'On the hook: a hard hat', 'A hard hat hanging from a hook by its strap'), src: fileURLToPath(new URL('./hook-hard-hat.png', import.meta.url)) },
  { ...picture('hook-pencil', 'On the hook: a pencil', 'A thick pencil hanging from a hook over a short wavy line'), src: fileURLToPath(new URL('./hook-pencil.png', import.meta.url)) }
];
