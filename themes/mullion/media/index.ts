/**
 * Mullion's sample pictures: original, fictional, generated pictures in the public domain (NOTICE.md), shown by its
 * site kits, layouts and patterns through `sampleImage('<id>')`. The build makes each into `media/<id>.webp`. The id's
 * prefix names the kit it belongs to: `ph-` photographer, `ar-` architect, `in-` interiors, `ac-` artist.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const pic = (id: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${id}.jpg`, import.meta.url)), name, alt, license: LICENSE });

/** Buildings and rooms first: a new section takes its sample pictures in this order, and its sample words are about houses. */
export const MULLION_MEDIA: PackMediaSource[] = [
  pic('ar-corner-1', 'Architecture: Corner 1', 'A small corner bakery with a timber shopfront, warmly lit at dusk'),
  pic('ar-corner-2', 'Architecture: Corner 2', 'A bakery interior with a lime plaster counter, a brass rail and open shelves'),
  pic('ar-court-1', 'Architecture: Court 1', 'A brick terraced house with a glazed courtyard extension seen from the garden'),
  pic('ar-court-2', 'Architecture: Court 2', 'A courtyard room with a lime-plastered wall, a tree in a planter and daylight from above'),
  pic('ar-long-1', 'Architecture: Long 1', 'A long low timber-clad house in a meadow at dusk, with warm light in the windows'),
  pic('ar-long-2', 'Architecture: Long 2', 'A long living room with a timber ceiling and a full-height window onto a meadow'),
  pic('ar-model', 'Architecture: Model', 'A hand-built wood and card study model of a house on a desk beside pencils and tracing paper'),
  pic('ar-moor-1', 'Architecture: Moor 1', 'A long house of near-black brick under a tall square chimney on a snowy moor, one person walking past'),
  pic('ar-orchard-1', 'Architecture: Orchard 1', 'An open timber pavilion in an orchard with a long table beneath it, in the evening'),
  pic('ar-orchard-2', 'Architecture: Orchard 2', 'A close view of a timber joint and column in an orchard pavilion'),
  pic('ar-person-1', 'Portrait: Architect 1', 'A woman architect in her forties in a plain shirt, standing in a bright studio'),
  pic('ar-person-2', 'Portrait: Architect 2', 'A man architect in his fifties with short grey hair, in a simple jumper at a drawing table'),
  pic('ar-plan', 'Architecture: Plan', 'A line drawing of the floor plan of a small house on warm white paper'),
  pic('ar-site', 'Architecture: Site', 'Survey pegs and taut string marking out a small house in a mown meadow, in low morning sun'),
  pic('ar-studio-1', 'Architecture: Studio 1', 'A small studio raised above a workshop yard, with a zinc roof and an exterior stair'),
  pic('ar-studio-2', 'Architecture: Studio 2', 'A long worktable under a rooflight in a plywood-lined studio'),
  pic('ar-terrace-1', 'Architecture: Terrace 1', 'A house stepping down a hillside in terraces of concrete and timber, with planted roofs'),
  pic('ar-terrace-2', 'Architecture: Terrace 2', 'A concrete stair and terrace looking over a valley in late afternoon'),
  pic('ar-moor-2', 'Architecture: Moor 2', 'The doorway and slot window of a near-black brick house, its long wall running away across snow'),
  pic('ar-moor-3', 'Architecture: Moor 3', 'A grey card contour model of a bare moor, four pins and a white thread marking out one long rectangle'),
  pic('ar-moor-4', 'Architecture: Moor 4', 'Three rough black card study models: one long house on the site model, two other shapes on the table'),
  pic('ar-moor-5', 'Architecture: Moor 5', 'A model of a long near-black house with its roof lifted off, the rooms inside made in pale wood'),
  pic('ar-moor-6', 'Architecture: Moor 6', 'An ink drawing of a long house, its front above and its plan below, on a worktable'),
  pic('in-boards', 'Interior: Boards', 'Tall painted sample boards in cobalt, oxblood, apricot and bone leaning against a white wall, a bentwood chair beside them'),
  pic('in-bedroom-1', 'Interior: Bedroom 1', 'A guest bedroom with a linen-covered bed, limewashed walls and a wool throw'),
  pic('in-bedroom-2', 'Interior: Bedroom 2', 'A bedside corner with a small oak table, a lamp and a glass of water'),
  pic('in-flat-1', 'Interior: Flat 1', 'A garden-flat living room with a linen sofa, limewashed walls and tall doors to a small garden'),
  pic('in-flat-2', 'Interior: Flat 2', 'A corner of a living room with a low oak table, a ceramic lamp and a woven rug'),
  pic('in-galley-1', 'Interior: Galley 1', 'A spare kitchen with oxblood red cabinets, a white terrazzo worktop and a cobalt blue lamp in a bar of sunlight'),
  pic('in-landing-1', 'Interior: Landing 1', 'A stair landing with a cobalt blue wall, an oxblood red stair and one bentwood chair, cut by a diagonal shadow'),
  pic('in-landing-2', 'Interior: Landing 2', 'An oxblood red handrail rising against white plaster and a cobalt blue wall, the back of a bentwood chair behind it'),
  pic('in-kitchen-1', 'Interior: Kitchen 1', 'A family kitchen with oak cabinets, a pale stone worktop and a large window in morning light'),
  pic('in-kitchen-2', 'Interior: Kitchen 2', 'An oak cabinet door with a brass pull beside the edge of a stone worktop'),
  pic('in-limewash', 'Interior: Limewash', 'A hand brushing wet cobalt limewash across a bare plaster wall in hard sunlight'),
  pic('in-materials', 'Interior: Materials', 'Interior material samples laid flat on plaster: oak, cobalt limewash, oxblood linen, stone and a brass offcut'),
  pic('in-office-1', 'Interior: Office 1', 'A studio office with a long oak desk, a plaster wall, a window and a single plant'),
  pic('in-office-2', 'Interior: Office 2', 'A desk detail with a lamp, a notebook and a ceramic cup in natural light'),
  pic('in-table', 'Interior: Table', 'Two hands laying a cobalt paint sample beside an oxblood linen swatch on a pale stone table'),
  pic('in-person', 'Portrait: Interior designer', 'A woman interior designer in her forties in a bright room'),
  pic('in-reading-1', 'Interior: Reading 1', 'A small reading room with built-in oak shelves, an armchair and a floor lamp in the evening'),
  pic('in-reading-2', 'Interior: Reading 2', 'Shelves holding books and a ceramic bowl in soft light'),
  pic('in-reading-3', 'Interior: Reading 3', 'An armchair and a side table with a cup beside a window'),
  pic('ph-ceramics-1', 'Photo: Ceramics 1', 'Hand-thrown stoneware bowls in oatmeal and charcoal glaze on pale plaster'),
  pic('ph-ceramics-2', 'Photo: Ceramics 2', 'A tall stoneware vase holding a dry branch against a warm grey wall'),
  pic('ph-chapter-1', 'Photo: Chapter 1', 'An older man in a wool cardigan seated by a window holding a mug'),
  pic('ph-chapter-2', 'Photo: Chapter 2', 'Two friends in their sixties laughing on a sofa in a lived-in living room'),
  pic('ph-coffee-1', 'Photo: Coffee 1', 'A small coffee shop interior in the early morning, with a timber counter and pendant lights'),
  pic('ph-coffee-2', 'Photo: Coffee 2', 'Hands making a pour-over coffee, steam rising from a ceramic dripper'),
  pic('ph-estuary-1', 'Photo: Estuary 1', 'A wide estuary at low tide at dawn, wet mud reflecting a pale sky'),
  pic('ph-estuary-2', 'Photo: Estuary 2', 'A small wooden rowing boat resting on the mud at low tide'),
  pic('ph-estuary-pano', 'Photo: Estuary Pano', 'A panoramic estuary at dusk, long flat mud and water with distant posts'),
  pic('ph-mira', 'Portrait: Photographer', 'A woman photographer in her late thirties in a studio doorway, holding a camera low'),
  pic('ph-roofs-1', 'Photo: Roofs 1', 'Terracotta and slate rooftops of an old town in autumn haze'),
  pic('ph-roofs-2', 'Photo: Roofs 2', 'A narrow alley between tall brick houses with a washing line, low light on the upper walls'),
  pic('ph-shore-1', 'Photo: Shore 1', 'Two friends in indigo work jackets talking beside a grey sea, one with a hand raised, the other laughing'),
  pic('ph-shore-2', 'Photo: Shore 2', 'One of two friends in an indigo jacket leaning against a weathered sea wall, looking out of the picture'),
  pic('ph-swim', 'Photo: Swim', 'Three older swimmers in red, white and yellow caps floating with their heads together in dark water, all laughing'),
  pic('ph-window', 'Photo: Window', 'An empty chair beside a tall studio window, a camera on a tripod turned towards it'),
  pic('ph-salt-1', 'Photo: Salt 1', 'A baker in a linen apron at a shop window in early light, flour on her forearm'),
  pic('ph-salt-2', 'Photo: Salt 2', 'Hands kneading dough on a worn wooden bench beside a window'),
  pic('ac-detail', 'Artwork: Detail', 'A close view of the layered, brush-marked surface of a gouache illustration on textured paper'),
  pic('ac-garden-1', 'Artwork: Garden 1', 'An illustration of a night garden with large leaves and a pale moon in deep blue and green'),
  pic('ac-garden-2', 'Artwork: Garden 2', 'A square illustration of moths around a lantern among ferns in deep green and ochre'),
  pic('ac-garden-3', 'Artwork: Garden 3', 'An illustration of a moonlit greenhouse full of plants in ink blue and sage'),
  pic('ac-portrait', 'Portrait: Artist', 'An artist in their thirties with paint on their hands at a worktable'),
  pic('ac-studio', 'Artwork: Studio', 'A printmaker’s desk with carved lino blocks, a brayer, an ink slab, brushes and gouache pots'),
  pic('ac-tide-1', 'Artwork: Tide 1', 'A gouache and linocut illustration of a tidal shoreline in bands of sand, water and sky, with small wading birds'),
  pic('ac-tide-2', 'Artwork: Tide 2', 'A tall illustration of a sea cliff in stacked horizontal strata with gulls, in ink blue and cream'),
  pic('ac-tide-3', 'Artwork: Tide 3', 'A very wide illustration of a long shoreline with rhythmic wave lines in ink blue and warm grey'),
  pic('ac-weather-1', 'Artwork: Weather 1', 'A square illustration of a small cloud over a field with a single umbrella-shaped tree in warm grey and ochre'),
  pic('ac-weather-2', 'Artwork: Weather 2', 'An illustration of wind moving through tall grass in sage and cream')
];
