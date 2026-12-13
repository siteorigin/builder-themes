/**
 * A list's own default items, read from one of Solway's component manifests and changed where content needs them to
 * be: content gives a list whole, so a layout that only links the plans' buttons restates the plans this way rather
 * than copying their sample text. (Read from the manifest file, not the loaded components, which import the pack.)
 */
import { fileURLToPath } from 'node:url';
import { sampleImage } from '@catalogue/content-dsl';
import { readJson } from '../../shared/components';

type Item = Record<string, unknown>;

export function defaultItems(componentId: string, prop: string, change: (item: Item, index: number) => Item): Item[] {
  const manifest = readJson(fileURLToPath(new URL(`./components/${componentId}/component.json`, import.meta.url))) as { properties?: Record<string, { default?: unknown }> } | null;
  const items = manifest?.properties?.[prop]?.default;
  if (!Array.isArray(items)) throw new Error(`${componentId} has no list "${prop}" with default items.`);
  // Placed lists get new item IDs.
  // An empty icon is how a manifest says "none", which a placed item cannot spell: it is left out.
  return (items as Item[]).map(({ id: _id, ...item }, i) => {
    const placed = { ...item, ...change(item, i) };
    if (placed.icon === '') delete placed.icon;
    return placed;
  });
}

type Person = { id: string; name: string; role: string; bio: string; focus: string; days: string };

/** People for the sample teams, each with a sample portrait (media/people.ts) and no qualifications: those are the owner's to supply. */
const people = (list: Person[]): Item[] =>
  list.map(({ id, name, role, bio, focus, days }) => ({ portrait: sampleImage(id, name), name, role, bio, focus, days, credentials: '', linkLabel: '', link: { type: 'none', target: '' } }));

/** A clinic's team: three people, one of them senior. */
export const clinicTeam = (): Item[] =>
  people([
    { id: 'physio-1', name: 'Alex Morgan', role: 'Physiotherapist', bio: 'Alex works one to one, and is happiest when a plan is simple enough to fit into a normal week.', focus: 'Back and neck pain, and stiffness from sitting', days: 'Monday to Thursday' },
    { id: 'physio-2', name: 'Sam Reid', role: 'Physiotherapist', bio: 'Sam works with people returning to activity, and likes to explain things with a drawing.', focus: 'Getting back to sport and activity', days: 'Tuesday to Saturday' },
    { id: 'physio-3', name: 'Jo Hartley', role: 'Senior physiotherapist', bio: 'Jo has been part of the practice the longest and is glad to see anyone who wants a second opinion.', focus: 'Long-standing pain and second opinions', days: 'Monday, Wednesday and Friday' }
  ]);

/** A studio's teachers. */
export const studioTeam = (): Item[] =>
  people([
    { id: 'studio-1', name: 'Mara Ellis', role: 'Yoga teacher', bio: 'Mara teaches slow, steady classes and is glad to see people who have never tried yoga.', focus: 'Beginners’ yoga', days: 'Monday and Thursday' },
    { id: 'studio-2', name: 'Theo Marsh', role: 'Pilates instructor', bio: 'Theo teaches mat and reformer classes, and keeps the groups small enough to give everyone a cue.', focus: 'Mat and reformer Pilates', days: 'Tuesday, Wednesday and Saturday' },
    { id: 'studio-3', name: 'Lena Okafor', role: 'Yoga and mobility teacher', bio: 'Lena teaches gentle mobility and yoga, with plenty of options for every body in the room.', focus: 'Gentle mobility and slow flow', days: 'Friday and Saturday' }
  ]);

