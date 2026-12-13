/**
 * Octavo's sample pictures: original, fictional, AI-generated illustrations, book covers and portraits in the public
 * domain (see NOTICE.md), shown by its site kits, layouts and patterns through `sampleImage('<id>')`. The build makes
 * each into `media/<id>.webp`. Every layout and kit also renders with none of them.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const picture = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const OCTAVO_MEDIA: PackMediaSource[] = [
  picture('bus-shelter', 'bus-shelter.jpg', 'Bus shelter at dusk', 'An illustration of a lit, red-framed bus shelter under an amber sky after rain, one passenger on its bench and a pale bicycle beside it'),
  picture('park-bench', 'park-bench.jpg', 'Bench under a tree', 'An illustration of an empty red bench under one very large tree, its shadow long across a golden lawn'),
  picture('kitchen-drawer', 'kitchen-drawer.jpg', 'Kitchen drawer', 'An illustration of an open kitchen drawer from above, with string, a torch, batteries, a wooden spoon and a striped towel'),
  picture('door-keys', 'door-keys.jpg', 'Two house keys', 'An illustration of a red key and a yellow key on one steel ring, beside an envelope on deep blue'),
  picture('pencil', 'pencil.jpg', 'Pencil', 'An illustration of a wooden pencil lying across an open notebook with a torn yellow slip'),
  picture('evening-street', 'evening-street.jpg', 'Street at evening', 'An illustration of one round tree over dark rooftops under a deep red sky, with a pale bicycle below it'),
  picture('airmail', 'airmail.png', 'Airmail envelope of useful things', 'An illustration of a large open airmail envelope with red scissors, a tape measure, two keys and a folded letter spilling out of it, cut out to lie on any colour'),
  picture('letters', 'letters.png', 'Bundle of letters', 'An illustration of a bundle of letters tied with red string, with a yellow folding ruler and a red torch, cut out to lie on any colour'),
  picture('reading-room', 'reading-room.jpg', 'Reading room at evening', 'An illustration of rows of empty chairs facing a lectern with a lit green lamp, one early reader in a beret, and a harbour through three tall windows'),
  picture('morning-talk', 'morning-talk.jpg', 'A draft cut short', 'An illustration of a tall stack of manuscript pages beside a thin one, scissors, paper strips falling to the floor and a gull watching from the windowsill'),
  picture('window-frames', 'window-frames.jpg', 'Window frames in four colours', 'An illustration of a terrace of houses with window frames in four colours, a painter on a ladder and a neighbour looking up with folded arms'),
  picture('spare-room', 'spare-room.jpg', 'Dining room under a sheet', 'An illustration of a dark dining room with a covered table, a bagged chandelier and a black and white cat asleep in a blade of light'),
  picture('edition-lease', 'edition-lease.png', 'A note and a key', 'An illustration of a folded sheet of paper with one paragraph ringed in red, a pencil and a brass key, cut out to lie on any colour'),
  picture('edition-budget', 'edition-budget.png', 'Three buckets of coins', 'An illustration of three buckets of coins, one full, one tipping and one small with a single coin, cut out to lie on any colour'),
  picture('edition-tools', 'edition-tools.png', 'Scissors, tape and sharpener', 'An illustration of red scissors, a yellow tape measure and a blue pencil sharpener, cut out to lie on any colour'),
  picture('edition-renewal', 'edition-renewal.png', 'Calendar with an alarm bell', 'An illustration of a tear-off calendar with a red bell ringing on top and its leaves flying away, cut out to lie on any colour'),
  picture('edition-label', 'edition-label.png', 'Labelled jar', 'An illustration of a clip jar of screws, buttons and a marble with a blank paper tag on its neck, cut out to lie on any colour'),
  picture('edition-unplugged', 'edition-unplugged.png', 'Pulled plug', 'An illustration of a red plug pulled from its socket, its yellow cord in a loose loop, cut out to lie on any colour'),
  picture('door-handles', 'door-handles.jpg', 'Door handles', 'An illustration of old brass door handles and keys laid out on a cream table'),
  picture('map-desk', 'map-desk.jpg', 'Map on a desk', 'An illustration of a paper map half unfolded on a desk beside a brass compass and a mug'),
  picture('market-morning', 'market-morning.jpg', 'Market at dawn', 'An illustration of an empty market square at dawn with stacked crates and a striped awning'),
  picture('portrait-nell', 'portrait-nell.jpg', 'Portrait of Nell Okafor', 'Portrait of Nell Okafor, a woman with short dark hair and round glasses, printed in petrol and red on cream'),
  picture('portrait-tomas', 'portrait-tomas.jpg', 'Portrait of Tomas Reyes', 'Portrait of Tomas Reyes, a man with a trimmed grey beard, printed in charcoal on marigold'),
  picture('portrait-dara', 'portrait-dara.jpg', 'Portrait of Dara Quill', 'Portrait of Dara Quill, a woman with dark curly hair, printed in red on marigold'),
  picture('guest-ada', 'guest-ada.jpg', 'Portrait of Ada Renner', 'Portrait of Ada Renner, an older woman with cropped white hair and a dark roll-neck, printed in aubergine and apricot'),
  picture('guest-joaquim', 'guest-joaquim.jpg', 'Portrait of Joaquim Bell', 'Portrait of Joaquim Bell, a man with a shaved head and heavy dark glasses, printed in aubergine and ochre'),
  picture('guest-suri', 'guest-suri.jpg', 'Portrait of Suri Hale', 'Portrait of Suri Hale, a woman with long straight dark hair, printed in aubergine and apricot'),
  picture('portrait-mara', 'portrait-mara.jpg', 'Portrait of Mara Linden', 'Portrait of Mara Linden, a woman with silver-streaked hair beside a bookshelf, printed in burgundy and salmon'),
  picture('mara-writing', 'mara-writing.jpg', 'Mara Linden writing', 'Mara Linden, a woman with silver-streaked hair, at a table writing a letter, printed in burgundy and salmon'),
  picture('long-pencil', 'long-pencil.png', 'Long pencil', 'An illustration of one very long red pencil sharpened with a knife, lying flat, cut out to lie on any colour'),
  picture('three-places', 'three-places.png', 'Coast made of three places', 'An illustration of one coast with a breakwater and its light, a slipway with a red boat and an empty bench above the water, cut out to lie on any colour'),
  picture('eleven-floors', 'eleven-floors.jpg', 'Eleven floors at night', 'An illustration of an apartment building at night with one lit window on each of its eleven floors'),
  picture('salt-ledger-wide', 'salt-ledger-wide.jpg', 'Tidal river, wide', 'An illustration of a tidal river winding through a salt marsh under an empty sky, with a small red boat'),
  picture('train-window', 'train-window.jpg', 'Train window', 'An illustration of an estuary at low tide through a long train window, with a book left face down on the sill'),
  picture('night-street', 'night-street.jpg', 'Street after dark', 'An illustration of a street after dark with its windows lit, a large tree and somebody wheeling a bicycle home'),
  picture('marked-map', 'marked-map.jpg', 'Map with a household\'s marks', 'An illustration of a map pinned to a wall, marked in red pencil with a ring, a dotted line and a question mark'),
  picture('pencil-stub', 'pencil-stub.jpg', 'Pencil worn to a stub', 'An illustration of an open notebook with crossed-out strokes, eraser crumbs and a pencil worn down to a stub'),
  picture('tide-gauge', 'tide-gauge.jpg', 'Tide gauge on a harbour wall', 'An illustration of a painted tide gauge on a stone harbour wall, weed-green below the high-water line, with a gull on a post beside it'),
  picture('empty-place', 'empty-place.jpg', 'Drawer with one empty place', 'An illustration of a drawer lined in navy felt, with scissors, a tape measure and a torch in their places and one place left empty'),
  picture('ledger-pen', 'ledger-pen.png', 'Capped fountain pen', 'An illustration of an old red fountain pen with its cap on, cut out to lie on any colour'),
  picture('notebook-shelf', 'notebook-shelf.png', 'Shelf of notebooks', 'An illustration of a long shelf of old notebooks with a single green one pulled a little way out, cut out to lie on any colour'),
  picture('telephone', 'telephone.png', 'Telephone off the hook', 'An illustration of a red telephone with its receiver off the hook and its cord looped across the picture, cut out to lie on any colour'),
  picture('shelter-plan', 'shelter-plan.png', 'Bus shelter, as planned', 'A line drawing of a bus shelter with its bench dotted in, cut out to lie on any colour'),
  picture('shelter-life', 'shelter-life.png', 'Bus shelter, as used', 'An illustration of the same bus shelter lit at dusk, with two neighbours talking, a boy doing his homework on the bench and a dog waiting beside it'),
  picture('six-tools', 'six-tools.png', 'Six tools, one apart', 'An illustration of a folding ruler, a pencil sharpener, a tape measure, scissors and a torch side by side, and a multi-tool apart from them, cut out to lie on any colour'),
  picture('host-table', 'host-table.png', 'Ellis Marlow across the table', 'An illustration of Ellis Marlow leaning on his folded arms behind a microphone, a notebook and a mug beside him, cut out along the table’s edge to stand on any colour'),
  picture('portrait-host', 'portrait-host.jpg', 'Portrait of Ellis Marlow', 'Portrait of Ellis Marlow, a man with short black hair beside a microphone, printed in aubergine and apricot'),
  picture('cover-salt-ledger', 'cover-salt-ledger.jpg', 'Cover of The Salt Ledger', 'Book cover artwork: a small red boat left on a tidal flat beside a winding channel, under a pale empty sky'),
  picture('book-salt-ledger', 'book-salt-ledger.jpg', 'The Salt Ledger, lettered cover', 'Cover of The Salt Ledger by Mara Linden: the title over a small red boat on a tidal flat'),
  picture('cover-night-window', 'cover-night-window.jpg', 'A Lamp in the Next Room, lettered cover', 'Cover of A Lamp in the Next Room by Mara Linden: a lamp lit behind a half-curtained window on a deep indigo wall'),
  picture('cover-small-weather', 'cover-small-weather.jpg', 'Small Weather, lettered cover', 'Cover of Small Weather by Mara Linden: the title on a cream label over paper-cut leaves'),
  picture('episode-art-cards', 'episode-art-cards.jpg', 'Episode artwork: index cards', 'Podcast artwork: a stack of index cards and a pencil on a marigold background'),
  picture('episode-art-drawer', 'episode-art-drawer.jpg', 'Episode artwork: a drawer of notes', 'Podcast artwork: an open drawer of letters and a key on an indigo background'),
  picture('episode-art-labels', 'episode-art-labels.jpg', 'Episode artwork: three labels', 'Podcast artwork: three blank luggage labels with loose string on a petrol background'),
  picture('episode-art-diary', 'episode-art-diary.jpg', 'Episode artwork: a diary in the rain', 'Podcast artwork: a closed red notebook and a cup on a window sill, with rain outside'),
  picture('episode-art-first', 'episode-art-first.jpg', 'Episode artwork: a stack of notebooks', 'Podcast artwork: a tall stack of old notebooks tied with string on an apricot background'),
  picture('episode-art-table', 'episode-art-table.jpg', 'Recording table', 'An illustration of two studio microphones leaning in over an open notebook and two mugs on a round table'),
  picture('two-microphones', 'two-microphones.jpg', 'Two microphones', 'An illustration of two studio microphones facing each other over an open notebook and two mugs'),
  picture('letterbox', 'letterbox.jpg', 'Letterbox on a corner', 'An illustration of a red letterbox with an envelope half posted, on a quiet corner in front of a marigold wall'),
  picture('harbour', 'harbour.jpg', 'Harbour at low tide', 'An illustration of a long stone jetty curving round two rowing boats left on the sand at low tide'),
  picture('episode-art', 'episode-art.jpg', 'Episode artwork', 'Podcast artwork: an open notebook with torn paper slips, bold marks and a pencil on a red background')
];
