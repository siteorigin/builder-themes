/**
 * Barrow's sample pictures: original, fictional, AI-generated photographs in the public domain (NOTICE.md), shown by its
 * site kits, layouts and patterns through `sampleImage('<id>')` and a kit's shop samples through `@media:<id>`. Four
 * fictional shops, four sets: Alder Thread (clothing), Form & Grain (homeware), Kindred Form (skin and body care) and
 * Ember Parcel Coffee (coffee). Products are 4:5 on a plain ground, their packaging without words; the rest are 3:2 or square.
 * The showcase takes them in this order, one to each empty picture, so wide scenes come where its wide frames are and
 * the product pictures where its tiles are.
 * The build makes each into `media/<id>.webp`.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const BARROW_MEDIA: PackMediaSource[] = [
  photo("alder-hero", "alder-hero.jpg", "Overshirt on figure", "A dark-haired person turned away, fastening the cuff of an olive cotton-twill field overshirt worn over an oat merino crew neck, against a charcoal wall"),
  photo("alder-campaign", "alder-campaign.jpg", "Two outfits", "Two people seen from the shoulders down, one in an olive field overshirt over an oat sweater, the other in an oat sweater with a rust lambswool scarf"),
  photo("ember-grind", "ember-grind.jpg", "Grinding by hand", "Two hands turning a steel and walnut hand coffee grinder against burnt orange, with roasted beans beside it"),
  photo("alder-parcel", "alder-parcel.jpg", "Packed overshirt", "A folded olive overshirt on white tissue in an open kraft box on a dark table"),
  photo("alder-folded", "alder-folded.jpg", "Folded overshirt", "An olive overshirt folded on a sheet of white tissue, seen from above"),
  photo("alder-boxed", "alder-boxed.jpg", "Closed shirt box", "A closed kraft box with a strip of paper tape and a blank label, seen from above"),
  photo("alder-back", "alder-back.jpg", "Overshirt back in its box", "An olive overshirt on white tissue in an open kraft box, with a roll of paper tape beside it, seen from above"),
  photo("alder-mend", "alder-mend.jpg", "Button being sewn on", "Two hands sewing a dark button back onto the pocket of an olive overshirt"),
  photo("kindred-parcel", "kindred-parcel.jpg", "Opened skin care parcel", "A cleanser, a moisturiser jar and a lip balm in white tissue in an open kraft box, in clear sunlight"),
  photo("alder-story", "alder-story.jpg", "Alder studio table", "A tidy cutting table with wool cloth, shears, chalk, pins and spools of thread"),
  photo("form-hero", "form-hero.jpg", "Oak stool, close", "A turned oak stool seen close, a low speckled stoneware bowl on its seat, against a burnt-orange wall with a shaft of late light across it"),
  photo("form-story", "form-story.jpg", "Workbench", "A woodworking bench with oak boards, a hand plane and curled wood shavings in soft light"),
  photo("form-material", "form-material.jpg", "Materials", "Oak grain, a speckled stoneware tile and a linen weave swatch arranged together on a pale surface"),
  photo("form-bedroom", "form-bedroom.jpg", "Bench with throw and cushion", "An oat wool throw and a sage linen cushion on a low oak bench at the foot of a bed, in late light"),
  photo("ember-story", "ember-story.jpg", "Roastery bench", "Jute sacks of green coffee, a steel scoop and a small roaster on a wooden bench"),
  photo("alder-tee", "alder-tee.jpg", "Heavyweight tee", "A plain heavyweight off-white cotton t-shirt, laid flat on a neutral ground"),
  photo("alder-tote", "alder-tote.jpg", "Canvas tote", "A natural canvas tote bag with two tan leather handles, standing upright"),
  photo("alder-scarf", "alder-scarf.jpg", "Lambswool scarf", "A rust-coloured lambswool scarf, looped with its fringed ends hanging, on a neutral ground"),
  photo("alder-beanie", "alder-beanie.jpg", "Ribbed beanie", "A charcoal ribbed wool beanie with a folded cuff on a neutral ground"),
  photo("alder-belt", "alder-belt.jpg", "Leather belt", "A brown leather belt coiled beside its plain brushed-metal buckle"),
  photo("alder-fabric", "alder-fabric.jpg", "Alder fabrics", "Close view of olive herringbone cotton twill beside oat merino knit"),
  photo("form-room", "form-room.jpg", "Living room corner", "A living room corner with the wide, low oak coffee table, a linen sofa, a stoneware vase and the oak floor lamp with a linen shade"),
  photo("ember-farm", "ember-farm.jpg", "Coffee terraces", "Terraced coffee plants on misty green hills around a small farm building"),
  photo("kindred-texture", "kindred-texture.jpg", "Cream and gel swatches", "A cream swatch and a clear gel swatch smeared side by side on a clay tile"),
  photo("kindred-drop", "kindred-drop.jpg", "A drop of serum", "A drop of serum falling from a glass dropper onto the back of a hand, against a pale blue wall"),
  photo("kindred-story", "kindred-story.jpg", "Workroom bench", "A bench by a window with glass jars of dried herbs, a steel bowl on a stand and wooden spoons"),
  photo("ember-cupping", "ember-cupping.jpg", "Tasting table", "Five cups of dark coffee in a row on a dark table, seen from above, with a spoon and roasted beans"),
  photo("kindred-hero", "kindred-hero.jpg", "Three containers on glass", "An amber serum bottle, a cream jar and a pale green pump bottle of cleanser on a wet glass shelf against a pale blue wall"),
  photo("form-table", "form-table.jpg", "Oak coffee table", "A wide, low oak coffee table with chunky square legs seen from a three-quarter angle"),
  photo("alder-overshirt", "alder-overshirt.jpg", "Field overshirt", "An olive cotton-twill field overshirt with four flap pockets, laid flat"),
  photo("alder-sweater", "alder-sweater.jpg", "Merino crew sweater", "An oat merino wool crew-neck sweater, neatly folded on a neutral ground"),
  photo("alder-chino", "alder-chino.jpg", "Straight chino", "Sand cotton straight-leg chino trousers, neatly folded on a neutral ground"),
  photo("alder-shirt", "alder-shirt.jpg", "Linen shirt", "A pale blue-grey linen button-up shirt, laid flat on a neutral ground"),
  photo("form-lamp", "form-lamp.jpg", "Oak floor lamp", "A tall slim oak floor lamp with a natural linen shade on a neutral backdrop"),
  photo("form-stool", "form-stool.jpg", "Oak stool", "A round oak stool with turned legs on a neutral backdrop"),
  photo("form-shelf", "form-shelf.jpg", "Oak shelving unit", "A tall narrow oak shelving unit holding a few stoneware ceramics"),
  photo("form-vase", "form-vase.jpg", "Stoneware vase", "A tall matt stoneware vase with a pale speckled glaze on a neutral backdrop"),
  photo("form-bowl", "form-bowl.jpg", "Serving bowl", "A wide shallow stoneware serving bowl with a pale glaze on a neutral backdrop"),
  photo("form-throw", "form-throw.jpg", "Wool throw", "An oat-coloured wool throw blanket folded in a neat stack"),
  photo("form-cushion", "form-cushion.jpg", "Linen cushion", "A square sage green linen cushion showing its woven texture"),
  photo("form-mirror", "form-mirror.jpg", "Round oak mirror", "A round mirror with a slim oak frame leaning against a white wall"),
  photo("form-tray", "form-tray.jpg", "Oak tray", "A rectangular oak serving tray with two brass bar handles on a grey stone surface"),
  photo("kindred-cleanser", "kindred-cleanser.jpg", "Gel cleanser", "A pale green frosted glass pump bottle with a blank label on a warm backdrop"),
  photo("kindred-toner", "kindred-toner.jpg", "Toner", "A clear glass toner bottle with a plain cap and a blank label"),
  photo("kindred-study", "kindred-study.jpg", "Raw ingredients", "Kaolin clay, shea butter, a glass dish of squalane, glycerin gel and oat flakes in a row on pale blue plaster"),
  photo("kindred-moisturiser", "kindred-moisturiser.jpg", "Moisturiser", "A wide matte off-white cream jar with a plain lid"),
  photo("kindred-oil", "kindred-oil.jpg", "Body oil", "An amber glass pump bottle of body oil with a blank paper label"),
  photo("kindred-balm", "kindred-balm.jpg", "Hand balm", "A squat brushed aluminium tin of hand balm with a plain lid"),
  photo("kindred-lip", "kindred-lip.jpg", "Lip balm", "A plain matte cream lip balm tube lying on its side"),
  photo("ember-hero", "ember-hero.jpg", "Pour-over in the dark", "Coffee dripping from a fluted ceramic dripper into a glass server, with an orange coffee bag behind it in the dark"),
  photo("ember-pull", "ember-pull.jpg", "Espresso pour", "Two streams of espresso falling from a steel spout into a speckled stoneware cup in the dark"),
  photo("ember-parcel", "ember-parcel.jpg", "Coffee packed to post", "Three coffee bags with printed labels standing in an open kraft box on an orange table"),
  photo("kindred-mask", "kindred-mask.jpg", "Clay mask", "An open terracotta-toned jar of clay mask with a blank paper label"),
  photo("ember-ridge", "ember-ridge.jpg", "Kraft coffee bag", "A kraft coffee bag with a mountain and sun on its label, roasted beans at its foot"),
  photo("ember-lantern", "ember-lantern.jpg", "Terracotta coffee bag", "A terracotta coffee bag with a rising sun on its label"),
  photo("ember-harbour", "ember-harbour.jpg", "Sage coffee bag", "A sage-green coffee bag with waves on its label"),
  photo("ember-night", "ember-night.jpg", "Charcoal coffee bag", "A charcoal coffee bag with a crescent moon on its label"),
  photo("ember-espresso", "ember-espresso.jpg", "Cream espresso bag", "A cream coffee bag with a cup seen from above on its label"),
  photo("ember-filter", "ember-filter.jpg", "Oat coffee bag", "An oat-coloured coffee bag with a filter cone on its orange label"),
  photo("ember-dripper", "ember-dripper.jpg", "Ceramic dripper", "A white ceramic pour-over dripper resting on a clear glass server"),
  photo("alder-worn", "alder-worn.jpg", "Overshirt worn", "The olive field overshirt worn open over an oat merino crew neck, against a charcoal wall"),
  photo("alder-layers", "alder-layers.jpg", "Scarf and merino on figure", "A rust lambswool scarf wrapped over an oat merino crew neck, one hand holding it, against a charcoal wall"),
  photo("ember-mug", "ember-mug.jpg", "Stoneware mug", "A speckled stoneware mug with a matte sand-coloured glaze"),
  photo("kindred-serum", "kindred-serum.jpg", "Serum", "A 30ml amber glass dropper bottle with a blank paper label"),
  photo("ember-grinder", "ember-grinder.jpg", "Hand grinder", "A compact hand coffee grinder in brushed steel and walnut wood"),
  photo("ember-grinder-wide", "ember-grinder-wide.jpg", "Hand grinder, landscape", "A compact hand coffee grinder in brushed steel and walnut wood, its crank out to one side, with sand-coloured space around it"),
  photo("form-hallway", "form-hallway.jpg", "Hallway", "A hallway with a round oak mirror over a turned oak stool and a tall stoneware vase, a coat hanging at one side"),
  photo("form-gap", "form-gap.jpg", "Between sofa and table", "The space between a linen sofa and a low oak coffee table, with room for a person’s knees"),
  photo("form-oiling", "form-oiling.jpg", "Oiling oak", "A hand rubbing oil along the grain of an oak table top with a cotton cloth"),
  photo("form-reading", "form-reading.jpg", "Reading light", "An oak floor lamp with a linen shade lighting an open book on an armchair in a dark room"),
  photo("ember-station", "ember-station.jpg", "Washing station", "Long raised beds of drying coffee at a washing station among green hills"),
  photo("ember-bloom", "ember-bloom.jpg", "Coffee blooming", "Wet coffee grounds blooming in a paper filter, seen from straight above"),
  photo("kindred-two", "kindred-two.jpg", "Cleanser and moisturiser", "A pale green bottle of cleanser and an open jar of cream on a wet glass shelf"),
];