/** A salon's stylists. */
export const salonTeam = (): Item[] =>
  people([
    { id: 'salon-1', name: 'Priya Nair', role: 'Stylist', bio: 'Priya cuts and styles, and starts every appointment by asking how you wear your hair day to day.', focus: 'Cuts, restyles and blow-dries', days: 'Tuesday to Friday' },
    { id: 'salon-2', name: 'Ben Carter', role: 'Colourist', bio: 'Ben specialises in colour and will always talk through the maintenance before he starts.', focus: 'Colour, balayage and glosses', days: 'Wednesday to Saturday' },
    { id: 'salon-3', name: 'Marcia Bell', role: 'Senior stylist', bio: 'Marcia works with every texture of hair, curls and coils included, and loves a good consultation.', focus: 'Curls, coils and textured hair', days: 'Tuesday, Thursday and Saturday' }
  ]);

/** A salon's service menu: duration kept beside the price, "from" as a qualifier. The prices are examples. */
export const salonMenu = (): Item[] => [
  { category: 'Cutting', name: 'Cut and finish', description: 'A consultation, a wash, a cut and a blow-dry.', duration: '60 min', qualifier: 'from', price: '$55', tags: '', linkLabel: '', link: { type: 'none', target: '' } },
  { category: 'Cutting', name: 'Short cut', description: 'A tidy cut with clippers and scissors.', duration: '30 min', qualifier: '', price: '$35', tags: '', linkLabel: '', link: { type: 'none', target: '' } },
  { category: 'Cutting', name: 'Children’s cut', description: 'For under-twelves.', duration: '30 min', qualifier: '', price: '$25', tags: '', linkLabel: '', link: { type: 'none', target: '' } },
  { category: 'Colour', name: 'Root colour', description: 'A single colour on the roots, with a toner if needed.', duration: '90 min', qualifier: 'from', price: '$75', tags: '', linkLabel: '', link: { type: 'none', target: '' } },
  { category: 'Colour', name: 'Balayage', description: 'Soft, hand-painted colour. We talk through the plan before we start.', duration: '3 hours', qualifier: 'from', price: '$150', tags: '', linkLabel: '', link: { type: 'none', target: '' } },
  { category: 'Colour', name: 'Colour consultation', description: 'A conversation about colour, with a patch test if you would like one.', duration: '20 min', qualifier: '', price: '', tags: '', linkLabel: '', link: { type: 'none', target: '' } }
];

/** One person alone, for a solo practice's team.grid in its profile layout: a portrait, a role and a biography to rewrite. */
export const soloPractitioner = (): Item[] => [
  {
    portrait: sampleImage('therapist-practitioner', 'Alex Morgan in a daylit consulting room'),
    name: 'Alex Morgan',
    role: 'Counsellor',
    bio: 'Alex sees people one to one, in a quiet room or online. Sessions are unhurried, and you set the pace: nothing is expected of you before you arrive.',
    focus: 'Adults with anxiety, low mood, stress or a life change',
    days: 'Weekdays, in person or online',
    credentials: '',
    linkLabel: '',
    link: { type: 'none', target: '' }
  }
];

/** A studio's class guide for features.grid: each with a picture, who it suits, how long and what it uses. The icon is shown only without a picture. */
export const studioClasses = (): Item[] => [
  { icon: 'leaf', image: sampleImage('studio-mat'), title: 'Mat yoga', description: 'Steady, full-body classes with clear teaching and options for every level.', suits: 'Anyone, including complete beginners.', duration: '60 minutes', format: 'Mat', fee: '', linkLabel: '', link: { type: 'none', target: '' } },
  { icon: 'heart', image: sampleImage('studio-reformer'), title: 'Pilates on the reformer', description: 'Controlled strength work on the reformer, in groups small enough for individual cues.', suits: 'People who would like a guided first session or a regular practice.', duration: '55 minutes', format: 'Reformer', fee: '', linkLabel: '', link: { type: 'none', target: '' } },
  { icon: 'sparkles', image: sampleImage('studio-detail'), title: 'Gentle mobility', description: 'Slow movement with blocks, straps and blankets to help you move more comfortably.', suits: 'People of any age who would like a calmer pace.', duration: '45 minutes', format: 'Mat and props', fee: '', linkLabel: '', link: { type: 'none', target: '' } }
];
