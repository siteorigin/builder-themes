/** Purlin's sample pictures: original, fictional, AI-generated photographs of a few fictional local businesses' work, dedicated to the public domain (see NOTICE.md). They are shown by the site kits through `sampleImage('<id>')`; every kit also works with them left out. The build makes each into `media/<id>.webp`. */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${id}.jpg`, import.meta.url)), name, alt, license: LICENSE });

/** A picture cut out of its ground, so it stands on whatever colour the site's style gives the sign. */
const cutout = (id: string, name: string, alt: string): PackMediaSource => ({ ...photo(id, name, alt), src: fileURLToPath(new URL(`./${id}.png`, import.meta.url)) });

export const PURLIN_MEDIA: PackMediaSource[] = [
  photo('harbour-hero', 'Harbour hero', 'A plumber kneeling at an open kitchen cupboard, hand-tightening the trap under the sink with a red bucket below'),
  photo('harbour-visit', 'Arriving for a job', 'A plumber lifting a length of copper pipe and a canvas tool bag from the side of a plain white van'),
  photo('harbour-pipework', 'Pipework', 'Tidy copper and white plastic pipework along a plastered utility room wall, clips evenly spaced'),
  cutout('harbour-house', 'House cut open', 'A model of a two-storey house cut open, a yellow water pipe running to the bath, basin, toilet, hot water cylinder, kitchen sink and washing machine'),
  photo('harbour-team', 'Plumbing van', 'A plain unmarked white work van parked on a quiet residential street beside a hedge, open rear doors showing neat shelves of fittings'),
  photo('harbour-bathroom', 'Bathroom', 'A freshly fitted bathroom with a white basin, chrome taps and pale grey wall tiles, morning light'),
  photo('harbour-heater', 'Hot water cylinder', 'A modern white hot water cylinder with insulated copper pipes in a clean cupboard'),
  photo('harbour-kitchen', 'Kitchen sink', 'A kitchen sink with a mixer tap beneath a window, a small plant on the sill, timber worktop'),
  photo('circuit-hero', 'Circuit hero', 'An electrician with a head torch tightening a terminal in an open consumer unit with an orange screwdriver'),
  photo('circuit-downlight', 'Fitting a downlight', 'An electrician on a low stepladder fitting a round downlight into the ceiling of a half-finished kitchen at dusk'),
  photo('circuit-panel', 'Distribution board', 'A new consumer unit on a cupboard wall, its cover open, the cables entering from the top and dressed in tidy rows to labelled breakers'),
  photo('circuit-lighting', 'Lighting', 'Warm recessed ceiling downlights in a plain kitchen at dusk, clean installation'),
  photo('circuit-kitchen', 'Kitchen sockets', 'A kitchen worktop with a white double socket set into a tiled splashback, a kettle and plant beside'),
  photo('circuit-garden', 'Garden lighting', 'Low path lights along a garden path at dusk, lawn and shrubs, soft warm glow'),
  photo('circuit-ceiling', 'Office lighting', 'An electrician on a step raising a square LED panel into a suspended office ceiling'),
  photo('circuit-office', 'Office cabling', 'A small office ceiling with neat cable tray and LED panel lights, empty desks below'),
  photo('northwind-hero', 'Northwind hero', 'A technician kneeling beside an outdoor heat pump against a brick wall, checking its pressure gauge'),
  photo('northwind-indoor', 'Indoor unit', 'A slim white wall-mounted indoor air conditioning unit above a living room sofa, calm daylight'),
  photo('northwind-tech', 'Technician', 'A technician\'s hands in work gloves checking a gas boiler\'s pressure gauge in a utility cupboard'),
  photo('northwind-heatpump', 'Heat pump', 'Close view of a heat pump outdoor unit fan grille and copper line set neatly clipped to the wall'),
  photo('northwind-duct', 'Ductwork', 'Clean silver ventilation ducting running across an unfinished loft ceiling, insulation rolls beside'),
  photo('northwind-living', 'Warm room', 'A warm living room with a radiator beneath a window, timber floor, winter light outside'),
  photo('northwind-visit', 'Home survey', 'A heating technician and a homeowner reading a floor plan at a kitchen table, a wall-mounted air conditioning unit behind them'),
  photo('oakline-hero', 'Oakline hero', 'A half-finished timber frame house extension at golden hour with scaffolding, tidy site, blue sky'),
  photo('oakline-kitchen-before', 'Kitchen before', 'A dated kitchen before renovation, old cabinets and worn lino, flat daylight, view of the same corner'),
  photo('oakline-kitchen-after', 'Kitchen after', 'A renovated kitchen in the same layout, oak cabinets, pale worktop, new tiled floor, flat daylight, same corner viewpoint as an old before photo'),
  photo('oakline-loft-before', 'Loft before', 'An empty unfinished attic loft with exposed rafters and boards, flat daylight'),
  photo('oakline-loft-after', 'Loft after', 'A finished loft bedroom conversion with sloped plastered ceiling, rooflight and timber floor, same viewpoint'),
  photo('oakline-site', 'Site', 'A tidy building site with stacked timber, a cement mixer and a plan pinned to a board,'),
  photo('oakline-bath', 'Bathroom build', 'A bathroom mid-renovation with fresh plaster, new tray and tiling started, tools tidy'),
  photo('oakline-team-1', 'Portrait, carpenter', 'Head-and-shoulders portrait of a fictional middle-aged carpenter in a canvas work jacket, in front of a timber frame, friendly neutral expression, natural light'),
  photo('oakline-team-2', 'Portrait, site manager', 'Head-and-shoulders portrait of a fictional woman site manager in a hi-vis vest and hard hat pushed back, outdoors on site, natural light'),
  photo('oakline-team-3', 'Portrait, bricklayer', 'Head-and-shoulders portrait of a fictional young bricklayer in a grey work shirt, brick wall behind, natural light'),
  photo('fieldline-hero', 'Fieldline hero', 'A newly built garden patio with pale stone paving, raised timber beds and young grasses in soft evening light'),
  photo('fieldline-patio', 'Patio', 'Pale sandstone patio paving laid in a neat pattern beside a lawn edge, a simple timber bench'),
  photo('fieldline-planting', 'Planting', 'A mixed perennial border with grasses and purple flowers against a clipped hedge, summer light'),
  photo('fieldline-lawn', 'Lawn', 'A freshly laid striped lawn with crisp edging and a young tree, soft morning light'),
  photo('fieldline-maintenance', 'Maintenance', 'Hand tools, a wheelbarrow and a pile of neat hedge clippings on a path beside a hedge,'),
  photo('fieldline-wall', 'Dry stone wall', 'A low dry stone retaining wall with planting behind it, mossy stone, afternoon light'),
  photo('fieldline-seasonal', 'Autumn leaves', 'Autumn leaves swept in tidy piles on a lawn beside a border of grasses, low sun'),
  photo('fieldline-survey', 'Measuring up', 'A landscape gardener kneeling on a lawn with a yellow tape measure stretched towards a stone wall, pegs and string beside them'),
  photo('clearday-hero', 'Clear Day hero', 'A cleaner in yellow gloves drawing a squeegee across a soapy shop window'),
  photo('clearday-kitchen', 'Clean kitchen', 'A spotless kitchen worktop with a folded cloth and a spray bottle with a plain unlabelled white label, morning light'),
  photo('clearday-office', 'Clean office', 'A tidy empty open office with clear desks, a vacuum cleaner parked by a window, daylight'),
  photo('clearday-bathroom', 'Clean bathroom', 'A shining white bathroom with folded towels and a clear glass screen, soft daylight'),
  photo('clearday-team', 'Cleaning kit', 'A caddy of cleaning cloths and brushes in a neat row on a worktop, plain unlabelled bottles,'),
  photo('clearday-living', 'Living room', 'A fresh tidy living room with vacuum-lined carpet, cushions straight, afternoon light'),
  photo('westside-hero', 'Westside hero', 'A tidy independent car workshop interior with a hatchback raised on a lift, tool wall behind, soft daylight through a roller door,'),
  photo('westside-bay', 'Workshop bay', 'An empty workshop bay with a two-post lift, floor clean, tyres stacked along the wall'),
  photo('westside-tech', 'Mechanic hands', 'A mechanic\'s hands in black gloves checking a car engine with a torch, shallow focus, no face'),
  photo('westside-lift', 'Car on lift', 'Underside of a car raised on a lift, exhaust and suspension visible, workshop light'),
  photo('westside-tools', 'Tools', 'A wall board of neatly hung spanners and sockets in a workshop, shadow outlines behind'),
  photo('westside-reception', 'Reception', 'A small garage reception counter with a key rack, a plain clipboard and a kettle, window light'),
  photo('westside-brakes', 'Brakes', 'A close view of a car wheel hub with new brake disc and caliper before reassembly'),
  photo('westside-engine', 'Engine bay', 'An open car engine bay, clean, with a service oil dipstick pulled and a rag beside, daylight'),
  photo('paw-hero', 'Paw & Comb hero', 'A small friendly terrier-type dog on a grooming table being brushed by hands in the frame, bright studio, no human face'),
  cutout('paw-half', 'Half groomed', 'A large cream dog looking straight at the camera, one half of its coat long and shaggy, the other freshly trimmed short and round'),
  photo('paw-tub', 'Bath', 'A dog sitting calmly in a grooming bath with soft suds on its back, towel on the edge, no human face'),
  photo('paw-table', 'Grooming table', 'An empty grooming table with brushes, combs and clippers laid out tidily on a towel, soft light'),
  photo('paw-small', 'Small dog', 'A small fluffy white dog freshly groomed sitting on a pale rug, looking at the camera'),
  photo('paw-large', 'Large dog', 'A large golden retriever freshly brushed standing on a grooming table, calm, soft light'),
  photo('paw-finished', 'Finished groom', 'A tidy curly-coated dog with a neat trim sitting on a wooden stool in a bright room'),
  photo('paw-tools', 'Tools', 'A comb, scissors and a slicker brush on a towel, close detail,'),
  photo('paw-reception', 'Reception', 'A bright small grooming shop front desk with a basket of towels and a plant,'),
  photo('paw-trim', 'Trimming a cockapoo', 'A groomer in a terracotta apron trimming the face of a calm cream cockapoo on a grooming table, against a warm sandstone wall')
];
