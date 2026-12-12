/**
 * Bramwell's sample pictures: original, fictional, AI-generated photographs in the public domain (see NOTICE.md), shown by
 * its site kits, layouts and patterns through `sampleImage('<id>')`. The build makes each into `media/<id>.webp`.
 * Every kit renders without them: a picture is always optional.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${id}.jpg`, import.meta.url)), name, alt, license: LICENSE });

export const BRAMWELL_MEDIA: PackMediaSource[] = [
  photo("meeting-room", "Meeting room", "A calm meeting room with a long oak table, notebooks, a teapot and a window onto city rooftops"),
  photo("production-table", "Production table", "Two planners in blue workwear reviewing trays of metal brackets laid out in stages along a factory table"),
  photo("silver-impeller", "Machined impeller", "A large milled aluminium impeller with curved blades around a bored hub, close up against plain graphite"),
  photo("rack-technician", "Rack technician", "A technician in a blue shirt fitting a patch cable into an orderly network rack"),
  photo("firm-doorway", "Firm doorway", "An open panelled door in the stone surround of a red-brick townhouse, with a hallway beyond"),
  photo("cafe-owner", "Bakery owner", "A baker in a floury apron sorting a pile of invoices at a worktop beside a rack of loaves"),
  photo("bike-workshop", "Bicycle workshop", "The owner of a bicycle workshop lifting a new chainring out of a parcel, with a bicycle on a stand behind"),
  photo("first-day", "First day", "A manager showing a new starter with a coat over one arm to a desk in a brick-walled office"),
  photo("clinic-desk", "Clinic desk", "A clinician working at the front desk of a small physiotherapy clinic"),
  photo("packing-floor", "Packing floor", "A warehouse worker scanning a box at a packing bench"),
  photo("process-wall", "Process wall", "Three colleagues with their backs to us moving blank cards into order along a pinboard in a workshop"),
  photo("patch-cables", "Patch cables", "Rows of blue network cables sweeping in one curve into a patch panel, with a single yellow cable among them"),
  photo("workshop-table", "Workshop table", "Colleagues reviewing a printed process diagram on a pale oak table"),
  photo("strategy-desk", "Strategy desk", "A tidy advisory desk with reports, a pen and a cup of coffee"),
  photo("ledger-desk", "Ledger desk", "A bookkeeper's desk with a calculator, an open ledger and a lamp"),
  photo("working-hands", "Working hands", "Hands working on a laptop beside a notebook and a cup of coffee"),
  photo("law-library", "Law library", "A quiet library with oak shelving and a reading table lamp"),
  photo("consultation-room", "Consultation room", "A small consultation room with two armchairs and a low table"),
  photo("planning-table", "Planning table", "A meeting table by a window with notebooks and a printed chart"),
  photo("home-study", "Home study", "A home study corner with a desk, lamp and bookshelf"),
  photo("interview-room", "Interview room", "A bright interview room with a round table and two chairs"),
  photo("open-office", "Open office", "Colleagues working at desks in a bright open-plan office"),
  photo("network-cabinet", "Network cabinet", "A tidy network cabinet with neatly routed patch cables"),
  photo("support-desk", "Support desk", "A support technician's desk with two monitors and a headset"),
  photo("device-bench", "Device bench", "A bench of laptops being prepared for a client"),
  photo("machine-shop", "Machine shop", "A clean machine shop floor with two machining centres"),
  photo("precision-parts", "Precision parts", "Machined aluminium parts on an inspection plate beside a caliper"),
  photo("fabrication-bay", "Fabrication bay", "A fabrication bay with a press brake and stacked sheet metal"),
  photo("inspection-bench", "Inspection bench", "A measuring machine inspecting a machined part"),
  photo("technical-drawings", "Technical drawings", "Technical drawings on a table with a scale rule and pencil"),
  photo("shopfloor-team", "Shopfloor team", "Engineers discussing a part at a workshop bench"),
  photo("p-nadia-okafor", "Nadia Okafor", "Portrait of Nadia Okafor"),
  photo("p-tom-ashby", "Tom Ashby", "Portrait of Tom Ashby"),
  photo("p-priya-nair", "Priya Nair", "Portrait of Priya Nair"),
  photo("p-james-whitlow", "James Whitlow", "Portrait of James Whitlow"),
  photo("p-mei-tanaka", "Mei Tanaka", "Portrait of Mei Tanaka"),
  photo("p-daniel-reyes", "Daniel Reyes", "Portrait of Daniel Reyes"),
  photo("p-helen-marsh", "Helen Marsh", "Portrait of Helen Marsh"),
  photo("p-oluwaseun-bello", "Oluwaseun Bello", "Portrait of Oluwaseun Bello"),
  photo("p-ingrid-solberg", "Ingrid Solberg", "Portrait of Ingrid Solberg"),
  photo("p-rahul-mehta", "Rahul Mehta", "Portrait of Rahul Mehta"),
  photo("p-clara-vance", "Clara Vance", "Portrait of Clara Vance"),
  photo("p-marcus-boateng", "Marcus Boateng", "Portrait of Marcus Boateng"),
  photo("p-sofia-lindqvist", "Sofia Lindqvist", "Portrait of Sofia Lindqvist"),
  photo("p-yusuf-kaya", "Yusuf Kaya", "Portrait of Yusuf Kaya"),
  photo("p-anita-sharma", "Anita Sharma", "Portrait of Anita Sharma"),
  photo("p-gareth-pryce", "Gareth Pryce", "Portrait of Gareth Pryce"),
  photo("p-lena-fischer", "Lena Fischer", "Portrait of Lena Fischer"),
  // Each made for one place in one kit, so they stand after the pictures a showcase fills its samples from.
  photo("red-canoe", "Red canoe", "A couple in their sixties carrying a red canoe on their shoulders down a grassy hillside towards a lake"),
  photo("other-chair", "The other chair", "A planner leaning forward in her armchair to listen, with an empty green armchair facing her across a low table"),
  photo("flanged-hub", "Flanged hub drawing", "A dimensioned drawing of a flanged hub in three views: a section, the face with its six bolt holes, and the side"),
  photo("bakery-line", "Before the shift", "An empty food factory line before the shift, with one worker crouched at an open guard in the distance"),
  photo("month-end", "Month end", "A finance office early in the day, desks pushed together under a window and one person on the phone at the far end"),
  photo("home-desk", "Home desk", "An engineer in a thick jumper leaning back at a long desk under a rainy window"),
  photo("clinic-opening", "Opening the clinic", "A member of staff switching on a lamp behind the front desk of a small clinic in early light"),
  photo("helen-doorstep", "A solicitor on a doorstep", "Helen Marsh in a long coat on the front step of a brick house, holding a set of keys"),
  photo("bello-canteen", "A solicitor in a staff canteen", "Oluwaseun Bello in shirt sleeves at a wooden table in an empty staff canteen, arms folded, a mug beside him"),
  photo("solberg-kitchen", "A solicitor at a kitchen table", "Ingrid Solberg laughing at a family kitchen table, with a closed folder and a picture frame in front of her"),
  photo("helen-survey", "Under the floorboards", "Helen Marsh crouching in an empty front room, shining a torch under a lifted floorboard"),
  photo("bello-listening", "On a tea break", "Oluwaseun Bello sitting on a low brick wall with a paper cup, listening to a worker in a navy jacket"),
  photo("solberg-papers", "The biscuit tin", "Ingrid Solberg helping an older man sort a tin of old papers and photographs into piles at a dining table"),
];
