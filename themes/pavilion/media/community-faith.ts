/** Sample pictures for the Cedar Community kit: original, fictional, public domain (NOTICE.md). */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({
  id,
  src: fileURLToPath(new URL(`./community-faith/${file}`, import.meta.url)),
  name,
  alt,
  license: LICENSE
});

export const COMMUNITY_FAITH_MEDIA: PackMediaSource[] = [
  photo('community-faith-singing', 'singing.jpg', 'Singing together', 'Neighbours of different ages standing round an upright piano in a sunlit hall, singing from song sheets'),
  photo('community-faith-tea', 'tea.jpg', 'Tea after the gathering', 'Neighbours of different ages talking over mugs of tea in a bright hall, with an urn and a plate of biscuits on a table behind them'),
  photo('community-faith-hall','hall.jpg', 'Community hall', 'A plain community hall with long tables laid with cups and flowers, stacking chairs and tall windows'),
  photo('community-faith-table', 'table.jpg', 'Shared meal', 'A long wooden table set with bowls of soup, bread and jugs of water, with neighbours seated at the far end'),
  photo('community-faith-garden', 'garden.jpg', 'Community garden', 'Raised beds of winter greens beside a gravel path and a wooden bench in a walled garden'),
  photo('community-faith-circle', 'circle.jpg', 'Circle of chairs', 'A circle of chairs around a low table with a teapot in a bright room with a wooden floor'),
  photo('community-faith-entrance', 'entrance.jpg', 'Hall entrance', 'The open double doors of a brick community hall with a step-free ramp and a bench beside the entrance'),
  photo('community-faith-families', 'families.jpg', 'Family room', 'A soft play mat with wooden blocks and picture books, small stools and a tea corner in a bright room'),
  photo('community-faith-portrait-1', 'portrait-1.jpg', 'Portrait 1', 'A smiling woman with short dark hair in a knitted sweater'),
  photo('community-faith-portrait-2', 'portrait-2.jpg', 'Portrait 2', 'A smiling man with glasses and a grey beard in a checked shirt'),
  photo('community-faith-lunch', 'lunch.jpg', 'Laying the lunch table', 'Five neighbours of different ages spreading a cloth and setting plates and glasses on a long table'),
  photo('community-faith-supper', 'supper.jpg', 'Passing the bread', 'Five neighbours of different ages laughing as they pass a salad bowl and a loaf along a long table with a cream cloth'),
  photo('community-faith-pair', 'pair.jpg', 'Two neighbours talking', 'An older man in a red cardigan and a young woman in a mustard shirt laughing together over mugs at a shared table')
];
