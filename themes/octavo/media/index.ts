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
  picture('bus-shelter', 'bus-shelter.jpg', 'Bus shelter at dusk', 'An illustration of a red-framed bus shelter on a quiet street at dusk, a bicycle leaning on a lit lamp post'),
  picture('door-handles', 'door-handles.jpg', 'Door handles', 'An illustration of old brass door handles and keys laid out on a cream table'),
  picture('map-desk', 'map-desk.jpg', 'Map on a desk', 'An illustration of a paper map half unfolded on a desk beside a brass compass and a mug'),
  picture('market-morning', 'market-morning.jpg', 'Market at dawn', 'An illustration of an empty market square at dawn with stacked crates and a striped awning'),
  picture('portrait-nell', 'portrait-nell.jpg', 'Portrait of Nell Okafor', 'Portrait of Nell Okafor, a woman with short dark hair and round glasses in a charcoal sweater'),
  picture('portrait-tomas', 'portrait-tomas.jpg', 'Portrait of Tomas Reyes', 'Portrait of Tomas Reyes, a man with a trimmed grey beard in a rust-coloured shirt'),
  picture('portrait-dara', 'portrait-dara.jpg', 'Portrait of Dara Quill', 'Portrait of Dara Quill, a woman with dark curly hair in a cream linen shirt'),
  picture('portrait-mara', 'portrait-mara.jpg', 'Portrait of Mara Linden', 'Portrait of Mara Linden, a woman with silver-streaked hair in a green cardigan beside a bookshelf'),
  picture('portrait-host', 'portrait-host.jpg', 'Portrait of Ellis Marlow', 'Portrait of Ellis Marlow, a man with short black hair in a navy sweater'),
  picture('cover-salt-ledger', 'cover-salt-ledger.jpg', 'Cover of The Salt Ledger', 'Book cover artwork: a grey-green tidal flat with a small red boat under a cream sky'),
  picture('cover-night-window', 'cover-night-window.jpg', 'Cover of A Lamp in the Next Room', 'Book cover artwork: a lit window behind a curtain on a deep indigo wall'),
  picture('cover-small-weather', 'cover-small-weather.jpg', 'Cover of Small Weather', 'Book cover artwork: overlapping paper-cut leaves in olive and terracotta'),
  picture('episode-art-cards', 'episode-art-cards.jpg', 'Episode artwork: index cards', 'Podcast artwork: a stack of index cards and a pencil on a sage green background'),
  picture('episode-art-drawer', 'episode-art-drawer.jpg', 'Episode artwork: a drawer of notes', 'Podcast artwork: an open drawer of folded notes and a key on an indigo background'),
  picture('episode-art', 'episode-art.jpg', 'Episode artwork', 'Podcast artwork: an open notebook and pencil on a rust-red background')
];
