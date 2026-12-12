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
  picture('envelope', 'envelope.png', 'Envelope, map and keys', 'An illustration of an open envelope, a folded map and two house keys, cut out to lie on any colour'),
  picture('letters', 'letters.png', 'Bundle of letters', 'An illustration of a bundle of letters tied with red string, with a yellow folding ruler and a red torch, cut out to lie on any colour'),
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
  picture('two-microphones', 'two-microphones.jpg', 'Two microphones', 'An illustration of two studio microphones facing each other over an open notebook and two mugs'),
  picture('letterbox', 'letterbox.jpg', 'Letterbox on a corner', 'An illustration of a red letterbox with an envelope half posted, on a quiet corner in front of a marigold wall'),
  picture('harbour', 'harbour.jpg', 'Harbour at low tide', 'An illustration of a long stone jetty curving round two rowing boats left on the sand at low tide'),
  picture('episode-art', 'episode-art.jpg', 'Episode artwork', 'Podcast artwork: an open notebook with torn paper slips, bold marks and a pencil on a red background')
];
