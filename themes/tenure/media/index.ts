/**
 * Tenure's sample pictures: original, fictional, AI-generated photographs in the public domain (see NOTICE.md), shown
 * by its site kits, layouts and patterns through `sampleImage('<id>')`. The build makes each into `media/<id>.webp`.
 * Places and moments rather than people posing, and portraits of fictional advisers (4:5, eyes in the upper third).
 * Every kit renders without them: a picture is always optional.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${id}.jpg`, import.meta.url)), name, alt, license: LICENSE });

export const TENURE_MEDIA: PackMediaSource[] = [
  photo('private-office', 'Private office', 'A quiet townhouse office with a sash window, an oak desk with papers and a cup of tea, and two armchairs'),
  photo('planner-welcome', 'A planner, ready to listen', 'A silver-haired woman in an oatmeal cardigan sitting forward in a burgundy armchair, hands loosely together, looking up at a visitor with the beginning of a smile'),
  photo('shoes-walking', 'Walking boots', 'Tan leather walking boots with ochre laces and mud on the welt, seen from above with the toes pointing ahead'),
  photo('shoes-work', 'Work boots', 'Dark leather work boots worn pale at the toes and dusted with sawdust, seen from above with the toes pointing ahead'),
  photo('shoes-school', 'School shoes', 'A child’s navy buckled school shoes, scuffed at the toes, seen from above with the toes pointing ahead'),
  photo('shoes-slippers', 'Slippers', 'Oatmeal felt slippers with a moss green lining, softened by wear, seen from above with the toes pointing ahead'),
  // Cut out, so the path lies on whatever colour the page gives it.
  { ...photo('shoes-path', 'A path of shoes', 'Four empty pairs of shoes along a stone path that runs into the distance: a child’s buckled shoes nearest, then work boots, walking boots and, farthest off, a pair of felt slippers'), src: fileURLToPath(new URL('./shoes-path.webp', import.meta.url)) },
  photo('two-chairs', 'Two chairs', 'A burgundy armchair and a tan leather one turned towards each other at a small round table with an open notebook and two cups of tea, in morning light from tall windows'),
  photo('family-photographs', 'Family photographs', 'A mother and her grown-up daughter looking through a box of family photographs at an oak table'),
  photo('morning-street', 'Morning street', 'A tree-lined street of brick terraced houses in early morning autumn light'),
  photo('coastal-path', 'Coastal path', 'A wooden boardwalk winding through golden dune grasses towards the sea at dusk'),
  photo('kitchen-table', 'Kitchen table', 'Two people at a kitchen table reading through papers over cups of tea'),
  photo('garden-bench', 'Garden bench', 'A weathered bench under an apple tree in a walled garden in late afternoon light'),
  photo('harbour-dawn', 'Harbour at dawn', 'Wooden boats moored in a still harbour under an orange dawn sky'),
  photo('meeting-table', 'Meeting table', 'A round oak table with two chairs, a notebook and a carafe of water by a window onto trees'),
  photo('joinery-workshop', 'Joinery workshop', 'A family joinery workshop with stacked timber, a workbench and a half-finished chair'),
  photo('family-porch', 'Family porch', 'The front porch of a family home with potted plants and children’s bicycles on the path'),
  photo('records-room', 'Records room', 'Archive boxes on oak shelves with a brass lamp and a ribbon-tied bundle of papers'),
  photo('valley-oak', 'Valley oak', 'An old oak tree above rolling farmland at golden hour, seen from a country lane'),
  photo('reading-corner', 'Reading corner', 'A leather wing chair beside a lit standard lamp and a window at dusk'),
  photo('plan-meeting', 'Talking it through', 'A grey-haired woman in a green cardigan listening to a man in a blue shirt at a round table with papers and tea'),
  photo('quarterly-letter', 'Quarterly letter', 'An open bound report, a letter, glasses and a pen in the light of a brass lamp on a dark stone table'),
  photo('principal-at-window', 'A principal at the window', 'A red-haired woman in a tan jacket standing with folded arms by a tall office window'),
  photo('rainy-window', 'Rainy window', 'An old cream telephone, a notebook and a mug of tea on a sage-green windowsill, with rain on the glass'),
  photo('one-or-many', 'One policy, or many', 'One folded document alone on dark green cloth, and beside it a dozen in soft colours with a hand choosing the one marked by a paperclip'),
  photo('four-mandates', 'Four mandates', 'Four cloth-bound volumes, each thicker than the last, between brass bookends on a dark wooden shelf with a pair of folded spectacles'),
  photo('brokers-at-work', 'Reading a policy together', 'Three brokers around an old green table, two leaning in as the third reads from a policy and one points to a line with a pencil'),
  photo('parents-shares', 'A parent’s shares', 'An old share certificate opened out on dark cloth, creased and worn through where it was folded, with a green engraved border and a small harbour with a sailing barge'),
  photo('violin-for-ruth', 'The violin', 'An old violin, its varnish worn pale by its player, lying on the purple lining of its case; a paper label tied to the scroll reads “For Ruth” in pen'),
  photo('p-eleanor-harrow', 'Portrait of Eleanor Harrow', 'Portrait of Eleanor Harrow'),
  photo('p-samuel-lane', 'Portrait of Samuel Lane', 'Portrait of Samuel Lane'),
  photo('p-mira-desai', 'Portrait of Mira Desai', 'Portrait of Mira Desai'),
  photo('p-owen-price', 'Portrait of Owen Price', 'Portrait of Owen Price'),
  photo('p-grace-adeyemi', 'Portrait of Grace Adeyemi', 'Portrait of Grace Adeyemi'),
  photo('p-tomasz-nowak', 'Portrait of Tomasz Nowak', 'Portrait of Tomasz Nowak'),
  photo('p-fiona-calder', 'Portrait of Fiona Calder', 'Portrait of Fiona Calder'),
  photo('p-hugo-ferreira', 'Portrait of Hugo Ferreira', 'Portrait of Hugo Ferreira'),
  photo('p-ines-moreau', 'Portrait of Inès Moreau', 'Portrait of Inès Moreau'),
  photo('p-kwame-mensah', 'Portrait of Kwame Mensah', 'Portrait of Kwame Mensah'),
  photo('p-joanna-wright', 'Portrait of Joanna Wright', 'Portrait of Joanna Wright'),
  photo('p-luis-ortega', 'Portrait of Luis Ortega', 'Portrait of Luis Ortega'),
  photo('p-catherine-ashby', 'Portrait of Catherine Ashby', 'Portrait of Catherine Ashby'),
  photo('p-benedict-oyelaran', 'Portrait of Benedict Oyelaran', 'Portrait of Benedict Oyelaran'),
  photo('p-hannah-lowe', 'Portrait of Hannah Lowe', 'Portrait of Hannah Lowe'),
  photo('p-david-chen', 'Portrait of David Chen', 'Portrait of David Chen'),
];
